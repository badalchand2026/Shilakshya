"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { projectTypeOptions, serviceOptions } from "@/config/site";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { contactSchema, type ContactValues } from "@/lib/validations/contact";
import { submitContact } from "@/services/contact.service";

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-navy-600 focus:ring-4 focus:ring-navy-600/10";

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm text-navy-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

/** `defaultService` pre-selects the service (e.g. coming from "Request This Service"). */
export default function ContactForm({ defaultService = "" }: { defaultService?: string }) {
  const serviceChoices: string[] = [...serviceOptions];
  if (defaultService && !serviceChoices.includes(defaultService)) serviceChoices.push(defaultService);

  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { serviceRequired: defaultService, projectType: "", privacyAccepted: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    try {
      await submitContact({ ...values, phone: values.phone ?? "", privacyAccepted: true });
      reset();
      track("FORM_SUBMIT", { target: "contact" });
      setStatus({ type: "success", text: "Thank you! Your inquiry has been sent. Our team will get back to you within 24 hours." });
    } catch (e) {
      if (e instanceof ApiError) {
        e.fieldErrors.forEach(({ field: name, message }) => {
          if (name in values) setError(name as keyof ContactValues, { message });
        });
        setStatus({ type: "error", text: e.status === 429 ? "Too many requests. Please try again later." : e.message });
      } else {
        setStatus({ type: "error", text: "Unable to reach the server. Please try again." });
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate data-track-form="contact" className="space-y-5">
      {status && (
        <div
          role={status.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2 rounded-lg border px-4 py-3 text-sm",
            status.type === "success" ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700",
          )}
        >
          {status.type === "success" && <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
          {status.text}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your Name" required error={errors.fullName?.message}>
          <input className={field} placeholder="Ram Poudel" autoComplete="name" {...register("fullName")} />
        </Field>
        <Field label="Email Address" required error={errors.email?.message}>
          <input type="email" className={field} placeholder="your@email.com" autoComplete="email" {...register("email")} />
        </Field>
      </div>

      <Field label="Phone Number" error={errors.phone?.message}>
        <input type="tel" className={field} placeholder="9840321279" autoComplete="tel" {...register("phone")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Service Required" required error={errors.serviceRequired?.message}>
          <select className={field} {...register("serviceRequired")}>
            <option value="">Select a Service</option>
            {serviceChoices.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </Field>
        <Field label="Project Type" required error={errors.projectType?.message}>
          <select className={field} {...register("projectType")}>
            <option value="">Select Project Type</option>
            {projectTypeOptions.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Project Details" required error={errors.projectDetails?.message}>
        <textarea rows={4} className={cn(field, "resize-y")} placeholder="Tell us about your project, timeline, and budget..." {...register("projectDetails")} />
      </Field>

      <div>
        <label className="flex items-start gap-2 text-xs text-navy-700">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-navy-900" {...register("privacyAccepted")} />
          <span>
            By submitting this form, you agree to our{" "}
            <Link href="/privacy-policy" className="font-semibold text-navy-900 underline">Privacy Policy</Link> and consent to be contacted regarding your inquiry.
          </span>
        </label>
        {errors.privacyAccepted && <p className="mt-1 text-sm text-red-600">{errors.privacyAccepted.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-6 py-3.5 font-semibold text-white shadow-md transition hover:bg-navy-700 focus:outline-none focus:ring-4 focus:ring-navy-600/20 disabled:opacity-60"
      >
        {isSubmitting ? "Sending…" : <>Get Your Free Quote <ArrowRight size={18} /></>}
      </button>
    </form>
  );
}
