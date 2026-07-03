import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

export type ShippingDocument = Shipping & Document;

export enum ShippingStatus {
  PENDING = 'PENDING',
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  RETURNED = 'RETURNED',
}

@Schema({ timestamps: true, collection: 'shipping' })
export class Shipping {
  _id: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true })
  orderId: Types.ObjectId;

  @Prop({ required: true })
  carrier: string;

  @Prop({ required: true, unique: true })
  trackingNumber: string;

  @Prop({ enum: ShippingStatus, default: ShippingStatus.PENDING })
  status: ShippingStatus;

  @Prop()
  estimatedDeliveryDate?: Date;

  @Prop({ default: 0 })
  shippingFee: number;
}

export const ShippingSchema = SchemaFactory.createForClass(Shipping);
