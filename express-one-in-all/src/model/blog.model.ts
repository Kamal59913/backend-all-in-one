import { Schema, model } from "mongoose";
import { BlogDocument, Status } from "./types/blog.model.type";

const BlogSchema = new Schema<BlogDocument>(
  {
    title: {
      type: String,
      required: [true, "Blog title can’t be empty"],
      minlength: [5, "Blog title must be at least 5 characters long."],
      maxlength: [140, "Blog title should be 140 characters or fewer"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description can’t be empty"],
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.DRAFT,
    },
    images: [
      {
        original: {
          url: { type: String, required: true },
          filename: { type: String, required: true },
          mimetype: { type: String, required: true },
          size: { type: Number },
        },
        thumbnail: {
          url: { type: String, required: true },
          filename: { type: String, required: true },
          mimetype: { type: String, required: true },
          size: { type: Number },
        },
      },
    ],
    variants: {
      type: Schema.Types.Mixed,
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    categoryIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "BlogCategory",
      },
    ],
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
);

BlogSchema.index({ status: 1 });
BlogSchema.index({ created_at: 1 });
BlogSchema.index({ authorId: 1 });

export const BlogModel = model<BlogDocument>("BlogsModel", BlogSchema);
