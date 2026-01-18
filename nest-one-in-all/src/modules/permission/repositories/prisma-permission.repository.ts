import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IPermissionRepository } from './permission.repository.interface';

@Injectable()
export class PrismaPermissionRepository implements IPermissionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    return this.prisma.permission.create({
      data,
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
      this.prisma.permission.findMany({
        skip,
        take,
        where,
        orderBy: orderBy || { name: 'asc' },
      }),
      this.prisma.permission.count({ where }),
    ]);

    return [items, total];
  }

  async findById(id: string): Promise<any | null> {
    return this.prisma.permission.findUnique({
      where: { id },
    });
  }

  async findOne(where: any): Promise<any | null> {
    return this.prisma.permission.findFirst({
      where,
    });
  }

  async findByName(name: string): Promise<any | null> {
    return this.prisma.permission.findUnique({
      where: { name },
    });
  }

  async findByIds(ids: string[]): Promise<any[]> {
    return this.prisma.permission.findMany({
      where: { id: { in: ids } },
    });
  }

  async update(id: string, data: any): Promise<any | null> {
    return this.prisma.permission.update({
      where: { id },
      data,
    });
  }

  async remove(id: string): Promise<any | null> {
    return this.prisma.permission.delete({ where: { id } });
  }

  async softDelete(id: string): Promise<any | null> {
    return this.prisma.permission.delete({ where: { id } });
  }
}
