import { Injectable, Inject } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { IUserRepository } from '../user/repositories/user.repository.interface';
import { USER_REPOSITORY } from '../../common/constants/repository.constants';

@Injectable()
export class OtpService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async generateOtp(userId: string): Promise<string> {
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await this.userRepository.updateOtp(userId, {
      code: hashedOtp,
      expires: expires,
    });

    return otp;
  }

  async verifyOtp(userId: string, otp: string): Promise<boolean> {
    const user = await this.userRepository.findById(userId);

    if (!user || !user.resetOtpCode || !user.resetOtpExpires) {
      return false;
    }

    if (user.resetOtpExpires < new Date()) {
      return false;
    }

    return bcrypt.compare(otp, user.resetOtpCode);
  }

  async clearOtp(userId: string): Promise<void> {
    await this.userRepository.updateOtp(userId, {
      code: null,
      expires: null,
    });
  }
}
