import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { CreatePermissionDto, UpdatePermissionDto } from './dto/permission.dto';
import { IPermissionRepository } from './repositories/permission.repository.interface';
import { PERMISSION_REPOSITORY } from '../../common/constants/repository.constants';

@Injectable()
export class PermissionService {
  constructor(
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: IPermissionRepository,
  ) {}

  async create(createPermissionDto: CreatePermissionDto) {
    const { name } = createPermissionDto;

    // Check if permission already exists
    const existingPermission = await this.permissionRepository.findByName(name);

    if (existingPermission) {
      throw new ConflictException('Permission already exists');
    }

    return this.permissionRepository.create(createPermissionDto);
  }

  async findAll() {
    const [permissions] = await this.permissionRepository.findAll({});
    return permissions;
  }

  async findOne(id: string) {
    const permission = await this.permissionRepository.findById(id);

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async update(id: string, updatePermissionDto: UpdatePermissionDto) {
    const { name, isPermanent } = updatePermissionDto;

    const permission = await this.findOne(id);

    if (permission.isPermanent && (name || typeof isPermanent === 'boolean')) {
      throw new ForbiddenException(
        'Cannot modify name or permanent status of a system permission',
      );
    }

    return this.permissionRepository.update(id, updatePermissionDto);
  }

  async remove(id: string) {
    const permission = await this.findOne(id);

    if (permission.isPermanent) {
      throw new ForbiddenException(
        'Cannot delete a permanent system permission',
      );
    }

    await this.permissionRepository.remove(id);

    return { message: 'Permission deleted successfully' };
  }
}
