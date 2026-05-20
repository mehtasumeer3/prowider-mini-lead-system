import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clear old data
  await prisma.leadAssignment.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.provider.deleteMany();
  await prisma.service.deleteMany();

  // Services
  await prisma.service.createMany({
    data: [
      {
        code: 1,
        name: "Service 1",
      },
      {
        code: 2,
        name: "Service 2",
      },
      {
        code: 3,
        name: "Service 3",
      },
    ],
  });

  // Providers
  const providers = [];

  for (let i = 1; i <= 8; i++) {
    providers.push({
      providerNo: i,
      name: `Provider ${i}`,
      monthlyQuota: 10,
      usedQuota: 0,
    });
  }

  await prisma.provider.createMany({
    data: providers,
  });

  console.log("Seed completed successfully");
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
