import { Request, Response } from "express";
import { asyncHandler } from "../../utils/response/asyncHandler";
import { ApiError } from "../../utils/response/ApiError";
import { ApiResponse } from "../../utils/response/ApiResponse";
import { RepositoryFactory } from "../../repositories/RepositoryFactory";

const roleRepo = RepositoryFactory.getRoleRepository();

export const createRole = asyncHandler(async (req: Request, res: Response) => {
  const { name, permissions, isPermanent } = req.body;

  if (!name) {
    throw new ApiError(400, "Role name is required");
  }

  const existingRole = await roleRepo.findOne({ name });
  if (existingRole) {
    throw new ApiError(400, "Role with this name already exists");
  }

  const role = await roleRepo.create({
    name,
    permissions: permissions || [],
    isPermanent: isPermanent || false,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, role, "Role created successfully"));
});

export const getAllRoles = asyncHandler(async (req: Request, res: Response) => {
  const [roles, total] = await roleRepo.findAll({
    populate: ["permissions"],
    orderBy: { name: 1 },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, roles, "Roles retrieved successfully"));
});

export const getRoleById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const role = await roleRepo.findById(id, ["permissions"]);
  if (!role) {
    throw new ApiError(404, "Role not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, role, "Role retrieved successfully"));
});

export const updateRole = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, permissions, isPermanent } = req.body;

  const role = await roleRepo.findById(id);
  if (!role) {
    throw new ApiError(404, "Role not found");
  }

  if (role.isPermanent && name && name !== role.name) {
    throw new ApiError(400, "Cannot change the name of a permanent role");
  }

  const updateData: any = {};
  if (name) updateData.name = name;
  if (permissions) updateData.permissions = permissions;
  if (typeof isPermanent === "boolean") updateData.isPermanent = isPermanent;

  const updatedRole = await roleRepo.update(id, updateData);

  return res
    .status(200)
    .json(new ApiResponse(200, updatedRole, "Role updated successfully"));
});

export const deleteRole = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const role = await roleRepo.findById(id);
  if (!role) {
    throw new ApiError(404, "Role not found");
  }

  if (role.isPermanent) {
    throw new ApiError(400, "Cannot delete a permanent role");
  }

  await roleRepo.delete(id);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Role deleted successfully"));
});

/**
 * Assign permissions to a role
 */
export const assignPermissionsToRole = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { permissions } = req.body;

    if (!permissions || !Array.isArray(permissions)) {
      throw new ApiError(400, "Permissions array is required");
    }

    const role = await roleRepo.findById(id);
    if (!role) {
      throw new ApiError(404, "Role not found");
    }

    const updatedRole = await roleRepo.update(id, { permissions });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          updatedRole,
          "Permissions assigned to role successfully",
        ),
      );
  },
);
