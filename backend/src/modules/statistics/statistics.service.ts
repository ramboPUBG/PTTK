import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from '../orders/schemas/order.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Product, ProductDocument, ProductStatus } from '../products/schemas/product.schema';

@Injectable()
export class StatisticsService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async getDashboardStats() {
    const totalUsers = await this.userModel.countDocuments();
    const successfulOrdersCount = await this.orderModel.countDocuments({
      orderStatus: OrderStatus.DELIVERED,
    });

    const revenueResult = await this.orderModel.aggregate([
      { $match: { orderStatus: { $ne: OrderStatus.CANCELLED } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
        },
      },
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Recent orders
    const recentOrders = await this.orderModel
      .find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('buyerId', 'fullName email avatar')
      .exec();

    // Mock chart data for last 7 days
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      chartData.push({
        name: d.toLocaleDateString('vi-VN', {
          month: '2-digit',
          day: '2-digit',
        }),
        revenue: Math.floor(Math.random() * 5000000) + 1000000,
      });
    }

    // Low stock products
    const lowStockProducts = await this.productModel
      .find({ status: ProductStatus.ACTIVE, totalStock: { $lt: 10 } })
      .select('title totalStock variants imageUrl')
      .limit(10)
      .exec();

    return {
      totalUsers,
      successfulOrdersCount,
      totalRevenue,
      recentOrders,
      chartData,
      lowStockProducts,
    };
  }
}
