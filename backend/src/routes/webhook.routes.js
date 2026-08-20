import express from "express";
import {
    createWebhook,
    getAllWebhooks,
    getWebhookById,
    updateWebhook,
    deleteWebhook,
} from "../controllers/webhook.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", authMiddleware, createWebhook);
router.put("/:id", authMiddleware, updateWebhook);

router.get("/", authMiddleware, getAllWebhooks);
router.get("/:id", authMiddleware, getWebhookById);

router.delete("/:id", authMiddleware, deleteWebhook);

export default router;