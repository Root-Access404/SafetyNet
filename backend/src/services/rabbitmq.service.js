import amqp from "amqplib";

let channel;
let connection;

const QUEUE_NAME = "webhook_events";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const connectRabbitMQ = async (opts = {}) => {
  const rabbitUrl = process.env.RABBITMQ_URL || "amqp://localhost";
  const maxAttempts = opts.maxAttempts || 5;
  let attempt = 0;

  while (attempt < maxAttempts) {
    try {
      attempt += 1;
      connection = await amqp.connect(rabbitUrl);
      channel = await connection.createChannel();

      await channel.assertQueue(QUEUE_NAME, {
        durable: true,
      });

      // Minimal informational log
      console.info("RabbitMQ connected");

      // Handle connection close
      connection.on("close", () => {
        console.error("RabbitMQ connection closed");
        channel = null;
        connection = null;
      });

      connection.on("error", (err) => {
        console.error("RabbitMQ connection error:", err && err.message);
      });

      return { connection, channel };
    } catch (error) {
      console.error(
        `RabbitMQ connection attempt ${attempt} failed:`,
        error && error.message
      );

      if (attempt >= maxAttempts) {
        throw error;
      }

      // Exponential backoff
      const backoff = Math.min(1000 * 2 ** attempt, 30000);
      await wait(backoff);
    }
  }
};

const sendToQueue = async (eventId, webhookId) => {
  try {
    if (!channel) {
      throw new Error("RabbitMQ channel is not connected");
    }

    const message = {
      eventId,
      webhookId,
    };

    channel.sendToQueue(
      QUEUE_NAME,
      Buffer.from(JSON.stringify(message)),
      {
        persistent: true,
      }
    );

    // keep informational log minimal
    console.info(`Event ${eventId} queued`);
  } catch (error) {
    console.error("Queue Error:", error && error.message);
    throw error;
  }
};

const closeRabbitMQ = async () => {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
  } catch (err) {
    console.error("Error closing RabbitMQ:", err && err.message);
  } finally {
    channel = null;
    connection = null;
  }
};

export {
  connectRabbitMQ,
  sendToQueue,
  closeRabbitMQ,
};