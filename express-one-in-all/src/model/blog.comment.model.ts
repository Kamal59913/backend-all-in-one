import { Schema, model } from "mongoose";
import { BlogCommentDocument } from "./types/blog.comment.type";

const BlogCommentSchema = new Schema<BlogCommentDocument>(
  {
    blogId: {
      type: Schema.Types.ObjectId,
      ref: "BlogsModel",
      required: true,
    },
    parentCommentId: {
      type: Schema.Types.ObjectId,
      ref: "BlogComment",
      default: null,
    },
    content: {
      type: String,
      required: [true, "Comment content can't be empty"],
      minlength: 1,
      trim: true,
    },
    commentedBy: {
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

BlogCommentSchema.index({ blogId: 1, parentCommentId: 1 });

export const BlogCommentModel = model<BlogCommentDocument>(
  "BlogComment",
  BlogCommentSchema
);
