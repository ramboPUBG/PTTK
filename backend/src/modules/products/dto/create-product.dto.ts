import {
  IsString,
  IsNumber,
  IsArray,
  IsOptional,
  IsBoolean,
  IsMongoId,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ProductImageDto {
  @IsString()
  url: string;

  @IsString()
  @IsOptional()
  publicId?: string;

  @IsBoolean()
  @IsOptional()
  isMain?: boolean;
}

export class ProductVariantDto {
  @IsString()
  size: string;

  @IsString()
  color: string;

  @IsString()
  @IsOptional()
  colorCode?: string;

  @IsNumber()
  @IsOptional()
  stock?: number;

  @IsNumber()
  @IsOptional()
  additionalPrice?: number;

  @IsString()
  @IsOptional()
  sku?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class CreateProductDto {
  @IsMongoId()
  categoryId: string;

  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  brand?: string;

  @IsMongoId()
  @IsOptional()
  brandId?: string;

  @IsEnum(['men', 'women', 'unisex', 'kids'])
  @IsOptional()
  gender?: string;

  @IsString()
  @IsOptional()
  material?: string;

  @IsString()
  @IsOptional()
  style?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  season?: string[];

  @IsString()
  @IsOptional()
  sku?: string;

  @IsNumber()
  @IsOptional()
  originalPrice?: number;

  @IsNumber()
  sellingPrice: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  @IsOptional()
  variants?: ProductVariantDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  @IsOptional()
  images?: ProductImageDto[];

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsNumber()
  @IsOptional()
  weight?: number;

  @IsBoolean()
  @IsOptional()
  freeShipping?: boolean;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsBoolean()
  @IsOptional()
  isNewArrival?: boolean;
}
