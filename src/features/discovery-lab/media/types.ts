export type MediaKind = "poster" | "video" | "audio";

export type MediaSlot = {
  id: string;
  kind: MediaKind;
  posterSrc: string;
  posterAlt: string;
  captionsSrc?: string;
  transcript: string;
  durationSeconds?: number;
  license: string;
  checksumSha256: string;
  width: number;
  height: number;
  externalUrl?: string;
};

export type StoryBeat = {
  id: string;
  order: number;
  text: string;
  mediaSlotId?: string;
};
