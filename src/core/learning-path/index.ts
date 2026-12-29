// Decides what to practise next. How far a passage is, Review says.
import type { Part } from "../practice/index.ts";
import type { Progress } from "../progress/index.ts";
import type { Piece } from "../repertoire/index.ts";
import { assess, LEVELS } from "../review/index.ts";

const PARTS: readonly Part[] = ["R", "L", "B"];

export interface Passage {
  part: Part;
  from: number;
  to: number;
}

export interface Suggestion extends Passage {
  reason: "next" | "due" | "enjoy";
}

/** What to practise now: first what is due, then the first passage that does not work yet: right, left, both hands. */
export function suggest(progress: Progress, { id, lesson }: Piece, today: number): Suggestion {
  const all = PARTS.flatMap((part) =>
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

/**
 * What follows once a passage was played well: the next one of the lesson, then the next hand. A bar practised on its own
 * leads back to the shortest passage around it. Nothing follows the whole piece with both hands.
 */
export function passageAfter({ lesson: { sections } }: Piece, { part, from, to }: Passage): Passage | undefined {
  const index = sections.findIndex((section) => section[0] === from && section[1] === to);
  if (index < 0) {
    const around = sections.filter((section) => section[0] <= from && section[1] >= to);
    const shortest = around.toSorted((a, b) => a[1] - a[0] - (b[1] - b[0]))[0];
    return shortest && { part, from: shortest[0], to: shortest[1] };
  }
  const next = sections[index + 1];
  if (next) return { part, from: next[0], to: next[1] };
  const hand = PARTS[PARTS.indexOf(part) + 1];
  const first = sections[0];
  return hand && first && { part: hand, from: first[0], to: first[1] };
}
