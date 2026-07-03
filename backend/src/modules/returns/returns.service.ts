import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ReturnRequest, ReturnRequestDocument, ReturnStatus } from './schemas/return.schema';
import { CreateReturnDto, UpdateReturnStatusDto } from './dto/create-return.dto';
import { Order, OrderDocument, OrderStatus } from '../orders/schemas/order.schema';

@Injectable()
export class ReturnsService {
  constructor(
    @InjectModel(ReturnRequest.name) private returnModel: Model<ReturnRequestDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async createReturnRequest(userId: string, dto: CreateReturnDto): Promise<ReturnRequestDocument> {
    const order = await this.orderModel.findOne({
      _id: new Types.ObjectId(dto.orderId),
      buyerId: new Types.ObjectId(userId),
    });

    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại hoặc không thuộc về bạn');
    }

    if (order.orderStatus !== OrderStatus.DELIVERED) {
      throw new BadRequestException('Chỉ có thể yêu cầu đổi trả cho đơn hàng đã giao thành công');
    }

    const existingRequest = await this.returnModel.findOne({ orderId: new Types.ObjectId(dto.orderId) });
    if (existingRequest) {
      throw new BadRequestException('Đơn hàng này đã có yêu cầu đổi trả');
    }

    const returnRequest = new this.returnModel({
      ...dto,
      orderId: new Types.ObjectId(dto.orderId),
      userId: new Types.ObjectId(userId),
      refundAmount: order.totalAmount, // Assuming full refund for now
    });

    return returnRequest.save();
  }

  async getMyReturnRequests(userId: string): Promise<ReturnRequestDocument[]> {
    return this.returnModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('orderId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async updateReturnStatus(id: string, dto: UpdateReturnStatusDto): Promise<ReturnRequestDocument> {
    const returnRequest = await this.returnModel.findById(id);
    if (!returnRequest) {
      throw new NotFoundException('Yêu cầu đổi trả không tồn tại');
    }

    returnRequest.status = dto.status;
    return returnRequest.save();
  }

  async getAllReturnRequests(): Promise<ReturnRequestDocument[]> {
    return this.returnModel
      .find()
      .populate('orderId')
      .populate('userId', 'fullName email')
      .sort({ createdAt: -1 })
      .exec();
  }
}
