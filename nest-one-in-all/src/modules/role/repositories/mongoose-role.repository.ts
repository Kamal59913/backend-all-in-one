import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role } from '../schemas/role.schema';
import { IRoleRepository } from './role.repository.interface';

@Injectable()
export class MongooseRoleRepository implements IRoleRepository {
  constructor(
    @InjectModel(Role.name)
    private readonly roleModel: Model<Role>,
  ) {}

  async create(data: any): Promise<Role> {
    return this.roleModel.create(data);
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }): Promise<[Role[], number]> {
    const { skip, take, where, orderBy } = params;
    const [items, total] = await Promise.all([
      this.roleModel
        .find(where || {})
        .sort(orderBy || { createdAt: 'desc' })
        .skip(skip || 0)
        .limit(take || 10)
        .populate('permissions')
        .exec(),
      this.roleModel.countDocuments(where || {}).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string): Promise<Role | null> {
    return this.roleModel.findById(id).populate('permissions').exec();
  }

  async findOne(where: any): Promise<Role | null> {
    return this.roleModel.findOne(where).populate('permissions').exec();
  }

  async findByName(name: string): Promise<Role | null> {
    return this.roleModel.findOne({ name }).populate('permissions').exec();
  }

  async update(id: string, data: any): Promise<any | null> {
    return this.roleModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async assignPermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<any | null> {
    return this.roleModel
      .findByIdAndUpdate(roleId, { permissions: permissionIds }, { new: true })
      .exec();
  }

  async remove(id: string): Promise<any | null> {
    return this.roleModel.findByIdAndDelete(id).exec();
  }

  async softDelete(id: string): Promise<any | null> {
    return this.roleModel
      .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
      .exec();
  }
}
