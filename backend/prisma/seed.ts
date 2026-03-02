import { PrismaClient, RoleType, PricingType, TrainingStatus, WorkingDayStatus, InvoiceStatus, InterviewPlatform, NotificationType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('TrainERP@123', 10);

  const roles = await Promise.all(
    Object.values(RoleType).map((name) =>
      prisma.role.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  );

  const roleByType = new Map(roles.map((r) => [r.name, r.id]));

  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@trainerp.local' },
    update: {},
    create: {
      email: 'superadmin@trainerp.local',
      fullName: 'Super Admin',
      passwordHash,
      roleId: roleByType.get(RoleType.SUPER_ADMIN)!,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@trainerp.local' },
    update: {},
    create: {
      email: 'admin@trainerp.local',
      fullName: 'Platform Admin',
      passwordHash,
      roleId: roleByType.get(RoleType.ADMIN)!,
    },
  });

  const trainerUser = await prisma.user.upsert({
    where: { email: 'trainer@trainerp.local' },
    update: {},
    create: {
      email: 'trainer@trainerp.local',
      fullName: 'Aman Trainer',
      passwordHash,
      roleId: roleByType.get(RoleType.TRAINER)!,
      phoneMasked: '+91-XXXXXX1024',
    },
  });

  const vendorUser = await prisma.user.upsert({
    where: { email: 'vendor@trainerp.local' },
    update: {},
    create: {
      email: 'vendor@trainerp.local',
      fullName: 'Vendor Contact',
      passwordHash,
      roleId: roleByType.get(RoleType.VENDOR)!,
    },
  });

  const existingVendor = await prisma.vendor.findFirst({ where: { name: 'Future Skills Pvt Ltd' } });
  const vendor =
    existingVendor ??
    (await prisma.vendor.create({
      data: {
        name: 'Future Skills Pvt Ltd',
        gstNumber: '29ABCDE1234F2Z5',
        address: 'Bengaluru',
      },
    }));

  await prisma.vendorProfile.upsert({
    where: { userId: vendorUser.id },
    update: { vendorId: vendor.id, designation: 'Training Coordinator' },
    create: {
      userId: vendorUser.id,
      vendorId: vendor.id,
      designation: 'Training Coordinator',
    },
  });

  const trainerProfile = await prisma.trainerProfile.upsert({
    where: { userId: trainerUser.id },
    update: {
      employeeCode: 'TRN-001',
      skills: ['Java', 'Spring Boot', 'AWS'],
      payoutRatePerDay: 5500,
    },
    create: {
      userId: trainerUser.id,
      employeeCode: 'TRN-001',
      skills: ['Java', 'Spring Boot', 'AWS'],
      payoutRatePerDay: 5500,
    },
  });

  const training = await prisma.training.create({
    data: {
      title: 'Java Full Stack Bootcamp',
      vendorId: vendor.id,
      trainerId: trainerProfile.id,
      collegeOrCompany: 'ABC Engineering College',
      pricingType: PricingType.PER_DAY,
      pricePerDay: 9000,
      startDate: new Date('2026-03-10'),
      endDate: new Date('2026-03-31'),
      status: TrainingStatus.IN_PROGRESS,
    },
  });

  const phaseOne = await prisma.trainingPhase.create({
    data: {
      trainingId: training.id,
      name: 'Phase 1',
      startDate: new Date('2026-03-10'),
      endDate: new Date('2026-03-20'),
      plannedDays: 9,
    },
  });

  await prisma.trainingPhase.create({
    data: {
      trainingId: training.id,
      name: 'Phase 2',
      startDate: new Date('2026-03-24'),
      endDate: new Date('2026-03-31'),
      plannedDays: 9,
      disruptionReason: 'Campus mid-sem exams',
    },
  });

  await prisma.workingDay.createMany({
    data: [
      { trainingId: training.id, phaseId: phaseOne.id, trainerId: trainerProfile.id, date: new Date('2026-03-10'), status: WorkingDayStatus.PRESENT },
      { trainingId: training.id, phaseId: phaseOne.id, trainerId: trainerProfile.id, date: new Date('2026-03-11'), status: WorkingDayStatus.PRESENT },
      { trainingId: training.id, phaseId: phaseOne.id, trainerId: trainerProfile.id, date: new Date('2026-03-12'), status: WorkingDayStatus.CANCELLED },
    ],
  });

  await prisma.taxConfiguration.create({
    data: {
      taxPercent: 18,
      tdsPercent: 10,
      effectiveOn: new Date('2026-01-01'),
      active: true,
    },
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-0001',
      trainingId: training.id,
      vendorId: vendor.id,
      trainerId: trainerProfile.id,
      workedDays: 2,
      baseAmount: 18000,
      expenseAmount: 0,
      taxPercent: 18,
      tdsPercent: 10,
      grossAmount: 21240,
      tdsAmount: 2124,
      netAmount: 19116,
      dueDate: new Date('2026-04-05'),
      status: InvoiceStatus.DRAFT,
    },
  });

  await prisma.interview.create({
    data: {
      trainingId: training.id,
      vendorId: vendor.id,
      trainerId: trainerProfile.id,
      scheduledById: admin.id,
      platform: InterviewPlatform.GOOGLE_MEET,
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      scheduledAt: new Date('2026-03-05T10:30:00.000Z'),
      note: 'Initial alignment call',
    },
  });

  await prisma.notification.create({
    data: {
      userId: trainerUser.id,
      type: NotificationType.TRAINING_START_ALERT,
      title: 'Training starts in 3 days',
      message: 'Java Full Stack Bootcamp starts on 10 Mar 2026.',
      meta: { trainingId: training.id },
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: superAdmin.id,
      entityType: 'TaxConfiguration',
      entityId: 'initial',
      action: 'CREATE',
      newValue: { taxPercent: 18, tdsPercent: 10 },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });