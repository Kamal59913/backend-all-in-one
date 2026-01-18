import { Types } from "mongoose";

export interface BlogViewDocument {
  blogId: Types.ObjectId;
  userId?: Types.ObjectId;
  ipAddress: string;
  userAgent?: string;
  location?: {
    city?: string;
    region?: string;
    country?: string;
    postal?: string;
    loc?: string;
  };
  org?: string;
  timezone?: string;
  viewedAt: Date;
  visitorId?: string;
}