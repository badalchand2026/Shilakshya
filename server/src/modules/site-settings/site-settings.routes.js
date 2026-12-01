import { Router } from "express";
import { z } from "zod";
import prisma from "../../config/prisma.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";

// Three documents are stored: the site details, the search-engine text of each page, and the editable page wording.
const optionalText = (max) => z.string().trim().max(max).optional().default("");

const sections = {
  site: z.object({
    siteTitle: optionalText(120),
    siteDescription: optionalText(300),
    ogImage: optionalText(500),
  }),
  seo: z.record(
    z.string().regex(/^[a-z0-9-]{1,40}$/, "Invalid page key."),
    z.object({ title: optionalText(120), description: optionalText(300) }),
  ),
  texts: z.record(z.string().regex(/^[a-zA-Z0-9._-]{1,80}$/, "Invalid text key."), z.string().max(3000)),
};

const readAll = async () => {
  const rows = await prisma.siteSetting.findMany({ where: { key: { in: Object.keys(sections) } } });
  const out = { site: {}, seo: {}, texts: {} };
  rows.forEach((r) => {
    out[r.key] = r.value;
  });
  return out;
};

const router = Router();

// Public: the website reads these to build its page titles, descriptions and editable wording.
router.get("/", async (_req, res) => {
  try {
    res.set("Cache-Control", "public, max-age=30");
    return res.status(200).json({ success: true, message: "Site settings retrieved successfully.", data: await readAll() });
  } catch (error) {
    console.error("Site settings error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve site settings." });
  }
});

router.get("/admin", authenticate, authorizeRoles("ADMIN"), async (_req, res) => {
  try {
    return res.status(200).json({ success: true, message: "Site settings retrieved successfully.", data: await readAll() });
  } catch (error) {
    console.error("Site settings admin error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve site settings." });
  }
});

// Admin: replace one section. Empty values are dropped so the website falls back to its built-in default.
router.put("/admin/:section", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  const schema = sections[req.params.section];
  if (!schema) return res.status(404).json({ success: false, message: "Unknown settings section." });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Validation failed.", errors: parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
  }

  let value = parsed.data;
  if (req.params.section === "texts") {
    value = Object.fromEntries(Object.entries(value).filter(([, text]) => text.trim() !== ""));
  } else if (req.params.section === "seo") {
    value = Object.fromEntries(Object.entries(value).filter(([, page]) => page.title || page.description));
  }

  try {
    await prisma.siteSetting.upsert({ where: { key: req.params.section }, create: { key: req.params.section, value }, update: { value } });
    return res.status(200).json({ success: true, message: "Saved successfully.", data: { [req.params.section]: value } });
  } catch (error) {
    console.error("Site settings save error:", error);
    return res.status(500).json({ success: false, message: "Failed to save the settings." });
  }
});

export default router;
