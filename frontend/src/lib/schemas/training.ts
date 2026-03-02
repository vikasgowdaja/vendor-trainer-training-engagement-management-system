import { z } from "zod";

export const createTrainingSchema = z.object({
  title: z.string().min(3),
  vendorId: z.string().min(1),
  trainerId: z.string().optional(),
  collegeOrCompany: z.string().min(2),
  pricingType: z.enum(["PER_DAY", "FIXED_PROJECT"]),
  pricePerDay: z.coerce.number().optional(),
  totalProjectPrice: z.coerce.number().optional(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  status: z.enum(["DRAFT", "PLANNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).default("PLANNED"),
});

export type CreateTrainingForm = z.infer<typeof createTrainingSchema>;
export type CreateTrainingFormInput = z.input<typeof createTrainingSchema>;