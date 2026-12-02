import { describe, expect, it } from "vitest";
import { MAX_LETTER_LENGTH, validateLetter } from "@cosmic-letter/shared";

describe("validateLetter (frontend integration)", () => {
  it("rejects empty body", () => {
    expect(validateLetter("").ok).toBe(false);
  });

  it("accepts valid body", () => {
    expect(validateLetter("  hello cosmos  ")).toEqual({
      ok: true,
      body: "hello cosmos",
    });
  });

  it("rejects oversized body", () => {
    expect(validateLetter("a".repeat(MAX_LETTER_LENGTH + 1)).ok).toBe(false);
  });
});
