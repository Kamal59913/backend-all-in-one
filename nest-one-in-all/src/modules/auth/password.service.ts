import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { MailTriggerService } from 'src/mail/mail-trigger.service';
import { IUserRepository } from '../user/repositories/user.repository.interface';
import { USER_REPOSITORY } from '../../common/constants/repository.constants';
import { OtpService } from './otp.service';
import {
  UpdatePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ResetPasswordOtpDto,
  VerifyOtpDto,
  GenericAuthResponseDto,
} from './dto/auth.dto';

@Injectable()
export class PasswordService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly otpService: OtpService,
    private readonly mailTriggerService: MailTriggerService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async updatePassword(
    userId: string,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<GenericAuthResponseDto> {
    const { oldPassword, newPassword } = updatePasswordDto;
    const user = await this.userRepository.findById(userId);

    if (!user) throw new NotFoundException('User not found');

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) throw new BadRequestException('Invalid old password');

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepository.update(userId, { password: hashedPassword });

    return { message: 'Password updated successfully' };
  }

  async forgotPassword(
    forgotDto: ForgotPasswordDto,
  ): Promise<GenericAuthResponseDto> {
    const { email } = forgotDto;
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      return { message: 'If that email exists, a reset link has been sent.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600 * 1000); // 1 hour

    await this.userRepository.updateResetToken(user.id, {
      token: token,
      expires: expires,
    });

    const resetUrl = `${this.configService.get('WEB_URL')}/reset-password?token=${token}`;

    await this.mailTriggerService.trigger('forgot-password', {
      to: email,
      context: { name: user.name, resetUrl },
    });

    return { message: 'If that email exists, a reset link has been sent.' };
  }

  async forgotPasswordOtp(
    forgotDto: ForgotPasswordDto,
  ): Promise<GenericAuthResponseDto> {
    const { email } = forgotDto;
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      return { message: 'If that email exists, a reset code has been sent.' };
    }

    const otp = await this.otpService.generateOtp(user.id);

    await this.mailTriggerService.trigger('forgot-password-otp', {
      to: email,
      context: { name: user.name, otp },
    });

    return { message: 'If that email exists, a reset code has been sent.' };
  }

  async verifyOtp(verifyDto: VerifyOtpDto): Promise<any> {
    const { email, otp } = verifyDto;
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isValid = await this.otpService.verifyOtp(user.id, otp);
    if (!isValid) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const resetToken = this.jwtService.sign(
      {
        id: user.id,
        email: user.email,
        purpose: 'password_reset',
        handshake: user.resetOtpCode,
      },
      { secret: this.configService.get('JWT_SECRET'), expiresIn: '10m' },
    );

    return {
      message: 'OTP verified successfully',
      resetToken,
    };
  }

  async resetPassword(
    resetDto: ResetPasswordDto,
  ): Promise<GenericAuthResponseDto> {
    const { token, newPassword } = resetDto;

    const user = await this.userRepository.findByResetToken(token);

    if (!user) throw new BadRequestException('Invalid or expired token');

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepository.updateResetToken(user.id, {
      token: null,
      expires: null,
    });
    await this.userRepository.update(user.id, { password: hashedPassword });

    return { message: 'Password reset successful' };
  }

  async resetPasswordOtp(
    resetDto: ResetPasswordOtpDto,
  ): Promise<GenericAuthResponseDto> {
    const { email, otp, newPassword } = resetDto;

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new BadRequestException('Invalid request');
    }

    const isValid = await this.otpService.verifyOtp(user.id, otp);
    if (!isValid) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.otpService.clearOtp(user.id);
    await this.userRepository.update(user.id, { password: hashedPassword });

    return { message: 'Password reset successful' };
  }
}
