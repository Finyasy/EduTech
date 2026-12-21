import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import MediaSlot from "@/features/discovery-lab/components/MediaSlot";
import { resolveRenderer } from "@/features/discovery-lab/media/renderer";
import { MediaSlotSchema, StoryBeatSchema } from "@/features/discovery-lab/media/schema";
import type { MediaSlot as MediaSlotData } from "@/features/discovery-lab/media/types";

const CHECKSUM = "a".repeat(64);

const videoSlot: MediaSlotData = {
  id: "slot-video",
  kind: "video",
  posterSrc: "/images/hero-kids.jpg",
  posterAlt: "Children laughing around a laptop under a tree",
  captionsSrc: "/media/slot-video.vtt",
  transcript: "A short clip about patterns.",
  durationSeconds: 42,
  license: "CC BY 4.0",
  checksumSha256: CHECKSUM,
  width: 640,
  height: 360,
  externalUrl: "https://media.example.test/slot-video.mp4",
};

const posterSlot: MediaSlotData = {
  id: "slot-poster",
  kind: "poster",
  posterSrc: "/images/mat-kids.jpg",
  posterAlt: "Two children sharing a phone against a woven mat",
  transcript: "A still image with a caption.",
  license: "CC BY 4.0",
  checksumSha256: CHECKSUM,
  width: 800,
  height: 1200,
};

describe("MediaSlotSchema", () => {
  it("parses a valid video slot and a valid poster slot", () => {
    expect(MediaSlotSchema.safeParse(videoSlot).success).toBe(true);
    expect(MediaSlotSchema.safeParse(posterSlot).success).toBe(true);
  });

  it("rejects a missing transcript", () => {
    const { transcript: _omit, ...rest } = videoSlot;
    void _omit;
    expect(MediaSlotSchema.safeParse(rest).success).toBe(false);
  });

  it("requires captions for video and audio, and forbids them on a poster", () => {
    const { captionsSrc: _omit, ...noCaptions } = videoSlot;
    void _omit;
    expect(MediaSlotSchema.safeParse(noCaptions).success).toBe(false);
    const audio = { ...videoSlot, kind: "audio", captionsSrc: undefined };
    expect(MediaSlotSchema.safeParse(audio).success).toBe(false);
    expect(MediaSlotSchema.safeParse({ ...posterSlot, captionsSrc: "/media/x.vtt" }).success).toBe(false);
  });

  it("rejects a placeholder posterAlt", () => {
    expect(MediaSlotSchema.safeParse({ ...videoSlot, posterAlt: "image" }).success).toBe(false);
  });

  it("rejects a bad checksum", () => {
    expect(MediaSlotSchema.safeParse({ ...videoSlot, checksumSha256: "not-a-hash" }).success).toBe(false);
  });

  it("rejects unknown keys", () => {
    expect(MediaSlotSchema.safeParse({ ...videoSlot, autoplay: true }).success).toBe(false);
    expect(StoryBeatSchema.safeParse({ id: "b1", order: 0, text: "Hello", extra: 1 }).success).toBe(false);
  });

  it("parses a story beat", () => {
    expect(StoryBeatSchema.safeParse({ id: "b1", order: 0, text: "Hello", mediaSlotId: "slot-video" }).success).toBe(true);
  });
});

describe("resolveRenderer", () => {
  it("returns null without externalUrl and a url with it", () => {
    expect(resolveRenderer(posterSlot)).toBeNull();
    expect(resolveRenderer(videoSlot)).toEqual({ url: "https://media.example.test/slot-video.mp4" });
  });
});

describe("MediaSlot component", () => {
  it("shows no video before click, then plays with captions and no autoplay", async () => {
    const user = userEvent.setup();
    const { container } = render(<MediaSlot slot={videoSlot} />);

    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByText("Read the transcript")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Play" }));

    const video = container.querySelector("video")!;
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute("controls");
    expect(video).not.toHaveAttribute("autoplay");
    expect(video.querySelector('track[kind="captions"]')).not.toBeNull();
    expect(screen.getByText("Read the transcript")).toBeVisible();
  });

  it("renders only the text fallback when media is disabled", () => {
    const { container } = render(<MediaSlot slot={videoSlot} mediaEnabled={false} />);

    expect(screen.queryByRole("button", { name: "Play" })).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("Media is turned off.")).toBeVisible();
    expect(screen.getByText("Read the transcript")).toBeVisible();
  });

  it("shows no play button for a poster-only slot", () => {
    render(<MediaSlot slot={posterSlot} />);

    expect(screen.queryByRole("button", { name: "Play" })).toBeNull();
    expect(screen.getByText("Read the transcript")).toBeVisible();
  });

  it("shows the fallback text when no external renderer is available", async () => {
    const user = userEvent.setup();
    const { container } = render(<MediaSlot slot={{ ...videoSlot, externalUrl: undefined }} />);

    await user.click(screen.getByRole("button", { name: "Play" }));

    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByText("Media is not available here.")).toBeVisible();
    expect(screen.getByText("Read the transcript")).toBeVisible();
  });
});
