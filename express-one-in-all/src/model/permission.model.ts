import { model, Schema } from "mongoose";
import { PermissionType } from "./types/permission.type";

const permissionSchema = new Schema<PermissionType>(
  {
    name: {
      type: String,
      unique: true,
      required: true,
    },
    description: {
      type: String,
    },
    isPermanent: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const PermissionModel = model<PermissionType>("Permission", permissionSchema);
export default PermissionModel;
