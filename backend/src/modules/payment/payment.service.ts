import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument, PaymentMethod, PaymentStatus } from './schemas/payment.schema';
import { OrderDocument, OrderStatus } from '../orders/schemas/order.schema';

@Injectable()
export class PaymentService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  /**
   * UC6: Xử lý giao dịch (Mô phỏng gọi cổng thanh toán MoMo/ZaloPay/QR)
   */
  async xuLyGiaoDich(order: OrderDocument, phuongThuc: PaymentMethod): Promise<PaymentDocument> {
    const maGiaoDich = `TXN_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5); // Hết hạn sau 5 phút

    let qrCodeUrl = '';
    // Mock QR Code generation (In real app, call MoMo/ZaloPay API)
    if (phuongThuc === PaymentMethod.MOMO) {
      qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=momo://pay?amount=${order.totalAmount}&txn=${maGiaoDich}`;
    } else if (phuongThuc === PaymentMethod.ZALOPAY) {
      qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=zalopay://pay?amount=${order.totalAmount}&txn=${maGiaoDich}`;
    } else if (phuongThuc === PaymentMethod.QR_CODE) {
      qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=vnpayqr://pay?amount=${order.totalAmount}&txn=${maGiaoDich}`;
    } else if (phuongThuc === PaymentMethod.VNPAY) {
       // VNPAY uses a redirect link, but for consistency in mock, we can generate a QR or just keep the old logic.
    }

    const newPayment = new this.paymentModel({
      maGiaoDich,
      maDonHang: order._id,
      phuongThuc,
      soTien: order.totalAmount,
      trangThai: PaymentStatus.PENDING,
      qrCodeUrl,
      expiresAt
    });

    return newPayment.save();
  }

  /**
   * UC6: Kiểm tra phiên QR (Polling từ Client)
   */
  async kiemTraPhienQR(maGiaoDich: string): Promise<PaymentDocument> {
    const payment = await this.paymentModel.findOne({ maGiaoDich });
    if (!payment) {
      throw new BadRequestException('Không tìm thấy giao dịch');
    }

    if (payment.trangThai === PaymentStatus.PENDING) {
      if (payment.expiresAt && new Date() > payment.expiresAt) {
        // Hủy phiên QR hết hạn
        payment.trangThai = PaymentStatus.EXPIRED;
        await payment.save();
      } else {
        // MOCK: Giả lập thanh toán thành công ngẫu nhiên (chỉ dùng cho mục đích demo/đồ án)
        // Trong thực tế, trạng thái này được cập nhật bởi Webhook từ cổng thanh toán.
        const isPaid = Math.random() > 0.8; // 20% chance to succeed on polling
        if (isPaid) {
          payment.trangThai = PaymentStatus.COMPLETED;
          await payment.save();
        }
      }
    }
    return payment;
  }

  /**
   * Cập nhật trạng thái bằng tay (Dành cho Webhook thực tế)
   */
  async capNhatTrangThai(maGiaoDich: string, trangThai: PaymentStatus): Promise<PaymentDocument> {
    const payment = await this.paymentModel.findOneAndUpdate(
      { maGiaoDich },
      { trangThai },
      { new: true }
    );
    if (!payment) {
      throw new BadRequestException('Không tìm thấy giao dịch');
    }
    return payment;
  }

  /**
   * UC6: Hoàn tiền
   */
  async hoanTien(maGiaoDich: string): Promise<boolean> {
    const payment = await this.paymentModel.findOne({ maGiaoDich });
    if (!payment || payment.trangThai !== PaymentStatus.COMPLETED) {
      return false;
    }
    // Logic gọi cổng thanh toán để refund
    // ...
    return true;
  }
}
