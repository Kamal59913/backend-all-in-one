import { Request, Response } from "express";
import { asyncHandler } from "../../utils/response/asyncHandler";
import { ApiError } from "../../utils/response/ApiError";
import { ApiResponse } from "../../utils/response/ApiResponse";
import { RepositoryFactory } from "../../repositories/RepositoryFactory";

const permissionRepo = RepositoryFactory.getPermissionRepository();

/**
 * Create a new permission
 */
export const createPermission = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, description, isPermanent } = req.body;

    if (!name) {
      throw new ApiError(400, "Permission name is required");
    }

    const existingPermission = await permissionRepo.findByName(name);
    if (existingPermission) {
      throw new ApiError(400, "Permission already exists");
    }

    const permission = await permissionRepo.create({
      name,
      description,
      isPermanent: isPermanent || false,
    });

    return res
      .status(201)
      .json(
        new ApiResponse(201, permission, "Permission created successfully"),
      );
  },
);

/**
 * Get all permissions
 */
export const getAllPermissions = asyncHandler(
  async (req: Request, res: Response) => {
    const [permissions, total] = await permissionRepo.findAll({
      orderBy: { name: 1 },
    });

    return res
      .status(200)
      .json(
        new ApiResponse(200, permissions, "Permissions retrieved successfully"),
      );
  },
);

/**
 * Get single permission by ID
 */
export const getPermissionById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const permission = await permissionRepo.findById(id);

    if (!permission) {
      throw new ApiError(404, "Permission not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(200, permission, "Permission retrieved successfully"),
      );
  },
);

/**
 * Update permission
 */
export const updatePermission = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, description, isPermanent } = req.body;

    const permission = await permissionRepo.findById(id);

    if (!permission) {
      throw new ApiError(404, "Permission not found");
    }

    // Prevent modification if it is a permanent system permission
    if (permission.isPermanent && (name || typeof isPermanent === "boolean")) {
      throw new ApiError(
        403,
        "Cannot modify name or permanent status of a system permission",
      );
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (typeof isPermanent === "boolean") updateData.isPermanent = isPermanent;

    const updatedPermission = await permissionRepo.update(id, updateData);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          updatedPermission,
          "Permission updated successfully",
        ),
      );
  },
);

/**
 * Delete permission
 */
export const deletePermission = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const permission = await permissionRepo.findById(id);

    if (!permission) {
      throw new ApiError(404, "Permission not found");
    }

    if (permission.isPermanent) {
      throw new ApiError(403, "Cannot delete a permanent system permission");
    }

    await permissionRepo.delete(id);

    return res
      .status(200)
      .json(new ApiResponse(200, null, "Permission deleted successfully"));
  },
);
