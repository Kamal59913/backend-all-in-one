import express from "express";
import { uploadMiddleware } from "../../middleware/upload/upload.middleware";
import { validateRequest } from "../../middleware/validation/validationRequest";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../../validations/propertyCategory.validator";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
} from "../../controller/category/category.controller";

const router = express.Router();

router.post(
  "/create",
  uploadMiddleware({
    typeLimits: {
      image: 5 * 1024 * 1024,
      video: 50 * 1024 * 1024,
      pdf: 10 * 1024 * 1024,
    },
    files: 2,
  }),
  validateRequest(createCategorySchema),
  createCategory
);

router.put(
  "/update/:id",
  uploadMiddleware({
    typeLimits: {
      image: 5 * 1024 * 1024,
      video: 50 * 1024 * 1024,
      pdf: 10 * 1024 * 1024,
    },
    files: 2,
  }),
  validateRequest(updateCategorySchema),
  updateCategory
);

router.delete("/delete/:id", deleteCategory);
router.get("/all", getAllCategories);
router.get("/:id", getCategoryById);

export default router;
