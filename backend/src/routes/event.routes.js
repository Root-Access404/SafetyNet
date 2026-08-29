import express from "express";

import {
  receiveWebhookEvent,
  getAllEvents,
  getEventById,
  retryEvent,
} from "../controllers/event.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();


router.post("/:webhookId", receiveWebhookEvent);

router.get("/", authMiddleware, getAllEvents);

router.get("/:id", authMiddleware, getEventById);

router.post("/:id/retry", authMiddleware, retryEvent);

export default router;