import { IsString, IsBoolean, IsArray, IsOptional, ValidateNested, IsMongoId, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class SizeMeasurementDto {
  @IsString()
  size: string;

  @IsString()
  @IsOptional()
  chest?: string;

  @IsString()
  @IsOptional()
  waist?: string;

  @IsString()
  @IsOptional()
  hips?: string;

  @IsString()
  @IsOptional()
  length?: string;

  @IsString()
  @IsOptional()
  weight?: string;

  @IsString()
  @IsOptional()
  height?: string;
}

export class CreateSizeGuideDto {
  @IsMongoId()
  categoryId: string;

  @IsEnum(['top', 'bottom', 'shoes', 'dress'])
  chartType: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SizeMeasurementDto)
  measurements: SizeMeasurementDto[];

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
