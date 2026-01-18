import { Module } from '@nestjs/common';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CoreModule } from '../../core/core.module';
import { PermissionModule } from '../permission/permission.module';
import { ROLE_REPOSITORY } from '../../common/constants/repository.constants';
import { PrismaRoleRepository } from './repositories/prisma-role.repository';
import { MongooseRoleRepository } from './repositories/mongoose-role.repository';
import { MongooseModule } from '@nestjs/mongoose';
import { Role, RoleSchema } from './schemas/role.schema';

import { DatabaseType } from '../../common/constants/database.constants';

@Module({
  imports: [
    CoreModule,
    PermissionModule,
    MongooseModule.forFeature([{ name: Role.name, schema: RoleSchema }]),
  ],
  controllers: [RoleController],
  providers: [
    RoleService,
    {
      provide: ROLE_REPOSITORY,
      useClass:
        process.env.DB_TYPE === DatabaseType.MONGOOSE
          ? MongooseRoleRepository
          : PrismaRoleRepository,
    },
  ],
  exports: [RoleService],
})
export class RoleModule {}
