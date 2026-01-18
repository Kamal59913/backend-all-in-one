import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IUserRepository } from '../user/repositories/user.repository.interface';
import { USER_REPOSITORY } from '../../common/constants/repository.constants';
import { SignInDto, AuthResponseDto, ProfileResponseDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async signin(signInDto: SignInDto): Promise<AuthResponseDto> {
    const { email, password } = signInDto;
    const normalizedEmail = email.toLowerCase();
    const user = await this.userRepository.findByEmail(normalizedEmail);

    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (user.isDeleted) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account suspended');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    const token = this.generateToken(user.id || user._id, 'user');
    return this.buildAuthResponse(user, token, 'Sign-in successful');
  }

  async getUserDetails(userId: string): Promise<ProfileResponseDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    return {
      message: 'User details retrieved successfully',
      data: this.mapUserToDto(user),
    };
  }

  // --- HELPERS (Exported for other services) ---
  generateToken(userId: string, type: string): string {
    const payload = { sub: userId, type };
    const secret = this.configService.get('JWT_SECRET');
    const expiresIn = '24h';
    return this.jwtService.sign(payload, { secret, expiresIn });
  }

  mapUserToDto(user: any) {
    // Handle both Mongoose and Prisma date formats
    const createdAt = user.created_at || user.createdAt;
    const updatedAt = user.updated_at || user.updatedAt;

    // Handle role mapping (normalized to roleId in repositories)
    const role = user.roleId || user.role;

    return {
      id: user.id || user._id,
      email: user.email,
      name: user.name,
      isActive: user.isActive,
      isDeleted: user.isDeleted,
      createdAt:
        createdAt instanceof Date ? createdAt.toISOString() : createdAt,
      updatedAt:
        updatedAt instanceof Date ? updatedAt.toISOString() : updatedAt,
      type: 'user' as const,
      role: role ? { id: role.id || role._id, name: role.name } : undefined,
    };
  }

  buildAuthResponse(
    user: any,
    token: string,
    message: string,
  ): AuthResponseDto {
    return {
      message,
      token,
      data: this.mapUserToDto(user),
    };
  }
}
