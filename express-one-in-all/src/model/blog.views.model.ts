import { Schema, model, Types } from "mongoose";
import { BlogViewDocument } from "./types/blog.views.type";

const BlogViewSchema = new Schema<BlogViewDocument>(
  {
    blogId: {
      type: Schema.Types.ObjectId,
      ref: "BlogsModel",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
      index: true,
    },
    ipAddress: {
      type: String,
      required: true,
      index: true,
    },
    userAgent: {
      type: String,
      required: false,
    },
    location: {
      city: { type: String, required: false },
      region: { type: String, required: false },
      country: { type: String, required: false },
      postal: { type: String, required: false },
      loc: { type: String, required: false },
    },
    org: {
      type: String,
      required: false,
    },
    timezone: {
      type: String,
      required: false,
    },
    viewedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    visitorId: {
      type: String,
      required: false,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

// Compound index for fast lookups by blog & visitor or user
BlogViewSchema.index({ blogId: 1, visitorId: 1 });
BlogViewSchema.index({ blogId: 1, userId: 1 });

export const BlogViewModel = model<BlogViewDocument>("BlogView", BlogViewSchema);
