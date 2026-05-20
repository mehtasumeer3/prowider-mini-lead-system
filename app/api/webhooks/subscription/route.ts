import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { MONTHLY_QUOTA } from "@/lib/business-rules";
import { handleApiError } from "@/lib/api-response";

const webhookSchema = z.object({
  eventId: z.string().trim().min(1),
  eventType: z
    .literal("subscription.payment_succeeded")
    .default("subscription.payment_succeeded"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));

    const input = webhookSchema.parse(body);

    // idempotency check
    const existing = await prisma.webhookEvent.findFirst({
      where: {
        eventKey: input.eventId,
      },
    });

    if (existing) {
      return NextResponse.json({
        ok: true,
        processed: false,
        message:
          "Webhook already processed. No duplicate quota reset was applied.",
      });
    }

    // store webhook event
    await prisma.webhookEvent.create({
      data: {
        eventKey: input.eventId,
        type: input.eventType,
      },
    });

    // reset provider quotas
    await prisma.provider.updateMany({
      data: {
        usedQuota: 0,
        monthlyQuota: MONTHLY_QUOTA,
      },
    });

    return NextResponse.json({
      ok: true,
      processed: true,
      message: "Subscription webhook processed. Provider quota reset to 10.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
