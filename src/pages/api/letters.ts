import type { APIRoute } from "astro";
import {
  createLetter,
  validateCreatePayload,
} from "@cosmic-letter/shared";
import { appendLetter, listLetters } from "../../server/memoryStore";

export const prerender = false;

export const GET: APIRoute = ({ url }) => {
  const deviceId = url.searchParams.get("deviceId") ?? undefined;
  return Response.json({ letters: listLetters(deviceId ?? undefined) });
};

export const POST: APIRoute = async ({ request }) => {
  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const result = validateCreatePayload((body ?? {}) as object);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  const letter = createLetter(result.starId, result.body, result.deviceId);
  appendLetter(letter);
  return Response.json({ letter }, { status: 201 });
};
