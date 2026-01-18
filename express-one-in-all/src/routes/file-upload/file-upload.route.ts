import express from "express";
import { uploadMiddleware } from "../../middleware/upload/upload.middleware";
import {
  uploadFile,
  deleteFile,
} from "../../controller/file-upload/file-upload.controller";

const router = express.Router();

router.post(
  "/upload",
  uploadMiddleware({
    files: 10, // Max 10 files
    typeLimits: {
      image: 10 * 1024 * 1024, // 10MB for images
      video: 100 * 1024 * 1024, // 100MB for videos
    },
  }),
  uploadFile
);

router.delete("/delete", deleteFile);

export default router;
