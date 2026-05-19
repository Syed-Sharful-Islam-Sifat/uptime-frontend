import { z } from "zod";

export const paymentRequestSchema = z.object({
  transaction_id: z.string().min(1, "Transaction ID is required").max(100),
  phone_number: z.string().min(11, "Phone number must be at least 11 digits").max(15),
  amount: z.number().positive("Amount must be positive"),
});

export const requestOtpSchema = z.object({
  email: z.email("Invalid email format"),
});

export const verifyOtpSchema = z.object({
  email: z.email("Invalid email format"),
  code: z
    .string()
    .length(4, "Code must be exactly 4 digits")
    .regex(/^\d{4}$/, "Code must be numeric"),
});

export type PaymentRequestInput = z.infer<typeof paymentRequestSchema>;
export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
