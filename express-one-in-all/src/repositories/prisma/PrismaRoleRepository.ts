import prisma from "../../config/prisma";
import { IRoleRepository } from "../interfaces/ISecurityRepositories";

export class PrismaRoleRepository implements IRoleRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;

    const include: any = {};
    if (populate && populate.includes("permissions")) {
      include.permissions = true;
    }

    const [items, total] = await Promise.all([
      prisma.role.findMany({
        skip: skip || 0,
        take: take || 10,
        where: where || {},
        orderBy: orderBy || { createdAt: "desc" },
        include: Object.keys(include).length ? include : undefined,
      }),
      prisma.role.count({ where: where || {} }),
    ]);

    return [items, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    const include: any = {};
    if (populate && populate.includes("permissions")) {
      include.permissions = true;
    }

    return prisma.role.findUnique({
      where: { id },
      include: Object.keys(include).length ? include : undefined,
    });
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    const include: any = {};
    if (populate && populate.includes("permissions")) {
      include.permissions = true;
    }

    return prisma.role.findFirst({
      where,
      include: Object.keys(include).length ? include : undefined,
    });
  }

  async findByName(name: string): Promise<any | null> {
    return prisma.role.findUnique({ where: { name } });
  }

  async create(data: any): Promise<any> {
    return prisma.role.create({ data });
  }

  async update(id: string, data: any): Promise<any | null> {
    return prisma.role.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<boolean> {
    await prisma.role.delete({ where: { id } });
    return true;
  }
}
