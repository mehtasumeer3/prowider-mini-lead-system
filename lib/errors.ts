import { Prisma } from "@prisma/client";

export class AppError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
  }
}

export function isDuplicateLeadError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export function isRetryableTransactionError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && ["P2034", "P2028"].includes(error.code);
}
