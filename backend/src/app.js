import express from "express";
import eventRouter from "./routes/event.routes.js";
import userRouter from "./routes/user.routes.js";
import webhookRouter from "./routes/webhook.routes.js";
import cors from "cors";

const app = express();


const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: clientUrl,
  })
);

app.use(express.json());


app.use("/api/v1/users", userRouter);
app.use("/api/v1/webhooks", webhookRouter);
app.use("/api/v1/events", eventRouter);

export default app;