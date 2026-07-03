import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ShippingService } from './shipping.service';
import { CreateShippingDto, UpdateShippingStatusDto } from './dto/create-shipping.dto';
import { CreateShippingProviderDto, UpdateShippingProviderDto } from './dto/shipping-provider.dto';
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

  // ---- Shipping Providers Endpoints ----

  @Post('providers')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async createProvider(@Body() dto: CreateShippingProviderDto) {
    const provider = await this.shippingService.createProvider(dto);
    return {
      success: true,
      message: 'Thêm mới đơn vị vận chuyển thành công',
      data: provider,
    };
  }

  @Get('providers/active')
  async getActiveProviders() {
    const providers = await this.shippingService.getActiveProviders();
    return {
      success: true,
      data: providers,
    };
  }

  @Get('providers')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getAllProviders() {
    const providers = await this.shippingService.getAllProviders();
    return {
      success: true,
      data: providers,
    };
  }

  @Patch('providers/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async updateProvider(
    @Param('id') id: string,
    @Body() dto: UpdateShippingProviderDto,
  ) {
    const provider = await this.shippingService.updateProvider(id, dto);
    return {
      success: true,
      message: 'Cập nhật đơn vị vận chuyển thành công',
      data: provider,
    };
  }

  @Delete('providers/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async deleteProvider(@Param('id') id: string) {
    return this.shippingService.deleteProvider(id);
  }
}
