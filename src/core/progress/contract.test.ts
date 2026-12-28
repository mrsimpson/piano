// Contract of the block Progress: Record a Round, Take Progress Along.
import { expect, test } from "vite-plus/test";
import { addRound, daysOf, merge, NO_PROGRESS, readFile, writeFile, type Progress } from "./index.ts";

const bar = (stumbles: number, misses = 0) => [{ bar: 1, stumbles, misses, clean: stumbles + misses === 0 }];
const rounds = (...days: number[]) =>
  days.reduce<Progress>((progress, day) => addRound(progress, "ode-1", "R", bar(0), day), NO_PROGRESS);
const bar1 = (progress: Progress) => daysOf(progress, "ode-1", "R", 1);

test("counts the rounds of a day; a stumble starts the clean row again", () => {
  expect(bar1(rounds(10, 10))).toEqual([[10, 2, 2, 0, 0, 0]]);
  expect(bar1(addRound(rounds(10, 10), "ode-1", "R", bar(1, 2), 10))).toEqual([[10, 3, 0, 1, 2, 0]]);
});

test("keeps the last three days of practice", () => {
  expect(bar1(rounds(1, 2, 3, 4)).map((day) => day[0])).toEqual([2, 3, 4]);
});

test("a file brings back what was written, with fields of later versions", () => {
  const progress = { ...rounds(10), later: "kept" };
  expect(readFile(writeFile(progress, "2026-12-28"))).toEqual({ exported: "2026-12-28", progress });
});

test("refuses broken files, files of other apps and of newer versions", () => {
  const good = writeFile(rounds(10), "2026-12-28");
  for (const text of ["", "null", "[]", good.replace('"v":1', '"v":9'), good.replace("[10,", '["x",')]) {
    expect(readFile(text)).toBe("broken");
  }
  expect(readFile(good.replace('"app":"piano"', '"app":"other"'))).toBe("foreign");
  expect(readFile(good.replace('"formatVersion":1', '"formatVersion":2'))).toBe("newer");
});

test("merging loses no day, prefers the day with more rounds and can be repeated", () => {
  const theirs = rounds(1, 2, 3, 3);
  const merged = merge(rounds(1, 1, 3), theirs);
  expect(bar1(merged).map((day) => day.slice(0, 2))).toEqual([
    [1, 2],
    [2, 1],
    [3, 2],
  ]);
  expect(merge(merged, theirs)).toEqual(merged);
});
