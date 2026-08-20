import amqp from "amqplib";
import mongoose from "mongoose";
import "dotenv/config";
import axios from "axios";
import Event from "../models/event.model.js";
import Webhook from "../models/webhook.model.js";

const MONGO_URI = process.env.MONGO_URI;
const QUEUE_NAME = "webhook_events";

async function startWorker() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Worker Connected to MongoDB");

    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();

    await channel.assertQueue(QUEUE_NAME);
    console.log("Worker Listening...");

    channel.consume(QUEUE_NAME, async (message) => {
      if (!message) return;

      let event = null;
      let webhook = null;

      try {
        const payload = JSON.parse(message.content.toString());
        const { eventId, webhookId } = payload;

        event = await Event.findById(eventId);
        webhook = await Webhook.findById(webhookId);

        if (!event || !webhook) {
          throw new Error("Event or webhook not found");
        }

        await axios({
          method: webhook.method,
          url: webhook.url,
          data: event.payload,
        });

        event.status = "SUCCESS";
        await event.save();

        console.log("Event Delivered Successfully");
      } catch (error) {
        console.error("Delivery Failed:", error.message);

        if (event) {
          event.status = "FAILED";
          event.lastError = error.message;
          await event.save();
        }
      } finally {
        channel.ack(message);
      }
    });
  } catch (error) {
    console.error("Worker start error:", error.message);
    process.exit(1);
  }
}

startWorker();;