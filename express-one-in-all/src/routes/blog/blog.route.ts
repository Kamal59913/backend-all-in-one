import express from "express";
import {
  createBlog,
  getAllBlogs,
  getSingleBlog,
  updateBlog,
  deleteBlog,
  toggleBlogStatus,
} from "../../controller/blog/blog.controller";
import {
  createBlogSchema,
  updateBlogSchema,
} from "../../validations/blog.category.validator";
import { validateRequest } from "../../middleware/validation/validationRequest";
import { uploadMiddleware } from "../../middleware/upload/upload.middleware";
const router = express.Router();

router.post(
  "/create",
  uploadMiddleware({ files: 10 }),
  validateRequest(createBlogSchema),
  createBlog
);

router.get("/all", getAllBlogs);
router.get("/:id", getSingleBlog);
router.patch(
  "/:id",
  uploadMiddleware({ files: 10 }),
  validateRequest(updateBlogSchema),
  updateBlog
);
router.delete("/:id", deleteBlog);
router.patch("/toggle-status/:id", toggleBlogStatus);

export default router;
