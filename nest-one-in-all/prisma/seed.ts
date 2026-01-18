import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as mongoose from 'mongoose';
import { config } from 'dotenv';

config();

const prisma = new PrismaClient();

const PERMISSIONS = {
  CATEGORY: {
    CREATE: 'category:create',
    READ: 'category:read',
    UPDATE: 'category:update',
    DELETE: 'category:delete',
  },
  BLOG: {
    CREATE: 'blog:create',
    READ: 'blog:read',
    UPDATE: 'blog:update',
    DELETE: 'blog:delete',
  },
  USER: {
    CREATE: 'user:create',
    READ: 'user:read',
    UPDATE: 'user:update',
    DELETE: 'user:delete',
  },
  ROLE: {
    CREATE: 'role:create',
    READ: 'role:read',
    UPDATE: 'role:update',
    DELETE: 'role:delete',
  },
  PERMISSION: {
    CREATE: 'permission:create',
    READ: 'permission:read',
    UPDATE: 'permission:update',
    DELETE: 'permission:delete',
  },
};

const CATEGORIES = ['Frontend', 'Backend', 'Full Stack', 'System Design'];
const ADMIN_EMAIL = 'kamal659913@gmail.com';
const ADMIN_NAME = 'Kamal Boruah';
const ADMIN_PASSWORD = 'Test@12345';

/**
 * Prisma Seeding Logic
 */
async function seedPrisma() {
  console.log('🐘 Seeding Prisma/Postgres...');

  // 1. Sync Permissions
  const allPermNames = Object.values(PERMISSIONS).flatMap((res) =>
    Object.values(res),
  );
  const permissions: any[] = [];
  for (const name of allPermNames) {
    const p = await prisma.permission.upsert({
      where: { name },
      update: { isPermanent: true },
      create: {
        name,
        description: `Manage ${name.replace(':', ' ')}`,
        isPermanent: true,
      },
    });
    permissions.push(p);
  }
  console.log(`✅ ${permissions.length} permissions synced`);

  // 2. Sync Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: { permissions: { set: permissions.map((p) => ({ id: p.id })) } },
    create: {
      name: 'admin',
      isPermanent: true,
      permissions: { connect: permissions.map((p) => ({ id: p.id })) },
    },
  });

  const superAdminRole = await prisma.role.upsert({
    where: { name: 'super_admin' },
    update: { permissions: { set: permissions.map((p) => ({ id: p.id })) } },
    create: {
      name: 'super_admin',
      isPermanent: true,
      permissions: { connect: permissions.map((p) => ({ id: p.id })) },
    },
  });

  await prisma.role.upsert({
    where: { name: 'user' },
    update: {},
    create: { name: 'user' },
  });
  console.log('✅ Roles ready');

  // 3. Sync Admin User
  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { roleId: superAdminRole.id },
    create: {
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      roleId: superAdminRole.id,
      isActive: true,
      image: {
        original: { url: '', filename: '', mimetype: '', size: 0 },
        thumbnail: { url: '', filename: '', mimetype: '', size: 0 },
      },
    },
  });
  console.log('✅ Super admin user ready');

  // 4. Sync Categories
  for (const name of CATEGORIES) {
    await prisma.blogCategory.upsert({
      where: { name },
      update: {},
      create: {
        name,
        description: `${name} related articles`,
        status: 'ACTIVE',
      },
    });
  }
  console.log('✅ Categories ready');
}

/**
 * Mongoose Seeding Logic
 */
async function seedMongoose() {
  console.log('🍃 Seeding Mongoose/MongoDB...');
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL not found in .env');

  await mongoose.connect(process.env.MONGO_URL);

  const Permission = mongoose.model(
    'Permission',
    new mongoose.Schema(
      {
        name: { type: String, unique: true },
        description: String,
        isPermanent: { type: Boolean, default: true },
      },
      { collection: 'permission' },
    ),
  ); // Match mapping in schema.prisma map

  const Role = mongoose.model(
    'Role',
    new mongoose.Schema(
      {
        name: { type: String, unique: true },
        isPermanent: { type: Boolean, default: false },
        permissions: [
          { type: mongoose.Schema.Types.ObjectId, ref: 'Permission' },
        ],
      },
      { collection: 'role' },
    ),
  );

  const User = mongoose.model(
    'User',
    new mongoose.Schema(
      {
        name: String,
        email: { type: String, unique: true },
        password: String,
        roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role' },
        isActive: { type: Boolean, default: true },
        isDeleted: { type: Boolean, default: false },
        image: mongoose.Schema.Types.Mixed,
      },
      { collection: 'user' },
    ),
  );

  const BlogCategory = mongoose.model(
    'BlogCategory',
    new mongoose.Schema(
      {
        name: { type: String, unique: true },
        description: String,
        status: String,
      },
      { collection: 'blog_category' },
    ),
  );

  // 1. Sync Permissions
  const allPermNames = Object.values(PERMISSIONS).flatMap((res) =>
    Object.values(res),
  );
  const permDocs: any[] = [];
  for (const name of allPermNames) {
    const doc = await Permission.findOneAndUpdate(
      { name },
      { name, description: `Manage ${name.replace(':', ' ')}` },
      { upsert: true, new: true },
    );
    permDocs.push(doc);
  }
  console.log(`✅ ${permDocs.length} permissions synced`);

  // 2. Sync Roles
  const adminRole = await Role.findOneAndUpdate(
    { name: 'admin' },
    { name: 'admin', permissions: permDocs.map((p) => p._id) },
    { upsert: true, new: true },
  );

  const superAdminRole = await Role.findOneAndUpdate(
    { name: 'super_admin' },
    { name: 'super_admin', permissions: permDocs.map((p) => p._id) },
    { upsert: true, new: true },
  );

  await Role.findOneAndUpdate(
    { name: 'user' },
    { name: 'user' },
    { upsert: true },
  );
  console.log('✅ Roles ready');

  // 3. Sync Admin User
  const existingUser = await User.findOne({ email: ADMIN_EMAIL });
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      roleId: superAdminRole._id,
      image: { original: {}, thumbnail: {} },
    });
    console.log('✅ Admin user created');
  } else {
    console.log('ℹ️ Admin user already exists');
  }

  // 4. Sync Categories
  for (const name of CATEGORIES) {
    await BlogCategory.findOneAndUpdate(
      { name },
      { name, description: `${name} related articles`, status: 'ACTIVE' },
      { upsert: true },
    );
  }
  console.log('✅ Categories ready');
}

async function main() {
  const dbType = process.env.DB_TYPE || 'prisma';
  try {
    if (dbType === 'mongoose') {
      await seedMongoose();
    } else {
      await seedPrisma();
    }
    console.log('🎉 Seeding process completed successfully');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    if (dbType === 'prisma') await prisma.$disconnect();
    if (dbType === 'mongoose') await mongoose.disconnect();
  }
}

main();
