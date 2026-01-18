import express from "express";
import {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  assignPermissionsToRole,
} from "../../controller/role/role.controller";
import { auth } from "../../middleware/auth/auth.middleware";
import { checkRole } from "../../middleware/security/rbac.middleware";
import { checkPermission } from "../../middleware/security/abac.middleware";
import { ROLES } from "../../constant/roles";
import { PERMISSIONS } from "../../constant/permissions";

const router = express.Router();

// RBAC: Only Admin or Super Admin can create roles
// ABAC: Must have the specific 'role:create' permission
router.post(
  "/create",
  auth,
  checkRole([ROLES.ADMIN, ROLES.SUPER_ADMIN]),
  checkPermission([PERMISSIONS.ROLE.CREATE]),
  createRole
);

router.get("/all", getAllRoles);
router.get("/:id", getRoleById);

router.patch(
  "/:id",
  auth,
  checkRole([ROLES.USER]),
  checkPermission([PERMISSIONS.ROLE.UPDATE]),
  updateRole
);

router.post(
  "/:id/assign-permissions",
  auth,
  checkRole([ROLES.SUPER_ADMIN]),
  checkPermission([PERMISSIONS.ROLE.UPDATE]),
  assignPermissionsToRole
);

router.delete("/:id", deleteRole);

export default router;
