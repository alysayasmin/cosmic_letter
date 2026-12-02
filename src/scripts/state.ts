import type { CosmicLetter, Step } from "@cosmic-letter/shared";

export type AppState = {
  step: Step;
  starId: string | null;
  draft: string;
  lastLetter: CosmicLetter | null;
  error: string | null;
};

export const state: AppState = {
  step: "landing",
  starId: null,
  draft: "",
  lastLetter: null,
  error: null,
};
