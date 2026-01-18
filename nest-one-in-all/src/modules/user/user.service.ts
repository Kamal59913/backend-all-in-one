import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { CreateUserDto, UpdateUserDto, AssignRoleDto } from './dto/user.dto';
import { IUserRepository } from './repositories/user.repository.interface';
import { IRoleRepository } from '../role/repositories/role.repository.interface';
import {
  USER_REPOSITORY,
  ROLE_REPOSITORY,
} from '../../common/constants/repository.constants';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
  ) {}

  /**
   * Create a new user
   */
  async create(createUserDto: CreateUserDto) {
    const { name, email, password, roleId } = createUserDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Validate role exists
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user via repository
    const newUser = await this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    // Exclude password from response
    const { password: _, ...userResponse } = newUser;
    return userResponse;
  }

  /**
   * Get all users with pagination
   */
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [users, total] = await this.userRepository.findAll({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    // Exclude passwords
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);

    return {
      users: usersWithoutPasswords,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get single user by ID
   */
  async findOne(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...userResponse } = user;
    return userResponse;
  }

  /**
   * Update user information
   */
  async update(id: string, updateUserDto: UpdateUserDto) {
    const { roleId } = updateUserDto;

    // Check if user exists
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate role if provided
    if (roleId) {
      const role = await this.roleRepository.findById(roleId);
      if (!role) {
        throw new NotFoundException('Role not found');
      }
    }

    // Hash password if provided
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    // Update user via repository
    const updatedUser = await this.userRepository.update(id, updateUserDto);

    const { password: _, ...userResponse } = updatedUser;
    return userResponse;
  }

  /**
   * Soft delete a user
   */
  async remove(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found or already deleted');
    }

    await this.userRepository.softDelete(id);
    return { message: 'User deleted successfully' };
  }

  /**
   * Assign a role to a user
   */
  async assignRole(id: string, assignRoleDto: AssignRoleDto) {
    const { roleId } = assignRoleDto;

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate role exists
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Assign role via repository update
    const updatedUser = await this.userRepository.update(id, { roleId });

    const { password: _, ...userResponse } = updatedUser;
    return userResponse;
  }

  /**
   * Upload/update user image
   */
  async uploadImage(id: string, imageMetadata: any) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update user image via repository
    const updatedUser = await this.userRepository.updateProfileImage(
      id,
      imageMetadata,
    );

    const { password: _, ...userResponse } = updatedUser;
    return userResponse;
  }
}
