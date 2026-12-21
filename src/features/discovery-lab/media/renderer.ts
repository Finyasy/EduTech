import type { MediaSlot } from "./types";

/**
 * Renderer boundary — the only place an external renderer URL is produced.
 * No iframe, no third-party embed: MediaSlot uses native <video>/<audio>
 * controls only. No other file may read externalUrl directly.
 */
export function resolveRenderer(slot: MediaSlot): { url: string } | null {
  return slot.externalUrl ? { url: slot.externalUrl } : null;
}
