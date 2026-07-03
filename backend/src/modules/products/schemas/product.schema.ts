import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

export type ProductDocument = Product & Document;

export enum ProductStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  HIDDEN = 'hidden',
}

@Schema({ _id: false })
export class ProductImage {
  @Prop({ required: true })
  url: string;

  @Prop()
  publicId: string;

  @Prop({ default: false })
  isMain: boolean;
}

@Schema({ _id: false })
export class ProductVariant {
  @Prop({ required: true })
  size: string;

  @Prop({ required: true })
  color: string;

  @Prop()
  colorCode: string;

  @Prop({ required: true, default: 0 })
  stock: number;

  @Prop({ default: 0 })
  additionalPrice: number;

  @Prop()
  sku: string;

  @Prop({ default: true })
  isActive: boolean;
}

@Schema({ timestamps: true, collection: 'products' })
export class Product {
  _id: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true })
  brand: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Brand' })
  brandId: Types.ObjectId;

  @Prop({ enum: ['men', 'women', 'unisex', 'kids'] })
  gender: string;

  @Prop({ trim: true })
  material: string;

  @Prop({ trim: true })
  style: string;

  @Prop({ type: [String], default: [] })
  season: string[];

  @Prop({ unique: true, sparse: true })
  sku: string;

  @Prop()
  originalPrice: number;

  @Prop({ required: true })
  sellingPrice: number;

  @Prop({ type: [ProductVariant], default: [] })
  variants: ProductVariant[];

  @Prop({ default: 0 })
  totalStock: number;

  @Prop({ type: [ProductImage], default: [] })
  images: ProductImage[];

  @Prop()
  description: string;

  @Prop({ enum: ProductStatus, default: ProductStatus.ACTIVE, index: true })
  status: ProductStatus;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ unique: true })
  slug: string;

  @Prop({ default: 0 })
  viewCount: number;

  @Prop({ default: 0 })
  favoriteCount: number;

  @Prop()
  weight: number;

  @Prop({ default: false })
  freeShipping: boolean;

  @Prop({ default: false })
  isFeatured: boolean;

  @Prop({ default: false })
  isNewArrival: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Indexes
ProductSchema.index({ categoryId: 1, status: 1 });
ProductSchema.index({ status: 1, createdAt: -1 });
ProductSchema.index(
  { title: 'text', brand: 'text', description: 'text', tags: 'text' },
  {
    weights: { title: 10, brand: 5, tags: 3, description: 1 },
    name: 'product_text_search',
    default_language: 'none',
    language_override: 'dummy_language',
  },
);
ProductSchema.index({ sellingPrice: 1 });
