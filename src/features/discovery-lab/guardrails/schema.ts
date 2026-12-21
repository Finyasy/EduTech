import { z } from "zod";

export const ACTIVITY_IDS = ["discover", "explore", "build", "create"] as const;

export type ActivityId = (typeof ACTIVITY_IDS)[number];

/**
 * Structured caregiver/educator guardrails.
 *
 * Preferences only, not security controls. Every field has a safe default,
 * unknown keys are rejected, and there is no free-form string field: nothing
 * here can be forwarded to a model.
 */
export const GuardrailProfileSchema = z.strictObject({
  hintPolicy: z.enum(["always", "on-request", "off"]).default("on-request"),
  sessionMinutes: z.number().int().min(5).max(30).default(15),
  mediaEnabled: z.boolean().default(false),
  audioEnabled: z.boolean().default(false),
  retention: z.enum(["none", "session"]).default("none"),
  pathway: z.enum(["all", "discover", "explore", "build", "create"]).default("all"),
  allowedActivityKinds: z.array(z.enum(ACTIVITY_IDS)).max(4).default([]),
});

export type GuardrailProfile = z.infer<typeof GuardrailProfileSchema>;

export const DEFAULT_GUARDRAIL_PROFILE: GuardrailProfile = GuardrailProfileSchema.parse({});

/**
 * Resolve the tab list a profile allows.
 *
 * allowedActivityKinds wins when non-empty; otherwise pathway narrows the set,
 * and "all" means all four. Returns the four ids in canonical order.
 */
export function effectiveActivityIds(profile: GuardrailProfile): ActivityId[] {
  if (profile.allowedActivityKinds.length > 0) {
    return ACTIVITY_IDS.filter((id) => profile.allowedActivityKinds.includes(id));
  }
  if (profile.pathway === "all") return [...ACTIVITY_IDS];
  return [profile.pathway];
}
