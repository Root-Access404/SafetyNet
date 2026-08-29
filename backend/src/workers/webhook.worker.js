import amqp from "amqplib";
import mongoose from "mongoose";
import "dotenv/config";
import axios from "axios";

import Event from "../models/event.model.js";
import Webhook from "../models/webhook.model.js";

const MONGO_URI = process.env.MONGO_URI;
const QUEUE_NAME = "webhook_events";
const DLQ_QUEUE = "webhook_events_dlq";
const MAX_ATTEMPTS = parseInt(process.env.MAX_ATTEMPTS, 10) || 3;

const startWorker = async () => {
  const rabbitUrl = process.env.RABBITMQ_URL || "amqp://localhost";
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  while (true) {
    try {
      await mongoose.connect(MONGO_URI);
      console.info("Worker connected to MongoDB");

      const connection = await amqp.connect(rabbitUrl);
      const channel = await connection.createChannel();

      await channel.assertQueue(QUEUE_NAME, { durable: true });
      await channel.assertQueue(DLQ_QUEUE, { durable: true });

      console.info("Worker listening for messages...");

      channel.consume(
        QUEUE_NAME,
        async (message) => {
          if (!message) return;

          let event = null;

          try {
            const data = JSON.parse(message.content.toString());
            const { eventId, webhookId } = data;

            event = await Event.findById(eventId);
            if (!event) {
              console.error(`Event ${eventId} not found`);
              channel.ack(message);
              return;
            }

            const webhook = await Webhook.findById(webhookId);
            if (!webhook) {
              console.error(`Webhook ${webhookId} not found`);
              event.status = "FAILED";
              event.lastError = "Webhook not found";
              await event.save();
              channel.ack(message);
              return;
            }

            if (!webhook.isActive) {
              event.status = "FAILED";
              event.lastError = "Webhook is inactive";
              await event.save();
              channel.ack(message);
              return;
            }

            event.attempts += 1;
            await event.save();

            const response = await axios({
              method: webhook.method,
              url: webhook.url,
              data: event.payload,
              timeout: 5000,
            });

            event.status = "SUCCESS";
            event.lastError = "";
            await event.save();

            console.log(`Event ${event._id} delivered successfully (HTTP ${response.status})`);
            channel.ack(message);
          } catch (error) {
            console.error("Delivery failed:", error && error.message);

            if (!event) {
              channel.ack(message);
              return;
            }

            event.status = "FAILED";
            event.lastError = error.message || String(error);
            await event.save();

            if (event.attempts < MAX_ATTEMPTS) {
              console.log(`Retrying event ${event._id}`);
              channel.sendToQueue(
                QUEUE_NAME,
                Buffer.from(
                  JSON.stringify({
                    eventId: event._id.toString(),
                    webhookId: event.webhook.toString(),
                  })
                ),
                { persistent: true }
              );
              channel.ack(message);
              return;
            }

            event.status = "DLQ";
            await event.save();

            console.log(`Maximum attempts reached for event ${event._id}; moving to DLQ`);
            channel.sendToQueue(
              DLQ_QUEUE,
              Buffer.from(
                JSON.stringify({
                  eventId: event._id.toString(),
                  webhookId: event.webhook.toString(),
                })
              ),
              { persistent: true }
            );

            channel.ack(message);
          }
        },
        { noAck: false }
      );

      break;
    } catch (error) {
      console.error("Worker start error:", error && error.message);
      await wait(5000);
    }
  }

  const shutdown = async (signal) => {
    console.info(`Worker received ${signal}, shutting down`);
    try {
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error("Worker shutdown error:", err && err.message);
      process.exit(1);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
};

startWorker();