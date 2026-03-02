import { PricingType, TrainingStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateTrainingDto {
  @IsString()
  title: string;

  @IsString()
  vendorId: string;

  @IsOptional()
  @IsString()
  trainerId?: string;

  @IsString()
  collegeOrCompany: string;

  @IsEnum(PricingType)
  pricingType: PricingType;

  @IsOptional()
  @IsNumber()
  pricePerDay?: number;

  @IsOptional()
  @IsNumber()
  totalProjectPrice?: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsEnum(TrainingStatus)
  status?: TrainingStatus;
}