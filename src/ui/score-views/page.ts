// Which bars fit on the screen: whole lines, turned like pages.
import type { Moment } from "../../core/score/index.ts";

export interface Page {
  from: number;
  to: number;
  barsPerLine: number;
}

export const stateOf = (moment: number, current: number | null): "past" | "now" | "next" =>
  current === null || moment > current ? "next" : moment === current ? "now" : "past";

/** The page with the current moment, or all bars if there is none. */
export function pageOf(moments: readonly Moment[], current: number | null, width: number): Page | undefined {
  const [start, end] = [moments[0], moments.at(-1)];
  if (!start || !end) return undefined;
  const [first, last] = [start.bar, end.bar];
  const barsPerLine = width < 560 ? 2 : 4;
  if (current === null) return { from: first, to: last, barsPerLine };
  const hands = new Set(moments.flatMap((moment) => moment.notes.map((note) => note.hand))).size;
  // on a phone, two staves on two lines would push the keyboard off the screen
  const bars = (width < 560 && hands > 1 ? 1 : 2) * barsPerLine;
  const { bar } = moments[current] ?? end;
  const from = first + Math.floor((bar - first) / bars) * bars;
  return { from, to: Math.min(last, from + bars - 1), barsPerLine };
}
