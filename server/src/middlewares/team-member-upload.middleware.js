
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDirectory = path.resolve("uploads/team-members");

// Create directory automatically if it does not exist
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure image storage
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

        const uniqueName = `team-${Date.now()}-${Math.round(
            Math.random() * 1e9
        )}${extension}`;

        cb(null, uniqueName);
    },
});

// Accept only supported image formats
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            new Error("Only JPG, JPEG, PNG and WebP images are allowed."),
            false
        );
    }
};

// Configure Multer
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
});

// Single profile image upload
const uploadSingle = upload.single("image");

export const uploadTeamMemberImage = (req, res, next) => {
    uploadSingle(req, res, (error) => {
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
