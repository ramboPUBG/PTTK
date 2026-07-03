import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

export type SizeGuideDocument = SizeGuide & Document;

@Schema({ _id: false })
export class SizeMeasurement {
  @Prop({ required: true })
  size: string; // S, M, L, XL, 39, 40...

  @Prop()
  chest: string; // Vòng ngực

  @Prop()
  waist: string; // Vòng eo

  @Prop()
  hips: string; // Vòng mông

  @Prop()
  length: string; // Chiều dài

  @Prop()
  weight: string; // Cân nặng (kg)

  @Prop()
  height: string; // Chiều cao (cm)
}

@Schema({ timestamps: true, collection: 'size_guides' })
export class SizeGuide {
  _id: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true })
  categoryId: Types.ObjectId;

  @Prop({ enum: ['top', 'bottom', 'shoes', 'dress'], required: true })
  chartType: string;

  @Prop({ type: [SizeMeasurement], default: [] })
  measurements: SizeMeasurement[];

  @Prop()
  imageUrl: string;

  @Prop({ default: true })
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const SizeGuideSchema = SchemaFactory.createForClass(SizeGuide);
SizeGuideSchema.index({ categoryId: 1 });
