import { IBaseRepository } from '../../../common/repositories/base.repository.interface';
import { CreateRoleDto, UpdateRoleDto } from '../dto/role.dto';

/**
 * Role Specific Repository Interface
 */
export interface IRoleRepository
  extends IBaseRepository<any, CreateRoleDto, UpdateRoleDto> {
  findByName(name: string): Promise<any | null>;
  assignPermissions(roleId: string, permissionIds: string[]): Promise<any>;
}
