import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Shipping, ShippingDocument, ShippingStatus } from './schemas/shipping.schema';
import { CreateShippingDto, UpdateShippingStatusDto } from './dto/create-shipping.dto';
import { Order, OrderDocument, OrderStatus } from '../orders/schemas/order.schema';

@Injectable()
export class ShippingService {
  constructor(
    @InjectModel(Shipping.name) private shippingModel: Model<ShippingDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async createShipping(dto: CreateShippingDto): Promise<ShippingDocument> {
    const order = await this.orderModel.findById(dto.orderId);
    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }

    const existingShipping = await this.shippingModel.findOne({ orderId: new Types.ObjectId(dto.orderId) });
    if (existingShipping) {
      throw new BadRequestException('Đơn hàng này đã có thông tin giao vận');
    }

    if (order.orderStatus === OrderStatus.PENDING) {
      order.orderStatus = OrderStatus.PROCESSING;
      await order.save();
    }

    const shipping = new this.shippingModel({
      ...dto,
      orderId: new Types.ObjectId(dto.orderId),
    });

    return shipping.save();
  }

  async getShippingByOrder(orderId: string): Promise<ShippingDocument> {
    const shipping = await this.shippingModel.findOne({ orderId: new Types.ObjectId(orderId) });
    if (!shipping) {
      throw new NotFoundException('Không tìm thấy thông tin giao vận cho đơn hàng này');
    }
    return shipping;
  }

  async updateShippingStatus(id: string, dto: UpdateShippingStatusDto): Promise<ShippingDocument> {
    const shipping = await this.shippingModel.findById(id);
    if (!shipping) {
      throw new NotFoundException('Thông tin giao vận không tồn tại');
    }

    shipping.status = dto.status;
    const savedShipping = await shipping.save();

    const order = await this.orderModel.findById(shipping.orderId);
    if (order) {
      if (dto.status === ShippingStatus.DELIVERED) {
        order.orderStatus = OrderStatus.DELIVERED;
        await order.save();
      } else if (dto.status === ShippingStatus.IN_TRANSIT) {
        order.orderStatus = OrderStatus.SHIPPED;
        await order.save();
      }
    }

    return savedShipping;
  }

  async getAllShipping(): Promise<ShippingDocument[]> {
    return this.shippingModel.find().populate('orderId').sort({ createdAt: -1 }).exec();
  }
}
