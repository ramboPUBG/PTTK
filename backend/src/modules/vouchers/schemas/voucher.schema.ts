import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

export type VoucherDocument = Voucher & Document;

export enum DiscountType {
  PERCENT = 'percent',
  FIXED = 'fixed',
}

@Schema({ timestamps: true })
export class Voucher {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, enum: DiscountType })
  discountType: DiscountType;

  @Prop({ required: true })
  discountValue: number;

  @Prop({ required: true, default: 0 })
  minOrderValue: number;

  @Prop({ required: false })
  maxDiscountValue?: number; // Only applicable for 'percent' type

  @Prop({ required: true, default: Date.now })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop({ required: true, default: 100 })
  usageLimit: number;

  @Prop({ required: true, default: 0 })
  usedCount: number;

  @Prop({ required: true, default: true })
  isActive: boolean;

  // Reference to Seller. If null/undefined, it's a global platform voucher (created by Admin).
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false })
  sellerId: Types.ObjectId;
}

export const VoucherSchema = SchemaFactory.createForClass(Voucher);
