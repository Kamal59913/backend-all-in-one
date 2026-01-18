import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class Blog extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ default: 'DRAFT' })
  status: string;

  @Prop({ type: Object })
  images: any;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  authorId: string;

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'BlogCategory' }])
  categoryIds: string[];
}

export const BlogSchema = SchemaFactory.createForClass(Blog);
