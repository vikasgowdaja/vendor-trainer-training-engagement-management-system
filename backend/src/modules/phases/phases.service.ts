import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PhasesService {
  constructor(private readonly prisma: PrismaService) {}

  listByTraining(trainingId: string) {
    return this.prisma.trainingPhase.findMany({
      where: { trainingId, deletedAt: null },
      orderBy: { startDate: 'asc' },
    });
  }

  create(trainingId: string, name: string, startDate: string, endDate: string, plannedDays: number, disruptionReason?: string) {
    return this.prisma.trainingPhase.create({
      data: {
        trainingId,
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        plannedDays,
        disruptionReason,
      },
    });
  }
}