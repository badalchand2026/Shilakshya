import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { collectSchema, summaryQuerySchema } from "./analytics.validation.js";
import { getSummary, isBot, recordEvent } from "./analytics.service.js";

const router = Router();

// The tracker fires a few small requests per page, so this is more generous than the global limit.
const collectLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many events." },
});

// Public: the website reports a page view, a click or a form event. Always answers quickly with no body.
router.post("/collect", collectLimiter, async (req, res) => {
  try {
    if (isBot(req.get("user-agent"))) return res.status(204).end();
    const parsed = collectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid event." });
    await recordEvent(parsed.data);
    return res.status(204).end();
  } catch (error) {
    console.error("Analytics collect error:", error);
    return res.status(500).json({ success: false, message: "Could not record the event." });
  }
});

// Admin: numbers for a period, with the previous period of the same length for comparison.
router.get("/admin/summary", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  const parsed = summaryQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || "Invalid period." });
  }
  try {
    const data = await getSummary(parsed.data);
    return res.status(200).json({ success: true, message: "Analytics retrieved successfully.", data });
  } catch (error) {
    console.error("Analytics summary error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve analytics." });
  }
});

export default router;
