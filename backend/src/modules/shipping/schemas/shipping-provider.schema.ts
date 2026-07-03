import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ShippingProviderDocument = ShippingProvider & Document;

@Schema({ timestamps: true, collection: 'shipping_providers' })
export class ShippingProvider {
  _id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true })
  code: string;

  @Prop()
  logo: string;

  @Prop({ required: true, default: 0 })
  baseFee: number;

  @Prop()
  estimatedDays: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const ShippingProviderSchema = SchemaFactory.createForClass(ShippingProvider);
