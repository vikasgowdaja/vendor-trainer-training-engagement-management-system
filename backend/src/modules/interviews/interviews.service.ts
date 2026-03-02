import { Injectable } from '@nestjs/common';
import { InterviewPlatform } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class InterviewsService {
  constructor(private readonly prisma: PrismaService) {}

  create(
    trainingId: string,
    vendorId: string,
    trainerId: string,
    scheduledById: string,
    platform: InterviewPlatform,
    meetingLink: string,
    scheduledAt: string,
    note?: string,
  ) {
    return this.prisma.interview.create({
      data: {
        trainingId,
        vendorId,
        trainerId,
        scheduledById,
        platform,
        meetingLink,
        scheduledAt: new Date(scheduledAt),
        note,
      },
      include: {
        trainer: { include: { user: { select: { id: true, fullName: true } } } },
        vendor: { select: { id: true, name: true } },
      },
    });
  }

  listAll() {
    return this.prisma.interview.findMany({
      where: { deletedAt: null },
      include: {
        trainer: { include: { user: { select: { id: true, fullName: true } } } },
        vendor: { select: { id: true, name: true } },
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }
}