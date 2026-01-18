import { Schema, model } from "mongoose";
import { BlogCategoryMappingDocument } from "./types/blog.category.mapping.type";

const BlogCategoryMappingSchema = new Schema<BlogCategoryMappingDocument>(
  {
    blog: {
      type: Schema.Types.ObjectId,
      ref: "BlogsModel",
      required: true,
      index: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "BlogCategory", 
      required: true,
      index: true,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  }
);

// ✅ Unique compound index to prevent duplicates
BlogCategoryMappingSchema.index(
  { blog: 1, category: 1 },
  { unique: true }
);

const BlogCategoryMapping = model<BlogCategoryMappingDocument>(
  "BlogCategoryMapping",
  BlogCategoryMappingSchema
);

export default BlogCategoryMapping;
