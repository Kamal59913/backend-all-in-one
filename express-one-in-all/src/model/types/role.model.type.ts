// types/role.model.type.ts

import { Types } from "mongoose";

export interface RoleType {
  name: string;
  isPermanent?: boolean;
  permissions: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}
