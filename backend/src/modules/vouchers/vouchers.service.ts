import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Voucher, VoucherDocument, DiscountType } from './schemas/voucher.schema';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { ValidateVoucherDto } from './dto/validate-voucher.dto';

@Injectable()
export class VouchersService {
  constructor(
    @InjectModel(Voucher.name) private voucherModel: Model<VoucherDocument>,
  ) {}

  async create(createVoucherDto: CreateVoucherDto): Promise<VoucherDocument> {
    const existing = await this.voucherModel.findOne({ code: createVoucherDto.code.toUpperCase() });
    if (existing) {
      throw new BadRequestException('Mã khuyến mãi này đã tồn tại');
    }

    const newVoucher = new this.voucherModel({
      ...createVoucherDto,
      code: createVoucherDto.code.toUpperCase(),
    });

    return newVoucher.save();
  }

  async findAll(): Promise<any[]> {
    return this.voucherModel
      .find()
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async toggleActive(voucherId: string): Promise<VoucherDocument> {
    const voucher = await this.voucherModel.findById(voucherId);
    if (!voucher) {
      throw new NotFoundException('Mã khuyến mãi không tồn tại');
    }
    voucher.isActive = !voucher.isActive;
    return voucher.save();
  }

  async findActive(): Promise<VoucherDocument[]> {
    const now = new Date();
    return this.voucherModel
      .find({
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
        $expr: { $gt: ["$usageLimit", "$usedCount"] }
      })
      .exec();
  }

  async validateVoucher(validateDto: ValidateVoucherDto): Promise<{ valid: boolean; discountAmount: number; voucher: VoucherDocument }> {
    const { code, orderValue } = validateDto;
    
    const voucher = await this.voucherModel.findOne({ code: code.toUpperCase() });
    if (!voucher) {
      throw new BadRequestException('Mã khuyến mãi không tồn tại');
    }

    if (!voucher.isActive) {
      throw new BadRequestException('Mã khuyến mãi đã bị vô hiệu hóa');
    }

    const now = new Date();
    if (now < voucher.startDate || now > voucher.endDate) {
      throw new BadRequestException('Mã khuyến mãi không trong thời gian có hiệu lực');
    }

    if (voucher.usageLimit > 0 && voucher.usedCount >= voucher.usageLimit) {
      throw new BadRequestException('Mã khuyến mãi đã hết lượt sử dụng');
    }

    if (orderValue < voucher.minOrderValue) {
      throw new BadRequestException(`Đơn hàng phải từ ${voucher.minOrderValue.toLocaleString()}đ để áp dụng mã này`);
    }

    let discountAmount = 0;
    if (voucher.discountType === DiscountType.FIXED) {
      discountAmount = voucher.discountValue;
    } else if (voucher.discountType === DiscountType.PERCENT) {
      discountAmount = (orderValue * voucher.discountValue) / 100;
      if (voucher.maxDiscountValue && discountAmount > voucher.maxDiscountValue) {
        discountAmount = voucher.maxDiscountValue;
      }
    }

    if (discountAmount > orderValue) {
      discountAmount = orderValue;
    }

    return { valid: true, discountAmount, voucher };
  }

  async incrementUsage(voucherId: string): Promise<void> {
    await this.voucherModel.findByIdAndUpdate(voucherId, {
      $inc: { usedCount: 1 },
    });
  }
}
