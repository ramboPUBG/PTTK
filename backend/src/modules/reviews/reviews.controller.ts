import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createReview(
    @CurrentUser('_id') buyerId: string,
    @Body() dto: CreateReviewDto,
  ) {
    const review = await this.reviewsService.createReview(buyerId, dto);
    return {
      success: true,
      message: 'Đánh giá sản phẩm thành công',
      data: review,
    };
  }

  @Get('product/:productId')
  async getProductReviews(@Param('productId') productId: string) {
    const reviews = await this.reviewsService.getProductReviews(productId);
    return {
      success: true,
      data: reviews,
    };
  }

  @Get('product/:productId/stats')
  async getProductRatingStats(@Param('productId') productId: string) {
    const stats = await this.reviewsService.getProductRatingStats(productId);
    return {
      success: true,
      data: stats,
    };
  }

  @Get('order/:orderId/reviewed')
  @UseGuards(JwtAuthGuard)
  async getReviewedProductIdsForOrder(@Param('orderId') orderId: string) {
    const reviewedProductIds = await this.reviewsService.getReviewedProductIdsForOrder(orderId);
    return {
      success: true,
      data: reviewedProductIds,
    };
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getAllReviews() {
    const reviews = await this.reviewsService.getAllReviews();
    return {
      success: true,
      data: reviews,
    };
  }
}
