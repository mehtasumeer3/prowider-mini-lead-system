import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const providers = await prisma.provider.findMany({
      orderBy: {
        providerNo: "asc",
      },
      include: {
        assignments: {
          include: {
            lead: true,
          },
        },
      },
    });

    const dashboard = providers.map((provider) => ({
      id: provider.id,
      providerNo: provider.providerNo,
      name: provider.name,
      monthlyQuota: provider.monthlyQuota,
      usedQuota: provider.usedQuota,
      remainingQuota: provider.monthlyQuota - provider.usedQuota,
      leadsReceived: provider.assignments.length,
      leads: provider.assignments.map((assignment) => ({
        id: assignment.lead.id,
        customerName: assignment.lead.name,
        phone: assignment.lead.phone,
        city: assignment.lead.city,
        serviceType: assignment.lead.serviceType,
        createdAt: assignment.lead.createdAt,
      })),
    }));

    return NextResponse.json({
      ok: true,
      providers: dashboard,
    });
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      {
        ok: false,
        error: error.message,
      },
      {
        status: 500,
      },
    );
  }
}
