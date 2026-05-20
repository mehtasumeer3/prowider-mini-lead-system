import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, isDuplicateLeadError } from "@/lib/errors";

export function handleApiError(error: unknown) {
  if (isDuplicateLeadError(error)) {
    return NextResponse.json(
      { ok: false, message: "This phone number has already submitted a lead for this service." },
      { status: 409 }
    );
  }

  if (error instanceof z.ZodError) {
    return NextResponse.json({ ok: false, message: "Invalid request", errors: error.flatten() }, { status: 400 });
  }

  if (error instanceof AppError) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status });
  }

  return NextResponse.json(
    { ok: false, message: error instanceof Error ? error.message : "Unexpected server error" },
    { status: 500 }
  );
}
