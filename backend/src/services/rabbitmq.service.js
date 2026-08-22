import amqp from "amqplib";

let channel;

const QUEUE_NAME = "webhook_events";

const connectRabbitMQ = async () => {
  try {
    const rabbitUrl = process.env.RABBITMQ_URL || "amqp://localhost";
    const connection = await amqp.connect(rabbitUrl);

    channel = await connection.createChannel();

    await channel.assertQueue(QUEUE_NAME, {
      durable: true,
    });

    console.log("RabbitMQ Connected");
  } catch (error) {
    console.error("RabbitMQ Error:", error.message);
    throw error;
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

    console.log(
      `Event ${eventId} added to queue for webhook ${webhookId}`
    );
  } catch (error) {
    console.error("Queue Error:", error.message);
    throw error;
  }
};

export {
  connectRabbitMQ,
  sendToQueue,
};