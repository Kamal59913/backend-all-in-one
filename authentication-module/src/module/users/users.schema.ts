import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  firstName: string;

  @Prop()
  lastName: string;

  @Prop()
  accessToken: string;

  @Prop()
  refreshToken: string;

  @Prop()
  profileImage: string;

  @Prop()
  provider: 'google' | 'facebook' | 'github' | 'local'; // OAuth Provider

  @Prop({ unique: true, sparse: true })
  providerId: string; // Unique ID from OAuth provider
  
  @Prop()
  password?: string; // Only for local login (hashed)
}

export const UserSchema = SchemaFactory.createForClass(User);
