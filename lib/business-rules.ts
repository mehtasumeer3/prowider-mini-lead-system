export const ASSIGNMENT_COUNT = 3;
export const MONTHLY_QUOTA = 10;

export const SERVICE_RULES: Record<number, { mandatory: number[]; pool: number[] }> = {
  1: { mandatory: [1], pool: [2, 3, 4] },
  2: { mandatory: [5], pool: [6, 7, 8] },
  3: { mandatory: [1, 4], pool: [2, 3, 5, 6, 7, 8] },
};

export const SERVICE_LOCK_NAMESPACE = 991001;
