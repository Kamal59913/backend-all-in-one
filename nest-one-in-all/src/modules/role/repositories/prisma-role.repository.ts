import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IRoleRepository } from './role.repository.interface';

@Injectable()
export class PrismaRoleRepository implements IRoleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    const { permissionIds, ...rest } = data;
    return this.prisma.role.create({
      data: {
        ...rest,
        permissions: permissionIds
          ? {
              connect: permissionIds.map((id: string) => ({ id })),
            }
          : undefined,
      },
      include: { permissions: true },
    });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy } = params;
    const [items, total] = await Promise.all([
      this.prisma.role.findMany({
        skip,
        take,
        where,
        orderBy: orderBy || { createdAt: 'desc' },
        include: { permissions: true },
      }),
      this.prisma.role.count({ where }),
    ]);

    return [items, total];
  }

  async findById(id: string): Promise<any | null> {
    return this.prisma.role.findUnique({
      where: { id },
      include: {
        permissions: true,
      },
    });
  }

  async findOne(where: any): Promise<any | null> {
    return this.prisma.role.findFirst({
      where,
      include: {
        permissions: true,
      },
    });
  }

  async findByName(name: string): Promise<any | null> {
    return this.prisma.role.findUnique({
      where: { name },
      include: { permissions: true },
    });
  }

  async update(id: string, data: any): Promise<any | null> {
    const { permissionIds, ...rest } = data;
    return this.prisma.role.update({
      where: { id },
      data: {
        ...rest,
        permissions: permissionIds
          ? {
              set: permissionIds.map((id: string) => ({ id })),
            }
          : undefined,
      },
      include: { permissions: true },
    });
  }

  async assignPermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<any | null> {
    return this.prisma.role.update({
      where: { id: roleId },
      data: {
        permissions: {
          set: permissionIds.map((id: string) => ({ id })),
        },
      },
      include: { permissions: true },
    });
  }

  async remove(id: string): Promise<any | null> {
    return this.prisma.role.delete({ where: { id } });
  }

  async softDelete(id: string): Promise<any | null> {
    // Roles usually don't have soft delete, but we can implement if needed
    return this.prisma.role.delete({ where: { id } });
  }
}
