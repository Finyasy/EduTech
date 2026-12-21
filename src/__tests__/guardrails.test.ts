import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_GUARDRAIL_PROFILE,
  GuardrailProfileSchema,
  effectiveActivityIds,
} from "@/features/discovery-lab/guardrails/schema";
import {
  GUARDRAIL_STORAGE_KEY,
  clearProfile,
  getProfile,
  setProfile,
} from "@/features/discovery-lab/guardrails/storage";

describe("GuardrailProfileSchema", () => {
  it("applies safe defaults when fields are omitted", () => {
    const parsed = GuardrailProfileSchema.parse({});
    expect(parsed).toEqual({
      hintPolicy: "on-request",
      sessionMinutes: 15,
      mediaEnabled: false,
      audioEnabled: false,
      retention: "none",
      pathway: "all",
      allowedActivityKinds: [],
    });
    expect(DEFAULT_GUARDRAIL_PROFILE).toEqual(parsed);
  });

  it("rejects unknown keys", () => {
    const result = GuardrailProfileSchema.safeParse({ hintPolicy: "always", parentPrompt: "be nice" });
    expect(result.success).toBe(false);
  });

  it("rejects out-of-range sessionMinutes", () => {
    expect(GuardrailProfileSchema.safeParse({ sessionMinutes: 4 }).success).toBe(false);
    expect(GuardrailProfileSchema.safeParse({ sessionMinutes: 31 }).success).toBe(false);
    expect(GuardrailProfileSchema.safeParse({ sessionMinutes: 5 }).success).toBe(true);
    expect(GuardrailProfileSchema.safeParse({ sessionMinutes: 30 }).success).toBe(true);
  });

  it("parses a valid profile", () => {
    const result = GuardrailProfileSchema.safeParse({
      hintPolicy: "off",
      sessionMinutes: 20,
      mediaEnabled: true,
      audioEnabled: false,
      retention: "session",
      pathway: "explore",
      allowedActivityKinds: ["explore", "build"],
    });
    expect(result.success).toBe(true);
  });

  it("resolves the effective activity list", () => {
    expect(effectiveActivityIds(DEFAULT_GUARDRAIL_PROFILE)).toEqual(["discover", "explore", "build", "create"]);
    expect(effectiveActivityIds(GuardrailProfileSchema.parse({ pathway: "build" }))).toEqual(["build"]);
    expect(
      effectiveActivityIds(
        GuardrailProfileSchema.parse({ pathway: "build", allowedActivityKinds: ["create", "explore"] }),
      ),
    ).toEqual(["explore", "create"]);
  });
});

describe("guardrail storage", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("returns null when missing or corrupt", () => {
    expect(getProfile()).toBeNull();
    window.sessionStorage.setItem(GUARDRAIL_STORAGE_KEY, "not json");
    expect(getProfile()).toBeNull();
    window.sessionStorage.setItem(GUARDRAIL_STORAGE_KEY, JSON.stringify({ hintPolicy: "bogus" }));
    expect(getProfile()).toBeNull();
  });

  it("round-trips a valid profile and clears it", () => {
    const profile = GuardrailProfileSchema.parse({ hintPolicy: "always", sessionMinutes: 10 });
    expect(setProfile(profile)).toBe(true);
    expect(getProfile()).toEqual(profile);
    clearProfile();
    expect(getProfile()).toBeNull();
  });

  it("rejects invalid profiles on set", () => {
    expect(setProfile({ sessionMinutes: 999 })).toBe(false);
    expect(setProfile({ unknownKey: true })).toBe(false);
    expect(window.sessionStorage.getItem(GUARDRAIL_STORAGE_KEY)).toBeNull();
  });
});
