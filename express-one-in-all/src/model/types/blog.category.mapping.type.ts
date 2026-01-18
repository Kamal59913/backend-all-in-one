import { Types } from "mongoose";

export interface BlogCategoryMappingDocument {
  blog: Types.ObjectId;    
  category: Types.ObjectId;
  created_at?: Date;
}
