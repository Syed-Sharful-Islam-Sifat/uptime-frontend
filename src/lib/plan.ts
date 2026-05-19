import type { Plan } from "@/types/payment";

export const BKASH_NUMBER = "01XXXXXXXXX"; // Replace with real bKash number

export const getActivePlan = (plan: Plan, paidUntil: string | null): Plan => {
  if (plan === "paid" && paidUntil && new Date() < new Date(paidUntil)) return "paid";
  return "free";
};
