import { isKnownStarId } from "./stars";
import type {
  CosmicLetter,
  CreateLetterInput,
  CreateLetterPayload,
  ValidationResult,
} from "./types";

export const MAX_LETTER_LENGTH = 500;

export function validateLetter(raw: unknown): ValidationResult {
  if (typeof raw !== "string") {
    return { ok: false, error: "Write something before releasing it." };
  }

  const body = raw.trim();
  if (!body) {
    return { ok: false, error: "Write something before releasing it." };
  }

  if (body.length > MAX_LETTER_LENGTH) {
    return {
      ok: false,
      error: `Keep it under ${MAX_LETTER_LENGTH} characters.`,
    };
  }

  return { ok: true, body };
}

export function validateCreatePayload(
  input: CreateLetterInput,
):
  | { ok: true } & CreateLetterPayload
  | { ok: false; error: string } {
  if (typeof input.starId !== "string" || !isKnownStarId(input.starId)) {
    return { ok: false, error: "Pick a valid star destination." };
  }

  const bodyResult = validateLetter(input.body);
  if (!bodyResult.ok) return bodyResult;

  if (typeof input.deviceId !== "string" || !input.deviceId.trim()) {
    return { ok: false, error: "Missing device id." };
  }

  return {
    ok: true,
    starId: input.starId,
    body: bodyResult.body,
    deviceId: input.deviceId.trim(),
  };
}

export function createLetter(
  starId: string,
  body: string,
  deviceId: string,
  options: { now?: Date; id?: string } = {},
): CosmicLetter {
  return {
    id: options.id ?? crypto.randomUUID(),
    starId,
    body,
    deviceId,
    sentAt: (options.now ?? new Date()).toISOString(),
  };
}
