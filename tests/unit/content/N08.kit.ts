/** A second way to solve a game, for the tests of N08: a mix is tried against every single answer, on both sides. */
import { expect } from 'vitest';

export const turn = (m: number[][]) => m[0]!.map((_, c) => m.map((r) => r[c]!));
/** What a mix of the rows brings against each column. */
export const brings = (m: number[][], shares: number[]) => turn(m).map((col) => col.reduce((s, v, i) => s + v * shares[i]!, 0));
export interface Proof { value: number; rows: number[]; cols: number[] }

/** The best mix of at most two rows in whole per cents, and what it is sure of. */
function sure(m: number[][]): { value: number; shares: number[]; ties: number } {
  let best = { value: -Infinity, shares: [] as number[], ties: 0 };
  for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) for (let k = 0; k <= 100; k++) {
    const shares = m.map((_, r) => (r === i ? k / 100 : r === j ? (100 - k) / 100 : 0));
    const value = Math.min(...brings(m, shares));
    if (value > best.value + 1e-9) best = { value, shares, ties: 1 };
    else if (Math.abs(value - best.value) < 1e-9 && shares.some((s, r) => Math.abs(s - best.shares[r]!) > 1e-9)) best.ties += 1;
  }
  return best;
}
/** What the rows can be sure of equals what the columns can hold them to: this proves the value and both mixes. */
export function prove(m: number[][]): Proof {
  const [a, b] = [sure(m), sure(turn(m).map((r) => r.map((v) => -v)))];
  expect(a.value).toBeCloseTo(-b.value, 9);
  expect([a.ties, b.ties]).toEqual([1, 1]);
  return { value: a.value, rows: a.shares, cols: b.shares };
}
export const say = (v: number) => { const x = Math.round(v * 100) / 100; return x < 0 ? `−${-x}` : String(x); };
export const percent = (v: number) => `${Math.round(v * 100)}%`;
