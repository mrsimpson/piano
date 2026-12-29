// Writes a passage of the app's own model in the notation the drawing library reads.
import { barTicks, notesOf, raisedBy, QUARTER, type Hand, type Note, type Score } from "../../core/score/index.ts";

export interface AbcOptions {
  hands: readonly Hand[];
  from: number;
  to: number;
  barsPerLine: number;
  fingers: boolean;
  /** Written below each note. */
  nameOf?: ((key: number) => string) | undefined;
}

const LETTERS = ["C", "C", "D", "D", "E", "F", "F", "G", "G", "A", "A", "B"];
const isSharp = (key: number) => [1, 3, 6, 8, 10].includes(key % 12);

/** Writes sharps and naturals only where the signature and the bar so far do not say them. */
function speller(sharps: number) {
  const raised = raisedBy(sharps);
  const inBar = new Map<number, boolean>();
  return (key: number): string => {
    const white = isSharp(key) ? key - 1 : key;
    const sign = isSharp(key) === (inBar.get(white) ?? raised.includes(white % 12)) ? "" : isSharp(key) ? "^" : "=";
    inBar.set(white, isSharp(key));
    const name = LETTERS[key % 12]!;
    const octave = Math.floor(key / 12) - 5;
    return sign + (octave > 0 ? name.toLowerCase() + "'".repeat(octave - 1) : name + ",".repeat(-octave));
  };
}
/** C, G, D and so on: one sharp more each. */
const KEYS = ["C", "G", "D", "A", "E", "B", "F#", "C#"];

function length(ticks: number): string {
  let [a, b] = [ticks, QUARTER];
  while (b) [a, b] = [b, a % b];
  const [over, under] = [ticks / a, QUARTER / a];
  return `${over === 1 ? "" : over}${under === 1 ? "" : `/${under}`}`;
}

/** The notes of each hand in the order the library draws them: chords as one. */
export function chordsOf(score: Score, hand: Hand, from: number, to: number): Note[][] {
  const chords = new Map<number, Note[]>();
  for (const note of notesOf(score, { hands: [hand], from, to })) {
    chords.set(note.start, [...(chords.get(note.start) ?? []), note]);
  }
  return [...chords.values()];
}

export function toAbc(score: Score, { hands, from, to, barsPerLine, fingers, nameOf }: AbcOptions): string {
  const bar = barTicks(score);
  // short notes share a beam within a beat; in 3/8 all of a bar do
  const beam = score.meter[1] === 8 ? bar : QUARTER;
  const voice = (hand: Hand, number: number) => {
    let at = (number - 1) * bar;
    let music = "";
    const pitch = speller(score.sharps);
    const names: string[] = [];
    for (const chord of chordsOf(score, hand, number, number)) {
      const { start, length: ticks } = chord[0]!;
      if (start > at) music += ` z${length(start - at)} `;
      const marks = fingers ? chord.map((note) => (note.finger ? `!${note.finger}!` : "")).join("") : "";
      const keys = chord.map((note) => pitch(note.key)).join("");
      music += `${marks}${chord.length > 1 ? `[${keys}]` : keys}${length(ticks)}`;
      if (ticks >= QUARTER || (start + ticks) % beam === 0) music += " ";
      if (nameOf) names.push(chord.map((note) => nameOf(note.key)).join("~"));
      at = start + ticks;
    }
    if (at < number * bar) music += ` z${length(number * bar - at)} `;
    return { music, names: names.join(" ") };
  };
  const lines = [
    "X:1",
    `M:${score.meter.join("/")}`,
    "L:1/4",
    `K:${KEYS[score.sharps]}`,
    ...(hands.length > 1 ? ["%%score {R L}"] : []),
    ...hands.map((hand) => `V:${hand} clef=${hand === "R" ? "treble" : "bass"}`),
  ];
  for (let first = from; first <= to; first += barsPerLine) {
    const last = Math.min(to, first + barsPerLine - 1);
    const numbers = Array.from({ length: last - first + 1 }, (_, i) => first + i);
    for (const hand of hands) {
      const bars = numbers.map((number) => voice(hand, number));
      lines.push(`[V:${hand}] ${bars.map(({ music }) => music).join("| ")}${last === score.bars ? "|]" : "|"}`);
      if (nameOf) lines.push(`w: ${bars.map(({ names }) => names).join(" | ")}`);
    }
  }
  return `${lines.join("\n")}\n`;
}
