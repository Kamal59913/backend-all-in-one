import {
  IsString,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsUUID,
} from 'class-validator';
import { CategoryStatus } from '@prisma/client';

export class CreateCategoryDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(CategoryStatus)
  @IsOptional()
  status?: CategoryStatus;

  @IsUUID()
  @IsOptional()
  parentCategoryId?: string;

  @IsBoolean()
  @IsOptional()
  showInMenu?: boolean;

  @IsBoolean()
  @IsOptional()
  isHomepageShow?: boolean;

  @IsBoolean()
  @IsOptional()
  isHomepageCat?: boolean;

  @IsString()
  @IsOptional()
  icon?: string;
}

export class UpdateCategoryDto extends CreateCategoryDto {
  @IsBoolean()
  @IsOptional()
  isDeleted?: boolean;
}
