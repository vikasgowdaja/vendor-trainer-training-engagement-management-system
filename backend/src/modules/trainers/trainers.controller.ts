import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TrainersService } from './trainers.service';

class CreateTrainerProfileDto {
  @IsString()
  userId: string;

  @IsOptional()
  @IsString()
  employeeCode?: string;

  @IsOptional()
  @IsNumber()
  payoutRatePerDay?: number;

  @IsArray()
  skills: string[];
}

@Controller('trainers')
@UseGuards(JwtAuthGuard)
export class TrainersController {
  constructor(private readonly trainersService: TrainersService) {}

  @Get()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  findAll() {
    return this.trainersService.findAll();
  }

  @Post()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  create(@Body() dto: CreateTrainerProfileDto) {
    return this.trainersService.create(dto.userId, dto.employeeCode, dto.payoutRatePerDay, dto.skills);
  }
}