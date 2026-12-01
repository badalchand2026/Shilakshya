import { z } from "zod";

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  phone: z.string().trim().max(20, "Phone number is too long").optional(),
  serviceRequired: z.string().min(1, "Please select a service"),
  projectType: z.string().min(1, "Please select a project type"),
  projectDetails: z.string().trim().min(10, "Please add at least 10 characters").max(5000),
  privacyAccepted: z.boolean().refine((v) => v, "You must accept the Privacy Policy"),
});

export type ContactValues = z.infer<typeof contactSchema>;
