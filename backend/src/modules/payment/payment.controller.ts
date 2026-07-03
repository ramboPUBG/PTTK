import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrdersService } from '../orders/orders.service';
import { PaymentStatus } from './schemas/payment.schema';

@Controller('payments')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly ordersService: OrdersService,
  ) {}

  @Get('check-qr/:maGiaoDich')
  @UseGuards(JwtAuthGuard)
  async kiemTraPhienQR(@Param('maGiaoDich') maGiaoDich: string) {
    const payment = await this.paymentService.kiemTraPhienQR(maGiaoDich);
    
    // Nếu thanh toán thành công, cập nhật trạng thái đơn hàng (MOCK webhook flow)
    if (payment.trangThai === PaymentStatus.COMPLETED) {
      await this.ordersService.handlePaymentSuccess(payment.maDonHang.toString());
    } else if (payment.trangThai === PaymentStatus.EXPIRED) {
      await this.ordersService.handlePaymentFailed(payment.maDonHang.toString());
    }

    return {
      success: true,
      data: {
        maGiaoDich: payment.maGiaoDich,
        trangThai: payment.trangThai,
        maDonHang: payment.maDonHang
      }
    };
  }
}
