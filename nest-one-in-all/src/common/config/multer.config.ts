import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { memoryStorage } from 'multer';
import { BadRequestException } from '@nestjs/common';

export const multerConfig: MulterOptions = {
  storage: memoryStorage(),
  fileFilter: (req, file, cb) => {
    const mimetype = file.mimetype.split('/')[0];
    if (mimetype === 'image') {
      cb(null, true);
    } else {
      cb(new BadRequestException(`Invalid file type: ${file.mimetype}`), false);
    }
  },
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
};
