import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { RoleType, WorkingDayStatus } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { WorkingDaysService } from './working-days.service';

class MarkDayDto {
  @IsString()
  trainingId: string;

  @IsString()
  trainerId: string;

  @IsOptional()
  @IsString()
  phaseId?: string;

  @IsDateString()
  date: string;

  @IsEnum(WorkingDayStatus)
  status: WorkingDayStatus;

  @IsOptional()
  @IsString()
  note?: string;
}

@Controller('working-days')
@UseGuards(JwtAuthGuard)
export class WorkingDaysController {
  constructor(private readonly workingDaysService: WorkingDaysService) {}

  @Post()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER)
  mark(@Body() dto: MarkDayDto) {
    return this.workingDaysService.markDay(
      dto.trainingId,
      dto.trainerId,
      dto.date,
      dto.status,
      dto.phaseId,
      dto.note,
    );
  }

  @Get('training/:trainingId')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER, RoleType.VENDOR)
  listByTraining(@Param('trainingId') trainingId: string) {
    return this.workingDaysService.listByTraining(trainingId);
  }

  @Get('training/:trainingId/discontinuity')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  discontinuity(@Param('trainingId') trainingId: string) {
    return this.workingDaysService.detectDiscontinuity(trainingId);
  }
}