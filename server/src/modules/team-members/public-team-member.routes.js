
import express from "express";

import {
    getPublicTeamMembersController,
    getPublicTeamMemberByIdController,
} from "./public-team-member.controller.js";

const router = express.Router();

// Reject invalid IDs before hitting the database
router.param("id", (req, res, next, id) => {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid team member ID.",
        });
    }

    next();
});

// Get all published team members
router.get("/", getPublicTeamMembersController);

// Get one published team member by ID
router.get("/:id", getPublicTeamMemberByIdController);

export default router;
