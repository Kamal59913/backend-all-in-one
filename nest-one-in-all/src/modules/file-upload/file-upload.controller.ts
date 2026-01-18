import {
  Controller,
  Post,
  Delete,
  Body,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { FileUploadService } from './file-upload.service';
import { DeleteFileDto } from './dto/file-upload.dto';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { AbacGuard } from '../../common/guards/abac.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { ROLES } from '../../common/constants/roles.constant';
import { PERMISSIONS } from '../../common/constants/permissions.constant';

@Controller('file-upload')
@UseGuards(RbacGuard, AbacGuard)
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Post()
  @Roles(ROLES.ADMIN, ROLES.SUPER_ADMIN)
  @RequirePermissions(PERMISSIONS.USER.CREATE)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadFiles(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided for upload');
    }

    const uploadResults =
      await this.fileUploadService.uploadMultipleFiles(files);

    return {
      files: uploadResults,
      count: uploadResults.length,
      message: 'Files uploaded and processed successfully',
    };
  }

  @Delete()
  @Roles(ROLES.ADMIN, ROLES.SUPER_ADMIN)
  @RequirePermissions(PERMISSIONS.USER.DELETE)
  @HttpCode(HttpStatus.OK)
  async deleteFile(@Body() deleteFileDto: DeleteFileDto) {
    const { publicId } = deleteFileDto;

    await this.fileUploadService.deleteFile(publicId);

    return {
      message: 'File deletion request processed successfully',
    };
  }
}
