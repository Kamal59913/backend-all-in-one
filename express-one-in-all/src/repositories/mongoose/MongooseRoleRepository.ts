import RoleModel from "../../model/role.model";
import { IRoleRepository } from "../interfaces/ISecurityRepositories";

export class MongooseRoleRepository implements IRoleRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;
    let query = RoleModel.find(where || {});
    if (populate) populate.forEach((p) => (query = query.populate(p)));
    if (orderBy) query = query.sort(orderBy);

    const [items, total] = await Promise.all([
      query
        .skip(skip || 0)
        .limit(take || 10)
        .exec(),
      RoleModel.countDocuments(where || {}).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    let query = RoleModel.findById(id);
    if (populate) populate.forEach((p) => (query = query.populate(p)));
    return query.exec();
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    let query = RoleModel.findOne(where);
    if (populate) populate.forEach((p) => (query = query.populate(p)));
    return query.exec();
  }

  async findByName(name: string): Promise<any | null> {
    return RoleModel.findOne({ name }).exec();
  }

  async create(data: any): Promise<any> {
    return RoleModel.create(data);
  }

  async update(id: string, data: any): Promise<any | null> {
    return RoleModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async delete(id: string): Promise<boolean> {
    const result = await RoleModel.findByIdAndDelete(id).exec();
    return !!result;
  }
}
