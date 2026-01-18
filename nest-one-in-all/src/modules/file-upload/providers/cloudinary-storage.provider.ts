import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IStorageProvider,
  FileMetadata,
} from '../interfaces/storage-provider.interface';
import cloudinary, {
  configureCloudinary,
} from '../../../common/config/cloudinary.config';
import { Readable } from 'stream';

@Injectable()
export class CloudinaryStorageProvider implements IStorageProvider {
  constructor(private configService: ConfigService) {
    configureCloudinary(this.configService);
  }

  async upload(
    buffer: Buffer,
    filename: string,
    folder: string = 'uploads',
  ): Promise<FileMetadata> {
    return new Promise((resolve, reject) => {
      const upload = (cloudinary as any).uploader.upload_stream(
        { folder, resource_type: 'image', public_id: filename.split('.')[0] },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            filename: result.public_id,
            mimetype: result.resource_type,
            size: result.bytes,
          });
        },
      );

      const readable = new Readable();
      readable.push(buffer);
      readable.push(null);
      readable.pipe(upload);
    });
  }

  async delete(fileId: string): Promise<void> {
    try {
      if (fileId) {
        await (cloudinary as any).uploader.destroy(fileId);
      }
    } catch (error) {
      console.error('❌ Cloudinary deletion failed:', error);
    }
  }

  getName(): string {
    return 'Cloudinary';
  }
}
