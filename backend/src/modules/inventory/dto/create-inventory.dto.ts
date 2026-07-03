import { IsNotEmpty, IsString, IsNumber, Min, IsEnum, IsOptional, IsMongoId } from 'class-validator';
import { TransactionType } from '../schemas/inventory.schema';

export class CreateInventoryTransactionDto {
  @IsNotEmpty()
  @IsMongoId()
  productId: string;

  @IsNotEmpty()
  @IsString()
  size: string;

  @IsNotEmpty()
  @IsString()
  color: string;

  @IsNotEmpty()
  @IsEnum(TransactionType)
  type: TransactionType;

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsString()
  note?: string;
}
