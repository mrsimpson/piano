// The app's logic. The route decides which part of it runs.
import type { Input } from "@lernapps/app-templates/interactive";
import * as acousticTest from "./acoustic-test/index.ts";
import { startPractice, stepPractice, type Practice } from "./practice/index.ts";
import { pieceOf } from "./repertoire/index.ts";

export type State =
  | { view: "path" }
  | ({ view: "practice" } & Practice)
  | ({ view: "acoustic-test" } & acousticTest.State);

export function start(_seed: number, route: string): State {
  if (route === "akustik-test") return { view: "acoustic-test", ...acousticTest.start() };
  return pieceOf(route) ? { view: "practice", ...startPractice(route) } : { view: "path" };
}

/** Returns the same state for an input it ignores, as the runtime asks. */
export function step(state: State, input: Input): State {
  if (state.view === "acoustic-test") {
    const next = acousticTest.step(state, input);
    return next === state ? state : { view: "acoustic-test", ...next };
  }
  if (state.view === "practice") {
    const next = stepPractice(state, input);
    return next === state ? state : { view: "practice", ...next };
  }
  return state;
}
