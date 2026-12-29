// Listens to a stream of sound: notices each attack and says which notes started with it. Pure computation.
import { noteFinder } from "./note-spectrum.ts";
import type { Heard } from "../../acoustic-test/ear.ts";

const WINDOW = 4096;
const HOP_SECONDS = 0.01;
/** The hammer's noise right after the attack is left out. */
const SETTLE_SECONDS = 0.03;
/** Fingers that land a little later belong to the same attack. Later than this, the window above would miss them. */
const REST_SECONDS = 0.14;
/** A ringing note only gets quieter. A soft second hand adds little to a loud first one. */
const RISE = 1.12;
/** Over the median of the quiet room: a short noise while the room is measured does not raise it. */
const ABOVE_NOISE = 4;
const LEAST_LEVEL = 0.0005;

export class AttackListener {
  readonly sampleRate: number;
  #sound = new Float32Array(1 << 16);
  #length = 0;
  /** How much sound was dropped from the start. */
  #dropped = 0;
  readonly #keepsAll: boolean;
  #hop: number;
  #levels: number[] = [];
  #noise = LEAST_LEVEL;
  /** Noticed, but not answered yet. A second hand may follow before the first answer. */
  readonly #attacks: number[] = [];
  #restUntil = 0;
  #find: ReturnType<typeof noteFinder>;

  /** Without `keepsAll`, only the last seconds stay in memory. */
  constructor(sampleRate: number, { keepsAll = true } = {}) {
    this.#keepsAll = keepsAll;
    this.sampleRate = sampleRate;
    this.#hop = Math.round(sampleRate * HOP_SECONDS);
    this.#find = noteFinder(sampleRate, WINDOW);
  }

  get length(): number {
    return this.#length;
  }

  get sound(): Float32Array {
    return this.#slice(this.#dropped, this.#length);
  }

  /** Takes the level of the last `seconds` as the noise of the room. */
  learnNoise(seconds: number): void {
    const levels = this.#levels.slice(-Math.round(seconds / HOP_SECONDS)).sort((a, b) => a - b);
    this.#noise = Math.max(LEAST_LEVEL, levels[Math.floor(levels.length / 2)] ?? 0);
  }

  /** Adds sound; returns what was heard once enough sound after an attack is there. */
  push(samples: Float32Array): Heard | undefined {
    this.#append(samples);
    while ((this.#levels.length + 1) * this.#hop <= this.#length) this.#measureHop();
    return this.#answer();
  }

  #slice(from: number, to: number): Float32Array {
    return this.#sound.subarray(Math.max(0, from - this.#dropped), to - this.#dropped);
  }

  #append(samples: Float32Array): void {
    if (this.#length - this.#dropped + samples.length > this.#sound.length) {
      if (this.#keepsAll) {
        const larger = new Float32Array(2 * (this.#length + samples.length));
        larger.set(this.sound);
        this.#sound = larger;
      } else {
        const kept = this.#slice(this.#length - 4 * WINDOW, this.#length);
        this.#sound.set(kept);
        this.#dropped = this.#length - kept.length;
      }
    }
    this.#sound.set(samples, this.#length - this.#dropped);
    this.#length += samples.length;
  }

  #measureHop(): void {
    const from = this.#levels.length * this.#hop;
    // stresses the middle overtones, with which every attack begins, over rumble and hiss
    const x = this.#slice(Math.max(0, from - 3), from + this.#hop);
    let energy = 0;
    for (let i = 3; i < x.length; i++) {
      energy += (x[i]! + x[i - 1]! - x[i - 2]! - x[i - 3]!) ** 2;
    }
    const level = Math.sqrt(energy / this.#hop);
    const recent = Math.max(...this.#levels.slice(-6), 0);
    this.#levels.push(level);
    if (from < this.#restUntil || from < WINDOW) return;
    if (level > RISE * recent && level > ABOVE_NOISE * this.#noise) {
      this.#attacks.push(from);
      this.#restUntil = from + REST_SECONDS * this.sampleRate;
    }
  }

  #answer(): Heard | undefined {
    const attack = this.#attacks[0];
    if (attack === undefined) return undefined;
    const from = attack + Math.round(SETTLE_SECONDS * this.sampleRate);
    if (this.#length < from + WINDOW) return undefined;
    const began = performance.now();
    this.#attacks.shift();
    const beforeEnd = attack - this.#hop;
    const before = new Float32Array(WINDOW);
    before.set(this.#slice(Math.max(0, beforeEnd - WINDOW), beforeEnd));
    const strengths = [...this.#find(before, this.#slice(from, from + WINDOW))];
    const ms = (1000 * (this.#length - attack)) / this.sampleRate + performance.now() - began;
    return { strengths, ms: Math.round(ms) };
  }
}
