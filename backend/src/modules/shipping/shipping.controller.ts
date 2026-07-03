import { Controller, Post, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ShippingService } from './shipping.service';
import { CreateShippingDto, UpdateShippingStatusDto } from './dto/create-shipping.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('shipping')
@UseGuards(JwtAuthGuard)
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  async createShipping(@Body() dto: CreateShippingDto) {
    const shipping = await this.shippingService.createShipping(dto);
    return {
      success: true,
      message: 'Tạo thông tin giao vận thành công',
      data: shipping,
    };
  }

  @Get('order/:orderId')
  async getShippingByOrder(@Param('orderId') orderId: string) {
    const shipping = await this.shippingService.getShippingByOrder(orderId);
    return {
      success: true,
      data: shipping,
    };
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async updateShippingStatus(
    @Param('id') id: string,
    @Body() dto: UpdateShippingStatusDto,
  ) {
    const shipping = await this.shippingService.updateShippingStatus(id, dto);
    return {
      success: true,
      message: 'Cập nhật trạng thái giao vận thành công',
      data: shipping,
    };
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getAllShipping() {
    const shipping = await this.shippingService.getAllShipping();
    return {
      success: true,
      data: shipping,
    };
  }
}
