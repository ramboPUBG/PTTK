import { IsMongoId, IsNumber, IsOptional, Min, IsString, IsNotEmpty } from 'class-validator';

export class AddToCartDto {
  @IsMongoId()
  productId: string;

  @IsString()
  @IsNotEmpty()
  size: string;

  @IsString()
  @IsNotEmpty()
  color: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  quantity?: number = 1;
}

export class UpdateCartItemDto {
  @IsNumber()
  @Min(1)
  quantity: number;
}
