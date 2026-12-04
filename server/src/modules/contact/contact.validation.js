
import { z } from "zod";

export const createContactInquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name cannot exceed 100 characters."),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email address.")
    .max(255, "Email cannot exceed 255 characters.")
    .transform((value) => value.toLowerCase()),

  phone: z
    .string()
    .trim()
    .max(20, "Phone number cannot exceed 20 characters.")
    .optional()
    .or(z.literal("")),

  serviceRequired: z
    .string()
    .trim()
    .min(2, "Please select a service.")
    .max(100, "Service name cannot exceed 100 characters."),

  projectType: z
    .string()
    .trim()
    .min(2, "Please select a project type.")
    .max(100, "Project type cannot exceed 100 characters."),

  projectDetails: z
    .string()
    .trim()
    .min(10, "Project details must contain at least 10 characters.")
    .max(5000, "Project details cannot exceed 5000 characters."),

  privacyAccepted: z
    .literal(true, {
      error: "You must accept the Privacy Policy.",
    }),
});

// A lead typed in by the team (phone call, walk-in, referral ...). A phone number or an email is enough.
export const LEAD_SOURCES = ["meta-ads", "phone", "walk-in", "referral", "other"];

export const createManualLeadSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter the name.").max(100, "Name cannot exceed 100 characters."),
    phone: z.string().trim().max(20, "Phone number cannot exceed 20 characters.").optional().or(z.literal("")),
    email: z
      .string()
      .trim()
      .max(255, "Email cannot exceed 255 characters.")
      .refine((v) => v === "" || z.email().safeParse(v).success, "Please provide a valid email address.")
      .transform((v) => v.toLowerCase())
      .optional(),
    address: z.string().trim().max(200, "Address cannot exceed 200 characters.").optional().or(z.literal("")),
    source: z.enum(LEAD_SOURCES, { error: "Please choose where the lead came from." }),
    message: z.string().trim().max(600, "Notes cannot exceed 600 characters.").optional().or(z.literal("")),
  })
  .refine((v) => Boolean(v.phone) || Boolean(v.email), {
    message: "Enter a phone number or an email (or both).",
    path: ["phone"],
  });
