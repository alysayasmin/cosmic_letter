export type Star = {
  id: string;
  name: string;
  tagline: string;
};

export type CosmicLetter = {
  id: string;
  starId: string;
  body: string;
  sentAt: string;
  deviceId: string;
};

export type Step =
  | "landing"
  | "pick"
  | "write"
  | "sending"
  | "success"
  | "list";

export type ValidationResult =
  | { ok: true; body: string }
  | { ok: false; error: string };

export type CreateLetterInput = {
  starId?: unknown;
  body?: unknown;
  deviceId?: unknown;
};

export type CreateLetterPayload = {
  starId: string;
  body: string;
  deviceId: string;
};
