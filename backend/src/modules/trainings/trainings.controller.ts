import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TrainingsService } from './trainings.service';
import { CreateTrainingDto } from './dto/create-training.dto';

@Controller('trainings')
@UseGuards(JwtAuthGuard)
export class TrainingsController {
  constructor(private readonly trainingsService: TrainingsService) {}

  @Post()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  create(@Body() dto: CreateTrainingDto) {
    return this.trainingsService.create(dto);
  }

  @Get()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER, RoleType.VENDOR)
  findAll(@CurrentUser() user: { id: string; role: RoleType }) {
    return this.trainingsService.findAll(user);
  }

  @Get(':trainingId/worked-days')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER)
  workedDays(@Param('trainingId') trainingId: string) {
    return this.trainingsService.getWorkedDays(trainingId);
  }

  @Get(':trainingId/disruptions')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  disruptions(@Param('trainingId') trainingId: string) {
    return this.trainingsService.getDisruptions(trainingId);
  }
}