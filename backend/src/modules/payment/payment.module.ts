import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VnpayService } from './vnpay.service';
import { VnpayController } from './vnpay.controller';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { Payment, PaymentSchema } from './schemas/payment.schema';
import { Order, OrderSchema } from '../orders/schemas/order.schema';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
      { name: Payment.name, schema: PaymentSchema }
    ]),
    forwardRef(() => OrdersModule),
  ],
  controllers: [VnpayController, PaymentController],
  providers: [VnpayService, PaymentService],
  exports: [VnpayService, PaymentService],
})
export class PaymentModule {}
