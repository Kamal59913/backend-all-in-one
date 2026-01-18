import { Request, Response } from "express";
import { asyncHandler } from "../../utils/response/asyncHandler";
import { ApiError } from "../../utils/response/ApiError";
import { ApiResponse } from "../../utils/response/ApiResponse";
import { fileUploadService } from "../../utils/imageUtils/storage/FileUploadService";
import { RepositoryFactory } from "../../repositories/RepositoryFactory";

const blogRepo = RepositoryFactory.getBlogRepository();

/**
 * Sync Blog Controller with Repository Pattern
 */
export const createBlog = asyncHandler(async (req: Request, res: Response) => {
  const { title, description, status, categoryIds } = req.body;
  const files = (req.files as Express.Multer.File[]) || [];
  const authorId = (req as any).user?._id || (req as any).user?.id;

  if (!title || !description) {
    throw new ApiError(400, "Title and description are required");
  }

  const processedImages = await fileUploadService.uploadMultipleFiles(files);

  const blog = await blogRepo.create({
    title,
    description,
    status: status || "DRAFT",
    images: processedImages,
    authorId,
    categoryIds: categoryIds
      ? Array.isArray(categoryIds)
        ? categoryIds
        : [categoryIds]
      : [],
  });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { success: true, blog },
        "Blog created successfully",
      ),
    );
});

export const getAllBlogs = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 40;
  const skip = (page - 1) * limit;

  const [blogs, total] = await blogRepo.findAll({
    skip,
    take: limit,
    orderBy: { created_at: -1 },
    populate: ["authorId", "categoryIds"],
  });

  return res.status(200).json(
    new ApiResponse(200, {
      success: true,
      blogs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }),
  );
});

export const getSingleBlog = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const blog = await blogRepo.findById(id, ["authorId", "categoryIds"]);

    if (!blog) {
      throw new ApiError(404, "Blog not found");
    }

    return res.status(200).json(new ApiResponse(200, blog));
  },
);

export const updateBlog = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description, status, categoryIds } = req.body;

  const blog = await blogRepo.findById(id);
  if (!blog) {
    throw new ApiError(404, "Blog not found");
  }

  const updateData: any = {};
  if (title) updateData.title = title;
  if (description) updateData.description = description;
  if (status) updateData.status = status;
  if (categoryIds)
    updateData.categoryIds = Array.isArray(categoryIds)
      ? categoryIds
      : [categoryIds];

  const files = (req.files as Express.Multer.File[]) || [];
  if (files.length > 0) {
    const newImages = await fileUploadService.uploadMultipleFiles(files);
    updateData.images = [...(blog.images || []), ...newImages];
  }

  const updatedBlog = await blogRepo.update(id, updateData);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { success: true, blog: updatedBlog },
        "Blog updated successfully",
      ),
    );
});

export const deleteBlog = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const blog = await blogRepo.findById(id);
  if (!blog) {
    throw new ApiError(404, "Blog not found or already deleted");
  }

  await blogRepo.delete(id);

  // Optional: Delete images from storage
  if (blog.images) {
    for (const img of blog.images) {
      await fileUploadService.deleteFile(img.original.filename);
      await fileUploadService.deleteFile(img.thumbnail.filename);
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { success: true }, "Blog deleted successfully"));
});

export const toggleBlogStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const blog = await blogRepo.toggleStatus(id);
    if (!blog) {
      throw new ApiError(404, "Blog not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(200, { status: blog.status }, `Blog status toggled`),
      );
  },
);
