import { Controller, Post, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ReturnsService } from './returns.service';
import { CreateReturnDto, UpdateReturnStatusDto } from './dto/create-return.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('returns')
@UseGuards(JwtAuthGuard)
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Post()
  async createReturnRequest(
    @CurrentUser('_id') userId: string,
    @Body() dto: CreateReturnDto,
  ) {
    const returnRequest = await this.returnsService.createReturnRequest(userId, dto);
    return {
      success: true,
      message: 'Gửi yêu cầu đổi trả thành công',
      data: returnRequest,
    };
  }

  @Get('my')
  async getMyReturnRequests(@CurrentUser('_id') userId: string) {
    const returnRequests = await this.returnsService.getMyReturnRequests(userId);
    return {
      success: true,
      data: returnRequests,
    };
  }

  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getAllReturnRequests() {
    const returnRequests = await this.returnsService.getAllReturnRequests();
    return {
      success: true,
      data: returnRequests,
    };
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async updateReturnStatus(
    @Param('id') id: string,
    @Body() dto: UpdateReturnStatusDto,
  ) {
    const returnRequest = await this.returnsService.updateReturnStatus(id, dto);
    return {
      success: true,
      message: 'Cập nhật trạng thái đổi trả thành công',
      data: returnRequest,
    };
  }
}
