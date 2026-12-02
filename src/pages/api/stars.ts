import type { APIRoute } from "astro";
import { STARS } from "@cosmic-letter/shared";

export const prerender = false;

export const GET: APIRoute = () => Response.json({ stars: STARS });
