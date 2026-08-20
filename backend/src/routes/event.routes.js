import express from "express";
import {
    receiveWebhookEvent
} from "../controllers/event.controller.js";

const router = express.Router();

router.post(
    "/:webhookId",
    receiveWebhookEvent
);

export default router;