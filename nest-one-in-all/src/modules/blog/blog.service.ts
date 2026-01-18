import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CreateBlogDto, UpdateBlogDto } from './dto/blog.dto';
import { IBlogRepository } from './repositories/blog.repository.interface';
import { BLOG_REPOSITORY } from '../../common/constants/repository.constants';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class BlogService {
  constructor(
    @Inject(BLOG_REPOSITORY)
    private readonly blogRepository: IBlogRepository,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(
    createBlogDto: CreateBlogDto,
    authorId: string,
    files: Express.Multer.File[],
  ) {
    const { categoryIds, ...blogData } = createBlogDto;

    let imagesData: any[] = [];
    if (files && files.length > 0) {
      imagesData = await this.fileUploadService.uploadMultipleFiles(files);
    }

    const createInput: any = {
      ...blogData,
      authorId,
      categoryIds: categoryIds || [],
      images: imagesData,
    };

    return this.blogRepository.create(createInput);
  }

  async findAll(page: number = 1, limit: number = 10, status?: any) {
    const skip = (page - 1) * limit;
    const where: any = {};
    if (status) where.status = status;

    const [blogs, total] = await this.blogRepository.findAll({
      skip,
      take: limit,
      where,
      orderBy: { created_at: 'desc' },
      populate: ['authorId', 'categoryIds'],
    });

    return {
      blogs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const blog = await this.blogRepository.findById(id, [
      'authorId',
      'categoryIds',
    ]);
    if (!blog) {
      throw new NotFoundException('Blog not found');
    }
    return blog;
  }

  async update(
    id: string,
    updateBlogDto: UpdateBlogDto,
    files?: Express.Multer.File[],
  ) {
    const { categoryIds, ...blogData } = updateBlogDto;
    const existingBlog = await this.blogRepository.findById(id);
    if (!existingBlog) {
      throw new NotFoundException('Blog not found');
    }

    let imagesData = existingBlog.images as any[];
    if (files && files.length > 0) {
      const newImages = await this.fileUploadService.uploadMultipleFiles(files);
      imagesData = [...(imagesData || []), ...newImages];
    }

    const updateInput: any = {
      ...blogData,
      images: imagesData,
    };

    if (categoryIds) {
      updateInput.categoryIds = categoryIds;
    }

    return this.blogRepository.update(id, updateInput);
  }

  async remove(id: string) {
    const blog = await this.blogRepository.findById(id);
    if (!blog) {
      throw new NotFoundException('Blog not found');
    }
    return this.blogRepository.delete(id);
  }
}
