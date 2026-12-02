import { handleSend } from "./actions";
import { continueBtn, textarea } from "./dom";
import { state } from "./state";
import {
  goTo,
  renderStep,
  resetDraft,
  setStatus,
  updateCharCount,
  updateSendEnabled,
} from "./ui";

document.addEventListener("click", (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>(
    "[data-action]",
  );
  if (!target) return;

  switch (target.dataset.action) {
    case "begin":
      goTo("pick");
      break;
    case "to-write":
      if (!state.starId) {
        setStatus("Pick a destination first.");
        return;
      }
      goTo("write");
      textarea?.focus();
      break;
    case "send":
      void handleSend();
      break;
    case "again":
      resetDraft();
      goTo("pick");
      break;
    case "list":
      goTo("list");
      break;
    case "home":
      goTo("landing");
      break;
  }
});

document.addEventListener("change", (event) => {
  const input = event.target as HTMLInputElement;
  if (input.name !== "star") return;
  state.starId = input.value;
  if (continueBtn) continueBtn.disabled = false;
  setStatus(null);
});

textarea?.addEventListener("input", () => {
  state.draft = textarea.value;
  updateCharCount();
  updateSendEnabled();
  if (state.error) setStatus(null);
});

renderStep();
updateCharCount();
updateSendEnabled();
