import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IBlogRepository } from './blog.repository.interface';

@Injectable()
export class PrismaBlogRepository implements IBlogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    const { authorId, categoryIds, ...rest } = data;
    return this.prisma.blog.create({
      data: {
        ...rest,
        author: { connect: { id: authorId } },
        categories: categoryIds
          ? {
              create: categoryIds.map((id: string) => ({
                category: { connect: { id } },
              })),
            }
          : undefined,
      },
      include: {
        categories: { include: { category: true } },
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

    const include: any = {};
    if (populate) {
      if (populate.includes('categoryIds'))
        include.categories = { include: { category: true } };
      if (populate.includes('authorId'))
        include.author = {
          select: { id: true, name: true, email: true },
        };
    }

    const [items, total] = await Promise.all([
      this.prisma.blog.findMany({
        skip,
        take,
        where,
        orderBy: orderBy || { createdAt: 'desc' },
        include: Object.keys(include).length ? include : undefined,
      }),
      this.prisma.blog.count({ where }),
    ]);

    // Normalize for consistency
    const normalizedItems = items.map((item) => ({
      ...item,
      categoryIds: (item as any).categories?.map((c: any) => c.category) || [],
      authorId: (item as any).author,
    }));

    return [normalizedItems, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    const include: any = {
      categories: { include: { category: true } },
      author: { select: { id: true, name: true, email: true } },
      comments: true,
      likes: true,
      _count: {
        select: { comments: true, likes: true, views: true },
      },
    };

    const item = await this.prisma.blog.findUnique({
      where: { id },
      include,
    });

    if (item) {
      return {
        ...item,
        categoryIds:
          (item as any).categories?.map((c: any) => c.category) || [],
        authorId: (item as any).author,
      };
    }
    return null;
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    const item = await this.prisma.blog.findFirst({
      where,
      include: {
        categories: { include: { category: true } },
        author: { select: { id: true, name: true, email: true } },
      },
    });

    if (item) {
      return {
        ...item,
        categoryIds:
          (item as any).categories?.map((c: any) => c.category) || [],
        authorId: (item as any).author,
      };
    }
    return null;
  }

  async update(id: string, data: any): Promise<any | null> {
    const { authorId, categoryIds, ...rest } = data;

    return this.prisma.blog.update({
      where: { id },
      data: {
        ...rest,
        author: authorId ? { connect: { id: authorId } } : undefined,
        categories: categoryIds
          ? {
              deleteMany: {},
              create: categoryIds.map((cid: string) => ({
                category: { connect: { id: cid } },
              })),
            }
          : undefined,
      },
      include: {
        categories: { include: { category: true } },
      },
    });
  }

  async delete(id: string): Promise<any | null> {
    return this.prisma.blog.delete({
      where: { id },
    });
  }
}
