/**
 * Where a lead over a benchmark came from: weights, choice of securities, or both at once; gains from moving beta; how
 * good forecasts of the market were; style. Weights and rates are in per cent (12 means 12%).
 */
export interface Sector {
  /** Weight in the portfolio and return of the portfolio's own holdings there. */
  own: number;
  got: number;
  /** Weight in the benchmark and return of the benchmark there. */
  norm: number;
  index: number;
}
export interface Effects { allocation: number; selection: number; interaction: number }

/** Return of the portfolio and of the benchmark. */
export const wholeReturn = (xs: readonly Sector[]): { own: number; norm: number } =>
  xs.reduce((s, x) => ({ own: s.own + (x.own * x.got) / 100, norm: s.norm + (x.norm * x.index) / 100 }), { own: 0, norm: 0 });
/** Effects of one sector. Allocation is measured against the return of the whole benchmark. */
export const effectsOf = (x: Sector, benchmark: number): Effects => ({
  allocation: ((x.own - x.norm) * (x.index - benchmark)) / 100,
  selection: (x.norm * (x.got - x.index)) / 100,
  interaction: ((x.own - x.norm) * (x.got - x.index)) / 100,
});
/** Effects of all sectors. Together they are the lead over the benchmark. */
export function effects(xs: readonly Sector[]): Effects {
  const { norm } = wholeReturn(xs);
  return xs.map((x) => effectsOf(x, norm)).reduce((s, e) => ({ allocation: s.allocation + e.allocation, selection: s.selection + e.selection, interaction: s.interaction + e.interaction }), { allocation: 0, selection: 0, interaction: 0 });
}
/** Part of the portfolio that differs from the benchmark. */
export const activeShare = (xs: readonly { own: number; norm: number }[]): number => xs.reduce((s, x) => s + Math.abs(x.own - x.norm), 0) / 2;

/** Gain or loss from holding another beta than the usual one. */
export const timingGain = (beta: number, usual: number, market: number, free: number): number => (beta - usual) * (market - free);
/** Return by an equation with a second beta that works only when the market beats the risk-free rate. */
export const twoBetaReturn = (f: { free: number; alpha: number; beta: number; extra: number; market: number }): number =>
  f.free + f.alpha + f.beta * (f.market - f.free) + f.extra * Math.max(0, f.market - f.free);
/** Part of the up periods foreseen + part of the down periods foreseen − 1. Nil means no skill, 100% perfect foresight. */
export const forecastScore = (up: number, upSeen: number, down: number, downSeen: number): number => (upSeen / up + downSeen / down - 1) * 100;

/** Return that a new holding must bring in the next year so that a switch leaves the holder no worse off. */
export function returnToSwitch(f: { worth: number; paid: number; tax: number; sell: number; buy: number; keep: number }): number {
  const cash = f.worth * (1 - f.sell / 100);
  const free = cash - (Math.max(0, cash - f.paid) * f.tax) / 100;
  const invested = free / (1 + f.buy / 100);
  return ((f.worth * (1 + f.keep / 100)) / invested - 1) * 100;
}
