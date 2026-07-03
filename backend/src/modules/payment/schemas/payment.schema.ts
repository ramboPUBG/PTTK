import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

export type PaymentDocument = Payment & Document;

export enum PaymentMethod {
  COD = 'COD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  VNPAY = 'VNPAY',
  MOMO = 'MOMO',
  ZALOPAY = 'ZALOPAY',
  QR_CODE = 'QR_CODE'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED'
}

@Schema({ timestamps: true, collection: 'payments' })
export class Payment {
  _id: Types.ObjectId;

  @Prop({ type: String, unique: true })
  maGiaoDich: string; // Transaction ID

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true })
  maDonHang: Types.ObjectId; // Order ID

  @Prop({ enum: PaymentMethod, required: true })
  phuongThuc: PaymentMethod;

  @Prop({ required: true })
  soTien: number;

  @Prop({ enum: PaymentStatus, default: PaymentStatus.PENDING })
  trangThai: PaymentStatus;

  @Prop()
  qrCodeUrl?: string; // Tạm lưu URL mã QR (nếu có)
  
  @Prop()
  expiresAt?: Date; // Hạn chót quét mã

  createdAt: Date;
  updatedAt: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
