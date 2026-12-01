
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDirectory = path.resolve("uploads/testimonials");

// Create upload directory automatically if it doesn't exist.
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        // Derive the extension from the validated MIME type, not the client filename
        const extension = ({
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp",
        })[file.mimetype];

        const uniqueName = `${Date.now()}-${Math.round(
            Math.random() * 1e9
        )}${extension}`;

        cb(null, uniqueName);
    },
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            new Error("Only JPEG, PNG, and WebP images are allowed."),
            false
        );
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
});

const uploadFields = upload.fields([
    {
        name: "image",
        maxCount: 1,
    },
    {
        name: "logoImage",
        maxCount: 1,
    },
]);

export const uploadTestimonialImages = (req, res, next) => {
    uploadFields(req, res, (error) => {
        if (error) {
            const message =
                error instanceof multer.MulterError &&
                error.code === "LIMIT_FILE_SIZE"
                    ? "Image size must not exceed 5 MB."
                    : error.message || "Image upload failed.";

            return res.status(400).json({
                success: false,
                message,
            });
        }

        next();
    });
};
