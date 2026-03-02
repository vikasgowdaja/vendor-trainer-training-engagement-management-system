import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { NotificationType, RoleType } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

class CreateNotificationDto {
  @IsString()
  userId: string;

  @IsEnum(NotificationType)
  type: NotificationType;

  @IsString()
  title: string;

  @IsString()
  message: string;

  @IsOptional()
  meta?: Record<string, unknown>;
}

class EmailNotificationDto {
  @IsEmail()
  to: string;

  @IsString()
  subject: string;

  @IsString()
  text: string;
}

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('me')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER, RoleType.VENDOR)
  mine(@CurrentUser() user: { id: string }) {
    return this.notificationsService.listByUser(user.id);
  }

  @Post()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  create(@Body() dto: CreateNotificationDto) {
    return this.notificationsService.create(dto.userId, dto.type, dto.title, dto.message, dto.meta);
  }

  @Patch(':notificationId/read')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER, RoleType.VENDOR)
  read(@Param('notificationId') notificationId: string) {
    return this.notificationsService.markRead(notificationId);
  }

  @Post('email')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  email(@Body() dto: EmailNotificationDto) {
    return this.notificationsService.sendEmail(dto.to, dto.subject, dto.text);
  }
}