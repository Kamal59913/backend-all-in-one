import { Types } from "mongoose";

export interface BlogCommentDocument {
  blogId: Types.ObjectId;
  parentCommentId?: Types.ObjectId;
  content: string;
  commentedBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}
