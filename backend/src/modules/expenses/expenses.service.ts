import { Injectable } from '@nestjs/common';
import { ExpenseType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  create(
    trainingId: string,
    createdById: string,
    type: ExpenseType,
    amount: number,
    incurredOn: string,
    description?: string,
    phaseId?: string,
  ) {
    return this.prisma.expense.create({
      data: {
        trainingId,
        phaseId,
        createdById,
        type,
        amount,
        incurredOn: new Date(incurredOn),
        description,
      },
    });
  }

  listByTraining(trainingId: string) {
    return this.prisma.expense.findMany({
      where: { trainingId, deletedAt: null },
      orderBy: { incurredOn: 'desc' },
    });
  }
}