import { Types } from "mongoose";

export interface ImageMeta {
  url: string;
  filename: string;
  mimetype: string;
  size?: number;
}

export interface UserType {
  name: string;
  email: string;
  password: string;
  image?: {
    original: ImageMeta;
    thumbnail: ImageMeta;
  };
  phone?: string;
  dateOfBirth?: Date;
  roleId: Types.ObjectId;
  isActive?: boolean;
  isDeleted?: boolean;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  resetOtpCode?: string;
  resetOtpExpires?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
