import { Injectable } from '@nestjs/common';
import { TrainingStatus, WorkingDayStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const [totalTrainings, totalVendors, totalTrainers, invoices] = await Promise.all([
      this.prisma.training.count({ where: { deletedAt: null } }),
      this.prisma.vendor.count({ where: { deletedAt: null } }),
      this.prisma.trainerProfile.count({ where: { deletedAt: null } }),
      this.prisma.invoice.findMany({ where: { deletedAt: null }, select: { netAmount: true } }),
    ]);

    const totalRevenue = invoices.reduce((sum, invoice) => sum + Number(invoice.netAmount), 0);

    return { totalTrainings, totalVendors, totalTrainers, totalRevenue };
  }

  async revenuePerVendor() {
    const result = await this.prisma.invoice.groupBy({
      by: ['vendorId'],
      _sum: { netAmount: true },
      where: { deletedAt: null },
    });

    const vendors = await this.prisma.vendor.findMany({ where: { id: { in: result.map((r) => r.vendorId) } } });

    return result.map((row) => ({
      vendorId: row.vendorId,
      vendorName: vendors.find((v) => v.id === row.vendorId)?.name ?? 'Unknown',
      revenue: Number(row._sum.netAmount ?? 0),
    }));
  }

  async utilization() {
    const [presentDays, totalActiveTrainings, trainersCount] = await Promise.all([
      this.prisma.workingDay.count({ where: { status: WorkingDayStatus.PRESENT, deletedAt: null } }),
      this.prisma.training.count({ where: { status: { in: [TrainingStatus.PLANNED, TrainingStatus.IN_PROGRESS] }, deletedAt: null } }),
      this.prisma.trainerProfile.count({ where: { deletedAt: null } }),
    ]);

    const denominator = Math.max(totalActiveTrainings * 22, 1) * Math.max(trainersCount, 1);
    return {
      presentDays,
      denominator,
      utilizationPercent: Number(((presentDays / denominator) * 100).toFixed(2)),
    };
  }

  async upcomingTrainings() {
    const now = new Date();
    const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    return this.prisma.training.findMany({
      where: {
        deletedAt: null,
        status: TrainingStatus.PLANNED,
        startDate: {
          gte: now,
          lte: inThreeDays,
        },
      },
      include: { vendor: true, trainer: { include: { user: true } } },
    });
  }
}