/** N17 shared pieces: firms whose results have two known causes, with whole effects and the ranges that were observed, and printed equations. */
import type { Rng } from '../rng';
import { count } from '../C/costing.shared';

export { QUARTERS, SHORT, again, at, column, listTable, noise, plain, plus, readSigned, sg, total, twoMarks, yearName } from './N16.shared';

export interface Cause {
  /** 'stalls at markets', as the head of a column. */
  name: string;
  /** 'one more stall' */
  more: string;
  /** 'the rainy days' */
  the: string;
  low: number;
  high: number;
  /** Effect of one step, from, to and in steps of. */
  effect: readonly [number, number, number];
}
export interface Setting {
  firm: string;
  /** What is forecast: 'plants sold in a week'. */
  result: string;
  /** 'plants' */
  unit: string;
  /** 'week' */
  each: string;
  base: readonly [number, number, number];
  causes: readonly [Cause, Cause];
}
export const SETTINGS: readonly Setting[] = [
  {
    firm: 'Pallavika Nursery', result: 'plants sold in a week', unit: 'plants', each: 'week', base: [300, 700, 10],
    causes: [
      { name: 'stalls at markets', more: 'one more stall', the: 'the rainy days', low: 2, high: 9, effect: [30, 80, 5] },
      { name: 'rainy days', more: 'one more rainy day', the: 'the stalls', low: 0, high: 6, effect: [-35, -10, 5] },
    ],
  },
  {
    firm: 'Tejal Couriers', result: 'minutes of a delivery tour', unit: 'minutes', each: 'tour', base: [20, 60, 5],
    causes: [
      { name: 'parcels', more: 'one more parcel', the: 'the kilometres', low: 20, high: 60, effect: [2, 5, 1] },
      { name: 'kilometres', more: 'one more kilometre', the: 'the parcels', low: 10, high: 50, effect: [2, 4, 1] },
    ],
  },
  {
    firm: 'Zarina Mills', result: 'units of power used in a week', unit: 'units of power', each: 'week', base: [200, 900, 20],
    causes: [
      { name: 'machine hours', more: 'one more machine hour', the: 'the starts', low: 100, high: 300, effect: [6, 14, 1] },
      { name: 'starts of machines', more: 'one more start', the: 'the machine hours', low: 5, high: 30, effect: [20, 60, 2] },
    ],
  },
  {
    firm: 'Yugandhar Press', result: 'minutes that a print order takes', unit: 'minutes', each: 'order', base: [20, 60, 5],
    causes: [
      { name: 'pages', more: 'one more page', the: 'the changes of colour', low: 50, high: 200, effect: [1, 3, 1] },
      { name: 'changes of colour', more: 'one more change of colour', the: 'the pages', low: 1, high: 8, effect: [8, 24, 2] },
    ],
  },
  {
    firm: 'Jalpari Water Park', result: 'visitors in a day', unit: 'visitors', each: 'day', base: [100, 400, 20],
    causes: [
      { name: 'highest temperature in °C', more: 'one more degree', the: 'the discount', low: 28, high: 42, effect: [15, 45, 1] },
      { name: 'discount in per cent', more: 'one more per cent of discount', the: 'the temperature', low: 0, high: 20, effect: [8, 30, 2] },
    ],
  },
];
export interface Fitted { s: Setting; b0: number; b1: number; b2: number }
export function pickFitted(rng: Rng): Fitted {
  const s = rng.pick(SETTINGS);
  const draw = ([lo, hi, by]: readonly [number, number, number]) => rng.step(lo, hi, by);
  return { s, b0: draw(s.base), b1: draw(s.causes[0].effect), b2: draw(s.causes[1].effect) };
}
/** ' + 40x₁' or ' − 40x₁' */
export const term = (b: number, x: string): string => ` ${b < 0 ? '−' : '+'} ${count(Math.abs(b))}${x}`;
export const planeText = ({ b0, b1, b2 }: { b0: number; b1: number; b2: number }): string => `y = ${count(b0)}${term(b1, 'x₁')}${term(b2, 'x₂')}`;
export const PLANE = /y = ([\d,]+) ([+−]) ([\d,.]+)x₁ ([+−]) ([\d,.]+)x₂/;
/** The three numbers of a printed equation. */
export function readPlane(text: string): { b0: number; b1: number; b2: number } {
  const [, b0 = '', p = '', b1 = '', q = '', b2 = ''] = PLANE.exec(text) ?? [];
  const n = (x: string) => Number(x.replace(/,/g, ''));
  return { b0: n(b0), b1: (p === '−' ? -1 : 1) * n(b1), b2: (q === '−' ? -1 : 1) * n(b2) };
}
/** '−30' in the middle of a sum becomes '(−30)'. */
export const inSum = (n: number): string => (n < 0 ? `(−${count(-n)})` : count(n));
