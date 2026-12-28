// The pieces as the import wrote them: score and lesson.
import type { Score } from "../score/index.ts";
import data from "../../data/repertoire.json" with { type: "json" };

export type Text = Readonly<Record<"de" | "en", string>>;

export interface Lesson {
  source: string;
  /** Bars practised as one portion, in the order the app suggests them. */
  sections: readonly (readonly [from: number, to: number])[];
  title: Text;
  teaches: Text;
  /** Where the right hand, the left hand or both lie. */
  hands: Readonly<Record<"R" | "L" | "B", Text>>;
}

export interface Piece {
  id: string;
  score: Score;
  lesson: Lesson;
}

export const PIECES = data as unknown as readonly Piece[];
export const pieceOf = (id: string): Piece | undefined => PIECES.find((piece) => piece.id === id);
