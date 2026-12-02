import { MAX_LETTER_LENGTH } from "@cosmic-letter/shared";
import { getStarById } from "../lib/stars";
import { fetchMyLetters } from "../lib/api";
import {
  charCount,
  continueBtn,
  letterEmpty,
  letterList,
  panels,
  sendBtn,
  statusEl,
  textarea,
} from "./dom";
import { state } from "./state";
import type { Step } from "@cosmic-letter/shared";

export function setStatus(
  message: string | null,
  tone: "error" | "ok" = "error",
) {
  state.error = message;
  if (!statusEl) return;
  statusEl.textContent = message ?? "";
  statusEl.dataset.tone = tone;
}

export function renderStep() {
  for (const panel of panels) {
    panel.hidden = panel.dataset.step !== state.step;
  }
}

function truncate(text: string, max = 80): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

export async function renderLetterList() {
  if (!letterList || !letterEmpty) return;
  letterList.replaceChildren();
  letterEmpty.hidden = true;

  try {
    const letters = await fetchMyLetters();

    if (letters.length === 0) {
      letterEmpty.textContent = "No letters yet. The cosmos is waiting.";
      letterEmpty.hidden = false;
      return;
    }

    const fragment = document.createDocumentFragment();

    for (const letter of letters) {
      const star = getStarById(letter.starId);
      const li = document.createElement("li");
      li.className = "letter-item";

      const meta = document.createElement("div");
      meta.className = "letter-meta";

      const name = document.createElement("strong");
      name.textContent = star?.name ?? "Unknown star";

      const date = document.createElement("span");
      date.textContent = new Date(letter.sentAt).toLocaleDateString();

      meta.append(name, date);

      const body = document.createElement("p");
      body.textContent = truncate(letter.body);

      li.append(meta, body);
      fragment.append(li);
    }

    letterList.append(fragment);
  } catch (error) {
    letterEmpty.hidden = false;
    letterEmpty.textContent =
      error instanceof Error
        ? error.message
        : "Could not load letters from the server.";
  }
}

export function updateCharCount() {
  if (!charCount || !textarea) return;
  charCount.textContent = `${textarea.value.length} / ${MAX_LETTER_LENGTH}`;
}

export function updateSendEnabled() {
  if (!sendBtn || !textarea) return;
  sendBtn.disabled = textarea.value.trim().length === 0;
}

export function goTo(step: Step) {
  state.step = step;
  renderStep();
  if (step === "list") void renderLetterList();
  if (step !== "write" && step !== "list") setStatus(null);
}

export function resetDraft() {
  state.draft = "";
  state.starId = null;
  state.lastLetter = null;
  if (textarea) textarea.value = "";
  updateCharCount();
  updateSendEnabled();
  for (const input of document.querySelectorAll<HTMLInputElement>(
    'input[name="star"]',
  )) {
    input.checked = false;
  }
  if (continueBtn) continueBtn.disabled = true;
}
