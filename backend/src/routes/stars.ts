import { Router } from "express";
import { STARS } from "@cosmic-letter/shared";

export const starsRouter = Router();

starsRouter.get("/", (_req, res) => {
  res.json({ stars: STARS });
});
