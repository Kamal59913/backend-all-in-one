import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Blog } from '../schemas/blog.schema';
import { IBlogRepository } from './blog.repository.interface';

@Injectable()
export class MongooseBlogRepository implements IBlogRepository {
  constructor(
    @InjectModel(Blog.name)
    private readonly blogModel: Model<Blog>,
  ) {}

  async create(data: any): Promise<Blog> {
    const { author, categories, ...rest } = data;

    // Mapping from agnostic/prisma-style input if needed
    const createData = {
      ...rest,
      authorId: author?.connect?.id || data.authorId,
      categoryIds:
        categories?.create?.map((c: any) => c.category?.connect?.id) ||
        data.categoryIds ||
        [],
    };

    return this.blogModel.create(createData);
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[Blog[], number]> {
    const { skip, take, where, orderBy, populate } = params;

    let query = this.blogModel.find(where || {});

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
      this.blogModel.countDocuments(where || {}).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    let query = this.blogModel.findById(id);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    let query = this.blogModel.findOne(where);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async update(id: string, data: any): Promise<any | null> {
    const { author, categories, ...rest } = data;

    const updateData: any = { ...rest };
    if (author?.connect?.id) updateData.authorId = author.connect.id;
    if (categories?.create) {
      updateData.categoryIds = categories.create.map(
        (c: any) => c.category?.connect?.id,
      );
    }

    return this.blogModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
  }

  async delete(id: string): Promise<any | null> {
    return this.blogModel.findByIdAndDelete(id).exec();
  }
}
