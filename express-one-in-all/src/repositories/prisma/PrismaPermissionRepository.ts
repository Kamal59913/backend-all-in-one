import prisma from "../../config/prisma";
import { IPermissionRepository } from "../interfaces/ISecurityRepositories";

export class PrismaPermissionRepository implements IPermissionRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;

    const [items, total] = await Promise.all([
      prisma.permission.findMany({
        skip: skip || 0,
        take: take || 100,
        where: where || {},
        orderBy: orderBy || { createdAt: "desc" },
      }),
      prisma.permission.count({ where: where || {} }),
    ]);

    return [items, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    return prisma.permission.findUnique({
      where: { id },
    });
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    return prisma.permission.findFirst({
      where,
    });
  }

  async findByName(name: string): Promise<any | null> {
    return prisma.permission.findUnique({ where: { name } });
  }

  async create(data: any): Promise<any> {
    return prisma.permission.create({ data });
  }

  async update(id: string, data: any): Promise<any | null> {
    return prisma.permission.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<boolean> {
    await prisma.permission.delete({ where: { id } });
    return true;
  }
}
