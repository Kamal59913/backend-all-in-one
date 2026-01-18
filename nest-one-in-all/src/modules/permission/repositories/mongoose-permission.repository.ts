import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Permission } from '../schemas/permission.schema';
import { IPermissionRepository } from './permission.repository.interface';

@Injectable()
export class MongoosePermissionRepository implements IPermissionRepository {
  constructor(
    @InjectModel(Permission.name)
    private readonly permissionModel: Model<Permission>,
  ) {}

  async create(data: any): Promise<Permission> {
    return this.permissionModel.create(data);
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }): Promise<[Permission[], number]> {
    const { skip, take, where, orderBy } = params;
    const [items, total] = await Promise.all([
      this.permissionModel
        .find(where || {})
        .sort(orderBy || { name: 'asc' })
        .skip(skip || 0)
        .limit(take || 100)
        .exec(),
      this.permissionModel.countDocuments(where || {}).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string): Promise<Permission | null> {
    return this.permissionModel.findById(id).exec();
  }

  async findOne(where: any): Promise<Permission | null> {
    return this.permissionModel.findOne(where).exec();
  }

  async findByName(name: string): Promise<Permission | null> {
    return this.permissionModel.findOne({ name }).exec();
  }

  async findByIds(ids: string[]): Promise<Permission[]> {
    return this.permissionModel.find({ _id: { $in: ids } }).exec();
  }

  async update(id: string, data: any): Promise<any | null> {
    return this.permissionModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
  }

  async remove(id: string): Promise<any | null> {
    return this.permissionModel.findByIdAndDelete(id).exec();
  }

  async softDelete(id: string): Promise<any | null> {
    return this.permissionModel
      .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
      .exec();
  }
}
