import { model, Schema, Types } from "mongoose";
import { UserType } from "./types/user.model.type";

const userSchema = new Schema<UserType>(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    image:
      {
        original: {
          url: { type: String, required: false },
          filename: { type: String, required: false },
          mimetype: { type: String, required: false },
          size: { type: Number },
        },
        thumbnail: {
          url: { type: String, required: false },
          filename: { type: String, required: false },
          mimetype: { type: String, required: false },
          size: { type: Number },
        },
      },
  
    phone: {
      type: String,
    },
    dateOfBirth: {
      type: Date,
    },
    roleId: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpires: {
      type: Date,
    },
    resetOtpCode: {
      type: String,
    },
    resetOtpExpires: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const UserModel = model<UserType>("User", userSchema);
export default UserModel;
