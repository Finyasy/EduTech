"use client";

import { useState } from "react";
import Image from "next/image";
import { resolveRenderer } from "../media/renderer";
import type { MediaSlot as MediaSlotData } from "../media/types";
import s from "../lab.module.css";

function Transcript({ text }: { text: string }) {
  return (
    <details className={s.mediaTranscript}>
      <summary>Read the transcript</summary>
      <p>{text}</p>
    </details>
  );
}

/**
 * Click-to-play media slot. Poster first, one Play button, native controls
 * only, captions and transcript always available, never autoplays.
 */
export default function MediaSlot({ slot, mediaEnabled = true }: { slot: MediaSlotData; mediaEnabled?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!mediaEnabled) {
    return (
      <div className={s.mediaSlot}>
        <p className={s.mediaFallback}>Media is turned off.</p>
        <Transcript text={slot.transcript} />
      </div>
    );
  }

  const resolved = playing && !failed ? resolveRenderer(slot) : null;
  const unavailable = playing && (failed || resolved === null);
  const playable = slot.kind !== "poster";

  return (
    <div className={s.mediaSlot}>
      {!playing && (
        <Image
          src={slot.posterSrc}
          alt={slot.posterAlt}
          width={slot.width}
          height={slot.height}
          className={s.mediaPoster}
          loading="lazy"
        />
      )}

      {playable && !playing && (
        <button type="button" className={s.mediaPlay} onClick={() => setPlaying(true)}>
          Play
        </button>
      )}

      {resolved && slot.kind === "video" && (
        <video
          controls
          preload="metadata"
          width={slot.width}
          height={slot.height}
          className={s.mediaPoster}
          onError={() => setFailed(true)}
        >
          <source src={resolved.url} />
          <track kind="captions" src={slot.captionsSrc} srcLang="en" label="Captions" default />
        </video>
      )}

      {resolved && slot.kind === "audio" && (
        <audio controls preload="metadata" onError={() => setFailed(true)}>
          <source src={resolved.url} />
          <track kind="captions" src={slot.captionsSrc} srcLang="en" label="Captions" default />
        </audio>
      )}

      {unavailable && (
        <div className={s.mediaFallback}>
          <p>Media is not available here.</p>
        </div>
      )}

      <Transcript text={slot.transcript} />
    </div>
  );
}
