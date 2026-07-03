import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { Book, BookDocument } from '../books/schemas/book.schema';
import { WalletService } from '../wallet/wallet.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/schemas/notification.schema';
import { VouchersService } from '../vouchers/vouchers.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Book.name) private bookModel: Model<BookDocument>,
    private readonly walletService: WalletService,
    private readonly notificationsService: NotificationsService,
    private readonly vouchersService: VouchersService,
  ) {}

  async createOrders(
    createOrderDto: CreateOrderDto,
    buyerId: string,
  ): Promise<Order[]> {
    const { orderGroups, shippingAddress, paymentMethod } = createOrderDto;
    const createdOrders: Order[] = [];

    // Verify stock before processing
    for (const group of orderGroups) {
      for (const item of group.items) {
        const book = await this.bookModel.findById(item.bookId);
        if (!book) {
          throw new BadRequestException(`Sách không tồn tại: ${item.title}`);
        }
        if (book.quantity < item.quantity) {
          throw new BadRequestException(
            `Không đủ số lượng tồn kho cho sách: ${item.title}`,
          );
        }
      }
    }

    // Process each seller's group as a separate order
    for (const group of orderGroups) {
      let finalTotalAmount = group.totalAmount;
      let discountAmount = 0;
      let usedVoucherId: string | null = null;

      // Validate and apply voucher if provided
      if (group.voucherCode) {
        const validation = await this.vouchersService.validateVoucher({
          code: group.voucherCode,
          orderValue: group.totalAmount,
          sellerId: group.sellerId,
        });

        if (validation.valid) {
          discountAmount = validation.discountAmount;
          finalTotalAmount = group.totalAmount - discountAmount;
          usedVoucherId = validation.voucher._id.toString();
        }
      }

      // Create order
      const newOrder = new this.orderModel({
        buyerId: new Types.ObjectId(buyerId),
        sellerId: new Types.ObjectId(group.sellerId),
        items: group.items.map((item) => ({
          bookId: new Types.ObjectId(item.bookId),
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.imageUrl,
        })),
        shippingAddress,
        paymentMethod,
        totalAmount: finalTotalAmount,
        platformFee: finalTotalAmount * 0.15, // recalculate fee on final amount? Or original? Usually on final amount paid.
        voucherCode: group.voucherCode,
        discountAmount,
      });

      const savedOrder = await newOrder.save();
      createdOrders.push(savedOrder);

      // Increment voucher usage
      if (usedVoucherId) {
        await this.vouchersService.incrementUsage(usedVoucherId);
      }

      // Deduct stock
      for (const item of group.items) {
        await this.bookModel.findByIdAndUpdate(item.bookId, {
          $inc: { quantity: -item.quantity },
        });
      }

      // Notify seller
      await this.notificationsService.createNotification(
        group.sellerId,
        'Đơn hàng mới',
        `Bạn có một đơn hàng mới mã ${savedOrder._id.toString().slice(-8).toUpperCase()}`,
        NotificationType.ORDER,
        '/seller/orders'
      );
    }

    return createdOrders;
  }

  async findByBuyer(buyerId: string): Promise<OrderDocument[]> {
    return this.orderModel
      .find({ buyerId: new Types.ObjectId(buyerId) })
      .sort({ createdAt: -1 })
      .populate('sellerId', 'fullName avatar')
      .exec();
  }

  async findBySeller(sellerId: string): Promise<OrderDocument[]> {
    return this.orderModel
      .find({ sellerId: new Types.ObjectId(sellerId) })
      .sort({ createdAt: -1 })
      .populate('buyerId', 'fullName avatar')
      .exec();
  }

  async findById(id: string, userId: string): Promise<OrderDocument> {
    const order = await this.orderModel
      .findById(id)
      .populate('buyerId', 'fullName avatar')
      .populate('sellerId', 'fullName avatar')
      .exec();

    if (!order) {
      throw new BadRequestException('Đơn hàng không tồn tại');
    }

    if (
      order.buyerId._id.toString() !== userId &&
      order.sellerId._id.toString() !== userId
    ) {
      throw new BadRequestException('Bạn không có quyền xem đơn hàng này');
    }

    return order;
  }

  async updateStatus(
    id: string,
    sellerId: string,
    status: OrderStatus,
  ): Promise<OrderDocument> {
    const order = await this.orderModel.findOne({
      _id: id,
      sellerId: new Types.ObjectId(sellerId),
    });

    if (!order) {
      throw new BadRequestException('Đơn hàng không tồn tại hoặc bạn không có quyền');
    }

    if (order.orderStatus === OrderStatus.CANCELLED) {
      throw new BadRequestException('Không thể cập nhật trạng thái đơn hàng đã hủy');
    }

    const previousStatus = order.orderStatus;
    order.orderStatus = status;
    const savedOrder = await order.save();

    // Release funds to seller wallet when order is delivered
    if (status === OrderStatus.DELIVERED && previousStatus !== OrderStatus.DELIVERED) {
      const netAmount = order.totalAmount - (order.platformFee || 0);
      await this.walletService.addFunds(order.sellerId.toString(), netAmount);
    }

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
      $or: [
        { buyerId: new Types.ObjectId(userId) },
        { sellerId: new Types.ObjectId(userId) },
      ],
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
      await this.bookModel.findByIdAndUpdate(item.bookId, {
        $inc: { quantity: item.quantity },
      });
    }

    // Notify the other party
    const isBuyer = order.buyerId.toString() === userId;
    const recipientId = isBuyer ? order.sellerId.toString() : order.buyerId.toString();
    const link = isBuyer ? '/seller/orders' : '/profile/orders';
    
    await this.notificationsService.createNotification(
      recipientId,
      'Đơn hàng bị hủy',
      `Đơn hàng ${order._id.toString().slice(-8).toUpperCase()} đã bị hủy bởi ${isBuyer ? 'người mua' : 'người bán'}.`,
      NotificationType.ORDER,
      link
    );

    return savedOrder;
  }

  async findAllForAdmin(): Promise<OrderDocument[]> {
    return this.orderModel
      .find()
      .sort({ createdAt: -1 })
      .populate('buyerId', 'fullName email avatar')
      .populate('sellerId', 'fullName email avatar')
      .exec();
  }
}
