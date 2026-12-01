
import {
    createBlogTag,
    getAllBlogTags,
    updateBlogTag,
    deleteBlogTag,
} from "./blog-tag.service.js";

import {
    createBlogTagSchema,
    updateBlogTagSchema,
} from "./blog-tag.validation.js";

// Convert errors into the correct HTTP response
const handleTagError = (error, res, fallbackMessage) => {
    if (error.name === "ZodError") {
        return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors: error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
        });
    }

    // Invalid UUID passed to Prisma
    if (error.code === "P2023") {
        return res.status(400).json({
            success: false,
            message: "Invalid tag ID.",
        });
    }

    if (error.message === "Blog tag not found.") {
        return res.status(404).json({
            success: false,
            message: error.message,
        });
    }

    if (
        error.message?.includes("already exists") ||
        error.message?.includes("cannot be deleted") ||
        error.code === "P2002"
    ) {
        return res.status(409).json({
            success: false,
            message: error.message,
        });
    }

    console.error(fallbackMessage, error);

    return res.status(500).json({
        success: false,
        message: fallbackMessage,
    });
};

// Create blog tag
export const createBlogTagController = async (req, res) => {
    try {
        const validatedData = createBlogTagSchema.parse(req.body);

        const tag = await createBlogTag(validatedData);

        return res.status(201).json({
            success: true,
            message: "Blog tag created successfully.",
            data: { tag },
        });
    } catch (error) {
        return handleTagError(error, res, "Failed to create blog tag.");
    }
};

// Get all blog tags
export const getAllBlogTagsController = async (req, res) => {
    try {
        const result = await getAllBlogTags();

        return res.status(200).json({
            success: true,
            message: "Blog tags retrieved successfully.",
            data: result,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve blog tags.",
        });
    }
};

// Update blog tag
export const updateBlogTagController = async (req, res) => {
    try {
        const validatedData = updateBlogTagSchema.parse(req.body);

        const tag = await updateBlogTag(req.params.id, validatedData);

        return res.status(200).json({
            success: true,
            message: "Blog tag updated successfully.",
            data: { tag },
        });
    } catch (error) {
        return handleTagError(error, res, "Failed to update blog tag.");
    }
};

// Delete blog tag
export const deleteBlogTagController = async (req, res) => {
    try {
        await deleteBlogTag(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Blog tag deleted successfully.",
        });
    } catch (error) {
        return handleTagError(error, res, "Failed to delete blog tag.");
    }
};
