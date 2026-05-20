import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const providers = await prisma.provider.findMany({ orderBy: { id: "asc" } });
  return NextResponse.json({
    ok: true,
    providers: providers.map((provider) => ({
      ...provider,
      remainingQuota: provider.monthlyQuota - provider.usedQuota,
    })),
  });
}
