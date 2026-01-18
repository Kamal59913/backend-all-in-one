import prisma from "../../config/prisma";
import { IBlogCategoryRepository } from "../interfaces/IFeatureRepositories";

export class PrismaBlogCategoryRepository implements IBlogCategoryRepository {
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
    if (populate && populate.includes("parentCategoryId")) {
      include.parentCategory = true;
    }

    const [items, total] = await Promise.all([
      prisma.blogCategory.findMany({
        skip: skip || 0,
        take: take || 100,
        where: filter,
        orderBy: orderBy || { name: "asc" },
        include: Object.keys(include).length ? include : undefined,
      }),
      prisma.blogCategory.count({ where: filter }),
    ]);

    const normalizedItems = items.map(this.normalizeCategory);
    return [normalizedItems, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    const include: any = {};
    if (populate && populate.includes("parentCategoryId")) {
      include.parentCategory = true;
    }

    const item = await prisma.blogCategory.findUnique({
      where: { id },
      include: Object.keys(include).length ? include : undefined,
    });

    return item ? this.normalizeCategory(item) : null;
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    const include: any = {};
    if (populate && populate.includes("parentCategoryId")) {
      include.parentCategory = true;
    }

    const item = await prisma.blogCategory.findFirst({
      where: where,
      include: Object.keys(include).length ? include : undefined,
    });

    return item ? this.normalizeCategory(item) : null;
  }

  private normalizeCategory(cat: any) {
    if (!cat) return null;
    const { parentCategory, createdAt, updatedAt, ...rest } = cat;
    return {
      ...rest,
      parentCategoryId: parentCategory,
      created_at: createdAt,
      updated_at: updatedAt,
    };
  }

  async create(data: any): Promise<any> {
    return prisma.blogCategory.create({ data });
  }

  async update(id: string, data: any): Promise<any | null> {
    return prisma.blogCategory.update({
      where: { id },
      data: data,
    });
  }

  async delete(id: string): Promise<boolean> {
    await prisma.blogCategory.update({
      where: { id },
      data: { isDeleted: true },
    });
    return true;
  }
}
