import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createLeadAndAssign } from "@/lib/allocation";

export async function POST() {
  const stamp = Date.now();

  const jobs = Array.from({ length: 10 }, (_, index) => {
    const serviceType = (index % 3) + 1;

    return createLeadAndAssign(prisma, {
      name: `Concurrent Test Customer ${index + 1}`,
      phone: `${stamp}${index}`,
      city: "Test City",
      serviceType,
      description: "Generated from the concurrency test panel",
    })
      .then((lead) => {
        if (!lead) {
          return {
            ok: false,
            serviceType,
            message: "Lead was not created",
          };
        }

        return {
          ok: true,
          leadId: lead.id,
          serviceType,
          assignedProviders: lead.assignments.map(
            (assignment) => assignment.providerId,
          ),
        };
      })
      .catch((error) => ({
        ok: false,
        serviceType,
        message: error instanceof Error ? error.message : "Unknown error",
      }));
  });

  const results = await Promise.all(jobs);

  return NextResponse.json({ ok: true, total: results.length, results });
}
