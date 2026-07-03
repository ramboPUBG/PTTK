import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { Order, OrderDocument, OrderStatus } from '../orders/schemas/order.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { Product, ProductDocument } from '../products/schemas/product.schema';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async createReview(buyerId: string, dto: CreateReviewDto): Promise<ReviewDocument> {
    const orderObjectId = new Types.ObjectId(dto.orderId);
    const productObjectId = new Types.ObjectId(dto.productId);
    const buyerObjectId = new Types.ObjectId(buyerId);

    // 1. Verify that order exists, is DELIVERED, and belongs to buyer
    const order = await this.orderModel.findOne({
      _id: orderObjectId,
      buyerId: buyerObjectId,
      orderStatus: OrderStatus.DELIVERED,
    });

    if (!order) {
      throw new BadRequestException('Đơn hàng không tồn tại, chưa được giao thành công hoặc không thuộc về bạn');
    }

    // 2. Verify product belongs to order items
    const hasProduct = order.items.some((item) => item.productId.toString() === dto.productId);
    if (!hasProduct) {
      throw new BadRequestException('Sản phẩm này không nằm trong đơn hàng của bạn');
    }

    // 3. Verify duplicate review
    const existingReview = await this.reviewModel.findOne({
      orderId: orderObjectId,
      productId: productObjectId,
    });

    if (existingReview) {
      throw new BadRequestException('Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi');
    }

    // 4. Create review
    const newReview = await this.reviewModel.create({
      orderId: orderObjectId,
      productId: productObjectId,
      buyerId: buyerObjectId,
      rating: dto.rating,
      comment: dto.comment,
    });

    return newReview;
  }

  async getProductReviews(productId: string): Promise<ReviewDocument[]> {
    return this.reviewModel
      .find({ productId: new Types.ObjectId(productId) })
      .populate('buyerId', 'fullName avatar')
      .sort({ createdAt: -1 })
      .exec();
  }

  async getProductRatingStats(productId: string) {
    const stats = await this.reviewModel.aggregate([
      { $match: { productId: new Types.ObjectId(productId) } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length === 0) {
      return { avgRating: 0, totalReviews: 0 };
    }

    return {
      avgRating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].totalReviews,
    };
  }

  async getReviewedProductIdsForOrder(orderId: string): Promise<string[]> {
    const reviews = await this.reviewModel.find({ orderId: new Types.ObjectId(orderId) }).select('productId').exec();
    return reviews.map((r) => r.productId.toString());
  }

  async getAllReviews(): Promise<any[]> {
    return this.reviewModel
      .find()
      .populate('buyerId', 'fullName avatar')
      .populate('productId', 'title images')
      .sort({ createdAt: -1 })
      .exec();
  }
}
