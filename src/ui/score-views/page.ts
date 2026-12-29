// How the bars of a passage are laid out in lines.
import type { Moment } from "../../core/score/index.ts";

export interface Page {
  from: number;
  to: number;
  barsPerLine: number;
}

export const stateOf = (moment: number, current: number | null): "past" | "now" | "next" =>
  current === null || moment > current ? "next" : moment === current ? "now" : "past";

/** All bars of the passage, and how many of them share a line. */
export function pageOf(moments: readonly Moment[], width: number): Page | undefined {
  const [start, end] = [moments[0], moments.at(-1)];
  return start && end && { from: start.bar, to: end.bar, barsPerLine: width < 560 ? 2 : 4 };
}
