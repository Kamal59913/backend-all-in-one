import { Schema, model, Types } from "mongoose";
import {
  CategoryStatus,
  BlogCategoryDocument,
} from "./types/blog.category.model.type";

const BlogCategorySchema = new Schema<BlogCategoryDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
      unique: true,
    },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: Object.values(CategoryStatus),
      default: CategoryStatus.ACTIVE,
    },
    isDeleted: { type: Boolean, default: false },

    // Self-referencing parent category (for multi-level nesting)
    parentCategoryId: {
      type: Types.ObjectId,
      ref: "BlogCategory",
      default: null,
    },
    // Media
    image: [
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
    ],
    icon: { type: String },
    showInMenu: {
      type: Boolean,
      default: true,
    },

    isHomepageShow: {
      type: Boolean,
      default: false,
    },
    isHomepageCat: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Indexes
BlogCategorySchema.index({ name: "text" });
BlogCategorySchema.index({ status: 1 });
BlogCategorySchema.index({ isDeleted: 1 });
BlogCategorySchema.index({ parentCategoryId: 1 });

// Virtual for children
BlogCategorySchema.virtual("children", {
  ref: "BlogCategory",
  localField: "_id",
  foreignField: "parentCategoryId",
});

export const BlogCategoryModel = model<BlogCategoryDocument>(
  "BlogCategory",
  BlogCategorySchema,
);
