// Listens to a stream of sound: notices each attack and says which notes started with it. Pure computation.
import { noteFinder } from "./note-spectrum.ts";
import type { Heard } from "../acoustic-test/ear.ts";

const WINDOW = 4096;
const HOP_SECONDS = 0.01;
/** The hammer's noise right after the attack is left out. */
const SETTLE_SECONDS = 0.03;
/** Fingers that land a little later belong to the same attack. */
const REST_SECONDS = 0.6;
const RISE = 1.3;
const ABOVE_NOISE = 1.5;
const LEAST_LEVEL = 0.0005;

export class AttackListener {
  readonly sampleRate: number;
  #sound = new Float32Array(1 << 16);
  #length = 0;
  #hop: number;
  #levels: number[] = [];
  #noise = LEAST_LEVEL;
  #attack: number | undefined;
  #restUntil = 0;
  #find: ReturnType<typeof noteFinder>;

  constructor(sampleRate: number) {
    this.sampleRate = sampleRate;
    this.#hop = Math.round(sampleRate * HOP_SECONDS);
    this.#find = noteFinder(sampleRate, WINDOW);
  }

  get length(): number {
    return this.#length;
  }

  get sound(): Float32Array {
    return this.#sound.subarray(0, this.#length);
  }

  /** Takes the level of the last `seconds` as the noise of the room. */
  learnNoise(seconds: number): void {
    const levels = this.#levels.slice(-Math.round(seconds / HOP_SECONDS)).sort((a, b) => a - b);
    this.#noise = Math.max(LEAST_LEVEL, levels[Math.floor(levels.length * 0.9)] ?? 0);
  }

  /** Adds sound; returns what was heard once enough sound after an attack is there. */
  push(samples: Float32Array): Heard | undefined {
    this.#append(samples);
    while ((this.#levels.length + 1) * this.#hop <= this.#length) this.#measureHop();
    return this.#answer();
  }

  #append(samples: Float32Array): void {
    if (this.#length + samples.length > this.#sound.length) {
      const larger = new Float32Array(2 * (this.#length + samples.length));
      larger.set(this.sound);
      this.#sound = larger;
    }
    this.#sound.set(samples, this.#length);
    this.#length += samples.length;
  }

  #measureHop(): void {
    const from = this.#levels.length * this.#hop;
    // stresses the middle overtones, with which every attack begins, over rumble and hiss
    const x = this.#sound;
    let energy = 0;
    for (let i = Math.max(3, from); i < from + this.#hop; i++) {
      energy += (x[i]! + x[i - 1]! - x[i - 2]! - x[i - 3]!) ** 2;
    }
    const level = Math.sqrt(energy / this.#hop);
    const recent = Math.max(...this.#levels.slice(-6), 0);
    this.#levels.push(level);
    if (this.#attack !== undefined || from < this.#restUntil || from < WINDOW) return;
    if (level > RISE * recent && level > ABOVE_NOISE * this.#noise) this.#attack = from;
  }

  #answer(): Heard | undefined {
    if (this.#attack === undefined) return undefined;
    const from = this.#attack + Math.round(SETTLE_SECONDS * this.sampleRate);
    if (this.#length < from + WINDOW) return undefined;
    const began = performance.now();
    const beforeEnd = this.#attack - this.#hop;
    const before = new Float32Array(WINDOW);
    before.set(this.#sound.subarray(Math.max(0, beforeEnd - WINDOW), beforeEnd));
    const strengths = [...this.#find(before, this.#sound.subarray(from, from + WINDOW))];
    const ms = (1000 * (this.#length - this.#attack)) / this.sampleRate + performance.now() - began;
    this.#restUntil = this.#attack + REST_SECONDS * this.sampleRate;
    this.#attack = undefined;
    return { strengths, ms: Math.round(ms) };
  }
}
