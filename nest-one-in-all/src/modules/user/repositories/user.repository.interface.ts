import { IBaseRepository } from '../../../common/repositories/base.repository.interface';
import { CreateUserDto, UpdateUserDto } from '../dto/user.dto';

/**
 * User Specific Repository Interface
 * Extends base repository with user-specific queries.
 */
export interface IUserRepository
  extends IBaseRepository<any, CreateUserDto, UpdateUserDto> {
  findByEmail(email: string): Promise<any | null>;
  findByUsername(username: string): Promise<any | null>;
  findByResetToken(token: string): Promise<any | null>;
  updateProfileImage(userId: string, imageMetadata: any): Promise<any>;
  updateOtp(
    userId: string,
    otpData: { code: string | null; expires: Date | null },
  ): Promise<any>;
  updateResetToken(
    userId: string,
    tokenData: { token: string | null; expires: Date | null },
  ): Promise<any>;
  activateAccount(userId: string): Promise<any>;
}
