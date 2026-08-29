import express from "express";
import eventRouter from "./routes/event.routes.js";
import userRouter from "./routes/user.routes.js";
import webhookRouter from "./routes/webhook.routes.js";
import cors from "cors";

const app = express();

const parseAllowedOrigins = () => {
  const configured = process.env.CLIENT_URL || "http://localhost:5173";
  return configured
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const allowedOrigins = parseAllowedOrigins();

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());


app.use("/api/v1/users", userRouter);
app.use("/api/v1/webhooks", webhookRouter);
app.use("/api/v1/events", eventRouter);

export default app;