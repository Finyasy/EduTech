export type Shape = "Circle" | "Triangle" | "Square";
export type Operation = { kind: "add" | "multiply"; amount: number };
export type AppleColour = "red" | "green" | "yellow";

/**
 * Optional narrative brief: a short, text-first mission frame for an activity.
 * Always skippable, never autoplayed.
 */
export type NarrativeBrief = {
  mission: string;
  goal: string;
  context: string;
};

/**
 * Three-tier hint ladder, authored per activity and per age tier.
 * H1 orients, H2 names a strategy, H3 shows a partial worked step.
 * No tier may state the final answer; hints are never penalised.
 *
 * Future solve-to-continue gate: a next round appears only after a correct
 * response. Hints do not count as solving. Retries and exits are always
 * available. No timer, no lock-out.
 */
export type HintLadder = readonly [string, string, string];

type ActivityContent = {
  title: string;
  objective: string;
  instruction: string;
  extension: string;
  hints: HintLadder;
  narrative?: NarrativeBrief;
};

export type ShapeActivity = ActivityContent & {
  id: "discover";
  pattern: readonly Shape[];
  choices: readonly Shape[];
};

export type NumberActivity = ActivityContent & {
  id: "explore";
  numbers: readonly number[];
  choices: readonly number[];
  steps: readonly number[];
};

export type SequenceActivity = ActivityContent & {
  id: "build";
  start: number;
  target: number;
  operations: readonly [Operation, Operation];
};

export type ExampleActivity = ActivityContent & {
  id: "create";
  examples: readonly { label: string; colour: AppleColour }[];
  testApples: readonly AppleColour[];
};

export type Activity = ShapeActivity | NumberActivity | SequenceActivity | ExampleActivity;
export type Feedback = { correct: boolean; message: string };
