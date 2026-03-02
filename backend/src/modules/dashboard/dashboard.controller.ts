import { Controller, Get, UseGuards } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  summary() {
    return this.dashboardService.summary();
  }

  @Get('revenue-per-vendor')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  revenuePerVendor() {
    return this.dashboardService.revenuePerVendor();
  }

  @Get('utilization')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  utilization() {
    return this.dashboardService.utilization();
  }

  @Get('upcoming-trainings')
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  upcomingTrainings() {
    return this.dashboardService.upcomingTrainings();
  }
}