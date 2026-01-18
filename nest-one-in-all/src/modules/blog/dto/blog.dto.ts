import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsArray,
  IsJSON,
} from 'class-validator';
import { BlogStatus } from '@prisma/client';

export class CreateBlogDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(BlogStatus)
  @IsOptional()
  status?: BlogStatus;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  categoryIds?: string[];

  @IsOptional()
  variants?: any;
}

export class UpdateBlogDto extends CreateBlogDto {}
