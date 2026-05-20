import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createLeadAndAssign } from "@/lib/allocation";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.name || !body.phone || !body.city || !body.serviceType) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields",
        },
        {
          status: 400,
        },
      );
    }

    const result = await createLeadAndAssign(prisma, {
      name: body.name,
      phone: body.phone,
      city: body.city,
      serviceType: Number(body.serviceType),
      description: body.description || "",
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
