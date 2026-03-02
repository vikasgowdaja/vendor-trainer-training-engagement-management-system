import { Module } from '@nestjs/common';
import { WorkingDaysService } from './working-days.service';
import { WorkingDaysController } from './working-days.controller';

@Module({
  providers: [WorkingDaysService],
  controllers: [WorkingDaysController],
  exports: [WorkingDaysService],
})
export class WorkingDaysModule {}