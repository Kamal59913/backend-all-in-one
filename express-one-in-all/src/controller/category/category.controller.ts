import { Request, Response } from "express";
import { asyncHandler } from "../../utils/response/asyncHandler";
import { ApiError } from "../../utils/response/ApiError";
import { ApiResponse } from "../../utils/response/ApiResponse";
import { fileUploadService } from "../../utils/imageUtils/storage/FileUploadService";
import { RepositoryFactory } from "../../repositories/RepositoryFactory";

const categoryRepo = RepositoryFactory.getBlogCategoryRepository();

/**
 * Sync Category Controller with Repository Pattern
 */
export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const {
      name,
      description,
      status,
      parentCategoryId,
      showInMenu,
      isHomepageShow,
      isHomepageCat,
    } = req.body;

    const existing = await categoryRepo.findOne({ name });
    if (existing) {
      throw new ApiError(400, "Category with this name already exists");
    }

    const files = (req.files as Express.Multer.File[]) || [];
    const processedImages = await fileUploadService.uploadMultipleFiles(files);

    const newCategory = await categoryRepo.create({
      name,
      description,
      status: status || "ACTIVE",
      parentCategoryId: parentCategoryId || null,
      showInMenu:
        showInMenu !== undefined
          ? typeof showInMenu === "boolean"
            ? showInMenu
            : showInMenu === "true"
          : true,
      isHomepageShow:
        isHomepageShow !== undefined
          ? typeof isHomepageShow === "boolean"
            ? isHomepageShow
            : isHomepageShow === "true"
          : false,
      isHomepageCat:
        isHomepageCat !== undefined
          ? typeof isHomepageCat === "boolean"
            ? isHomepageCat
            : isHomepageCat === "true"
          : false,
      image: processedImages,
    });

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          { category: newCategory },
          "Category created successfully",
        ),
      );
  },
);

export const getAllCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const [categories, total] = await categoryRepo.findAll({
      where: { isDeleted: false },
      populate: ["parentCategoryId"],
      orderBy: { name: 1 },
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { categories, total },
          "Categories fetched successfully",
        ),
      );
  },
);

export const getCategoryById = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await categoryRepo.findById(req.params.id, [
      "parentCategoryId",
    ]);

    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(200, { category }, "Category fetched successfully"),
      );
  },
);

export const updateCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const {
      name,
      description,
      status,
      parentCategoryId,
      showInMenu,
      isHomepageShow,
      isHomepageCat,
    } = req.body;

    const category = await categoryRepo.findById(req.params.id);
    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (status) updateData.status = status;
    if (parentCategoryId !== undefined)
      updateData.parentCategoryId = parentCategoryId;
    if (showInMenu !== undefined)
      updateData.showInMenu =
        typeof showInMenu === "boolean" ? showInMenu : showInMenu === "true";
    if (isHomepageShow !== undefined)
      updateData.isHomepageShow =
        typeof isHomepageShow === "boolean"
          ? isHomepageShow
          : isHomepageShow === "true";
    if (isHomepageCat !== undefined)
      updateData.isHomepageCat =
        typeof isHomepageCat === "boolean"
          ? isHomepageCat
          : isHomepageCat === "true";

    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length > 0) {
      const newImages = await fileUploadService.uploadMultipleFiles(files);
      updateData.image = [...(category.image || []), ...newImages];
    }

    const updatedCategory = await categoryRepo.update(
      req.params.id,
      updateData,
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { category: updatedCategory },
          "Category updated successfully",
        ),
      );
  },
);

export const deleteCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const success = await categoryRepo.delete(req.params.id);
    if (!success) {
      throw new ApiError(404, "Category not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(200, {}, "Category deleted successfully (soft delete)"),
      );
  },
);
