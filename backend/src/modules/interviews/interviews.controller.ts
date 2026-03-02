import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { InterviewPlatform, RoleType } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsString, IsUrl } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { InterviewsService } from './interviews.service';

class CreateInterviewDto {
  @IsString()
  trainingId: string;

  @IsString()
  vendorId: string;

  @IsString()
  trainerId: string;

  @IsEnum(InterviewPlatform)
  platform: InterviewPlatform;

  @IsUrl()
  meetingLink: string;

  @IsDateString()
  scheduledAt: string;

  @IsOptional()
  @IsString()
  note?: string;
}

@Controller('interviews')
@UseGuards(JwtAuthGuard)
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Get()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER, RoleType.VENDOR)
  listAll() {
    return this.interviewsService.listAll();
  }

  @Post()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  create(@Body() dto: CreateInterviewDto, @CurrentUser() user: { id: string }) {
    return this.interviewsService.create(
      dto.trainingId,
      dto.vendorId,
      dto.trainerId,
      user.id,
      dto.platform,
      dto.meetingLink,
      dto.scheduledAt,
      dto.note,
    );
  }
}