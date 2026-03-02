import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsString } from 'class-validator';
import { RoleType } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { InvoicesService } from './invoices.service';

class DraftInvoiceDto {
  @IsString()
  trainingId: string;
}

@Controller('invoices')
@UseGuards(JwtAuthGuard)
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.VENDOR)
  listAll() {
    return this.invoicesService.listAll();
  }

  @Post('draft')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  createDraft(@Body() dto: DraftInvoiceDto) {
    return this.invoicesService.createDraft(dto.trainingId);
  }

  @Post(':invoiceId/pdf')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  pdf(@Param('invoiceId') invoiceId: string) {
    return this.invoicesService.generatePdf(invoiceId);
  }

  @Get('trainer/:trainerId/payout-summary')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.TRAINER)
  payoutSummary(@Param('trainerId') trainerId: string) {
    return this.invoicesService.trainerPayoutSummary(trainerId);
  }
}