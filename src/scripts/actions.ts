import { validateLetter } from "@cosmic-letter/shared";
import { postLetter } from "../lib/api";
import { getStarById } from "../lib/stars";
import { pulse, sendBtn, sendingCard, successMessage, textarea } from "./dom";
import { state } from "./state";
import { goTo, setStatus, updateSendEnabled } from "./ui";

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

async function playSendAnimation(): Promise<void> {
  if (!sendingCard) return;

  sendingCard.textContent = state.draft;
  sendingCard.classList.remove("is-sending");
  pulse?.classList.remove("is-active");

  if (prefersReducedMotion()) return;

  void sendingCard.offsetWidth;
  sendingCard.classList.add("is-sending");
  pulse?.classList.add("is-active");

  await new Promise<void>((resolve) => {
    const done = () => {
      sendingCard.removeEventListener("animationend", done);
      resolve();
    };
    sendingCard.addEventListener("animationend", done);
    window.setTimeout(done, 1600);
  });
}

export async function handleSend() {
  if (!state.starId) {
    setStatus("Choose a star before releasing your letter.");
    goTo("pick");
    return;
  }

  const result = validateLetter(textarea?.value ?? "");
  if (!result.ok) {
    setStatus(result.error);
    return;
  }

  state.draft = result.body;
  if (sendBtn) sendBtn.disabled = true;

  try {
    goTo("sending");
    const letter = await postLetter(state.starId, result.body);
    state.lastLetter = letter;
    await playSendAnimation();

    const star = getStarById(letter.starId);
    if (successMessage) {
      successMessage.textContent = `Your letter is traveling to ${star?.name ?? "the stars"}.`;
    }
    setStatus(null, "ok");
    goTo("success");
  } catch (error) {
    goTo("write");
    setStatus(
      error instanceof Error
        ? error.message
        : "Could not reach the stars. Try again.",
    );
  } finally {
    updateSendEnabled();
  }
}
