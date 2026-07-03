import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

export type InventoryTransactionDocument = InventoryTransaction & Document;

export enum TransactionType {
  IMPORT = 'IMPORT',
  EXPORT = 'EXPORT',
  ADJUSTMENT = 'ADJUSTMENT',
}

@Schema({ timestamps: true, collection: 'inventory_transactions' })
export class InventoryTransaction {
  _id: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ required: true })
  size: string;

  @Prop({ required: true })
  color: string;

  @Prop({ enum: TransactionType, required: true })
  type: TransactionType;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: false })
  note?: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  performedBy: Types.ObjectId;
}

export const InventoryTransactionSchema = SchemaFactory.createForClass(InventoryTransaction);
