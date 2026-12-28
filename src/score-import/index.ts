// Checks the pieces in src/data/pieces and writes them to src/data/repertoire.json. Run it after changing a piece:
//   node src/score-import/index.ts
/// <reference types="node" />
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { parse } from "yaml";
import { buildScore } from "../core/score/index.ts";
import type { Lesson, Piece } from "../core/repertoire/index.ts";
import { READERS } from "./notation-readers.ts";

const DATA = join(import.meta.dirname, "../data");
export const TARGET = join(DATA, "repertoire.json");

/** All pieces, or an error with one line per problem. */
export function importPieces(folder = join(DATA, "pieces")): string {
  const problems: string[] = [];
  const pieces: Piece[] = [];
  const files = readdirSync(folder).toSorted();
  for (const file of files.filter((each) => extname(each) !== ".yaml")) {
    const id = basename(file, extname(file));
    const read = READERS[extname(file)];
    if (!read) {
      problems.push(`${file}: unknown format, known are ${Object.keys(READERS).join(", ")}`);
      continue;
    }
    if (!files.includes(`${id}.yaml`)) {
      problems.push(`${file}: the lesson ${id}.yaml is missing`);
      continue;
    }
    const { score, problems: found } = read(readFileSync(join(folder, file), "utf8"));
    problems.push(...found.map((each) => `${file}: ${each}`));
    const raw = parse(readFileSync(join(folder, `${id}.yaml`), "utf8")) as Omit<Lesson, "sections"> & {
      sections?: string[];
    };
    const sections = (raw.sections ?? []).map((each) => each.split("-").map(Number) as [number, number]);
    const wrong = sections.some(([from, to]) => !(from >= 1 && from <= to && to <= score.bars));
    if (sections.length === 0 || wrong) problems.push(`${id}.yaml: sections must lie within bars 1-${score.bars}`);
    if (!raw.source) problems.push(`${id}.yaml: the source is missing`);
    if (found.length > 0) continue;
    try {
      pieces.push({ id, score: buildScore(score), lesson: { ...raw, sections } });
    } catch (error) {
      problems.push(
        ...String((error as Error).message)
          .split("\n")
          .map((each) => `${file}: ${each}`),
      );
    }
  }
  if (problems.length > 0) throw new Error(problems.join("\n"));
  return `${JSON.stringify(pieces, null, 2)}\n`;
}

if (process.argv[1] === import.meta.filename) writeFileSync(TARGET, importPieces());
