import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { MailTriggerService } from 'src/mail/mail-trigger.service';
import { IUserRepository } from '../user/repositories/user.repository.interface';
import { IRoleRepository } from '../role/repositories/role.repository.interface';
import {
  USER_REPOSITORY,
  ROLE_REPOSITORY,
} from '../../common/constants/repository.constants';
import { SignupDto, VerifySignupOtpDto, AuthResponseDto } from './dto/auth.dto';
import { OtpService } from './otp.service';
import { AuthService } from './auth.service';

@Injectable()
export class RegistrationService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailTriggerService: MailTriggerService,
    private readonly otpService: OtpService,
    private readonly authService: AuthService,
  ) {}

  async signupTokenBased(signupDto: SignupDto): Promise<any> {
    const { name, email, password, phone, dateOfBirth, roleId, image } =
      signupDto;
    const normalizedEmail = email.toLowerCase();

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let userRoleId: string;
    if (roleId) {
      userRoleId = roleId;
    } else {
      const userRole = await this.roleRepository.findByName('user');
      if (userRole) {
        userRoleId = userRole.id;
      } else {
        const newRole = await this.roleRepository.create({
          name: 'user',
          isPermanent: false,
        });
        userRoleId = newRole.id;
      }
    }

    const newUser = await this.userRepository.create({
      ...signupDto,
      email: normalizedEmail,
      password: hashedPassword,
      isActive: false,
      roleId: userRoleId,
    });

    const activationToken = this.jwtService.sign(
      { id: newUser.id, type: 'signup_activation' },
      { secret: this.configService.get('JWT_SECRET'), expiresIn: '24h' },
    );

    const verificationUrl = `${this.configService.get('WEB_URL') || 'http://localhost:3000'}/complete-signup?token=${activationToken}`;

    await this.mailTriggerService.trigger('user:signup', {
      to: normalizedEmail,
      context: { name: newUser.name, ctaUrl: verificationUrl },
    });

    return {
      message: 'Signup initiated. Please check your email to complete signup.',
      verificationUrl,
    };
  }

  async completeSignup(token: string): Promise<AuthResponseDto> {
    if (!token) throw new BadRequestException('Token is required');

    let decoded;
    try {
      decoded = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_SECRET'),
      });
    } catch (e) {
      throw new BadRequestException('Invalid or expired token');
    }

    if (decoded.type !== 'signup_activation') {
      throw new BadRequestException('Invalid token type');
    }

    const user = await this.userRepository.findById(decoded.id);

    if (!user) throw new NotFoundException('User not found');
    if (user.isActive) throw new BadRequestException('User already active');

    const updatedUser = await this.userRepository.activateAccount(user.id);

    const authToken = this.authService.generateToken(updatedUser.id, 'user');

    return this.authService.buildAuthResponse(
      updatedUser,
      authToken,
      'Signup completed successfully',
    );
  }

  async signupOtpBased(signupDto: SignupDto): Promise<any> {
    const { name, email, password, phone, dateOfBirth, roleId, image } =
      signupDto;
    const normalizedEmail = email.toLowerCase();

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let userRoleId: string;
    if (roleId) {
      userRoleId = roleId;
    } else {
      const userRole = await this.roleRepository.findByName('user');
      if (userRole) {
        userRoleId = userRole.id;
      } else {
        const newRole = await this.roleRepository.create({
          name: 'user',
          isPermanent: false,
        });
        userRoleId = newRole.id;
      }
    }

    const newUser = await this.userRepository.create({
      ...signupDto,
      email: normalizedEmail,
      password: hashedPassword,
      isActive: false,
      roleId: userRoleId,
    });

    const otp = await this.otpService.generateOtp(newUser.id);

    await this.mailTriggerService.trigger('user:signup-otp', {
      to: normalizedEmail,
      context: { name: newUser.name, otp },
    });

    return {
      message: 'OTP sent to your email. Please verify to complete signup.',
      otp,
    };
  }

  async verifySignupOtp(
    verifyDto: VerifySignupOtpDto,
  ): Promise<AuthResponseDto> {
    const { email, otp } = verifyDto;
    const normalizedEmail = email.toLowerCase();

    const user = await this.userRepository.findByEmail(normalizedEmail);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isValid = await this.otpService.verifyOtp(user.id, otp);
    if (!isValid) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    if (user.isActive) {
      throw new BadRequestException('User already active');
    }

    const updatedUser = await this.userRepository.activateAccount(user.id);
    await this.otpService.clearOtp(user.id);

    const token = this.authService.generateToken(updatedUser.id, 'user');
    return this.authService.buildAuthResponse(
      updatedUser,
      token,
      'Signup completed successfully',
    );
  }
}
