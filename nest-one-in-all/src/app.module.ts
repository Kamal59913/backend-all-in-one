import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { TransformResponseInterceptor } from './core/interceptors/transform-response.interceptor';
import { GlobalExceptionFilter } from './core/filters/http-exception.filter';
import { UserModule } from './modules/user/user.module';
import { CoreModule } from './core/core.module';
import { MailModule } from './mail/mail.module';
import { PermissionModule } from './modules/permission/permission.module';
import { RoleModule } from './modules/role/role.module';
import { DatabaseModule } from './core/database/database.module';
import { FileUploadModule } from './modules/file-upload/file-upload.module';
import { BlogCategoryModule } from './modules/blog-category/blog-category.module';
import { BlogModule } from './modules/blog/blog.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
    }),
    DatabaseModule.forRoot(),
    CoreModule,
    MailModule,
    UserModule,
    PermissionModule,
    RoleModule,
    AuthModule,
    FileUploadModule,
    BlogCategoryModule,
    BlogModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
