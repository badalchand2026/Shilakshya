import { Router } from "express";
import fs from "fs";
import fsp from "fs/promises";
import multer from "multer";
import path from "path";
import { z } from "zod";
import prisma from "../../config/prisma.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";

const uploadDirectory = path.resolve("uploads", "library");
if (!fs.existsSync(uploadDirectory)) fs.mkdirSync(uploadDirectory, { recursive: true });

// The file extension comes from the validated MIME type, never from the visitor's file name.
const EXTENSIONS = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDirectory),
    filename: (_req, file, cb) => cb(null, `media-${Date.now()}-${Math.round(Math.random() * 1e9)}${EXTENSIONS[file.mimetype]}`),
  }),
  fileFilter: (_req, file, cb) =>
    EXTENSIONS[file.mimetype] ? cb(null, true) : cb(new Error("Only JPEG, PNG, and WebP images are allowed.")),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
});

const uploadFiles = (req, res, next) => {
  upload.array("files", 10)(req, res, (error) => {
    if (!error) return next();
    const message =
      error instanceof multer.MulterError
        ? error.code === "LIMIT_FILE_SIZE"
          ? "Each image must be 5 MB or smaller."
          : error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE"
            ? "You can upload up to 10 images at a time, using the field name 'files'."
            : error.message
        : error.message || "Upload failed.";
    return res.status(400).json({ success: false, message });
  });
};

const router = Router();
router.use(authenticate, authorizeRoles("ADMIN"));

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
  search: z.string().trim().optional(),
});
const idSchema = z.string().uuid();
const altSchema = z.object({ alt: z.string().trim().max(255).nullable() });

const removeFile = async (filename) => {
  try {
    await fsp.unlink(path.join(uploadDirectory, path.basename(filename)));
  } catch (error) {
    if (error.code !== "ENOENT") console.error("Media file cleanup error:", error);
  }
};

// List the library, newest first.
router.get("/", async (req, res) => {
  const parsed = listQuery.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid query parameters." });
  const { page, limit, search } = parsed.data;
  const where = search
    ? { OR: [{ originalName: { contains: search, mode: "insensitive" } }, { alt: { contains: search, mode: "insensitive" } }] }
    : {};
  try {
    const [items, total] = await prisma.$transaction([
      prisma.mediaAsset.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
      prisma.mediaAsset.count({ where }),
    ]);
    return res.status(200).json({
      success: true,
      message: "Media retrieved successfully.",
      data: { items, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
    });
  } catch (error) {
    console.error("Media list error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve media." });
  }
});

// Upload one or several images.
router.post("/", uploadFiles, async (req, res) => {
  const files = req.files ?? [];
  if (files.length === 0) return res.status(400).json({ success: false, message: "Please choose at least one image." });
  try {
    const created = await prisma.$transaction(
      files.map((file) =>
        prisma.mediaAsset.create({
          data: {
            filename: file.filename,
            url: `/uploads/library/${file.filename}`,
            originalName: file.originalname.slice(0, 255),
            mimeType: file.mimetype,
            sizeBytes: file.size,
          },
        }),
      ),
    );
    return res.status(201).json({ success: true, message: "Uploaded successfully.", data: { items: created } });
  } catch (error) {
    await Promise.all(files.map((f) => removeFile(f.filename)));
    console.error("Media upload error:", error);
    return res.status(500).json({ success: false, message: "Failed to save the upload." });
  }
});

// Change the description (alt text) of an image.
router.patch("/:id", async (req, res) => {
  const id = idSchema.safeParse(req.params.id);
  const body = altSchema.safeParse(req.body);
  if (!id.success) return res.status(400).json({ success: false, message: "Invalid media ID." });
  if (!body.success) return res.status(400).json({ success: false, message: "Invalid description." });
  try {
    const item = await prisma.mediaAsset.update({ where: { id: id.data }, data: { alt: body.data.alt || null } });
    return res.status(200).json({ success: true, message: "Updated successfully.", data: { item } });
  } catch (error) {
    if (error.code === "P2025") return res.status(404).json({ success: false, message: "Image not found." });
    console.error("Media update error:", error);
    return res.status(500).json({ success: false, message: "Failed to update the image." });
  }
});

// Delete an image from the library and from disk.
router.delete("/:id", async (req, res) => {
  const id = idSchema.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ success: false, message: "Invalid media ID." });
  try {
    const item = await prisma.mediaAsset.delete({ where: { id: id.data } });
    await removeFile(item.filename);
    return res.status(200).json({ success: true, message: "Deleted successfully.", data: { id: item.id } });
  } catch (error) {
    if (error.code === "P2025") return res.status(404).json({ success: false, message: "Image not found." });
    console.error("Media delete error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete the image." });
  }
});

export default router;
