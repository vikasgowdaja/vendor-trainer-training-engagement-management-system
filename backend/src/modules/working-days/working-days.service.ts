import { Injectable } from '@nestjs/common';
import { WorkingDayStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WorkingDaysService {
  constructor(private readonly prisma: PrismaService) {}

  markDay(
    trainingId: string,
    trainerId: string,
    date: string,
    status: WorkingDayStatus,
    phaseId?: string,
    note?: string,
  ) {
    return this.prisma.workingDay.upsert({
      where: {
        trainingId_trainerId_date: {
          trainingId,
          trainerId,
          date: new Date(date),
        },
      },
      update: { status, phaseId, note, deletedAt: null },
      create: {
        trainingId,
        trainerId,
        date: new Date(date),
        status,
        phaseId,
        note,
      },
    });
  }

  listByTraining(trainingId: string) {
    return this.prisma.workingDay.findMany({
      where: { trainingId, deletedAt: null },
      orderBy: { date: 'asc' },
    });
  }

  async detectDiscontinuity(trainingId: string) {
    const workingDays = await this.prisma.workingDay.findMany({
      where: {
        trainingId,
        deletedAt: null,
        status: WorkingDayStatus.PRESENT,
      },
      orderBy: { date: 'asc' },
    });

    const disruptions: Array<{ after: Date; before: Date; gapDays: number }> = [];
    for (let index = 1; index < workingDays.length; index += 1) {
      const previous = workingDays[index - 1].date;
      const current = workingDays[index].date;
      const gapDays = Math.floor((current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24)) - 1;
      if (gapDays > 1) {
        disruptions.push({
          after: previous,
          before: current,
          gapDays,
        });
      }
    }

    return { trainingId, disruptions };
  }
}