import mongoose from "mongoose";
import Event from "../models/event.model.js";
import Webhook from "../models/webhook.model.js";
import { sendToQueue } from "../services/rabbitmq.service.js";

// Receive a webhook event
const receiveWebhookEvent = async (req, res) => {
  try {
    const { webhookId } = req.params;

    // Validate webhookId
    if (!mongoose.Types.ObjectId.isValid(webhookId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook ID",
      });
    }

    // Find webhook
    const webhook = await Webhook.findById(webhookId);

    if (!webhook) {
      return res.status(404).json({
        success: false,
        message: "Webhook not found",
      });
    }

    // Check whether webhook is active
    if (!webhook.isActive) {
      return res.status(400).json({
        success: false,
        message: "Webhook is inactive",
      });
    }

    // Validate event payload
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Event payload is required",
      });
    }

    // Create event
    const event = await Event.create({
      webhook: webhook._id,
      payload: req.body,
      status: "PENDING",
    });

    // Add event to RabbitMQ
   await sendToQueue(
  event._id.toString(),
  webhook._id.toString()
);

    console.log(`Event ${event._id} added to queue`);

    return res.status(201).json({
      success: true,
      message: "Event received successfully",
      event,
    });
  } catch (error) {
    console.error("Receive Event Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all events belonging to logged-in user
const getAllEvents = async (req, res) => {
  try {
    // Find user's webhooks
    const webhooks = await Webhook.find({
      owner: req.user.id,
    }).select("_id");

    const webhookIds = webhooks.map((webhook) => webhook._id);

    // Find events belonging to those webhooks
    const events = await Event.find({
      webhook: { $in: webhookIds },
    })
      .populate("webhook", "name url method")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get Events Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get one event by ID
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const event = await Event.findById(id).populate(
      "webhook",
      "name url method owner"
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Make sure webhook exists
    if (!event.webhook) {
      return res.status(404).json({
        success: false,
        message: "Associated webhook not found",
      });
    }

    // Check ownership
    if (event.webhook.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error("Get Event Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Manually retry a DLQ event
const retryEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    // Find the event and its associated webhook
    const event = await Event.findById(id).populate("webhook");

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Make sure webhook exists
    if (!event.webhook) {
      return res.status(404).json({
        success: false,
        message: "Webhook not found",
      });
    }

    // Make sure event belongs to logged-in user
    if (event.webhook.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // Only DLQ events can be manually retried
    if (event.status !== "DLQ") {
      return res.status(400).json({
        success: false,
        message: "Only DLQ events can be retried",
      });
    }

    // Reset event state
    event.status = "PENDING";
    event.attempts = 0;
    event.lastError = "";

    await event.save();

    // Send event and webhook IDs back to RabbitMQ
    await sendToQueue(
      event._id.toString(),
      event.webhook._id.toString()
    );

    console.log(`Event ${event._id} manually retried`);

    return res.status(200).json({
      success: true,
      message: "Event added back to retry queue",
      event,
    });
  } catch (error) {
    console.error("Retry Event Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  receiveWebhookEvent,
  getAllEvents,
  getEventById,
  retryEvent,
};