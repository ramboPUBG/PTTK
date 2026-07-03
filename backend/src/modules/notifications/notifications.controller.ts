import { Controller, Get, Patch, Param, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async getNotifications(@CurrentUser('_id') userId: string) {
    const notifications = await this.notificationsService.getUserNotifications(userId);
    return {
      success: true,
      data: notifications,
    };
  }

  @Patch(':id/read')
  async markAsRead(
    @Param('id') notificationId: string,
    @CurrentUser('_id') userId: string,
  ) {
    const notification = await this.notificationsService.markAsRead(notificationId, userId);
    return {
      success: true,
      data: notification,
    };
  }
  
  @Patch('read-all')
  async markAllAsRead(@CurrentUser('_id') userId: string) {
    await this.notificationsService.markAllAsRead(userId);
    return {
      success: true,
      message: 'Đã đánh dấu tất cả là đã đọc',
    };
  }
}
