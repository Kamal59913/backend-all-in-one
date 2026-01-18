import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IStorageProvider,
  FileMetadata,
} from '../interfaces/storage-provider.interface';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class S3StorageProvider implements IStorageProvider {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;

  constructor(private configService: ConfigService) {
    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>(
      'AWS_SECRET_ACCESS_KEY',
    );
    const region = this.configService.get<string>('AWS_REGION');
    const endpoint = this.configService.get<string>('AWS_S3_ENDPOINT'); // Optional for Linode/DigitalOcean

    this.bucketName =
      this.configService.get<string>('AWS_S3_BUCKET_NAME') || '';

    this.s3Client = new S3Client({
      region: region as string,
      endpoint,
      credentials: {
        accessKeyId: accessKeyId as string,
        secretAccessKey: secretAccessKey as string,
      },
      // Required for some S3-compatible providers like Linode
      forcePathStyle: !!endpoint,
    });
  }

  async upload(
    buffer: Buffer,
    filename: string,
    folder: string = 'uploads',
  ): Promise<FileMetadata> {
    const fileKey = `${folder}/${uuidv4()}-${filename}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
        Body: buffer,
        ContentType: 'image/jpeg',
        ACL: 'public-read',
      }),
    );

    // Construct URL (This varies by provider, usually bucket.s3.region.amazonaws.com or custom endpoint)
    const endpoint = this.configService.get<string>('AWS_S3_ENDPOINT');
    const url = endpoint
      ? `${endpoint}/${this.bucketName}/${fileKey}`
      : `https://${this.bucketName}.s3.${this.configService.get('AWS_REGION')}.amazonaws.com/${fileKey}`;

    return {
      url,
      filename: fileKey,
      mimetype: 'image/jpeg',
      size: buffer.length,
    };
  }

  async delete(fileId: string): Promise<void> {
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: fileId,
        }),
      );
    } catch (error) {
      console.error('❌ S3 deletion failed:', error);
    }
  }

  getName(): string {
    return 'S3';
  }
}
