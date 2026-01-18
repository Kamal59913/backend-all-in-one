import { Request, Response } from "express";
import { asyncHandler } from "../../utils/response/asyncHandler";
import { ApiError } from "../../utils/response/ApiError";
import { ApiResponse } from "../../utils/response/ApiResponse";
import { fileUploadService } from "../../utils/imageUtils/storage/FileUploadService";

/**
 * Common File Uploader Controller
 * Uploads files via Strategy Pattern (Local/Cloudinary/S3) and returns metadata.
 */
export const uploadFile = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;

  if (!files || files.length === 0) {
    throw new ApiError(400, "No files provided for upload");
  }

  // Use the new FileUploadService
  const successfulUploads = await fileUploadService.uploadMultipleFiles(files);

  if (successfulUploads.length === 0) {
    throw new ApiError(500, "All file uploads failed");
  }

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        files: successfulUploads,
        count: successfulUploads.length,
      },
      "Files uploaded and processed successfully",
    ),
  );
});

/**
 * File Deletion Controller
 * Deletes a file via Strategy Pattern using its public ID or filename.
 */
export const deleteFile = asyncHandler(async (req: Request, res: Response) => {
  const { publicId } = req.body;

  if (!publicId) {
    throw new ApiError(400, "File publicId/filename is required for deletion");
  }

  await fileUploadService.deleteFile(publicId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "File deletion request processed"));
});
