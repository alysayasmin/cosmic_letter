import cors from "cors";
import express from "express";
import { healthRouter } from "./routes/health.js";
import { lettersRouter } from "./routes/letters.js";
import { starsRouter } from "./routes/stars.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: ["http://localhost:4322", "http://127.0.0.1:4322"],
    }),
  );
  app.use(express.json({ limit: "16kb" }));

  app.use("/api/health", healthRouter);
  app.use("/api/stars", starsRouter);
  app.use("/api/letters", lettersRouter);

  return app;
}
