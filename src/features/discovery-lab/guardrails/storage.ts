import { GuardrailProfileSchema, type GuardrailProfile } from "./schema";

/**
 * Preferences only, not security controls. sessionStorage survives reloads,
 * is readable by same-origin scripts, and remains on shared devices until the
 * tab closes. Never store child identity, sensitive information, or consent
 * evidence here.
 */
export const GUARDRAIL_STORAGE_KEY = "somaspark:guardrail-profile:v1";

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Read the stored profile. Any parse or schema failure returns null. */
export function getProfile(): GuardrailProfile | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(GUARDRAIL_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const result = GuardrailProfileSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/** Store a profile. Invalid profiles are rejected rather than saved. */
export function setProfile(profile: unknown): boolean {
  const store = storage();
  if (!store) return false;
  const result = GuardrailProfileSchema.safeParse(profile);
  if (!result.success) return false;
  try {
    store.setItem(GUARDRAIL_STORAGE_KEY, JSON.stringify(result.data));
    return true;
  } catch {
    return false;
  }
}

export function clearProfile(): void {
  storage()?.removeItem(GUARDRAIL_STORAGE_KEY);
}
