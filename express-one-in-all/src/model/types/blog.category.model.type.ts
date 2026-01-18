import { Document, Schema as MongooseSchema } from "mongoose";

export enum CategoryStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
}

export interface CategoryImage {
  original: {
    url: string;
    filename: string;
    mimetype: string;
    size: number;
  };
  thumbnail: {
    url: string;
    filename: string;
    mimetype: string;
    size: number;
  };
}

export interface BlogCategoryDocument extends Document {
  name: string;
  description?: string;
  status: CategoryStatus;
  isDeleted: boolean;
  parentCategoryId?: MongooseSchema.Types.ObjectId;
  image: CategoryImage[];
  icon?: string;
  showInMenu: boolean;
  isHomepageShow: boolean;
  isHomepageCat: boolean;
  created_at: Date;
  updated_at: Date;
}
