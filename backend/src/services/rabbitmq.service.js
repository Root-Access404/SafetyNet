import amqp from "amqplib";

let channel;

const QUEUE_NAME = "webhook_events";

const connectRabbitMQ = async () => {
  try {
    const connection = await amqp.connect("amqp://localhost");

    channel = await connection.createChannel();

    await channel.assertQueue(QUEUE_NAME);

    console.log("RabbitMQ Connected");
  } catch (error) {
    console.error("RabbitMQ Error:", error.message);
  }
};


const sendToQueue = async (eventId) => {
  try {
    channel.sendToQueue(
      QUEUE_NAME,
        JSON.stringify({
        eventId: event._id,
        webhookId: webhook._id
    })
);
    

    console.log(`Event ${eventId} added to queue`);
  } catch (error) {
    console.error(error);
  }
};

export {
  connectRabbitMQ,
  sendToQueue,
};