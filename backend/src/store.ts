import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CosmicLetter } from "@cosmic-letter/shared";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "letters.json");

async function ensureStore(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(DATA_FILE, "utf8");
  } catch {
    await writeFile(DATA_FILE, "[]\n", "utf8");
  }
}

export async function readLetters(): Promise<CosmicLetter[]> {
  await ensureStore();
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as CosmicLetter[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeLetters(letters: CosmicLetter[]): Promise<void> {
  await ensureStore();
  await writeFile(DATA_FILE, `${JSON.stringify(letters, null, 2)}\n`, "utf8");
}

export async function appendLetter(letter: CosmicLetter): Promise<CosmicLetter[]> {
  const next = [letter, ...(await readLetters())];
  await writeLetters(next);
  return next;
}

export async function listLetters(deviceId?: string): Promise<CosmicLetter[]> {
  const letters = await readLetters();
  if (!deviceId) return letters;
  return letters.filter((letter) => letter.deviceId === deviceId);
}
