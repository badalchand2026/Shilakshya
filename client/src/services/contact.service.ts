import { api } from "@/lib/api";

// Matches server/src/modules/contact/contact.validation.js
export type ContactPayload = {
  fullName: string;
  email: string;
  phone?: string;
  serviceRequired: string;
  projectType: string;
  projectDetails: string;
  privacyAccepted: true;
};

// POST /api/contact
export const submitContact = (data: ContactPayload) =>
  api<unknown>("/contact", { method: "POST", body: JSON.stringify(data) });
