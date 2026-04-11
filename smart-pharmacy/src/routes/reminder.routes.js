import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { createReminder, getMyReminders } from "../controllers/reminder.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createReminder);
router.get("/", authMiddleware, getMyReminders);

export default router;