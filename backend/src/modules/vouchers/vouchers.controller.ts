import { Controller, Get, Post, Body, UseGuards, Request, Param } from '@nestjs/common';
import { VouchersService } from './vouchers.service';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { ValidateVoucherDto } from './dto/validate-voucher.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('vouchers')
export class VouchersController {
  constructor(private readonly vouchersService: VouchersService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('seller', 'admin')
  @Post()
  async create(@Body() createVoucherDto: CreateVoucherDto, @Request() req: any) {
    // If Admin, they can create global vouchers without sellerId. For now, we bind to req.user._id if seller.
    const sellerId = req.user.role === 'seller' ? req.user._id : undefined;
    return this.vouchersService.create(createVoucherDto, sellerId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('seller')
  @Get('seller')
  async findBySeller(@Request() req: any) {
    return this.vouchersService.findBySeller(req.user._id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin')
  async findAll() {
    return this.vouchersService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('admin/:id/toggle')
  async toggleActive(@Param('id') id: string) {
    return this.vouchersService.toggleActive(id);
  }

  @Get('shop/:sellerId')
  async findActiveByShop(@Param('sellerId') sellerId: string) {
    return this.vouchersService.findActiveBySeller(sellerId);
  }

  @Post('validate')
  async validate(@Body() validateDto: ValidateVoucherDto) {
    return this.vouchersService.validateVoucher(validateDto);
  }
}
