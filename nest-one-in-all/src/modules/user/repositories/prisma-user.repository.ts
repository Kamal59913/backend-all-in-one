import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IUserRepository } from './user.repository.interface';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    const { roleId, ...rest } = data;
    return this.prisma.user
      .create({
        data: {
          ...rest,
          role: roleId ? { connect: { id: roleId } } : undefined,
        },
        include: { role: { include: { permissions: true } } },
      })
      .then(this.normalizeUser);
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }): Promise<[any[], number]> {
    const { skip, take, where, orderBy } = params;
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take,
        where: { ...where, isDeleted: false },
        orderBy: orderBy || { createdAt: 'desc' },
        include: { role: { include: { permissions: true } } },
      }),
      this.prisma.user.count({ where: { ...where, isDeleted: false } }),
    ]);

    return [items.map(this.normalizeUser), total];
  }

  async findById(id: string): Promise<any | null> {
    const user = await this.prisma.user.findFirst({
      where: { id, isDeleted: false },
      include: { role: { include: { permissions: true } } },
    });
    return user ? this.normalizeUser(user) : null;
  }

  async findOne(where: any): Promise<any | null> {
    const user = await this.prisma.user.findFirst({
      where: { ...where, isDeleted: false },
      include: { role: { include: { permissions: true } } },
    });
    return user ? this.normalizeUser(user) : null;
  }

  async findByEmail(email: string): Promise<any | null> {
    const user = await this.prisma.user.findFirst({
      where: { email, isDeleted: false },
      include: { role: { include: { permissions: true } } },
    });
    return user ? this.normalizeUser(user) : null;
  }

  async findByUsername(username: string): Promise<any | null> {
    const user = await this.prisma.user.findFirst({
      where: { name: username, isDeleted: false },
      include: { role: true },
    });
    return user ? this.normalizeUser(user) : null;
  }

  async findByResetToken(token: string): Promise<any | null> {
    const user = await this.prisma.user.findFirst({
      where: { resetPasswordToken: token, isDeleted: false },
      include: { role: true },
    });
    return user ? this.normalizeUser(user) : null;
  }

  async update(id: string, data: any): Promise<any | null> {
    const { roleId, ...rest } = data;
    return this.prisma.user
      .update({
        where: { id },
        data: {
          ...rest,
          role: roleId ? { connect: { id: roleId } } : undefined,
        },
        include: { role: { include: { permissions: true } } },
      })
      .then(this.normalizeUser);
  }

  async updateProfileImage(userId: string, image: any): Promise<any | null> {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: { image },
      })
      .then(this.normalizeUser);
  }

  async updateOtp(
    userId: string,
    otpData: { code: string | null; expires: Date | null },
  ): Promise<any | null> {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: {
          resetOtpCode: otpData.code,
          resetOtpExpires: otpData.expires,
        },
      })
      .then(this.normalizeUser);
  }

  async updateResetToken(
    userId: string,
    tokenData: { token: string | null; expires: Date | null },
  ): Promise<any | null> {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: {
          resetPasswordToken: tokenData.token,
          resetPasswordExpires: tokenData.expires,
        },
      })
      .then(this.normalizeUser);
  }

  async activateAccount(userId: string): Promise<any | null> {
    return this.prisma.user
      .update({
        where: { id: userId },
        data: { isActive: true },
      })
      .then(this.normalizeUser);
  }

  async remove(id: string): Promise<any | null> {
    return this.prisma.user.delete({ where: { id } });
  }

  async softDelete(id: string): Promise<any | null> {
    return this.prisma.user
      .update({
        where: { id },
        data: { isDeleted: true, isActive: false },
      })
      .then(this.normalizeUser);
  }

  private normalizeUser(user: any) {
    if (!user) return null;
    const { role, ...rest } = user;
    return {
      ...rest,
      roleId: role,
    };
  }
}
