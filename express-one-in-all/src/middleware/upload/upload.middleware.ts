import multer from "multer";
import { ApiError } from "../../utils/response/ApiError";

/**
 * Enhanced Upload Middleware
 * Handles file uploads with type and size limits using Memory Storage.
 */
export const uploadMiddleware = (options: {
  files?: number;
  typeLimits?: Record<string, number>;
}) => {
  const storage = multer.memoryStorage();

  const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
    const mimetype = file.mimetype.split("/")[0];
    const allowedTypes = options.typeLimits
      ? Object.keys(options.typeLimits)
      : ["image"];

    if (allowedTypes.includes(mimetype)) {
      cb(null, true);
    } else {
      cb(new ApiError(400, `Invalid file type: ${file.mimetype}`), false);
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit per file for processing
    },
  }).array("files", options.files || 10);
};
