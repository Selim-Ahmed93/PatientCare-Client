import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .min(1, { error: "Email is required." })
  .pipe(z.email({ error: "Enter a valid email address." }));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "Password is required." }),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

const PHONE_PATTERN = /^\+?[\d\s()-]+$/;
const MIN_PHONE_DIGITS = 7;
const MAX_PHONE_DIGITS = 15;

/**
 * Mirrors the backend phone validation used by `PATCH /api/v1/auth/me`.
 * An empty value is allowed because phone is optional.
 */
export function isValidPhoneNumber(value: string): boolean {
  const phone = value.trim();

  if (!phone) {
    return true;
  }

  const digitCount = phone.replace(/\D/g, "").length;

  return (
    PHONE_PATTERN.test(phone) &&
    digitCount >= MIN_PHONE_DIGITS &&
    digitCount <= MAX_PHONE_DIGITS
  );
}

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: "Name is required." })
      .refine((value) => value.length >= 2 && value.length <= 80, {
        error: "Name must be between 2 and 80 characters.",
      }),
    email: emailSchema,
    phone: z
      .string()
      .trim()
      .refine(isValidPhoneNumber, {
        error: "Please provide a valid phone number.",
      }),
    password: z
      .string()
      .min(1, { error: "Password is required." })
      .min(6, { error: "Password must be between 6 and 128 characters." })
      .max(128, { error: "Password must be between 6 and 128 characters." })
      .regex(/[A-Z]/, {
        error: "Password must contain at least one uppercase letter.",
      })
      .regex(/[a-z]/, {
        error: "Password must contain at least one lowercase letter.",
      }),
    confirmPassword: z
      .string()
      .min(1, { error: "Please confirm your password." }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
