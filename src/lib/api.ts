import type { CosmicLetter, Star } from "@cosmic-letter/shared";

/** Same-origin by default (Astro API on Vercel / local). Override with PUBLIC_API_BASE. */
const API_BASE = import.meta.env.PUBLIC_API_BASE?.replace(/\/$/, "") ?? "";

const DEVICE_KEY = "cosmic-device-id";

export function getDeviceId(): string {
  const existing = localStorage.getItem(DEVICE_KEY);
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(DEVICE_KEY, id);
  return id;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
  } & T;

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

export async function fetchMyLetters(): Promise<CosmicLetter[]> {
  const deviceId = encodeURIComponent(getDeviceId());
  const data = await request<{ letters: CosmicLetter[] }>(
    `/api/letters?deviceId=${deviceId}`,
  );
  return data.letters;
}

export async function postLetter(
  starId: string,
  body: string,
): Promise<CosmicLetter> {
  const data = await request<{ letter: CosmicLetter }>("/api/letters", {
    method: "POST",
    body: JSON.stringify({
      starId,
      body,
      deviceId: getDeviceId(),
    }),
  });
  return data.letter;
}

export async function fetchStars(): Promise<Star[]> {
  const data = await request<{ stars: Star[] }>("/api/stars");
  return data.stars;
}
