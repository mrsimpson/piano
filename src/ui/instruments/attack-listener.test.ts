import { expect, test } from "vite-plus/test";
import { AttackListener } from "./attack-listener.ts";

const RATE = 24_000;

/** Decaying tones with ten overtones, each starting at its second, over quiet noise. */
function sound(seconds: number, notes: [note: number, at: number][]): Float32Array {
  let seed = 1;
  const noise = () => ((seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647 - 0.5) * 0.002;
  const out = Float32Array.from({ length: seconds * RATE }, noise);
  for (const [note, at] of notes) {
    const frequency = 440 * 2 ** ((note - 69) / 12);
    for (let i = Math.round(at * RATE); i < out.length; i++) {
      const time = i / RATE - at;
      for (let k = 1; k <= 10; k++) {
        out[i]! += (0.2 / k) * Math.exp(-time * (1 + k / 2)) * Math.sin(2 * Math.PI * frequency * k * time);
      }
    }
  }
  return out;
}

function listen(samples: Float32Array) {
  const listener = new AttackListener(RATE);
  const answers = [];
  for (let i = 0; i < samples.length; i += 64) {
    if (i === RATE - (RATE % 64)) listener.learnNoise(0.9);
    const heard = listener.push(samples.subarray(i, i + 64));
    if (heard) answers.push({ ...heard, notes: heard.strengths.filter(([, s]) => s > 0.2).map(([note]) => note) });
  }
  return answers;
}

test("hears nothing in a quiet room", () => {
  expect(listen(sound(3, []))).toEqual([]);
});

test("hears two hands at once, within 300 ms", () => {
  const [answer, ...more] = listen(
    sound(3, [
      [48, 1.5],
      [64, 1.51],
    ]),
  );
  expect(more).toEqual([]);
  expect(answer?.notes).toEqual([48, 64]);
  expect(answer?.ms).toBeLessThan(300);
});

test("hears a new note over a held one, and only the new one", () => {
  expect(
    listen(
      sound(5, [
        [48, 1.5],
        [67, 3],
      ]),
    ).map((answer) => answer.notes),
  ).toEqual([[48], [67]]);
});

test("does not take overtones of two keys for a third key", () => {
  // two Ds share many overtones with the G between them
  const [answer] = listen(
    sound(3, [
      [50, 1.5],
      [62, 1.5],
    ]),
  );
  expect(new Map(answer?.strengths).get(55)).toBe(0);
});

test("takes keys that land one after the other as one attack", () => {
  expect(
    listen(
      sound(4, [
        [48, 1.5],
        [52, 1.53],
        [55, 1.56],
      ]),
    ),
  ).toHaveLength(1);
});
