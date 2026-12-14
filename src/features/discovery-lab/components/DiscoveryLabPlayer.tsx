"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Apple, Footprints, Lock, Shapes, Workflow } from "lucide-react";
import ActivityExperiment from "./ActivityExperiment";
import type { Activity } from "../types";
import s from "../lab.module.css";

const icons = { discover: Shapes, explore: Footprints, build: Workflow, create: Apple } as const;
type ActivityId = Activity["id"];

function isActivityId(value: string): value is ActivityId {
  return value === "discover" || value === "explore" || value === "build" || value === "create";
}

/**
 * Tabbed Discovery Lab player. Click or tap a card to show and lock
 * its activity; click the locked card again to return to the placeholder.
 */
export default function DiscoveryLabPlayer({ activities }: { activities: readonly Activity[] }) {
  const [activeId, setActiveId] = useState<ActivityId | null>(null);
  const [lockedId, setLockedId] = useState<ActivityId | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const shownId = lockedId ?? activeId;
  const shown = shownId ? activities.find((activity) => activity.id === shownId) : undefined;
  const isLocked = lockedId !== null;

  useEffect(() => {
    function selectFromHash() {
      const hash = window.location.hash.slice(1);
      if (!isActivityId(hash)) return;
      setActiveId(hash);
      setLockedId(hash);
      document.getElementById("lab-preview")?.scrollIntoView();
    }
    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  function toggleLock(id: ActivityId) {
    if (lockedId === id) {
      setLockedId(null);
      setActiveId(null);
    } else {
      setActiveId(id);
      setLockedId(id);
    }
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % activities.length;
    if (event.key === "ArrowLeft") next = (index - 1 + activities.length) % activities.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = activities.length - 1;
    if (next === null) return;
    event.preventDefault();
    tabRefs.current[next]?.focus();
  }

  const announcement = !shown
    ? "Pick an activity above to try it."
    : isLocked
      ? `${shown.title} is locked. Click its card again to browse the others.`
      : `Showing ${shown.title}. Click or tap a card to stay on this activity.`;

  return (
    <>
      <div role="tablist" aria-label="Discovery Lab activities" className={s.previewGrid}>
        {activities.map((activity, index) => {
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
              aria-controls="lab-panel"
              data-path={activity.id}
              data-locked={locked}
              className={s.previewCard}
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

      {shown ? (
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
              <p id={`${shown.id}-instruction`}>{shown.instruction}</p>
              {shown.id === "discover" && <p>For children under three, a caregiver can lead the paper-and-pointing game below, away from the screen.</p>}
              <details><summary>Try it away from the screen</summary><p>{shown.extension}</p></details>
            </div>
            <ActivityExperiment key={shown.id} activity={shown} />
          </div>
        </div>
      ) : (
        <div role="tabpanel" id="lab-panel" aria-labelledby={lockedId ? `tab-${lockedId}` : undefined} tabIndex={0} className={s.labPanel}>
          <div className={s.labPlaceholder}>
            <p>Pick an activity above to try it.</p>
          </div>
        </div>
      )}
    </>
  );
}
