import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { IBlogCategoryRepository } from './repositories/blog-category.repository.interface';
import { BLOG_CATEGORY_REPOSITORY } from '../../common/constants/repository.constants';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class BlogCategoryService {
  constructor(
    @Inject(BLOG_CATEGORY_REPOSITORY)
    private readonly blogCategoryRepository: IBlogCategoryRepository,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(
    createBlogCategoryDto: CreateCategoryDto,
    files: Express.Multer.File[],
  ) {
    const { name } = createBlogCategoryDto;
    const existing = await this.blogCategoryRepository.findByName(name);
    if (existing) {
      throw new NotFoundException('Category already exists');
    }

    let imagesData: any[] = [];
    if (files && files.length > 0) {
      imagesData = await this.fileUploadService.uploadMultipleFiles(files);
    }

    const createInput: any = {
      ...createBlogCategoryDto,
      image: imagesData,
    };

    return this.blogCategoryRepository.create(createInput);
  }

  async findAll() {
    const [categories, total] = await this.blogCategoryRepository.findAll({
      where: { isDeleted: false },
      populate: ['parentCategoryId'],
      orderBy: { name: 'asc' },
    });
    return { categories, total };
  }

  async findOne(id: string) {
    const category = await this.blogCategoryRepository.findById(id, [
      'parentCategoryId',
    ]);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async update(
    id: string,
    updateBlogCategoryDto: UpdateCategoryDto,
    files: Express.Multer.File[],
  ) {
    const category = await this.blogCategoryRepository.findOne(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    let imagesData = category.image as any[];
    if (files && files.length > 0) {
      const newImages = await this.fileUploadService.uploadMultipleFiles(files);
      imagesData = [...(imagesData || []), ...newImages];
    }

    const updateInput: any = {
      ...updateBlogCategoryDto,
      image: imagesData,
    };

    return this.blogCategoryRepository.update(id, updateInput);
  }

  async remove(id: string) {
    const category = await this.blogCategoryRepository.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return this.blogCategoryRepository.softDelete(id);
  }
}
