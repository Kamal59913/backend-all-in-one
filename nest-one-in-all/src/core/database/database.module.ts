import { Module, DynamicModule, Global } from '@nestjs/common';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { PrismaModule } from '../../modules/prisma/prisma.module';
import { DatabaseType } from '../../common/constants/database.constants';

@Global()
@Module({})
export class DatabaseModule {
  static forRoot(): DynamicModule {
    const dbType = process.env.DB_TYPE || DatabaseType.PRISMA;

    const imports: any[] = [];

    if (dbType === DatabaseType.MONGOOSE) {
      imports.push(
        MongooseModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: async (configService: ConfigService) => ({
            uri: configService.get<string>('MONGO_URL'),
          }),
        }),
      );
    } else {
      imports.push(PrismaModule);
    }

    return {
      module: DatabaseModule,
      imports,
      exports: imports,
    };
  }
}
