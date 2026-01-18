import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import {
  CreateRoleDto,
  UpdateRoleDto,
  AssignPermissionsDto,
} from './dto/role.dto';
import { IRoleRepository } from './repositories/role.repository.interface';
import { IPermissionRepository } from '../permission/repositories/permission.repository.interface';
import {
  ROLE_REPOSITORY,
  PERMISSION_REPOSITORY,
} from '../../common/constants/repository.constants';

@Injectable()
export class RoleService {
  constructor(
    @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: IPermissionRepository,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    const { name, permissionIds } = createRoleDto;

    // Check if role already exists
    const existingRole = await this.roleRepository.findByName(name);

    if (existingRole) {
      throw new ConflictException('Role with this name already exists');
    }

    // Validate permissions if provided
    if (permissionIds && permissionIds.length > 0) {
      const permissions =
        await this.permissionRepository.findByIds(permissionIds);

      if (permissions.length !== permissionIds.length) {
        throw new BadRequestException('One or more permissions not found');
      }
    }

    return this.roleRepository.create(createRoleDto);
  }

  async findAll() {
    const [roles] = await this.roleRepository.findAll({});
    return roles;
  }

  async findOne(id: string) {
    const role = await this.roleRepository.findById(id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const { name, permissionIds, isPermanent } = updateRoleDto;

    const role = await this.findOne(id);

    // Prevent name change for permanent roles
    if (role.isPermanent && name && name !== role.name) {
      throw new ForbiddenException(
        'Cannot change the name of a permanent role',
      );
    }

    // Validate permissions if provided
    if (permissionIds && permissionIds.length > 0) {
      const permissions =
        await this.permissionRepository.findByIds(permissionIds);

      if (permissions.length !== permissionIds.length) {
        throw new BadRequestException('One or more permissions not found');
      }
    }

    return this.roleRepository.update(id, updateRoleDto);
  }

  async remove(id: string) {
    const role = await this.findOne(id);

    if (role.isPermanent) {
      throw new ForbiddenException('Cannot delete a permanent role');
    }

    await this.roleRepository.remove(id);

    return { message: 'Role deleted successfully' };
  }

  async assignPermissions(
    id: string,
    assignPermissionsDto: AssignPermissionsDto,
  ) {
    const { permissionIds } = assignPermissionsDto;

    await this.findOne(id); // Ensure role exists

    // Validate all permissions exist
    const permissions =
      await this.permissionRepository.findByIds(permissionIds);

    if (permissions.length !== permissionIds.length) {
      throw new BadRequestException('One or more permissions not found');
    }

    return this.roleRepository.assignPermissions(id, permissionIds);
  }
}
