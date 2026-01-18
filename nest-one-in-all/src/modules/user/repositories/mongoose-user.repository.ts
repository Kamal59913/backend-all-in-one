import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema';
import { IUserRepository } from './user.repository.interface';

@Injectable()
export class MongooseUserRepository implements IUserRepository {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  async create(data: any): Promise<User> {
    return this.userModel.create(data);
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }): Promise<[User[], number]> {
    const { skip, take, where, orderBy } = params;
    const filter = { ...(where || {}), isDeleted: false };
    const [items, total] = await Promise.all([
      this.userModel
        .find(filter)
        .sort(orderBy || { created_at: 'desc' })
        .skip(skip || 0)
        .limit(take || 10)
        .populate('roleId')
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    return [items, total];
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel
      .findOne({ _id: id, isDeleted: false })
      .populate('roleId')
      .exec();
  }

  async findOne(where: any): Promise<User | null> {
    return this.userModel
      .findOne({ ...where, isDeleted: false })
      .populate('roleId')
      .exec();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel
      .findOne({ email, isDeleted: false })
      .populate('roleId')
      .exec();
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userModel.findOne({ name: username, isDeleted: false }).exec();
  }

  async findByResetToken(token: string): Promise<User | null> {
    return this.userModel
      .findOne({ resetPasswordToken: token, isDeleted: false })
      .exec();
  }

  async update(id: string, data: any): Promise<any | null> {
    return this.userModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async updateProfileImage(
    userId: string,
    imageMetadata: any,
  ): Promise<any | null> {
    return this.userModel
      .findByIdAndUpdate(userId, { image: imageMetadata }, { new: true })
      .exec();
  }

  async updateOtp(
    userId: string,
    otpData: { code: string | null; expires: Date | null },
  ): Promise<any | null> {
    return this.userModel
      .findByIdAndUpdate(
        userId,
        {
          resetOtpCode: otpData.code,
          resetOtpExpires: otpData.expires,
        },
        { new: true },
      )
      .exec();
  }

  async updateResetToken(
    userId: string,
    tokenData: { token: string | null; expires: Date | null },
  ): Promise<any | null> {
    return this.userModel
      .findByIdAndUpdate(
        userId,
        {
          resetPasswordToken: tokenData.token,
          resetPasswordExpires: tokenData.expires,
        },
        { new: true },
      )
      .exec();
  }

  async activateAccount(userId: string): Promise<any | null> {
    return this.userModel
      .findByIdAndUpdate(userId, { isActive: true }, { new: true })
      .exec();
  }

  async remove(id: string): Promise<any | null> {
    return this.userModel
      .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
      .exec();
  }

  async softDelete(id: string): Promise<any | null> {
    return this.userModel
      .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
      .exec();
  }
}
