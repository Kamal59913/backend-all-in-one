import { Document, Schema as MongooseSchema } from "mongoose";

export enum Status {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  ARCHIVED = "ARCHIVED",
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
}

export interface BlogImage {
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

export interface BlogDocument extends Document {
  title: string;
  description: string;
  status: Status;
  images: BlogImage[];
  variants?: any;
  authorId: MongooseSchema.Types.ObjectId;
  categoryIds: MongooseSchema.Types.ObjectId[];
  created_at: Date;
  updated_at: Date;
}
