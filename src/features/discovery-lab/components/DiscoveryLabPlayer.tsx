"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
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
 * Tabbed Discovery Lab player. Hover or focus previews an activity;
 * click or tap locks it so the panel stays while the learner plays.
 */
export default function DiscoveryLabPlayer({ activities }: { activities: readonly Activity[] }) {
  const [activeId, setActiveId] = useState<ActivityId>("discover");
  const [lockedId, setLockedId] = useState<ActivityId | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const shownId = lockedId ?? activeId;
  const shown = activities.find((activity) => activity.id === shownId) ?? activities[0]!;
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

  function preview(id: ActivityId) {
    if (!lockedId) setActiveId(id);
  }

  function previewFromPointer(event: PointerEvent<HTMLButtonElement>, id: ActivityId) {
    if (event.pointerType === "mouse") preview(id);
  }

  function toggleLock(id: ActivityId) {
    setActiveId(id);
    setLockedId((current) => (current === id ? null : id));
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % activities.length;
    if (event.key === "ArrowLeft") next = (index - 1 + activities.length) % activities.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = activities.length - 1;
    if (next === null) return;
    event.preventDefault();
    const target = activities[next]!;
    preview(target.id);
    tabRefs.current[next]?.focus();
  }

  const announcement = isLocked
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
              aria-selected={shown.id === activity.id}
              aria-controls="lab-panel"
              data-path={activity.id}
              data-locked={locked}
              className={s.previewCard}
              onPointerEnter={(event) => previewFromPointer(event, activity.id)}
              onFocus={() => preview(activity.id)}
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

      <div
        role="tabpanel"
        id="lab-panel"
        aria-labelledby={`${shown.id}-title`}
        tabIndex={0}
        data-path={shown.id}
        className={s.labPanel}
      >
        <div className={s.labPanelGrid} key={shown.id}>
          <div className={s.brief}>
            <p className={s.kicker}>{shown.id}</p>
            <h3 id={`${shown.id}-title`}>{shown.title}</h3>
            <p>{shown.objective}</p>
            <p id={`${shown.id}-instruction`}>{shown.instruction}</p>
            {shown.id === "discover" && <p>For children under three, a caregiver can lead the paper-and-pointing game below, away from the screen.</p>}
            <details><summary>Try it away from the screen</summary><p>{shown.extension}</p></details>
          </div>
          <ActivityExperiment key={shown.id} activity={shown} />
        </div>
      </div>
    </>
  );
}
