import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';
import { multerConfig } from '../../common/config/multer.config';
import { CoreModule } from '../../core/core.module';
import { ConfigService } from '@nestjs/config';
import {
  StorageProvider,
  STORAGE_PROVIDER_TOKEN,
} from './constants/storage.constants';
import { LocalStorageProvider } from './providers/local-storage.provider';
import { CloudinaryStorageProvider } from './providers/cloudinary-storage.provider';
import { S3StorageProvider } from './providers/s3-storage.provider';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [
    CoreModule,
    MulterModule.register(multerConfig),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
      serveRoot: '/public',
    }),
  ],
  controllers: [FileUploadController],
  providers: [
    FileUploadService,
    {
      provide: STORAGE_PROVIDER_TOKEN,
      useFactory: (configService: ConfigService) => {
        const provider =
          configService.get<string>('STORAGE_PROVIDER') ||
          StorageProvider.LOCAL;

        switch (provider.toLowerCase()) {
          case StorageProvider.CLOUDINARY:
            return new CloudinaryStorageProvider(configService);
          case StorageProvider.S3:
          case StorageProvider.LINODE:
            return new S3StorageProvider(configService);
          case StorageProvider.LOCAL:
          default:
            return new LocalStorageProvider();
        }
      },
      inject: [ConfigService],
    },
  ],
  exports: [FileUploadService],
})
export class FileUploadModule {}
