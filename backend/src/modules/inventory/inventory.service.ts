import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { InventoryTransaction, InventoryTransactionDocument, TransactionType } from './schemas/inventory.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { CreateInventoryTransactionDto } from './dto/create-inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(InventoryTransaction.name) private transactionModel: Model<InventoryTransactionDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async createTransaction(userId: string, dto: CreateInventoryTransactionDto): Promise<InventoryTransactionDocument> {
    const product = await this.productModel.findById(dto.productId);
    if (!product) {
      throw new NotFoundException('Sản phẩm không tồn tại');
    }

    const variantIndex = product.variants.findIndex(v => v.size === dto.size && v.color === dto.color);
    if (variantIndex === -1) {
      throw new BadRequestException('Biến thể sản phẩm không tồn tại');
    }

    const currentStock = product.variants[variantIndex].stock || 0;
    
    // Validate stock for EXPORT
    if (dto.type === TransactionType.EXPORT && currentStock < dto.quantity) {
      throw new BadRequestException('Số lượng tồn kho không đủ để xuất');
    }

    // Calculate new stock
    let stockChange = 0;
    if (dto.type === TransactionType.IMPORT) {
      stockChange = dto.quantity;
    } else if (dto.type === TransactionType.EXPORT) {
      stockChange = -dto.quantity;
    } else if (dto.type === TransactionType.ADJUSTMENT) {
      stockChange = dto.quantity; // positive or negative diff
    }

    // Ensure stock doesn't drop below 0 due to adjustment
    if (currentStock + stockChange < 0) {
      throw new BadRequestException('Tồn kho không thể âm');
    }

    // Update product stock
    await this.productModel.findOneAndUpdate(
      { 
        _id: new Types.ObjectId(dto.productId),
        "variants.size": dto.size,
        "variants.color": dto.color
      },
      {
        $inc: { 
          "variants.$.stock": stockChange,
          "totalStock": stockChange
        }
      }
    );

    // Create transaction record
    const transaction = new this.transactionModel({
      ...dto,
      productId: new Types.ObjectId(dto.productId),
      performedBy: new Types.ObjectId(userId),
    });

    return transaction.save();
  }

  async getTransactions(productId?: string): Promise<InventoryTransactionDocument[]> {
    const query = productId ? { productId: new Types.ObjectId(productId) } : {};
    return this.transactionModel
      .find(query)
      .populate('productId', 'title')
      .populate('performedBy', 'fullName')
      .sort({ createdAt: -1 })
      .exec();
  }
}
