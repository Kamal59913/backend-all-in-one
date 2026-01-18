import UserModel from "../../model/user.model";
import { IUserRepository } from "../interfaces/IUserRepository";
import {
  lookupRole,
  matchActiveUsers,
  unwindRole,
} from "../../controller/utils/aggregationStages";

export class MongooseUserRepository implements IUserRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy, populate } = params;
    let query = UserModel.find({ ...(where || {}), isDeleted: false });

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
      UserModel.countDocuments({ ...(where || {}), isDeleted: false }).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string, populate?: string[]): Promise<any | null> {
    let query = UserModel.findOne({ _id: id, isDeleted: false });
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async findOne(where: any, populate?: string[]): Promise<any | null> {
    let query = UserModel.findOne(where);
    if (populate) {
      populate.forEach((p) => (query = query.populate(p)));
    }
    return query.exec();
  }

  async findByEmail(email: string): Promise<any | null> {
    return UserModel.findOne({ email, isDeleted: false })
      .populate("roleId")
      .exec();
  }

  async findByEmailWithRole(email: string): Promise<any | null> {
    const result = await UserModel.aggregate([
      { $match: { email: email.toLowerCase() } },
      matchActiveUsers(),
      lookupRole(),
      unwindRole(),
    ]);
    return result[0] || null;
  }

  async create(data: any): Promise<any> {
    return UserModel.create(data);
  }

  async update(id: string, data: any): Promise<any | null> {
    return UserModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async delete(id: string): Promise<boolean> {
    const user = await UserModel.findById(id);
    if (!user) return false;
    user.isDeleted = true;
    await user.save();
    return true;
  }
}
