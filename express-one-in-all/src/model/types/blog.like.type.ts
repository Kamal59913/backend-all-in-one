import { Types } from "mongoose";

export interface BlogLikeDocument {
  blogId: Types.ObjectId;     
  likedBy: Types.ObjectId;       
  createdAt?: Date;
  updatedAt?: Date;
}
