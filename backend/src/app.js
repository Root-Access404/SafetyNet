import express from "express";
import eventRouter from "./routes/event.routes.js";
import userRouter from "./routes/user.routes.js";
import webhookRouter from "./routes/webhook.routes.js";
import cors from "cors";

const app = express();


app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());


app.use("/api/v1/users", userRouter);
app.use("/api/v1/webhooks", webhookRouter);
app.use("/api/v1/events", eventRouter);

export default app;