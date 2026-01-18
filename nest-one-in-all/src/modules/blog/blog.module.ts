import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BlogService } from './blog.service';
import { BlogController } from './blog.controller';
import { PrismaBlogRepository } from './repositories/prisma-blog.repository';
import { MongooseBlogRepository } from './repositories/mongoose-blog.repository';
import { Blog, BlogSchema } from './schemas/blog.schema';
import { BLOG_REPOSITORY } from '../../common/constants/repository.constants';
import { FileUploadModule } from '../file-upload/file-upload.module';
import { DatabaseType } from '../../common/constants/database.constants';

@Module({
  imports: [
    FileUploadModule,
    MongooseModule.forFeature([{ name: Blog.name, schema: BlogSchema }]),
  ],
  controllers: [BlogController],
  providers: [
    BlogService,
    {
      provide: BLOG_REPOSITORY,
      useFactory: (
        prismaRepo: PrismaBlogRepository,
        mongooseRepo: MongooseBlogRepository,
      ) => {
        return process.env.DB_TYPE === DatabaseType.MONGOOSE
          ? mongooseRepo
          : prismaRepo;
      },
      inject: [PrismaBlogRepository, MongooseBlogRepository],
    },
    PrismaBlogRepository,
    MongooseBlogRepository,
  ],
  exports: [BlogService, BLOG_REPOSITORY],
})
export class BlogModule {}
