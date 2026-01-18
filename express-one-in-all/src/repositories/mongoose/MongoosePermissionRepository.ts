import PermissionModel from "../../model/permission.model";
import { IPermissionRepository } from "../interfaces/ISecurityRepositories";

export class MongoosePermissionRepository implements IPermissionRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;
    let query = PermissionModel.find(where || {});
    if (populate) populate.forEach((p) => (query = query.populate(p)));
    if (orderBy) query = query.sort(orderBy);

    const [items, total] = await Promise.all([
      query
        .skip(skip || 0)
        .limit(take || 100)
        .exec(),
      PermissionModel.countDocuments(where || {}).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    let query = PermissionModel.findById(id);
    if (populate) populate.forEach((p) => (query = query.populate(p)));
    return query.exec();
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    let query = PermissionModel.findOne(where);
    if (populate) populate.forEach((p) => (query = query.populate(p)));
    return query.exec();
  }

  async findByName(name: string): Promise<any | null> {
    return PermissionModel.findOne({ name }).exec();
  }

  async create(data: any): Promise<any> {
    return PermissionModel.create(data);
  }

  async update(id: string, data: any): Promise<any | null> {
    return PermissionModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async delete(id: string): Promise<boolean> {
    const result = await PermissionModel.findByIdAndDelete(id).exec();
    return !!result;
  }
}
