import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class BlogCategory extends Document {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  description: string;

  @Prop({ default: 'ACTIVE' })
  status: string;

  @Prop({ default: false })
  showInMenu: boolean;

  @Prop({ default: false })
  isHomepageShow: boolean;

  @Prop({ default: false })
  isHomepageCat: boolean;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'BlogCategory' })
  parentCategoryId: string;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ type: Object })
  image: any;
}

export const BlogCategorySchema = SchemaFactory.createForClass(BlogCategory);
