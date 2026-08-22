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
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  let attempt = 0;
  const maxAttempts = 5;

  while (true) {
    try {
      // Connect MongoDB
      await mongoose.connect(MONGO_URI);

      console.info("Worker connected to MongoDB");

      // Connect RabbitMQ via shared service if available
      const connectionInfo = await (async () => {
        // try to use direct connect with retries
        while (attempt < maxAttempts) {
          try {
            attempt += 1;
            const conn = await amqp.connect(rabbitUrl);
            return conn;
          } catch (err) {
            console.error(`RabbitMQ connect attempt ${attempt} failed`);
            const backoff = Math.min(1000 * 2 ** attempt, 30000);
            await wait(backoff);
          }
        }
        throw new Error("Unable to connect to RabbitMQ");
      })();

      const channel = await connectionInfo.createChannel();

      // Main queue
      await channel.assertQueue(QUEUE_NAME, {
        durable: true,
      });

      // Dead Letter Queue
      await channel.assertQueue(DLQ_QUEUE, {
        durable: true,
      });

      console.info("Worker listening for messages...");

      channel.consume(
        QUEUE_NAME,
        async (message) => {
          if (!message) return;

          let event = null;

          try {
            const data = JSON.parse(message.content.toString());
            const { eventId, webhookId } = data;

            // Find event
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

            // Increment attempt
            event.attempts += 1;
            await event.save();

            // Send HTTP request
            const response = await axios({
              method: webhook.method,
              url: webhook.url,
              data: event.payload,
              timeout: 5000,
            });

            // SUCCESS
            event.status = "SUCCESS";
            event.lastError = "";
            await event.save();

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

            // Retry
            if (event.attempts < MAX_ATTEMPTS) {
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

            // Move to DLQ
            event.status = "DLQ";
            await event.save();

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

      // Keep process alive while channel active
      break;
    } catch (err) {
      console.error("Worker start error:", err && err.message);
      // wait and retry
      await wait(5000);
    }
  }

  // graceful shutdown
  const shutdown = async (signal) => {
    console.info(`Worker received ${signal}, shutting down`);
    try {
      await mongoose.disconnect();
      process.exit(0);
    } catch (e) {
      console.error("Worker shutdown error:", e && e.message);
      process.exit(1);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
};

startWorker();

          // -----------------------------
          // SUCCESS
          // -----------------------------

          event.status = "SUCCESS";
          event.lastError = "";

          await event.save();

          console.log(
            `HTTP Status: ${response.status}`
          );

          console.log(
            `Event ${event._id} Delivered Successfully`
          );

          // Remove message from RabbitMQ
          channel.ack(message);
        } catch (error) {
          // -----------------------------
          // DELIVERY FAILED
          // -----------------------------

          console.error(
            "Delivery Failed:",
            error.message
          );

          if (!event) {
            channel.ack(message);
            return;
          }

          event.status = "FAILED";
          event.lastError = error.message;

          await event.save();

          // -----------------------------
          // RETRY
          // -----------------------------

          if (event.attempts < MAX_ATTEMPTS) {
            console.log(
              `Retrying event ${event._id}`
            );

            channel.sendToQueue(
              QUEUE_NAME,
              Buffer.from(
                JSON.stringify({
                  eventId: event._id.toString(),
                  webhookId: event.webhook.toString(),
                })
              ),
              {
                persistent: true,
              }
            );

            channel.ack(message);

            return;
          }

          // -----------------------------
          // DLQ
          // -----------------------------

          console.log(
            `Maximum attempts reached for event ${event._id}`
          );

          event.status = "DLQ";

          await event.save();

          channel.sendToQueue(
            DLQ_QUEUE,
            Buffer.from(
              JSON.stringify({
                eventId: event._id.toString(),
                webhookId: event.webhook.toString(),
              })
            ),
            {
              persistent: true,
            }
          );

          console.log(
            `Event ${event._id} moved to DLQ`
          );

          channel.ack(message);
        }
      },
      {
        noAck: false,
      }
    );
  } catch (error) {
    console.error(
      "Worker start error:",
      error.message
    );

    process.exit(1);
  }
};

startWorker();