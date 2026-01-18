import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BlogCategory } from '../schemas/blog-category.schema';
import { IBlogCategoryRepository } from './blog-category.repository.interface';

@Injectable()
export class MongooseBlogCategoryRepository implements IBlogCategoryRepository {
  constructor(
    @InjectModel(BlogCategory.name)
    private readonly categoryModel: Model<BlogCategory>,
  ) {}

  async create(data: any): Promise<BlogCategory> {
    const { parentCategoryId, ...rest } = data;
    const createData = {
      ...rest,
      parentCategoryId: data.parentCategory?.connect?.id || parentCategoryId,
    };
    return this.categoryModel.create(createData);
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[BlogCategory[], number]> {
    const { skip, take, where, orderBy, populate } = params;
    const filter = { ...(where || {}), isDeleted: false };

    let query = this.categoryModel.find(filter);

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
      this.categoryModel.countDocuments(filter).exec(),
    ]);

    return [items, total];
  }

  async findById(
    id: string,
    populate?: string[],
  ): Promise<BlogCategory | null> {
    let query = this.categoryModel.findById(id);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async findOne(where: any, populate?: string[]): Promise<BlogCategory | null> {
    let query = this.categoryModel.findOne(where);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async update(id: string, data: any): Promise<any | null> {
    const { parentCategoryId, ...rest } = data;
    const updateData = {
      ...rest,
      parentCategoryId: data.parentCategory?.connect?.id || parentCategoryId,
    };
    return this.categoryModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
  }

  async delete(id: string): Promise<any | null> {
    return this.categoryModel.findByIdAndDelete(id).exec();
  }

  async softDelete(id: string): Promise<any | null> {
    return this.categoryModel
      .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
      .exec();
  }

  async findByName(name: string): Promise<BlogCategory | null> {
    return this.categoryModel.findOne({ name }).exec();
  }
}
