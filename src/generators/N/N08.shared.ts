/** N08 shared pieces: games without a saddle point whose shares are whole per cents, and how shares and values are written. */
import { Fraction } from '@/engine/math/fraction';
import { otherSide, part, reduceGame, saddles, solveTwo, solveTwoColumns, solveTwoRows, type Mixed, type PayOffs } from '@/engine/operations/games';
import type { Rng } from '../rng';
import { at, drawGame, noTies, sg } from './N07.shared';

export { Fraction };
export const num = (f: Fraction): number => f.toNumber();
export const whole = (x: number): boolean => Math.abs(x - Math.round(x)) < 1e-9;
/** '40%'. The share must be a whole per cent. */
export const pct = (f: Fraction | number): string => `${Math.round((typeof f === 'number' ? f : num(f)) * 100)}%`;
/** '4.6' or '−2.25', with a true minus. */
export const val = (f: Fraction | number): string => {
  const x = Math.round((typeof f === 'number' ? f : num(f)) * 100) / 100;
  return x < 0 ? `−${-x}` : String(x);
};
/** Shares in whole per cents and a value with at most `dp` places. */
export const neat = (s: Mixed, dp = 1): boolean => [...s.rows, ...s.cols].every((f) => whole(num(f) * 100)) && whole(num(s.value) * 10 ** dp);

export interface Game {
  m: number[][];
  s: Mixed;
}
/** A two by two game without a saddle point that has neat shares, none of them a half unless `halves`. */
export function drawTwo(rng: Rng, lo: number, hi: number, fits: (g: Game) => boolean = () => true, halves = false): Game | null {
  for (let i = 0; i < 600; i++) {
    const m = drawGame(rng, 2, 2, lo, hi);
    if (saddles(m).length > 0 || new Set(m.flat()).size < 4) continue;
    const s = solveTwo(m);
    if (!neat(s) || (!halves && (num(at(s.rows, 0)) === 0.5 || num(at(s.cols, 0)) === 0.5))) continue;
    if (fits({ m, s })) return { m, s };
  }
  return null;
}
/** Two rows and `n` columns, or `n` rows and two columns, solved on the graph with exactly two lines at the best point. */
export function drawLines(rng: Rng, n: number, side: 'rows' | 'cols', lo: number, hi: number, fits: (g: Game & { used: [number, number] }) => boolean = () => true) {
  for (let i = 0; i < 1500; i++) {
    const m = side === 'rows' ? drawGame(rng, 2, n, lo, hi) : drawGame(rng, n, 2, lo, hi);
    if (!noTies(m) || saddles(m).length > 0) continue;
    // No line may be struck out by a single other line, or the graph would hardly be needed.
    if (reduceGame(m).cuts.length > 0) continue;
    const s = side === 'rows' ? solveTwoRows(m) : solveTwoColumns(m);
    if (s && s.unique && neat(s) && fits({ m, s, used: s.used })) return { m, s, used: s.used };
  }
  return null;
}
/** A three by three game that dominance brings down to two by two, with its answer spread over all nine cells. */
export function drawReduced(rng: Rng, lo: number, hi: number, fits: (g: Game & { rows: number[]; cols: number[] }) => boolean = () => true) {
  for (let i = 0; i < 1500; i++) {
    const m = drawGame(rng, 3, 3, lo, hi);
    if (!noTies(m) || saddles(m).length > 0) continue;
    const { rows, cols } = reduceGame(m);
    if (rows.length !== 2 || cols.length !== 2) continue;
    const s = solveTwo(part(m, rows, cols));
    if (neat(s) && fits({ m, s, rows, cols })) return { m, s, rows, cols };
  }
  return null;
}
/** The best mix of at most two rows, tried per cent by per cent: shares in per cent, and what the mix is sure of. */
function search(m: PayOffs): { low: number; shares: number[] } {
  let best = { low: -Infinity, shares: m.map(() => 0) };
  for (let i = 0; i < m.length; i++) {
    for (let j = i + 1; j < m.length; j++) {
      for (let k = 0; k <= 100; k++) {
        const low = Math.min(...at(m, 0).map((_, c) => (at(at(m, i), c) * k + at(at(m, j), c) * (100 - k)) / 100));
        if (low > best.low + 1e-9) best = { low, shares: m.map((_, r) => (r === i ? k : r === j ? 100 - k : 0)) };
      }
    }
  }
  return best;
}
export const searchMix = (m: PayOffs): number[] => search(m).shares;
/** The value found from the table alone: what the rows can be sure of meets what the columns can hold them to. */
export function searchValue(m: PayOffs): number {
  const [low, high] = [search(m).low, 0 - search(otherSide(m)).low];
  if (Math.abs(low - high) > 1e-9) throw new RangeError('no mix of whole per cents solves this game');
  return Math.round(low * 100) / 100;
}
/** A figure after a sign of calculation: a negative one stands in brackets. */
export const br = (n: number): string => (n < 0 ? `(${sg(n)})` : sg(n));
export const NEXT = 'Shares are the parts of all plays in which a choice is taken, picked by chance each time.';
