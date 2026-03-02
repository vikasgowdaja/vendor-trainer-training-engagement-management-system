import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { RoleType } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { PhasesService } from './phases.service';

class CreatePhaseDto {
  @IsString()
  trainingId: string;

  @IsString()
  name: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsNumber()
  plannedDays: number;

  @IsOptional()
  @IsString()
  disruptionReason?: string;
}

@Controller('phases')
@UseGuards(JwtAuthGuard)
export class PhasesController {
  constructor(private readonly phasesService: PhasesService) {}

  @Get('training/:trainingId')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER, RoleType.VENDOR)
  listByTraining(@Param('trainingId') trainingId: string) {
    return this.phasesService.listByTraining(trainingId);
  }

  @Post()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  create(@Body() dto: CreatePhaseDto) {
    return this.phasesService.create(
      dto.trainingId,
      dto.name,
      dto.startDate,
      dto.endDate,
      dto.plannedDays,
      dto.disruptionReason,
    );
  }
}