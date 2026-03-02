import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ExpenseType, RoleType } from '@prisma/client';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ExpensesService } from './expenses.service';

class CreateExpenseDto {
  @IsString()
  trainingId: string;

  @IsOptional()
  @IsString()
  phaseId?: string;

  @IsEnum(ExpenseType)
  type: ExpenseType;

  @IsNumber()
  amount: number;

  @IsDateString()
  incurredOn: string;

  @IsOptional()
  @IsString()
  description?: string;
}

@Controller('expenses')
@UseGuards(JwtAuthGuard)
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  create(@Body() dto: CreateExpenseDto, @CurrentUser() user: { id: string }) {
    return this.expensesService.create(
      dto.trainingId,
      user.id,
      dto.type,
      dto.amount,
      dto.incurredOn,
      dto.description,
      dto.phaseId,
    );
  }

  @Get('training/:trainingId')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER)
  listByTraining(@Param('trainingId') trainingId: string) {
    return this.expensesService.listByTraining(trainingId);
  }
}