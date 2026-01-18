import { Schema, model } from "mongoose";
import { BlogLikeDocument } from "./types/blog.like.type";

const BlogLikeSchema = new Schema<BlogLikeDocument>(
  {
    blogId: {
      type: Schema.Types.ObjectId,
      ref: "BlogsModel",
      required: true,
    },
    likedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  }
);

BlogLikeSchema.index({ blogId: 1, likedBy: 1 }, { unique: true });

export const BlogLikeModel = model<BlogLikeDocument>("BlogLike", BlogLikeSchema);
