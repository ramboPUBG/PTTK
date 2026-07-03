import { IsNotEmpty, IsString, IsEnum, IsOptional, IsArray, IsMongoId } from 'class-validator';
import { ReturnReason, ReturnStatus } from '../schemas/return.schema';

export class CreateReturnDto {
  @IsNotEmpty()
  @IsMongoId()
  orderId: string;

  @IsNotEmpty()
  @IsEnum(ReturnReason)
  reason: ReturnReason;

  @IsNotEmpty()
  @IsString()
  description: string;

  @IsOptional()
  @IsArray()
  images?: string[];
}

export class UpdateReturnStatusDto {
  @IsNotEmpty()
  @IsEnum(ReturnStatus)
  status: ReturnStatus;
}
