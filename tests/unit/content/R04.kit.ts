/** Helpers for the tests of R04 to R07: signed results in words, drawings with bent lines, and a coarse normal area. */
import type { McqQuestion, Question } from '@/content/types';
import { clashes } from './N01.kit';

const indian = (x: number): string => {
  const [w, f] = [String(Math.trunc(x)), Math.abs(x - Math.round(x)) < 1e-9 ? '' : `.${x.toFixed(2).split('.')[1]}`];
  return `${w.length > 3 ? `${w.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',')},${w.slice(-3)}` : w}${f}`;
};
/** 1,23,456 */
export const lakhs = (x: number): string => indian(Math.round(x * 100 + 1e-7) / 100);
/** 'Gain of ₹ 1,200' or 'Loss of ₹ 1,200' */
export const gl = (x: number): string => `${x < 0 ? 'Loss' : 'Gain'} of ₹ ${lakhs(Math.abs(x))}`;
/** Every rupee amount of the text, in order. */
export const am = (q: Pick<Question, 'prompt'>): number[] => [...q.prompt.text.matchAll(/₹ (\d[\d,]*(?:\.\d+)?)/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
export const isCall = (q: McqQuestion): boolean => /\bcalls?\b/.test(q.prompt.text) && !/\bputs?\b/.test(q.prompt.text);

/** Bent lines are cut into straight ones, so that no curve may run through a word. */
export const allClashes = (svg: string): string[] =>
  clashes(svg.replace(/<polyline([^>]*?)points="([^"]*)"([^>]*)\/>/g, (_, a: string, p: string) => {
    const pts = p.trim().split(/\s+/).map((c) => c.split(',').map(Number) as [number, number]);
    return pts.slice(1).map(([x, y], i) => `<line x1="${pts[i]![0]}" y1="${pts[i]![1]}" x2="${x}" y2="${y}"${a}/>`).join('');
  }));

/** The normal area from the far left, by small steps of the curve. */
export function left(z: number): number {
  let s = 0;
  const m = 3000;
  for (let i = 0; i < m; i++) s += Math.exp(-((((i + 0.5) * z) / m) ** 2) / 2);
  return 0.5 + (s * z) / m / Math.sqrt(2 * Math.PI);
}
export const rd = (x: number, dp: number): number => (x < 0 ? -1 : 1) * Math.round(Math.abs(x) * 10 ** dp + 1e-7) / 10 ** dp;
