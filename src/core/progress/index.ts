// What the app keeps: observations with their day, never a verdict. Format: docs/content-format.md.
import { pack, unpack, type FileProblem } from "./file.ts";
import rules from "../../data/learning-rules.json" with { type: "json" };
import type { BarResult, Part } from "../practice/index.ts";

/** One day of practice of a bar. `tempo` is 0 while the app waits for the learner. */
export type Day = readonly [
  day: number,
  rounds: number,
  cleanInARow: number,
  stumbles: number,
  misses: number,
  tempo: number,
];

export interface Aids {
  staves: boolean;
  bars: boolean;
  colours: boolean;
  names: boolean;
  fingers: boolean;
  nextKey: boolean;
}

/** Where the learner plays: a piano the microphone listens to, or the keys on the screen. */
export const PLACES = ["piano", "screen"] as const;
export type Place = (typeof PLACES)[number];

type Bars = Readonly<Record<string, readonly Day[]>>;

export interface Progress {
  v: 1;
  /** Missing until the learner chose. */
  aids?: Aids;
  /** Missing until the learner changed it: a piano. */
  place?: Place;
  /** Whether to keep a recording that the learner can save. Missing until the learner changed it: no. */
  records?: boolean;
  scores: Readonly<Record<string, Readonly<Partial<Record<Part, Bars>>>>>;
}

export const NO_PROGRESS: Progress = { v: 1, scores: {} };
export const DEFAULT_AIDS: Aids = {
  staves: true,
  bars: false,
  colours: false,
  names: true,
  fingers: false,
  nextKey: true,
};

export const daysOf = (progress: Progress, piece: string, part: Part, bar: number): readonly Day[] =>
  progress.scores[piece]?.[part]?.[bar] ?? [];

/** The day on the learner's own calendar, counted from 1970-01-01. */
export const dayOf = (now: Date): number =>
  Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);

/** Adds a finished round. */
export function addRound(
  progress: Progress,
  piece: string,
  part: Part,
  result: readonly BarResult[],
  today: number,
): Progress {
  const bars: Record<string, readonly Day[]> = { ...progress.scores[piece]?.[part] };
  for (const { bar, stumbles, misses, clean } of result) {
    const days = bars[bar] ?? [];
    const last = days.at(-1);
    const [, rounds, row, stumbled, missed] = last?.[0] === today ? last : [today, 0, 0, 0, 0];
    const day: Day = [today, rounds + 1, clean ? row + 1 : 0, stumbled + stumbles, missed + misses, 0];
    bars[bar] = newest([...days.filter((each) => each[0] !== today), day]);
  }
  return withBars(progress, piece, part, bars);
}

/** Brings two devices together. Settings of `mine` win. */
export function merge(mine: Progress, theirs: Progress): Progress {
  let merged: Progress = { ...theirs, ...mine };
  for (const [piece, parts] of Object.entries(theirs.scores)) {
    for (const [part, theirBars] of Object.entries(parts) as [Part, Bars][]) {
      const bars: Record<string, readonly Day[]> = { ...mine.scores[piece]?.[part] };
      for (const [bar, days] of Object.entries(theirBars)) bars[bar] = mergeDays(bars[bar] ?? [], days);
      merged = withBars(merged, piece, part, bars);
    }
  }
  return merged;
}

/** Of a day that both practised, the one with more rounds stays. */
function mergeDays(mine: readonly Day[], theirs: readonly Day[]): readonly Day[] {
  const days = new Map(mine.map((day) => [day[0], day]));
  for (const day of theirs) if (day[1] > (days.get(day[0])?.[1] ?? 0)) days.set(day[0], day);
  return newest([...days.values()]);
}

const newest = (days: readonly Day[]): readonly Day[] => days.toSorted((a, b) => a[0] - b[0]).slice(-rules.keptDays);

const withBars = (progress: Progress, piece: string, part: Part, bars: Bars): Progress => ({
  ...progress,
  scores: { ...progress.scores, [piece]: { ...progress.scores[piece], [part]: bars } },
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isDay = (value: unknown): boolean =>
  Array.isArray(value) && value.length === 6 && value.every((each) => Number.isInteger(each) && each >= 0);
const isAids = (value: unknown): boolean =>
  isRecord(value) && Object.keys(DEFAULT_AIDS).every((name) => typeof value[name] === "boolean");

/** The app's id in the catalog: the owner of its files and the prefix of its storage. */
export const APP = "piano";

/** The text of a file that `readFile` accepts. `exported` is the day as YYYY-MM-DD. */
export const writeFile = (progress: Progress, exported: string): string => pack(APP, progress, exported);

export function readFile(text: string): { exported: string; progress: Progress } | FileProblem {
  const opened = unpack(APP, text);
  if (typeof opened === "string") return opened;
  return isProgress(opened.data) ? { exported: opened.exported, progress: opened.data } : "broken";
}

/** Whether `value` is progress this version can read. Fields it does not know are allowed and kept. */
export function isProgress(value: unknown): value is Progress {
  if (!isRecord(value) || value["v"] !== 1 || !isRecord(value["scores"])) return false;
  if (value["aids"] !== undefined && !isAids(value["aids"])) return false;
  if (value["records"] !== undefined && typeof value["records"] !== "boolean") return false;
  if (value["place"] !== undefined && !PLACES.some((place) => place === value["place"])) return false;
  return Object.values(value["scores"]).every(
    (parts) =>
      isRecord(parts) &&
      Object.values(parts).every(
        (bars) =>
          isRecord(bars) &&
          Object.values(bars).every((days) => Array.isArray(days) && days.length > 0 && days.every(isDay)),
      ),
  );
}
