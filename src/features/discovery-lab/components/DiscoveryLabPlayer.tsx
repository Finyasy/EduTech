"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Apple, Footprints, Lock, Shapes, Workflow } from "lucide-react";
import ActivityExperiment from "./ActivityExperiment";
import type { Activity } from "../types";
import { effectiveActivityIds, type GuardrailProfile } from "../guardrails/schema";
import s from "../lab.module.css";

const icons = { discover: Shapes, explore: Footprints, build: Workflow, create: Apple } as const;
type ActivityId = Activity["id"];

function isActivityId(value: string): value is ActivityId {
  return value === "discover" || value === "explore" || value === "build" || value === "create";
}

/**
 * Tabbed Discovery Lab player. Hovering a card previews its activity
 * in a panel below; click or tap locks it, and the panel hides when idle.
 */
export default function DiscoveryLabPlayer({ activities, guardrails }: { activities: readonly Activity[]; guardrails?: GuardrailProfile }) {
  const [hoverId, setHoverId] = useState<ActivityId | null>(null);
  const [lockedId, setLockedId] = useState<ActivityId | null>(null);
  const [sessionNoteDismissed, setSessionNoteDismissed] = useState(false);
  const [sessionElapsed, setSessionElapsed] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const allowedIds = guardrails ? effectiveActivityIds(guardrails) : null;
  const effectiveIds = allowedIds && allowedIds.length > 0 ? allowedIds : null;
  const visibleActivities = effectiveIds
    ? activities.filter((activity) => effectiveIds.includes(activity.id))
    : activities;
  const emptyNote = allowedIds !== null && allowedIds.length === 0;

  const shownId = lockedId ?? hoverId;
  const shown = shownId ? visibleActivities.find((activity) => activity.id === shownId) : undefined;

  useEffect(() => {
    if (!guardrails) return;
    const timer = window.setTimeout(() => setSessionElapsed(true), guardrails.sessionMinutes * 60_000);
    return () => window.clearTimeout(timer);
  }, [guardrails]);

  useEffect(() => {
    function selectFromHash() {
      const hash = window.location.hash.slice(1);
      if (!isActivityId(hash)) return;
      setLockedId(hash);
      setHoverId(null);
      document.getElementById("lab-preview")?.scrollIntoView();
    }
    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  function toggleLock(id: ActivityId) {
    if (lockedId === id) {
      setLockedId(null);
      setHoverId(null);
    } else {
      setLockedId(id);
      setHoverId(null);
    }
  }

  function previewFromPointer(event: PointerEvent<HTMLButtonElement>, id: ActivityId) {
    if (event.pointerType === "mouse" && !lockedId) setHoverId(id);
  }

  function leaveZone(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && !lockedId) setHoverId(null);
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % visibleActivities.length;
    if (event.key === "ArrowLeft") next = (index - 1 + visibleActivities.length) % visibleActivities.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = visibleActivities.length - 1;
    if (next === null) return;
    event.preventDefault();
    tabRefs.current[next]?.focus();
  }

  const announcement = shown && lockedId
    ? `${shown.title} is locked. Click its card again to browse the others.`
    : shown
      ? `Previewing ${shown.title}. Click to keep it.`
      : "";

  return (
    <div className={s.playerZone} onPointerLeave={leaveZone}>
      <div role="tablist" aria-label="Discovery Lab activities" className={s.previewGrid}>
        {visibleActivities.map((activity, index) => {
          const Icon = icons[activity.id];
          const locked = lockedId === activity.id;
          return (
            <button
              key={activity.id}
              ref={(el) => { tabRefs.current[index] = el; }}
              type="button"
              role="tab"
              id={`tab-${activity.id}`}
              aria-selected={shown?.id === activity.id}
              aria-controls={shown ? "lab-panel" : undefined}
              data-path={activity.id}
              data-locked={locked}
              className={s.previewCard}
              onPointerEnter={(event) => previewFromPointer(event, activity.id)}
              onClick={() => toggleLock(activity.id)}
              onKeyDown={(event) => moveTab(event, index)}
            >
              <span className={s.tile}><Icon aria-hidden="true" size={26} /></span>
              <span className={s.pathName}>{activity.id}</span>
              <span className={s.previewTitle}>{activity.title}</span>
              <span className={s.previewBody}>{activity.objective}</span>
              <span className={s.cardAction} aria-hidden="true">Try it ↓</span>
              {locked && (
                <span className={s.lockedBadge}><Lock aria-hidden="true" size={14} /> Locked</span>
              )}
            </button>
          );
        })}
      </div>

      <p className={s.srOnly} aria-live="polite">{announcement}</p>

      {emptyNote && (
        <p role="status" className={s.note}>Saved settings show no activities — showing all four.</p>
      )}

      {guardrails && sessionElapsed && !sessionNoteDismissed && (
        <p role="status" className={s.note}>
          You have been exploring for {guardrails.sessionMinutes} minutes. This is a suggestion, not a limit — take a break whenever it suits you.{" "}
          <button type="button" className={s.reset} onClick={() => setSessionNoteDismissed(true)}>Dismiss</button>
        </p>
      )}

      {shown && (
        <div
          role="tabpanel"
          id="lab-panel"
          aria-labelledby={`tab-${shown.id}`}
          tabIndex={0}
          data-path={shown.id}
          className={s.labPanel}
        >
          <div className={s.labPanelGrid} key={shown.id}>
            <div className={s.brief}>
              {shown.narrative && (
                <details className={s.briefStory}>
                  <summary>Story brief: {shown.narrative.mission}</summary>
                  <p><strong>Mission:</strong> {shown.narrative.mission}</p>
                  <p><strong>Goal:</strong> {shown.narrative.goal}</p>
                  <p>{shown.narrative.context}</p>
                </details>
              )}
              <p id={`${shown.id}-instruction`}>{shown.instruction}</p>
              {shown.id === "discover" && <p>For children under three, a caregiver can lead the paper-and-pointing game below, away from the screen.</p>}
              <details><summary>Try it away from the screen</summary><p>{shown.extension}</p></details>
            </div>
            <ActivityExperiment key={shown.id} activity={shown} hintPolicy={guardrails?.hintPolicy} />
          </div>
        </div>
      )}
    </div>
  );
}
