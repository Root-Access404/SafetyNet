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
  try {
    // Connect MongoDB
    await mongoose.connect(MONGO_URI);

    console.log("Worker Connected to MongoDB");

    // Connect RabbitMQ
    const rabbitUrl = process.env.RABBITMQ_URL || "amqp://localhost";
    const connection = await amqp.connect(rabbitUrl);

    const channel = await connection.createChannel();

    // Main queue
    await channel.assertQueue(QUEUE_NAME, {
      durable: true,
    });

    // Dead Letter Queue
    await channel.assertQueue(DLQ_QUEUE, {
      durable: true,
    });

    console.log("Worker Listening...");

    channel.consume(
      QUEUE_NAME,
      async (message) => {
        if (!message) {
          return;
        }

        let event = null;

        try {
          // -----------------------------
          // Read message
          // -----------------------------

          const data = JSON.parse(
            message.content.toString()
          );

          const { eventId, webhookId } = data;

          console.log(
            `Processing event ${eventId}`
          );

          // -----------------------------
          // Find event
          // -----------------------------

          event = await Event.findById(eventId);

          if (!event) {
            console.error(
              `Event ${eventId} not found`
            );

            channel.ack(message);
            return;
          }

          // -----------------------------
          // Find webhook
          // -----------------------------

          const webhook =
            await Webhook.findById(webhookId);

          if (!webhook) {
            console.error(
              `Webhook ${webhookId} not found`
            );

            event.status = "FAILED";
            event.lastError = "Webhook not found";

            await event.save();

            channel.ack(message);
            return;
          }

          // -----------------------------
          // Check webhook active
          // -----------------------------

          if (!webhook.isActive) {
            event.status = "FAILED";
            event.lastError = "Webhook is inactive";

            await event.save();

            console.log(
              `Webhook ${webhook._id} is inactive`
            );

            channel.ack(message);
            return;
          }

          // -----------------------------
          // Increment attempt
          // -----------------------------

          event.attempts += 1;

          await event.save();

          console.log(
            `Attempt ${event.attempts} for event ${event._id}`
          );

          // -----------------------------
          // Send HTTP request
          // -----------------------------

          const response = await axios({
            method: webhook.method,
            url: webhook.url,
            data: event.payload,
            timeout: 5000,
          });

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