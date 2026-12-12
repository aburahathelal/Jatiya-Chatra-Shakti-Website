import { z } from "zod";

function normalizeBengaliDigits(value: string) {
  return value.replace(/[০-৯]/g, (digit) => String(digit.codePointAt(0)! - 0x09e6));
}

export const membershipApplicationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(25),
  email: z.string().trim().max(150).refine((value) => !value || z.email().safeParse(value).success),
  institution: z.string().trim().max(150),
  unitType: z.string().trim().min(1).max(60),
  unitName: z.string().trim().min(1).max(160),
  message: z.string().trim().max(1000),
}).strict().transform((value) => ({ ...value, phone: normalizeBengaliDigits(value.phone) }));
