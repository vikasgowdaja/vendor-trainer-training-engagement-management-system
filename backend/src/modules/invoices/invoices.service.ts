import { BadRequestException, Injectable } from '@nestjs/common';
import { InvoiceStatus, PricingType, WorkingDayStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildInvoiceHtml } from '../../utils/invoice-template';
import { resolvePublicFileUrl } from '../../utils/storage';
import * as fs from 'fs';
import * as path from 'path';
import puppeteer from 'puppeteer';

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async createDraft(trainingId: string) {
    const training = await this.prisma.training.findUnique({ where: { id: trainingId }, include: { vendor: true } });
    if (!training) {
      throw new BadRequestException('Training not found');
    }

    const presentDays = await this.prisma.workingDay.count({
      where: { trainingId, status: WorkingDayStatus.PRESENT, deletedAt: null },
    });

    const expenseAgg = await this.prisma.expense.aggregate({
      where: { trainingId, deletedAt: null },
      _sum: { amount: true },
    });

    const expenseAmount = Number(expenseAgg._sum.amount ?? 0);
    const taxConfig = await this.prisma.taxConfiguration.findFirst({ where: { active: true, deletedAt: null }, orderBy: { effectiveOn: 'desc' } });

    const baseAmount =
      training.pricingType === PricingType.PER_DAY
        ? Number(training.pricePerDay ?? 0) * presentDays
        : Number(training.totalProjectPrice ?? 0);

    const taxPercent = Number(taxConfig?.taxPercent ?? 0);
    const tdsPercent = Number(taxConfig?.tdsPercent ?? 0);
    const grossAmount = baseAmount + expenseAmount + (baseAmount + expenseAmount) * (taxPercent / 100);
    const tdsAmount = grossAmount * (tdsPercent / 100);
    const netAmount = grossAmount - tdsAmount;

    const invoice = await this.prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        trainingId: training.id,
        vendorId: training.vendorId,
        trainerId: training.trainerId,
        workedDays: presentDays,
        baseAmount,
        expenseAmount,
        taxPercent,
        tdsPercent,
        grossAmount,
        tdsAmount,
        netAmount,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        status: InvoiceStatus.DRAFT,
      },
    });

    return invoice;
  }

  listAll() {
    return this.prisma.invoice.findMany({
      where: { deletedAt: null },
      include: { training: true, vendor: true, trainer: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async generatePdf(invoiceId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { training: true, vendor: true },
    });

    if (!invoice) {
      throw new BadRequestException('Invoice not found');
    }

    const html = buildInvoiceHtml({
      invoiceNumber: invoice.invoiceNumber,
      trainingTitle: invoice.training.title,
      vendorName: invoice.vendor.name,
      workedDays: invoice.workedDays,
      baseAmount: Number(invoice.baseAmount),
      expenseAmount: Number(invoice.expenseAmount),
      taxPercent: Number(invoice.taxPercent),
      tdsPercent: Number(invoice.tdsPercent),
      grossAmount: Number(invoice.grossAmount),
      tdsAmount: Number(invoice.tdsAmount),
      netAmount: Number(invoice.netAmount),
    });

    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setContent(html);

    const outputDir = path.join(process.cwd(), 'generated', 'invoices');
    fs.mkdirSync(outputDir, { recursive: true });
    const fileName = `${invoice.invoiceNumber}.pdf`;
    const filePath = path.join(outputDir, fileName);

    await page.pdf({ path: filePath, format: 'A4' });
    await browser.close();

    const pdfUrl = resolvePublicFileUrl(`invoices/${fileName}`);
    await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: { pdfUrl, status: InvoiceStatus.SENT },
    });

    return { invoiceId, pdfUrl };
  }

  async trainerPayoutSummary(trainerId: string) {
    const trainer = await this.prisma.trainerProfile.findUnique({ where: { id: trainerId } });
    if (!trainer) {
      throw new BadRequestException('Trainer not found');
    }

    const workedDays = await this.prisma.workingDay.count({
      where: { trainerId, status: WorkingDayStatus.PRESENT, deletedAt: null },
    });

    const payoutRate = Number(trainer.payoutRatePerDay ?? 0);
    return {
      trainerId,
      workedDays,
      payoutRate,
      projectedPayout: workedDays * payoutRate,
    };
  }
}