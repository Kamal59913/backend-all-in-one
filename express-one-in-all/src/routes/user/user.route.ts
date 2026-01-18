import express from "express";
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  assignRoleToUser,
} from "../../controller/user/user.controller";
import { auth } from "../../middleware/auth/auth.middleware";
import { checkRole } from "../../middleware/security/rbac.middleware";
import { checkPermission } from "../../middleware/security/abac.middleware";
import { ROLES } from "../../constant/roles";
import { PERMISSIONS } from "../../constant/permissions";

const router = express.Router();

router.post(
  "/create",
  auth,
  checkRole([ROLES.ADMIN, ROLES.SUPER_ADMIN]),
  checkPermission([PERMISSIONS.USER.CREATE]),
  createUser
);

router.get(
  "/all",
  // auth,
  // checkRole([ROLES.ADMIN, ROLES.SUPER_ADMIN]),
  // checkPermission([PERMISSIONS.USER.READ]),
  getAllUsers
);

router.get("/:id", auth, getUserById);

router.patch(
  "/:id",
  auth,
  checkPermission([PERMISSIONS.USER.UPDATE]),
  updateUser
);

router.post(
  "/:id/assign-role",
  auth,
  checkRole([ROLES.ADMIN, ROLES.SUPER_ADMIN]),
  checkPermission([PERMISSIONS.USER.UPDATE]),
  assignRoleToUser
);

router.delete(
  "/:id",
  auth,
  checkPermission([PERMISSIONS.USER.DELETE]),
  deleteUser
);

export default router;
