import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IBlogCategoryRepository } from './blog-category.repository.interface';

@Injectable()
export class PrismaBlogCategoryRepository implements IBlogCategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    const { parentCategoryId, ...rest } = data;
    return this.prisma.blogCategory.create({
      data: {
        ...rest,
        parentCategory: parentCategoryId
          ? { connect: { id: parentCategoryId } }
          : undefined,
      },
    });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;
    const filter = { ...(where || {}), isDeleted: false };

    const include: any = {
      _count: { select: { blogs: true } },
    };
    if (populate && populate.includes('parentCategoryId')) {
      include.parentCategory = true;
    }

    const [items, total] = await Promise.all([
      this.prisma.blogCategory.findMany({
        skip,
        take,
        where: filter,
        orderBy: orderBy || { name: 'asc' },
        include,
      }),
      this.prisma.blogCategory.count({ where: filter }),
    ]);

    // Normalize
    const normalizedItems = items.map((item) => ({
      ...item,
      parentCategoryId: (item as any).parentCategory,
    }));

    return [normalizedItems, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    const include: any = {
      childCategories: true,
    };
    if (populate && populate.includes('parentCategoryId')) {
      include.parentCategory = true;
    }

    const item = await this.prisma.blogCategory.findUnique({
      where: { id },
      include,
    });

    if (item) {
      return {
        ...item,
        parentCategoryId: (item as any).parentCategory,
      };
    }
    return null;
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    const item = await this.prisma.blogCategory.findFirst({
      where,
      include: {
        parentCategory: true,
      },
    });

    if (item) {
      return {
        ...item,
        parentCategoryId: (item as any).parentCategory,
      };
    }
    return null;
  }

  async update(id: string, data: any): Promise<any | null> {
    const { parentCategoryId, ...rest } = data;
    return this.prisma.blogCategory.update({
      where: { id },
      data: {
        ...rest,
        parentCategory: parentCategoryId
          ? { connect: { id: parentCategoryId } }
          : undefined,
      },
    });
  }

  async softDelete(id: string): Promise<any | null> {
    return this.prisma.blogCategory.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  async delete(id: string): Promise<any | null> {
    return this.prisma.blogCategory.delete({
      where: { id },
    });
  }

  async findByName(name: string): Promise<any | null> {
    return this.prisma.blogCategory.findUnique({
      where: { name },
    });
  }
}
