import { BlogModel } from "../../model/blog.model";
import { IBlogRepository } from "../interfaces/IFeatureRepositories";
import { Status } from "../../model/types/blog.model.type";

export class MongooseBlogRepository implements IBlogRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;
    let query = BlogModel.find(where || {});

    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }

    if (orderBy) {
      query = query.sort(orderBy);
    }

    const [items, total] = await Promise.all([
      query
        .skip(skip || 0)
        .limit(take || 10)
        .exec(),
      BlogModel.countDocuments(where || {}).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    let query = BlogModel.findById(id);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    let query = BlogModel.findOne(where);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async create(data: any): Promise<any> {
    return BlogModel.create(data);
  }

  async update(id: string, data: any): Promise<any | null> {
    return BlogModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async delete(id: string): Promise<boolean> {
    const result = await BlogModel.findByIdAndDelete(id).exec();
    return !!result;
  }

  async toggleStatus(id: string): Promise<any> {
    const blog = await BlogModel.findById(id);
    if (!blog) return null;
    blog.status =
      blog.status === Status.ACTIVE ? Status.INACTIVE : Status.ACTIVE;
    return blog.save();
  }
}
