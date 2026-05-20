import { PrismaClient } from "@prisma/client";

export interface CreateLeadInput {
  name: string;
  phone: string;
  city: string;
  serviceType: number;
  description?: string;
}

const mandatoryProviders: Record<number, number[]> = {
  1: [1],
  2: [5],
  3: [1, 4],
};

const providerPools: Record<number, number[]> = {
  1: [2, 3, 4],
  2: [6, 7, 8],
  3: [2, 3, 5, 6, 7, 8],
};

export async function createLeadAndAssign(
  prisma: PrismaClient,
  input: CreateLeadInput,
) {
  // Create lead
  const lead = await prisma.lead.create({
    data: {
      name: input.name,
      phone: input.phone,
      city: input.city,
      serviceType: input.serviceType,
      description: input.description || "",
    },
  });

  const assignedProviderIds: string[] = [];

  // STEP 1: Mandatory providers
  const mandatory = mandatoryProviders[input.serviceType] || [];

  for (const providerNo of mandatory) {
    const provider = await prisma.provider.findUnique({
      where: {
        providerNo,
      },
    });

    if (!provider) continue;

    if (provider.usedQuota >= provider.monthlyQuota) continue;

    if (!assignedProviderIds.includes(provider.id)) {
      assignedProviderIds.push(provider.id);

      await prisma.provider.update({
        where: {
          id: provider.id,
        },
        data: {
          usedQuota: {
            increment: 1,
          },
        },
      });
    }
  }

  // STEP 2: Fair allocation pool
  const pool = providerPools[input.serviceType] || [];

  const providers = await prisma.provider.findMany({
    where: {
      providerNo: {
        in: pool,
      },
    },
    orderBy: {
      providerNo: "asc",
    },
  });

  for (const provider of providers) {
    if (assignedProviderIds.length >= 3) break;

    if (assignedProviderIds.includes(provider.id)) continue;

    if (provider.usedQuota >= provider.monthlyQuota) continue;

    assignedProviderIds.push(provider.id);

    await prisma.provider.update({
      where: {
        id: provider.id,
      },
      data: {
        usedQuota: {
          increment: 1,
        },
      },
    });
  }

  // Must assign exactly 3 providers
  if (assignedProviderIds.length !== 3) {
    throw new Error("Unable to assign exactly 3 providers");
  }

  // Create assignments
  await prisma.leadAssignment.createMany({
    data: assignedProviderIds.map((providerId) => ({
      leadId: lead.id,
      providerId,
    })),
  });

  // Return populated lead
  return prisma.lead.findUnique({
    where: {
      id: lead.id,
    },
    include: {
      assignments: {
        include: {
          provider: true,
        },
      },
    },
  });
}
