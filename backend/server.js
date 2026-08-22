import "dotenv/config";

import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { connectRabbitMQ, closeRabbitMQ } from "./src/services/rabbitmq.service.js";

const PORT = process.env.PORT || 5000;

let server;

const startServer = async () => {
  try {
    await connectDB();
    await connectRabbitMQ();

    server = app.listen(PORT, () => {
      console.info(`Server running on port ${PORT}`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.info(`Received ${signal}. Shutting down...`);
      try {
        if (server) server.close();
        await closeRabbitMQ();
        await new Promise((res) => setTimeout(res, 100));
        process.exit(0);
      } catch (err) {
        console.error("Error during shutdown:", err && err.message);
        process.exit(1);
      }
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start server:", error && error.message);
    process.exit(1);
  }
};

startServer();