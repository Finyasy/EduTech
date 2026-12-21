"use client";

import { useState, type FormEvent } from "react";
import { checkNumber, checkShape, describeOperation, runSequence, testExamples } from "../lib/evaluate";
import type { Activity, Feedback } from "../types";
import s from "../lab.module.css";

function Choices({ legend, name, options, prefix = "", multiple = false }: {
  legend: string;
  name: string;
  options: readonly (string | number)[];
  prefix?: string;
  multiple?: boolean;
}) {
  return (
    <fieldset className={s.choices}>
      <legend>{legend}</legend>
      <div>
        {options.map(option => (
          <label key={option}>
            <input type={multiple ? "checkbox" : "radio"} name={name} value={option} required={!multiple} />
            {prefix}{option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ActivityControls({ activity }: { activity: Activity }) {
  switch (activity.id) {
    case "discover":
      return (
        <>
          <div className={s.trail} aria-label="Shape pattern" role="group">
            {activity.pattern.map((shape, i) => (
              <span key={i}><i aria-hidden="true" className={shape === "Circle" ? s.circle : s.triangle} />{shape}</span>
            ))}
          </div>
          <Choices legend="Which shape comes next?" name="answer" options={activity.choices} />
        </>
      );
    case "explore":
      return (
        <>
          <p className={s.displayLine}>{activity.numbers.join(" · ")} · ?</p>
          <Choices legend="Next number" name="answer" options={activity.choices} />
          <Choices legend="Rule for each jump" name="step" prefix="Add " options={activity.steps} />
        </>
      );
    case "build": {
      const [a, b] = activity.operations.map(describeOperation);
      return (
        <>
          <p className={s.displayLine}>Start {activity.start} <span aria-hidden="true">→</span> Target {activity.target}</p>
          <fieldset className={s.choices}>
            <legend>Instruction order</legend>
            <div>
              {[`${a}, then ${b.toLowerCase()}`, `${b}, then ${a.toLowerCase()}`].map((label, i) => (
                <label key={label}><input type="radio" name="order" required value={i} />{label}</label>
              ))}
            </div>
          </fieldset>
        </>
      );
    }
    case "create":
      return (
        <>
          <p><strong>Test apples</strong> · {activity.testApples.join(", ")}</p>
          <Choices legend="Examples in your basket" name="example" options={activity.examples.map(e => e.label)} multiple />
          <p className={s.note}>This demonstration follows a fixed colour rule. It does not train an AI model.</p>
        </>
      );
  }
}

export default function ActivityExperiment({ activity, hintPolicy = "always" }: { activity: Activity; hintPolicy?: "always" | "on-request" | "off" }) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [attemptedOnce, setAttemptedOnce] = useState(false);
  const hints = activity.hints;
  const nextHint = hintsShown < hints.length ? hints[hintsShown] : null;
  const hintButtonVisible = hintPolicy === "always" || (hintPolicy === "on-request" && attemptedOnce);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttemptedOnce(true);
    const form = new FormData(event.currentTarget);
    switch (activity.id) {
      case "discover":
        setFeedback(checkShape(activity, String(form.get("answer"))));
        break;
      case "explore":
        setFeedback(checkNumber(activity, Number(form.get("answer")), Number(form.get("step"))));
        break;
      case "build":
        setFeedback(runSequence(activity, form.get("order") === "0" ? 0 : 1));
        break;
      case "create":
        setFeedback(testExamples(activity, form.getAll("example").map(String)));
        break;
    }
  }

  return (
    <form className={s.experiment} aria-describedby={`${activity.id}-instruction`} onSubmit={submit} onReset={() => { setFeedback(null); setHintsShown(0); setAttemptedOnce(false); }} onChange={() => setFeedback(null)}>
      <ActivityControls activity={activity} />
      <div className={s.actions}>
        <button className={s.button} type="submit">
          {activity.id === "build" ? "Run machine" : activity.id === "create" ? "Test basket" : "Check answer"}
        </button>
        <button className={s.reset} type="reset">Start again</button>
      </div>
      <p className={s.feedback} role="status" aria-atomic="true">
        {feedback && <><strong>{feedback.correct ? "You found it! " : "Try this. "}</strong>{feedback.message}</>}
      </p>
      <div className={s.hints}>
        {hintsShown > 0 && (
          <ol className={s.hintList}>
            {hints.slice(0, hintsShown).map((hint, i) => (
              <li key={i}><span className={s.hintLabel}>Hint {i + 1}</span> {hint}</li>
            ))}
          </ol>
        )}
        {nextHint && hintButtonVisible && (
          <button
            type="button"
            className={s.hintButton}
            onClick={() => setHintsShown((n) => n + 1)}
          >
            {hintsShown === 0 ? "Need a hint?" : `Show hint ${hintsShown + 1}`}
          </button>
        )}
      </div>
    </form>
  );
}
