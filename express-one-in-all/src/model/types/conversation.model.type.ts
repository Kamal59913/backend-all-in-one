import { Schema, Document } from "mongoose";

export interface ConversationType extends Document {
  messageBody: string;
  senderId: Schema.Types.ObjectId;
  receiverId: Schema.Types.ObjectId;
  userEmail: string;
  agentEmail: string;
  senderName: string;
  agentName: string;
  is_deleted: boolean;
  timestamps: {
    createdAt: Date;
    updatedAt: Date;
  };
}