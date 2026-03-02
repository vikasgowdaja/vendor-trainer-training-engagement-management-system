import { BadRequestException, Injectable } from '@nestjs/common';
import { PricingType, RoleType, WorkingDayStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTrainingDto } from './dto/create-training.dto';

@Injectable()
export class TrainingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTrainingDto) {
    if (dto.pricingType === PricingType.PER_DAY && !dto.pricePerDay) {
      throw new BadRequestException('Price per day is required for PER_DAY pricing');
    }

    if (dto.pricingType === PricingType.FIXED_PROJECT && !dto.totalProjectPrice) {
      throw new BadRequestException('Total project price is required for FIXED_PROJECT pricing');
    }

    if (dto.trainerId) {
      await this.assertTrainerAvailability(dto.trainerId, new Date(dto.startDate), new Date(dto.endDate));
    }

    return this.prisma.training.create({
      data: {
        title: dto.title,
        vendorId: dto.vendorId,
        trainerId: dto.trainerId,
        collegeOrCompany: dto.collegeOrCompany,
        pricingType: dto.pricingType,
        pricePerDay: dto.pricePerDay,
        totalProjectPrice: dto.totalProjectPrice,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        status: dto.status,
      },
    });
  }

  async findAll(user: { role: RoleType; id: string }) {
    if (user.role === RoleType.VENDOR) {
      const vendorProfile = await this.prisma.vendorProfile.findFirst({ where: { userId: user.id, deletedAt: null } });
      if (!vendorProfile) {
        return [];
      }

      return this.prisma.training.findMany({
        where: { vendorId: vendorProfile.vendorId, deletedAt: null },
        select: {
          id: true,
          title: true,
          collegeOrCompany: true,
          pricingType: true,
          startDate: true,
          endDate: true,
          status: true,
          phases: true,
          trainer: {
            select: {
              id: true,
              user: { select: { fullName: true } },
            },
          },
        },
      });
    }

    return this.prisma.training.findMany({
      where: { deletedAt: null },
      include: {
        vendor: true,
        trainer: { include: { user: { select: { fullName: true, email: true, phoneMasked: true } } } },
        phases: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getWorkedDays(trainingId: string) {
    const count = await this.prisma.workingDay.count({
      where: {
        trainingId,
        deletedAt: null,
        status: WorkingDayStatus.PRESENT,
      },
    });

    return { trainingId, workedDays: count };
  }

  async getDisruptions(trainingId: string) {
    const phases = await this.prisma.trainingPhase.findMany({
      where: { trainingId, deletedAt: null },
      orderBy: { startDate: 'asc' },
    });

    const gaps: Array<{ from: Date; to: Date; gapDays: number }> = [];
    for (let index = 1; index < phases.length; index += 1) {
      const previous = phases[index - 1];
      const current = phases[index];
      const gapDays = Math.floor((current.startDate.getTime() - previous.endDate.getTime()) / (1000 * 60 * 60 * 24)) - 1;
      if (gapDays > 0) {
        gaps.push({ from: previous.endDate, to: current.startDate, gapDays });
      }
    }

    return { trainingId, gaps };
  }

  private async assertTrainerAvailability(trainerId: string, startDate: Date, endDate: Date) {
    const conflict = await this.prisma.training.findFirst({
      where: {
        trainerId,
        deletedAt: null,
        status: { in: ['PLANNED', 'IN_PROGRESS'] },
        OR: [
          { startDate: { lte: endDate }, endDate: { gte: startDate } },
          { startDate: { gte: startDate, lte: endDate } },
        ],
      },
    });

    if (conflict) {
      throw new BadRequestException(`Trainer conflict with training ${conflict.title}`);
    }
  }
}