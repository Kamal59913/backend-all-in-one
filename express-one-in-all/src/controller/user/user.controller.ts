import { Request, Response } from "express";
import { asyncHandler } from "../../utils/response/asyncHandler";
import { ApiError } from "../../utils/response/ApiError";
import { ApiResponse } from "../../utils/response/ApiResponse";
import bcrypt from "bcrypt";
import { fileUploadService } from "../../utils/imageUtils/storage/FileUploadService";
import { RepositoryFactory } from "../../repositories/RepositoryFactory";

const userRepo = RepositoryFactory.getUserRepository();

/**
 * Sync User Controller with Repository Pattern
 */
export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, phone, dateOfBirth, roleId } = req.body;

  if (!name || !email || !password || !roleId) {
    throw new ApiError(400, "Name, email, password, and roleId are required");
  }

  const existingUser = await userRepo.findByEmail(email);
  if (existingUser) {
    throw new ApiError(400, "User with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const files = (req.files as Express.Multer.File[]) || [];
  let image = undefined;

  if (files.length > 0) {
    const results = await fileUploadService.uploadMultipleFiles(files);
    if (results.length > 0) {
      image = results[0];
    }
  }

  const newUser = await userRepo.create({
    name,
    email,
    password: hashedPassword,
    phone,
    dateOfBirth,
    roleId,
    image,
  });

  const userResponse = await userRepo.findById(newUser.id || newUser._id, [
    "roleId",
  ]);
  if (userResponse) {
    delete (userResponse as any).password;
  }

  return res
    .status(201)
    .json(new ApiResponse(201, userResponse, "User created successfully"));
});

export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const [users, total] = await userRepo.findAll({
    skip,
    take: limit,
    populate: ["roleId"],
    orderBy: { createdAt: -1 },
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        users,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      "Users retrieved successfully",
    ),
  );
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = await userRepo.findById(id, ["roleId"]);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User retrieved successfully"));
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, phone, dateOfBirth, isActive, roleId } = req.body;

  const user = await userRepo.findById(id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const updateData: any = {};
  if (name) updateData.name = name;
  if (phone) updateData.phone = phone;
  if (dateOfBirth) updateData.dateOfBirth = dateOfBirth;
  if (typeof isActive === "boolean") updateData.isActive = isActive;
  if (roleId) updateData.roleId = roleId;

  const files = (req.files as Express.Multer.File[]) || [];
  if (files.length > 0) {
    const results = await fileUploadService.uploadMultipleFiles(files);
    if (results.length > 0) {
      if (user.image && user.image.original && user.image.original.filename) {
        await fileUploadService.deleteFile(user.image.original.filename);
      }
      updateData.image = results[0];
    }
  }

  const updatedUser = await userRepo.update(id, updateData);
  const finalUser = await userRepo.findById(id, ["roleId"]);

  return res
    .status(200)
    .json(new ApiResponse(200, finalUser, "User updated successfully"));
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const success = await userRepo.delete(id);
  if (!success) {
    throw new ApiError(404, "User not found or already deleted");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "User deleted successfully"));
});

export const assignRoleToUser = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { roleId } = req.body;

    if (!roleId) {
      throw new ApiError(400, "Role ID is required");
    }

    const updatedUser = await userRepo.update(id, { roleId });
    const finalUser = await userRepo.findById(id, ["roleId"]);

    return res
      .status(200)
      .json(
        new ApiResponse(200, finalUser, "Role assigned to user successfully"),
      );
  },
);
