export const panels = Array.from(
  document.querySelectorAll<HTMLElement>("[data-step]"),
);

export const statusEl = document.querySelector<HTMLElement>("#status");
export const continueBtn = document.querySelector<HTMLButtonElement>(
  '[data-action="to-write"]',
);
export const sendBtn =
  document.querySelector<HTMLButtonElement>('[data-action="send"]');
export const textarea =
  document.querySelector<HTMLTextAreaElement>("#letter-body");
export const charCount = document.querySelector<HTMLElement>("#char-count");
export const sendingCard = document.querySelector<HTMLElement>("#sending-card");
export const successMessage =
  document.querySelector<HTMLElement>("#success-message");
export const letterList = document.querySelector<HTMLElement>("#letter-list");
export const letterEmpty = document.querySelector<HTMLElement>("#letter-empty");
export const pulse = document.querySelector<HTMLElement>("#pulse");
