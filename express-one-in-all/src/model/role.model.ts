import { model, Schema, Types } from "mongoose";
import { RoleType } from "./types/role.model.type";

const roleSchema = new Schema<RoleType>(
  {
    name: {
      type: String,
      unique: true,
      required: true,
    },
    isPermanent: {
      type: Boolean,
      default: false,
    },
    permissions: [
      {
        type: Types.ObjectId,
        ref: "Permission",
      },
    ],
  },
  {
    timestamps: true,
  }
);

const RoleModel = model<RoleType>("Role", roleSchema);
export default RoleModel;
