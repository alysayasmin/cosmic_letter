import { Router } from "express";
import {
  createLetter,
  validateCreatePayload,
} from "@cosmic-letter/shared";
import { appendLetter, listLetters } from "../store.js";

export const lettersRouter = Router();

lettersRouter.get("/", async (req, res) => {
  const deviceId =
    typeof req.query.deviceId === "string" ? req.query.deviceId : undefined;
  const letters = await listLetters(deviceId);
  res.json({ letters });
});

lettersRouter.post("/", async (req, res) => {
  const result = validateCreatePayload(req.body ?? {});
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }

  const letter = createLetter(result.starId, result.body, result.deviceId);
  await appendLetter(letter);
  res.status(201).json({ letter });
});
