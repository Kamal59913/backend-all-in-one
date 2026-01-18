import { IBaseRepository } from '../../../common/repositories/base.repository.interface';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
} from '../dto/permission.dto';

/**
 * Permission Specific Repository Interface
 */
export interface IPermissionRepository
  extends IBaseRepository<any, CreatePermissionDto, UpdatePermissionDto> {
  findByName(name: string): Promise<any | null>;
  findByIds(ids: string[]): Promise<any[]>;
}
