import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MONTHLY_QUOTA } from "@/lib/business-rules";

export async function POST() {
  try {
    await prisma.leadAssignment.deleteMany();
    await prisma.lead.deleteMany();

    await prisma.provider.updateMany({
      data: {
        usedQuota: 0,
        monthlyQuota: MONTHLY_QUOTA,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Provider quota reset to 10 and all assigned leads removed.",
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 },
    );
  }
}
