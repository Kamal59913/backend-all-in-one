import { Module } from '@nestjs/common';
import { PermissionService } from './permission.service';
import { PermissionController } from './permission.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CoreModule } from '../../core/core.module';
import { PERMISSION_REPOSITORY } from '../../common/constants/repository.constants';
import { PrismaPermissionRepository } from './repositories/prisma-permission.repository';
import { MongoosePermissionRepository } from './repositories/mongoose-permission.repository';
import { MongooseModule } from '@nestjs/mongoose';
import { Permission, PermissionSchema } from './schemas/permission.schema';

import { DatabaseType } from '../../common/constants/database.constants';

@Module({
  imports: [
    CoreModule,
    MongooseModule.forFeature([
      { name: Permission.name, schema: PermissionSchema },
    ]),
  ],
  controllers: [PermissionController],
  providers: [
    PermissionService,
    {
      provide: PERMISSION_REPOSITORY,
      useClass:
        process.env.DB_TYPE === DatabaseType.MONGOOSE
          ? MongoosePermissionRepository
          : PrismaPermissionRepository,
    },
  ],
  exports: [PermissionService],
})
export class PermissionModule {}
