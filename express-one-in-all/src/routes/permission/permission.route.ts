import express from "express";
import {
  createPermission,
  getAllPermissions,
  getPermissionById,
  updatePermission,
  deletePermission,
} from "../../controller/permission/permission.controller";
import { auth } from "../../middleware/auth/auth.middleware";
import { checkRole } from "../../middleware/security/rbac.middleware";
import { checkPermission } from "../../middleware/security/abac.middleware";
import { ROLES } from "../../constant/roles";
import { PERMISSIONS } from "../../constant/permissions";

const router = express.Router();

router.post(
  "/create",
  auth,
  checkRole([ROLES.ADMIN]),
  checkPermission([PERMISSIONS.PERMISSION.CREATE]),
  createPermission
);

router.get(
  "/all",
  auth,
  checkRole([ROLES.ADMIN, ROLES.SUPER_ADMIN]),
  checkPermission([PERMISSIONS.PERMISSION.READ]),
  getAllPermissions
);

router.get("/:id", auth, getPermissionById);

router.patch(
  "/:id",
  auth,
  checkRole([ROLES.ADMIN]),
  checkPermission([PERMISSIONS.PERMISSION.UPDATE]),
  updatePermission
);

router.delete(
  "/:id",
  auth,
  checkRole([ROLES.SUPER_ADMIN]),
  checkPermission([PERMISSIONS.PERMISSION.DELETE]),
  deletePermission
);

export default router;
