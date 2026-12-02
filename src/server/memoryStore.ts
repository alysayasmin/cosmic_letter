import type { CosmicLetter } from "@cosmic-letter/shared";

/** Ephemeral store for serverless deploys (resets on cold start). */
let letters: CosmicLetter[] = [];

export function readLetters(): CosmicLetter[] {
  return letters;
}

export function appendLetter(letter: CosmicLetter): CosmicLetter[] {
  letters = [letter, ...letters];
  return letters;
}

export function listLetters(deviceId?: string): CosmicLetter[] {
  if (!deviceId) return readLetters();
  return readLetters().filter((letter) => letter.deviceId === deviceId);
}
