import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MONTHLY_QUOTA } from "@/lib/business-rules";

export async function POST() {
  try {
    const eventId = "same-webhook-event";

    // check if already processed
    const existing = await prisma.webhookEvent.findFirst({
      where: {
        eventKey: eventId,
      },
    });

    if (existing) {
      return NextResponse.json({
        ok: true,
        alreadyProcessed: true,
      });
    }

    // create webhook event
    await prisma.webhookEvent.create({
      data: {
        eventKey: eventId,
        type: "subscription.payment_succeeded",
      },
    });

    // reset quotas
    await prisma.provider.updateMany({
      data: {
        usedQuota: 0,
        monthlyQuota: MONTHLY_QUOTA,
      },
    });

    return NextResponse.json({
      ok: true,
      processed: true,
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
      }
    );
  }
}