import prisma from "../../config/prisma";
import { IBlogRepository } from "../interfaces/IFeatureRepositories";
import { BlogStatus } from "@prisma/client";

export class PrismaBlogRepository implements IBlogRepository {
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
      if (populate.includes("authorId")) include.author = true;
      if (populate.includes("categoryIds"))
        include.categories = { include: { category: true } };
    }

    const [items, total] = await Promise.all([
      prisma.blog.findMany({
        skip: skip || 0,
        take: take || 40,
        where: where || {},
        orderBy: orderBy || { createdAt: "desc" },
        include: Object.keys(include).length ? include : undefined,
      }),
      prisma.blog.count({ where: where || {} }),
    ]);

    const normalizedItems = items.map(this.normalizeBlog);
    return [normalizedItems, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    const include: any = {};
    if (populate) {
      if (populate.includes("authorId")) include.author = true;
      if (populate.includes("categoryIds"))
        include.categories = { include: { category: true } };
    }

    const item = await prisma.blog.findUnique({
      where: { id },
      include: Object.keys(include).length ? include : undefined,
    });

    return item ? this.normalizeBlog(item) : null;
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    const include: any = {};
    if (populate) {
      if (populate.includes("authorId")) include.author = true;
      if (populate.includes("categoryIds"))
        include.categories = { include: { category: true } };
    }

    const item = await prisma.blog.findFirst({
      where: where,
      include: Object.keys(include).length ? include : undefined,
    });

    return item ? this.normalizeBlog(item) : null;
  }

  private normalizeBlog(blog: any) {
    if (!blog) return null;
    const { author, categories, createdAt, updatedAt, ...rest } = blog;
    return {
      ...rest,
      authorId: author,
      categoryIds: categories?.map((c: any) => c.category) || [],
      created_at: createdAt,
      updated_at: updatedAt,
    };
  }

  async create(data: any): Promise<any> {
    const { categoryIds, ...rest } = data;

    return prisma.blog.create({
      data: {
        ...rest,
        categories: categoryIds
          ? {
              create: categoryIds.map((id: string) => ({
                category: { connect: { id } },
              })),
            }
          : undefined,
      },
    });
  }

  async update(id: string, data: any): Promise<any | null> {
    const { categoryIds, ...rest } = data;

    return prisma.blog.update({
      where: { id },
      data: {
        ...rest,
        categories: categoryIds
          ? {
              deleteMany: {},
              create: categoryIds.map((cid: string) => ({
                category: { connect: { id: cid } },
              })),
            }
          : undefined,
      },
    });
  }

  async delete(id: string): Promise<boolean> {
    await prisma.blog.delete({ where: { id } });
    return true;
  }

  async toggleStatus(id: string): Promise<any> {
    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) return null;

    const newStatus =
      blog.status === BlogStatus.PUBLISHED
        ? BlogStatus.DRAFT
        : BlogStatus.PUBLISHED;
    return prisma.blog.update({
      where: { id },
      data: { status: newStatus },
    });
  }
}
