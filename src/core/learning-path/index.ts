// Decides what to practise next. How far a passage is, Review says.
import type { Part } from "../practice/index.ts";
import type { Progress } from "../progress/index.ts";
import type { Piece } from "../repertoire/index.ts";
import { assess, LEVELS } from "../review/index.ts";

export interface Suggestion {
  part: Part;
  from: number;
  to: number;
  reason: "next" | "due" | "enjoy";
}

/** What to practise now: first what is due, then the first passage that does not work yet: right, left, both hands. */
export function suggest(progress: Progress, { id, lesson }: Piece, today: number): Suggestion {
  const all = (["R", "L", "B"] as const).flatMap((part) =>
    lesson.sections.map((section) => ({
      part,
      from: section[0],
      to: section[1],
      ...assess(progress, id, part, section, today),
    })),
  );
  const due = all.find((each) => each.due);
  const open = all.find((each) => LEVELS.indexOf(each.level) < LEVELS.indexOf("works"));
  const chosen = due ?? open ?? all.at(-1)!;
  return { part: chosen.part, from: chosen.from, to: chosen.to, reason: due ? "due" : open ? "next" : "enjoy" };
}
