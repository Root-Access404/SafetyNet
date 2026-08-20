import "dotenv/config";

import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { connectRabbitMQ } from "./src/services/rabbitmq.service.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await connectRabbitMQ();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();