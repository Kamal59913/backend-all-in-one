import { BlogCategoryModel } from "../../model/blog.category.model";
import { IBlogCategoryRepository } from "../interfaces/IFeatureRepositories";

export class MongooseBlogCategoryRepository implements IBlogCategoryRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;
    const filter = { ...(where || {}), isDeleted: false };

    let query = BlogCategoryModel.find(filter);

    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }

    if (orderBy) {
      query = query.sort(orderBy);
    }

    const [items, total] = await Promise.all([
      query
        .skip(skip || 0)
        .limit(take || 100)
        .exec(),
      BlogCategoryModel.countDocuments(filter).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    let query = BlogCategoryModel.findById(id);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    let query = BlogCategoryModel.findOne(where);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async create(data: any): Promise<any> {
    return BlogCategoryModel.create(data);
  }

  async update(id: string, data: any): Promise<any | null> {
    return BlogCategoryModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async delete(id: string): Promise<boolean> {
    const category = await BlogCategoryModel.findById(id);
    if (!category) return false;
    category.isDeleted = true;
    await category.save();
    return true;
  }
}
