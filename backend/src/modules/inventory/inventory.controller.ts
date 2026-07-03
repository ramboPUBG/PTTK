import { Controller, Post, Get, Body, UseGuards, Query } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateInventoryTransactionDto } from './dto/create-inventory.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('transaction')
  async createTransaction(
    @CurrentUser('_id') userId: string,
    @Body() dto: CreateInventoryTransactionDto,
  ) {
    const transaction = await this.inventoryService.createTransaction(userId, dto);
    return {
      success: true,
      message: 'Giao dịch kho thành công',
      data: transaction,
    };
  }

  @Get('transactions')
  async getTransactions(@Query('productId') productId?: string) {
    const transactions = await this.inventoryService.getTransactions(productId);
    return {
      success: true,
      data: transactions,
    };
  }
}
