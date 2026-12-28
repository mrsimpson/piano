// What practising needs from a way to show notes. The adapters in src/ui/score-views/ are Vue components with these
// props. For each note of the bars they show, they draw one element with these attributes:
//   data-moment  the index of its moment
//   data-state   "past", "now" or "next"
// They always show the bar of the current moment.
import type { Aids } from "../../core/progress/index.ts";
import type { Moment, Score } from "../../core/score/index.ts";

export interface ScoreViewProps {
  score: Score;
  /** The moments of the passage, and which of them is next; all before it are done. */
  moments: readonly Moment[];
  current: number;
  aids: Aids;
  nameOf: (key: number) => string;
  colourOf: (key: number) => string;
}
