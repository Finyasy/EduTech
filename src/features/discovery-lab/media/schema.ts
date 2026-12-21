import { z } from "zod";
import type { MediaSlot, StoryBeat } from "./types";

const PLACEHOLDER_ALT = /^(image|picture|photo|img|alt)$/i;

/**
 * Media slot schema. Strict: unknown keys are rejected. Captions are required
 * for video and audio, and must be absent for a poster.
 */
export const MediaSlotSchema = z
  .strictObject({
    id: z.string().min(1),
    kind: z.enum(["poster", "video", "audio"]),
    posterSrc: z.string().min(1),
    posterAlt: z
      .string()
      .min(5)
      .refine((a) => !PLACEHOLDER_ALT.test(a.trim()), "posterAlt must describe the image"),
    captionsSrc: z.string().min(1).optional(),
    transcript: z.string().min(1),
    durationSeconds: z.number().positive().optional(),
    license: z.string().min(1),
    checksumSha256: z.string().regex(/^[a-f0-9]{64}$/i),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    externalUrl: z.string().url().optional(),
  })
  .refine(
    (slot) => (slot.kind === "poster" ? slot.captionsSrc === undefined : Boolean(slot.captionsSrc)),
    { message: "captionsSrc is required for video and audio, and must be absent for a poster", path: ["captionsSrc"] },
  );

export const StoryBeatSchema = z.strictObject({
  id: z.string().min(1),
  order: z.number().int().min(0),
  text: z.string().min(1),
  mediaSlotId: z.string().min(1).optional(),
});

export type MediaSlotInput = z.infer<typeof MediaSlotSchema>;
export type StoryBeatInput = z.infer<typeof StoryBeatSchema>;

// Compile-time check that the schema matches the hand-written types.
const _slotCheck: MediaSlot = {} as MediaSlotInput;
const _beatCheck: StoryBeat = {} as StoryBeatInput;
void _slotCheck;
void _beatCheck;
