import { IsNotEmpty, IsString, IsEnum, IsNumber, Min, IsOptional, IsDateString, IsMongoId } from 'class-validator';
import { ShippingStatus } from '../schemas/shipping.schema';

export class CreateShippingDto {
  @IsNotEmpty()
  @IsMongoId()
  orderId: string;

  @IsNotEmpty()
  @IsString()
  carrier: string;

  @IsNotEmpty()
  @IsString()
  trackingNumber: string;

  @IsOptional()
  @IsEnum(ShippingStatus)
  status?: ShippingStatus;

  @IsOptional()
  @IsDateString()
  estimatedDeliveryDate?: Date;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shippingFee?: number;
}

export class UpdateShippingStatusDto {
  @IsNotEmpty()
  @IsEnum(ShippingStatus)
  status: ShippingStatus;
}
