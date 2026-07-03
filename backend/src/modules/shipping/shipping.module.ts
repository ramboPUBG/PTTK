import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ShippingService } from './shipping.service';
import { ShippingController } from './shipping.controller';
import { Shipping, ShippingSchema } from './schemas/shipping.schema';
import { ShippingProvider, ShippingProviderSchema } from './schemas/shipping-provider.schema';
import { Order, OrderSchema } from '../orders/schemas/order.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Shipping.name, schema: ShippingSchema },
      { name: ShippingProvider.name, schema: ShippingProviderSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
  ],
  controllers: [ShippingController],
  providers: [ShippingService],
  exports: [ShippingService],
})
export class ShippingModule {}
