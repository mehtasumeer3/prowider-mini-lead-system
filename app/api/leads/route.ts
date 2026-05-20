import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createLeadAndAssign } from "@/lib/allocation";
import { handleApiError } from "@/lib/api-response";

const leadSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  phone: z.string().trim().min(6, "Phone number is required"),
  city: z.string().trim().min(1, "City is required"),
  serviceType: z.coerce.number().int().min(1).max(3),
  description: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = leadSchema.parse(body);
    const lead = await createLeadAndAssign(prisma, input);

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
