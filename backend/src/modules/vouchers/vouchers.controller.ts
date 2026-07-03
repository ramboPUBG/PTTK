import { Controller, Get, Post, Body, Param, Patch, UseGuards } from '@nestjs/common';
import { VouchersService } from './vouchers.service';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { ValidateVoucherDto } from './dto/validate-voucher.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('vouchers')
export class VouchersController {
  constructor(private readonly vouchersService: VouchersService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async create(
    @Body() createVoucherDto: CreateVoucherDto,
  ) {
    const voucher = await this.vouchersService.create(createVoucherDto);
    return {
      success: true,
      message: 'Tạo mã khuyến mãi thành công',
      data: voucher,
    };
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async findAll() {
    const vouchers = await this.vouchersService.findAll();
    return {
      success: true,
      data: vouchers,
    };
  }

  @Get('active')
  async findActive() {
    const vouchers = await this.vouchersService.findActive();
    return {
      success: true,
      data: vouchers,
    };
  }

  @Patch(':id/toggle')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async toggleActive(@Param('id') id: string) {
    const voucher = await this.vouchersService.toggleActive(id);
    return {
      success: true,
      message: voucher.isActive ? 'Đã bật mã khuyến mãi' : 'Đã tắt mã khuyến mãi',
      data: voucher,
    };
  }

  @Post('validate')
  @UseGuards(JwtAuthGuard)
  async validateVoucher(@Body() validateDto: ValidateVoucherDto) {
    const result = await this.vouchersService.validateVoucher(validateDto);
    return {
      success: true,
      message: 'Áp dụng mã khuyến mãi thành công',
      data: result,
    };
  }
}
