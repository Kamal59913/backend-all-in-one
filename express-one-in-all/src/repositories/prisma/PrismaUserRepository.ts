import prisma from "../../config/prisma";
import { IUserRepository } from "../interfaces/IUserRepository";

export class PrismaUserRepository implements IUserRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;
    const filter = { ...(where || {}), isDeleted: false };

    const include: any = {};
    if (populate && populate.includes("roleId")) {
      include.role = { include: { permissions: true } };
    }

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        skip: skip || 0,
        take: take || 10,
        where: filter,
        orderBy: orderBy || { createdAt: "desc" },
        include: Object.keys(include).length ? include : undefined,
      }),
      prisma.user.count({ where: filter }),
    ]);

    const normalizedItems = items.map(this.normalizeUser);
    return [normalizedItems, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    const include: any = {};
    if (populate && populate.includes("roleId")) {
      include.role = { include: { permissions: true } };
    }

    const user = await prisma.user.findFirst({
      where: { id, isDeleted: false },
      include: Object.keys(include).length ? include : undefined,
    });

    return user ? this.normalizeUser(user) : null;
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    const include: any = {};
    if (populate && populate.includes("roleId")) {
      include.role = { include: { permissions: true } };
    }

    const user = await prisma.user.findFirst({
      where: where,
      include: Object.keys(include).length ? include : undefined,
    });

    return user ? this.normalizeUser(user) : null;
  }

  async findByEmail(email: string): Promise<any | null> {
    const user = await prisma.user.findFirst({
      where: { email: email.toLowerCase(), isDeleted: false },
      include: { role: { include: { permissions: true } } },
    });

    return user ? this.normalizeUser(user) : null;
  }

  async findByEmailWithRole(email: string): Promise<any | null> {
    const user = await prisma.user.findFirst({
      where: { email: email.toLowerCase(), isDeleted: false, isActive: true },
      include: { role: { include: { permissions: true } } },
    });

    return user ? this.normalizeUser(user) : null;
  }

  private normalizeUser(user: any) {
    if (!user) return null;
    const { role, createdAt, updatedAt, ...rest } = user;
    return {
      ...rest,
      roleId: role, // Map back to roleId for Express compatibility
      created_at: createdAt,
      updated_at: updatedAt,
    };
  }

  async create(data: any): Promise<any> {
    return prisma.user.create({ data });
  }

  async update(id: string, data: any): Promise<any | null> {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<boolean> {
    await prisma.user.update({
      where: { id },
      data: { isDeleted: true },
    });
    return true;
  }
}
