import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { FileUploadModule } from '../file-upload/file-upload.module';
import { CoreModule } from '../../core/core.module';
import { RoleModule } from '../role/role.module';
import { multerConfig } from '../../common/config/multer.config';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { MongooseUserRepository } from './repositories/mongoose-user.repository';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { USER_REPOSITORY } from '../../common/constants/repository.constants';

import { DatabaseType } from '../../common/constants/database.constants';

@Module({
  imports: [
    FileUploadModule,
    CoreModule,
    RoleModule,
    MulterModule.register(multerConfig),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UserController],
  providers: [
    UserService,
    {
      provide: USER_REPOSITORY,
      useClass:
        process.env.DB_TYPE === DatabaseType.MONGOOSE
          ? MongooseUserRepository
          : PrismaUserRepository,
    },
  ],
  exports: [UserService],
})
export class UserModule {}
