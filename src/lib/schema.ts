import { z } from "zod";

export const ServicesEnum = z.enum(["UI/UX", "Branding", "Web Dev", "Mobile App"]);
export type ServicesEnum = z.infer<typeof ServicesEnum>;

const nameRegex = /^[A-Za-z][A-Za-z\s'\-]{1,79}$/; 

export const onboardingSchema = z.object({
  fullName: z
    .string({ required_error: "Full name is required" })
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name must be at most 80 characters")
    .regex(nameRegex, "Only letters, spaces, apostrophes, and hyphens are allowed"),
  email: z.string({ required_error: "Email is required" }).email("Enter a valid email"),
  companyName: z
    .string({ required_error: "Company name is required" })
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must be at most 100 characters"),
  services: z.array(ServicesEnum).min(1, "Select at least one service"),
  budgetUsd: z
    .number({ invalid_type_error: "Budget must be a number" })
    .int("Budget must be a whole number")
    .gte(100, "Budget must be at least 100")
    .lte(1_000_000, "Budget must be ≤ 1,000,000")
    .optional(),
  projectStartDate: z
    .string({ required_error: "Start date is required" })
    .refine((val) => {
      const today = new Date();
      const yyyyMmDdToday = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()))
        .toISOString()
        .slice(0, 10);
      return val >= yyyyMmDdToday;
    }, "Start date must be today or later"),

  acceptTerms: z.boolean().refine((v) => v === true, { message: "You must accept the terms" }),
});
