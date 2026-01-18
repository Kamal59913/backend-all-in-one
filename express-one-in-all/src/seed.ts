import { config } from "dotenv";
import path from "path";
import dbConnect from "./config/dbConnect";
import { PERMISSIONS } from "./constant/permissions";
import bcrypt from "bcrypt";
import { RepositoryFactory } from "./repositories/RepositoryFactory";
import prisma from "./config/prisma";

// Support running from both root and src directory
config();
if (!process.env.MONGO_URL && !process.env.DATABASE_URL) {
  config({ path: path.join(__dirname, "../.env") });
}

const dbType = (process.env.DB_TYPE || "mongoose").toLowerCase();
const blogRepo = RepositoryFactory.getBlogRepository();
const categoryRepo = RepositoryFactory.getBlogCategoryRepository();
const userRepo = RepositoryFactory.getUserRepository();
const roleRepo = RepositoryFactory.getRoleRepository();
const permissionRepo = RepositoryFactory.getPermissionRepository();

const seed = async () => {
  try {
    if (dbType === "mongoose") {
      await dbConnect();
    } else {
      await prisma.$connect();
      console.log("✅ Prisma connected for seeding");
    }

    console.log(`🌱 Syncing permissions (${dbType})...`);
    const allPermissionNames = Object.values(PERMISSIONS).flatMap((resource) =>
      Object.values(resource),
    );

    const permissionIds = [];
    for (const name of allPermissionNames) {
      let permission = await permissionRepo.findByName(name);
      if (!permission) {
        permission = await permissionRepo.create({
          name,
          description: `Manage ${name.replace(":", " ")}`,
          isPermanent: true,
        });
      }
      permissionIds.push(permission._id || permission.id);
    }
    console.log(`✅ ${permissionIds.length} permissions synced`);

    console.log("🌱 Seeding roles...");
    let adminRole = await roleRepo.findByName("admin");
    if (!adminRole) {
      adminRole = await roleRepo.create({
        name: "admin",
        isPermanent: true,
        permissions: dbType === "mongoose" ? permissionIds : undefined, // Prisma handles M2M differently if needed
      });

      if (dbType === "prisma") {
        await prisma.role.update({
          where: { id: adminRole.id },
          data: {
            permissions: { connect: permissionIds.map((id) => ({ id })) },
          },
        });
      }
    }

    let superAdminRole = await roleRepo.findByName("super_admin");
    if (!superAdminRole) {
      superAdminRole = await roleRepo.create({
        name: "super_admin",
        isPermanent: true,
        permissions: dbType === "mongoose" ? permissionIds : undefined,
      });

      if (dbType === "prisma") {
        await prisma.role.update({
          where: { id: superAdminRole.id },
          data: {
            permissions: { connect: permissionIds.map((id) => ({ id })) },
          },
        });
      }
    }

    let userRole = await roleRepo.findByName("user");
    if (!userRole) {
      userRole = await roleRepo.create({ name: "user", isPermanent: false });
    }
    console.log("✅ Roles ready");

    console.log("👨‍💼 Seeding admin user...");
    const adminEmail = "kamal659913@gmail.com";
    let adminUser = await userRepo.findByEmail(adminEmail);

    if (!adminUser) {
      adminUser = await userRepo.create({
        name: "Kamal Boruah",
        email: adminEmail,
        password: await bcrypt.hash("Test@12345", 10),
        roleId: (superAdminRole._id || superAdminRole.id).toString(),
        image: {
          original: { url: "", filename: "", mimetype: "", size: 0 },
          thumbnail: { url: "", filename: "", mimetype: "", size: 0 },
        },
        isActive: true,
        isDeleted: false,
      });
      console.log("✅ Super admin user created");
    } else {
      console.log("ℹ️ Admin user already exists");
    }

    console.log("📚 Seeding blog categories...");
    const categoryNames = [
      "Frontend",
      "Backend",
      "Full Stack",
      "System Design",
    ];
    for (const name of categoryNames) {
      const existing = await categoryRepo.findOne({ name });
      if (!existing) {
        await categoryRepo.create({
          name,
          description: `${name} related articles`,
          status: "ACTIVE",
          isDeleted: false,
        });
      }
    }
    console.log("✅ Categories synced");

    console.log("🎉 Seeding process completed successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seed();
