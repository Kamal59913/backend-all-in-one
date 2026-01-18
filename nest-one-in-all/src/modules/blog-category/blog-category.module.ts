import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BlogCategoryService } from './blog-category.service';
import { BlogCategoryController } from './blog-category.controller';
import { PrismaBlogCategoryRepository } from './repositories/prisma-blog-category.repository';
import { MongooseBlogCategoryRepository } from './repositories/mongoose-blog-category.repository';
import {
  BlogCategory,
  BlogCategorySchema,
} from './schemas/blog-category.schema';
import { BLOG_CATEGORY_REPOSITORY } from '../../common/constants/repository.constants';
import { FileUploadModule } from '../file-upload/file-upload.module';
import { DatabaseType } from '../../common/constants/database.constants';

@Module({
  imports: [
    FileUploadModule,
    MongooseModule.forFeature([
      { name: BlogCategory.name, schema: BlogCategorySchema },
    ]),
  ],
  controllers: [BlogCategoryController],
  providers: [
    BlogCategoryService,
    {
      provide: BLOG_CATEGORY_REPOSITORY,
      useFactory: (
        prismaRepo: PrismaBlogCategoryRepository,
        mongooseRepo: MongooseBlogCategoryRepository,
      ) => {
        return process.env.DB_TYPE === DatabaseType.MONGOOSE
          ? mongooseRepo
          : prismaRepo;
      },
      inject: [PrismaBlogCategoryRepository, MongooseBlogCategoryRepository],
    },
    PrismaBlogCategoryRepository,
    MongooseBlogCategoryRepository,
  ],
  exports: [BlogCategoryService, BLOG_CATEGORY_REPOSITORY],
})
export class BlogCategoryModule {}
