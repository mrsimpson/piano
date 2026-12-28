// Which bars fit on the screen: whole lines, turned like pages.

export interface Page {
  from: number;
  to: number;
  barsPerLine: number;
}

export const stateOf = (moment: number, current: number): "past" | "now" | "next" =>
  moment < current ? "past" : moment === current ? "now" : "next";

export function pageOf(first: number, last: number, bar: number, width: number, hands: number): Page {
  const barsPerLine = width < 560 ? 2 : 4;
  // on a phone, two staves on two lines would push the keyboard off the screen
  const bars = (width < 560 && hands > 1 ? 1 : 2) * barsPerLine;
  const from = first + Math.floor((bar - first) / bars) * bars;
  return { from, to: Math.min(last, from + bars - 1), barsPerLine };
}
