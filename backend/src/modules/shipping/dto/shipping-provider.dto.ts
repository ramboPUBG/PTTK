import { IsString, IsNotEmpty, IsNumber, IsOptional, IsBoolean } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateShippingProviderDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsOptional()
  logo?: string;

  @IsNumber()
  @IsNotEmpty()
  baseFee: number;

  @IsString()
  @IsOptional()
  estimatedDays?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateShippingProviderDto extends PartialType(CreateShippingProviderDto) {}
