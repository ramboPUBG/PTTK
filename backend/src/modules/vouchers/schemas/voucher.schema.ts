import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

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
  maxDiscountValue?: number;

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
}

export const VoucherSchema = SchemaFactory.createForClass(Voucher);
