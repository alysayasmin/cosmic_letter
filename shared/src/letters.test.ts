import { describe, expect, it } from "vitest";
import {
  MAX_LETTER_LENGTH,
  createLetter,
  validateCreatePayload,
  validateLetter,
} from "./letters";

describe("validateLetter", () => {
  it("rejects empty and non-string bodies", () => {
    expect(validateLetter("").ok).toBe(false);
    expect(validateLetter("   ").ok).toBe(false);
    expect(validateLetter(null).ok).toBe(false);
  });

  it("rejects oversized body", () => {
    expect(validateLetter("a".repeat(MAX_LETTER_LENGTH + 1)).ok).toBe(false);
  });

  it("accepts trimmed body", () => {
    expect(validateLetter("  hello  ")).toEqual({
      ok: true,
      body: "hello",
    });
  });
});

describe("validateCreatePayload", () => {
  it("validates star, body, and device id", () => {
    expect(
      validateCreatePayload({
        starId: "missing",
        body: "hi",
        deviceId: "device-1",
      }).ok,
    ).toBe(false);

    expect(
      validateCreatePayload({
        starId: "sirius",
        body: "hi",
        deviceId: "  ",
      }).ok,
    ).toBe(false);

    expect(
      validateCreatePayload({
        starId: "sirius",
        body: "  hi  ",
        deviceId: "device-1",
      }),
    ).toEqual({
      ok: true,
      starId: "sirius",
      body: "hi",
      deviceId: "device-1",
    });
  });
});

describe("createLetter", () => {
  it("builds a letter record", () => {
    expect(
      createLetter("vega", "note", "device-1", {
        now: new Date("2026-08-01T00:00:00.000Z"),
        id: "id-1",
      }),
    ).toEqual({
      id: "id-1",
      starId: "vega",
      body: "note",
      deviceId: "device-1",
      sentAt: "2026-08-01T00:00:00.000Z",
    });
  });
});
