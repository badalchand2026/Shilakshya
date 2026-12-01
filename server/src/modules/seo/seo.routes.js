import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import prisma from "../../config/prisma.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";

/* =====================================================================
   SEO tools
   - Approval queue: an SEO agent sends blog posts here with a token. Nothing is
     published until an admin approves it (unless auto-publish is switched on).
   - Backlink tracker: a list of sites linking (or about to link) to this one.
   ===================================================================== */

const router = Router();
const admin = [authenticate, authorizeRoles("ADMIN")];
const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
const fail = (res, status, message, extra = {}) => res.status(status).json({ success: false, message, ...extra });
const ok = (res, message, data, status = 200) => res.status(status).json({ success: true, message, data });
const validationError = (res, error) =>
  fail(res, 400, "Validation failed.", { errors: error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });

/* ---------- settings (auto-publish switch and the agent token, stored hashed) ---------- */
const getJson = async (key, fallback) => (await prisma.siteSetting.findUnique({ where: { key } }))?.value ?? fallback;
const setJson = (key, value) => prisma.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });

/* ---------- submissions ---------- */
const slugSchema = z.string().trim().min(3).max(255).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain lowercase letters, numbers and hyphens only.");
const nullableText = (max) => z.string().trim().max(max).optional().nullable();

const submissionSchema = z.object({
  title: z.string().trim().min(5).max(255),
  slug: slugSchema,
  excerpt: nullableText(1000),
  content: z.record(z.string(), z.any()).optional().nullable(),
  featuredImage: z.string().trim().url().max(500).optional().nullable(),
  imageAlt: nullableText(255),
  metaTitle: nullableText(255),
  metaDescription: nullableText(500),
  focusKeyword: nullableText(255),
});

// Reading time from the rich-text document: about 200 words a minute.
function readingTimeOf(doc) {
  let words = 0;
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (typeof node.text === "string") words += node.text.trim().split(/\s+/).filter(Boolean).length;
    (node.content ?? []).forEach(walk);
  };
  walk(doc);
  return Math.max(1, Math.ceil(words / 200));
}

// Create the live blog post for a submission and mark the submission as published.
async function publish(submission, author) {
  const existing = await prisma.blog.findUnique({ where: { slug: submission.slug }, select: { id: true } });
  if (existing && existing.id !== submission.blogId) {
    const error = new Error("A blog post with this slug already exists.");
    error.statusCode = 409;
    throw error;
  }

  const data = {
    title: submission.title,
    slug: submission.slug,
    excerpt: submission.excerpt,
    featuredImage: submission.featuredImage,
    imageAlt: submission.imageAlt,
    metaTitle: submission.metaTitle,
    metaDescription: submission.metaDescription,
    focusKeyword: submission.focusKeyword,
    status: "PUBLISHED",
    publishedAt: new Date(),
    readingTime: readingTimeOf(submission.content),
    ...(submission.content ? { content: submission.content } : {}),
  };

  return prisma.$transaction(async (tx) => {
    const blog = submission.blogId
      ? await tx.blog.update({ where: { id: submission.blogId }, data })
      : await tx.blog.create({ data: { ...data, authorId: author?.id ?? null, authorName: author?.fullName ?? "Shilakshya Team" } });
    return tx.seoSubmission.update({
      where: { id: submission.id },
      data: { status: "PUBLISHED", blogId: blog.id, decidedAt: new Date(), note: null },
    });
  });
}

/* ---------- agent API (token) ---------- */
async function agentAuth(req, res, next) {
  const token = (req.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  const stored = (await getJson("seo-agent", null))?.tokenHash;
  if (!token || !stored) return fail(res, 401, "A valid agent token is required.");
  const a = Buffer.from(sha256(token));
  const b = Buffer.from(stored);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return fail(res, 401, "A valid agent token is required.");
  return next();
}

// The agent sends a post. It waits for approval, or goes live at once when auto-publish is on.
router.post("/agent/submit", agentAuth, async (req, res) => {
  const parsed = submissionSchema.safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  const data = { ...parsed.data, content: parsed.data.content ?? undefined };

  try {
    const existing = await prisma.seoSubmission.findUnique({ where: { slug: data.slug } });
    if (existing && existing.status !== "CHANGES_REQUESTED") {
      return fail(res, 409, `A post with this slug is already ${existing.status.toLowerCase().replace("_", " ")}.`);
    }
    if (!existing && (await prisma.blog.findUnique({ where: { slug: data.slug }, select: { id: true } }))) {
      return fail(res, 409, "A blog post with this slug already exists.");
    }

    // a post sent back for changes is revised in place and returns to the queue
    let submission = existing
      ? await prisma.seoSubmission.update({ where: { id: existing.id }, data: { ...data, status: "PENDING", note: null } })
      : await prisma.seoSubmission.create({ data });

    const { autoPublish } = await getJson("seo-settings", { autoPublish: false });
    if (autoPublish) submission = await publish(submission, null);

    return ok(res, autoPublish ? "Published." : "Received. It is waiting for approval.", { id: submission.id, status: submission.status }, 201);
  } catch (error) {
    if (error.statusCode) return fail(res, error.statusCode, error.message);
    console.error("SEO submit error:", error);
    return fail(res, 500, "Failed to save the submission.");
  }
});

// The agent can read what was decided, including the notes asking for changes.
router.get("/agent/queue", agentAuth, async (_req, res) => {
  const posts = await prisma.seoSubmission.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { slug: true, title: true, status: true, note: true, decidedAt: true } });
  return ok(res, "Queue retrieved successfully.", { posts });
});

/* ---------- admin: approval queue ---------- */
router.get("/admin/queue", ...admin, async (_req, res) => {
  try {
    const [posts, settings, agent] = await Promise.all([
      prisma.seoSubmission.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
      getJson("seo-settings", { autoPublish: false }),
      getJson("seo-agent", null),
    ]);
    return ok(res, "Queue retrieved successfully.", { posts, settings: { autoPublish: Boolean(settings.autoPublish) }, hasToken: Boolean(agent?.tokenHash), tokenCreatedAt: agent?.createdAt ?? null });
  } catch (error) {
    console.error("SEO queue error:", error);
    return fail(res, 500, "Failed to retrieve the queue.");
  }
});

router.put("/admin/settings", ...admin, async (req, res) => {
  const parsed = z.object({ autoPublish: z.boolean() }).safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  await setJson("seo-settings", { autoPublish: parsed.data.autoPublish });
  return ok(res, parsed.data.autoPublish ? "Auto-publish is on." : "Auto-publish is off.", parsed.data);
});

// A new token replaces the old one. It is shown once; only its hash is kept.
router.post("/admin/token", ...admin, async (_req, res) => {
  const token = `shl_${crypto.randomBytes(24).toString("hex")}`;
  await setJson("seo-agent", { tokenHash: sha256(token), createdAt: new Date().toISOString() });
  return ok(res, "Token created. Copy it now: it will not be shown again.", { token }, 201);
});

const decisionNote = z.object({ note: z.string().trim().max(2000).optional().default("") });

router.post("/admin/queue/:id/:action", ...admin, async (req, res) => {
  const { id, action } = req.params;
  if (!z.string().uuid().safeParse(id).success) return fail(res, 400, "Invalid ID.");
  if (!["approve", "changes", "reject", "offline"].includes(action)) return fail(res, 404, "Unknown action.");
  const body = decisionNote.safeParse(req.body ?? {});
  if (!body.success) return validationError(res, body.error);
  const { note } = body.data;

  try {
    const submission = await prisma.seoSubmission.findUnique({ where: { id } });
    if (!submission) return fail(res, 404, "Submission not found.");

    let updated;
    if (action === "approve") {
      updated = await publish(submission, req.user);
    } else if (action === "changes") {
      if (!note) return fail(res, 400, "Please say what needs changing.");
      updated = await prisma.seoSubmission.update({ where: { id }, data: { status: "CHANGES_REQUESTED", note, decidedAt: new Date() } });
    } else if (action === "reject") {
      if (submission.blogId) await prisma.blog.update({ where: { id: submission.blogId }, data: { status: "DRAFT", publishedAt: null } });
      updated = await prisma.seoSubmission.update({ where: { id }, data: { status: "REJECTED", note: note || null, decidedAt: new Date() } });
    } else {
      if (!submission.blogId) return fail(res, 400, "This post is not live.");
      await prisma.blog.update({ where: { id: submission.blogId }, data: { status: "DRAFT", publishedAt: null } });
      updated = await prisma.seoSubmission.update({ where: { id }, data: { status: "PENDING", note: "Taken offline.", decidedAt: new Date() } });
    }
    return ok(res, "Done.", { submission: updated });
  } catch (error) {
    if (error.statusCode) return fail(res, error.statusCode, error.message);
    console.error("SEO decision error:", error);
    return fail(res, 500, "Failed to save the decision.");
  }
});

router.delete("/admin/queue/:id", ...admin, async (req, res) => {
  if (!z.string().uuid().safeParse(req.params.id).success) return fail(res, 400, "Invalid ID.");
  try {
    const submission = await prisma.seoSubmission.findUnique({ where: { id: req.params.id } });
    if (!submission) return fail(res, 404, "Submission not found.");
    if (submission.status === "PUBLISHED") return fail(res, 409, "Take the post offline before deleting it from the queue.");
    await prisma.seoSubmission.delete({ where: { id: req.params.id } });
    return ok(res, "Deleted.", { id: req.params.id });
  } catch (error) {
    console.error("SEO delete error:", error);
    return fail(res, 500, "Failed to delete the submission.");
  }
});

/* ---------- backlinks ---------- */
const STATUSES = ["TO_DO", "IN_PROGRESS", "SUBMITTED", "LIVE", "REJECTED", "NOT_SUITABLE"];
const backlinkSchema = z.object({
  sourceUrl: z.string().trim().url("Enter a full web address.").max(1000).refine((u) => /^https?:\/\//i.test(u), "The address must start with http:// or https://"),
  targetPath: z.string().trim().max(500).startsWith("/", "The page on this site must start with /").optional().default("/"),
  anchorText: nullableText(255),
  status: z.enum(STATUSES).optional(),
  notes: nullableText(4000),
});
const domainOf = (url) => new URL(url).hostname.replace(/^www\./, "");

// Keep the dates in step with the status.
const withDates = (data, current) => {
  const out = { ...data };
  if (data.status === "SUBMITTED" && !current?.submittedAt) out.submittedAt = new Date();
  if (data.status === "LIVE" && !current?.liveAt) out.liveAt = new Date();
  return out;
};

router.get("/admin/backlinks", ...admin, async (req, res) => {
  const q = z
    .object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), search: z.string().trim().optional(), status: z.enum(STATUSES).optional() })
    .safeParse(req.query);
  if (!q.success) return fail(res, 400, "Invalid query parameters.");
  const { page, limit, search, status } = q.data;
  const where = {
    ...(status && { status }),
    ...(search && { OR: [{ sourceUrl: { contains: search, mode: "insensitive" } }, { domain: { contains: search, mode: "insensitive" } }, { anchorText: { contains: search, mode: "insensitive" } }] }),
  };
  try {
    const [backlinks, total, grouped] = await prisma.$transaction([
      prisma.backlink.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
      prisma.backlink.count({ where }),
      prisma.backlink.groupBy({ by: ["status"], _count: { _all: true }, orderBy: { status: "asc" } }),
    ]);
    const counts = Object.fromEntries(grouped.map((g) => [g.status, g._count._all]));
    return ok(res, "Backlinks retrieved successfully.", { backlinks, counts, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error("Backlinks list error:", error);
    return fail(res, 500, "Failed to retrieve backlinks.");
  }
});

router.post("/admin/backlinks", ...admin, async (req, res) => {
  const parsed = backlinkSchema.safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  try {
    const backlink = await prisma.backlink.create({ data: withDates({ ...parsed.data, domain: domainOf(parsed.data.sourceUrl) }) });
    return ok(res, "Backlink added.", { backlink }, 201);
  } catch (error) {
    console.error("Backlink create error:", error);
    return fail(res, 500, "Failed to add the backlink.");
  }
});

router.patch("/admin/backlinks/:id", ...admin, async (req, res) => {
  if (!z.string().uuid().safeParse(req.params.id).success) return fail(res, 400, "Invalid ID.");
  const parsed = backlinkSchema.partial().safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  try {
    const current = await prisma.backlink.findUnique({ where: { id: req.params.id } });
    if (!current) return fail(res, 404, "Backlink not found.");
    const data = withDates({ ...parsed.data, ...(parsed.data.sourceUrl && { domain: domainOf(parsed.data.sourceUrl) }) }, current);
    const backlink = await prisma.backlink.update({ where: { id: req.params.id }, data });
    return ok(res, "Backlink updated.", { backlink });
  } catch (error) {
    console.error("Backlink update error:", error);
    return fail(res, 500, "Failed to update the backlink.");
  }
});

router.delete("/admin/backlinks/:id", ...admin, async (req, res) => {
  if (!z.string().uuid().safeParse(req.params.id).success) return fail(res, 400, "Invalid ID.");
  try {
    await prisma.backlink.delete({ where: { id: req.params.id } });
    return ok(res, "Backlink deleted.", { id: req.params.id });
  } catch (error) {
    if (error.code === "P2025") return fail(res, 404, "Backlink not found.");
    console.error("Backlink delete error:", error);
    return fail(res, 500, "Failed to delete the backlink.");
  }
});

// The agent can also add backlink opportunities it finds.
router.post("/agent/backlinks", agentAuth, async (req, res) => {
  const parsed = backlinkSchema.safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  try {
    const backlink = await prisma.backlink.create({ data: withDates({ ...parsed.data, domain: domainOf(parsed.data.sourceUrl) }) });
    return ok(res, "Backlink added.", { id: backlink.id }, 201);
  } catch (error) {
    console.error("Agent backlink error:", error);
    return fail(res, 500, "Failed to add the backlink.");
  }
});

export default router;
