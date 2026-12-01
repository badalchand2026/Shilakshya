import { z } from "zod";

export const EVENT_TYPES = [
  "PAGEVIEW",
  "PAGE_LEAVE",
  "PHONE_CLICK",
  "EMAIL_CLICK",
  "FORM_START",
  "FORM_SUBMIT",
  "OUTBOUND_CLICK",
];

// What the public website's tracker is allowed to send. Everything is length-limited.
export const collectSchema = z.object({
  type: z.enum(EVENT_TYPES),
  visitorId: z.string().trim().min(8).max(64),
  sessionId: z.string().trim().min(8).max(64),
  path: z.string().trim().min(1).max(500).startsWith("/"),
  referrer: z.string().trim().max(500).optional(),
  target: z.string().trim().max(500).optional(),
  durationMs: z.number().int().min(0).max(3_600_000).optional(),
  scrollDepth: z.number().int().min(0).max(100).optional(),
  device: z.enum(["mobile", "tablet", "desktop"]).optional(),
});

// The admin sends the period as two ISO timestamps (the start of its first day, the start of the day after its last).
export const summaryQuerySchema = z
  .object({
    from: z.coerce.date(),
    to: z.coerce.date(),
    buckets: z.coerce.number().int().min(1).max(60).default(7),
  })
  .refine((q) => q.to > q.from, { message: "'to' must be after 'from'." })
  .refine((q) => q.to.getTime() - q.from.getTime() <= 400 * 86_400_000, { message: "The period is too long." });
