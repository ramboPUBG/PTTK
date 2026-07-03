import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/schemas/notification.schema';
import { VouchersService } from '../vouchers/vouchers.service';
import { PaymentStatus } from './schemas/order.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private readonly notificationsService: NotificationsService,
    private readonly vouchersService: VouchersService,
  ) {}

  async createOrders(
    createOrderDto: CreateOrderDto,
    buyerId: string,
  ): Promise<OrderDocument> {
    const { items, shippingAddress, paymentMethod, totalAmount, voucherCode, shippingProviderId, shippingFee } = createOrderDto;

    // Verify stock before processing
    for (const item of items) {
      const product = await this.productModel.findById(item.productId);
      if (!product) {
        throw new BadRequestException(`Sản phẩm không tồn tại: ${item.title}`);
      }
      const variant = product.variants?.find(v => v.size === item.size && v.color === item.color);
      if (!variant) {
        throw new BadRequestException(`Phân loại hàng không tồn tại cho sản phẩm: ${item.title}`);
      }
      if ((variant.stock || 0) < item.quantity) {
        throw new BadRequestException(`Không đủ số lượng tồn kho cho sản phẩm: ${item.title}`);
      }
    }

    let finalTotalAmount = totalAmount;
    let discountAmount = 0;
    let usedVoucherId: string | null = null;

    // Validate and apply voucher if provided
    if (voucherCode) {
      const validation = await this.vouchersService.validateVoucher({
        code: voucherCode,
        orderValue: totalAmount, // Or finalTotalAmount before shipping?
      });

      if (validation.valid) {
        discountAmount = validation.discountAmount;
        finalTotalAmount = totalAmount - discountAmount;
        usedVoucherId = validation.voucher._id.toString();
      }
    }

    // Create order
    const newOrder = new this.orderModel({
      buyerId: new Types.ObjectId(buyerId),
      items: items.map((item) => ({
        productId: new Types.ObjectId(item.productId),
        title: item.title,
        size: item.size,
        color: item.color,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
      })),
      shippingAddress,
      paymentMethod,
      totalAmount: finalTotalAmount,
      voucherCode: voucherCode,
      discountAmount,
      shippingProviderId: shippingProviderId ? new Types.ObjectId(shippingProviderId) : undefined,
      shippingFee: shippingFee || 0,
    });

    const savedOrder = await newOrder.save();

    // Increment voucher usage
    if (usedVoucherId) {
      await this.vouchersService.incrementUsage(usedVoucherId);
    }

    // Deduct stock
    for (const item of items) {
      await this.productModel.findOneAndUpdate(
        { 
          _id: new Types.ObjectId(item.productId),
          "variants.size": item.size,
          "variants.color": item.color
        },
        {
          $inc: { 
            "variants.$.stock": -item.quantity,
            "totalStock": -item.quantity
          }
        }
      );
    }

    // Notify admin
    // Note: createNotificationForRole not implemented
    return savedOrder;
  }

  async findByBuyer(buyerId: string): Promise<OrderDocument[]> {
    return this.orderModel
      .find({ buyerId: new Types.ObjectId(buyerId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string, userId: string): Promise<OrderDocument> {
    const order = await this.orderModel
      .findById(id)
      .populate('buyerId', 'fullName avatar')
      .exec();

    if (!order) {
      throw new BadRequestException('Đơn hàng không tồn tại');
    }

    // if (
    //   order.buyerId._id.toString() !== userId && !isAdmin
    // ) {
    //   throw new BadRequestException('Bạn không có quyền xem đơn hàng này');
    // }

    return order;
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
  ): Promise<OrderDocument> {
    const order = await this.orderModel.findById(id);

    if (!order) {
      throw new BadRequestException('Đơn hàng không tồn tại');
    }

    if (order.orderStatus === OrderStatus.CANCELLED) {
      throw new BadRequestException('Không thể cập nhật trạng thái đơn hàng đã hủy');
    }

    order.orderStatus = status;
    const savedOrder = await order.save();

    // Notify buyer
    const statusMap: Partial<Record<OrderStatus, string>> = {
      [OrderStatus.PROCESSING]: 'đang được chuẩn bị',
      [OrderStatus.SHIPPED]: 'đang được giao',
      [OrderStatus.DELIVERED]: 'đã giao thành công',
      [OrderStatus.CANCELLED]: 'đã bị hủy',
    };
    if (statusMap[status]) {
      await this.notificationsService.createNotification(
        order.buyerId.toString(),
        'Cập nhật đơn hàng',
        `Đơn hàng ${order._id.toString().slice(-8).toUpperCase()} của bạn ${statusMap[status]}.`,
        NotificationType.ORDER,
        '/profile/orders'
      );
    }

    return savedOrder;
  }

  async cancelOrder(id: string, userId: string): Promise<OrderDocument> {
    const order = await this.orderModel.findOne({
      _id: id,
      buyerId: new Types.ObjectId(userId),
    });

    if (!order) {
      throw new BadRequestException('Đơn hàng không tồn tại hoặc bạn không có quyền');
    }

    if (order.orderStatus !== OrderStatus.PENDING) {
      throw new BadRequestException('Chỉ có thể hủy đơn hàng ở trạng thái Chờ xử lý');
    }

    order.orderStatus = OrderStatus.CANCELLED;
    const savedOrder = await order.save();

    // Restore stock
    for (const item of order.items) {
      await this.productModel.findOneAndUpdate(
        { 
          _id: new Types.ObjectId(item.productId),
          "variants.size": item.size,
          "variants.color": item.color
        },
        {
          $inc: { 
            "variants.$.stock": item.quantity,
            "totalStock": item.quantity
          }
        }
      );
    }

    return savedOrder;
  }

  async findAllForAdmin(): Promise<OrderDocument[]> {
    return this.orderModel
      .find()
      .sort({ createdAt: -1 })
      .populate('buyerId', 'fullName email avatar')
      .exec();
  }

  async handlePaymentSuccess(orderId: string): Promise<void> {
    await this.orderModel.findByIdAndUpdate(orderId, {
      paymentStatus: PaymentStatus.COMPLETED,
      orderStatus: OrderStatus.PROCESSING,
    });
  }

  async handlePaymentFailed(orderId: string): Promise<void> {
    await this.orderModel.findByIdAndUpdate(orderId, {
      paymentStatus: PaymentStatus.FAILED,
    });
  }
}
