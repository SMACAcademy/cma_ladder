/** V31 drawing: what three plans are worth when the index goes straight to a new level. Drawn in the colour of the text. */
import { toDecimals } from '@/engine/math/round';

export interface PlanLine { name: string; worth: (index: number) => number; dash?: string }

/** `plans` tell the worth of the plan out of 100 for an index that starts at 100. */
export function planCurves(plans: readonly PlanLine[]): string {
  const [left, base] = [52, 226];
  const x = (i: number) => left + (i - 30) * 2.8;
  const y = (v: number) => base - (v - 40) * 1.95;
  const f = (n: number) => toDecimals(n, 1);
  const t = (a: number, b: number, s: string, more = '') => `<text x="${Math.round(a)}" y="${Math.round(b)}"${more}>${s}</text>`;
  const line = (a: number, b: number, c: number, d: number, more = '') => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" stroke="currentColor"${more}/>`;
  const style = (p: PlanLine) => ` stroke-width="2"${p.dash === undefined ? '' : ` stroke-dasharray="${p.dash}"`}`;
  const [end, middle] = [' text-anchor="end"', ' text-anchor="middle"'];
  const levels = Array.from({ length: 41 }, (_, i) => 30 + i * 3);
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 278"><g fill="currentColor" font-size="12">',
    line(left, 14, left, base),
    line(left, base, 400, base),
    ...plans.map((p) => `<polyline points="${levels.map((i) => `${f(x(i))},${f(y(p.worth(i)))}`).join(' ')}" fill="none" stroke="currentColor"${style(p)}/>`),
    ...[60, 80, 100, 120].map((v) => t(left - 8, y(v) + 4, String(v), end)),
    ...[50, 75, 100, 125, 150].map((i) => t(x(i), base + 17, String(i), middle)),
    t((left + 400) / 2, base + 38, 'Index, from 100 straight to this level', middle),
    t(left + 8, 22, 'Worth of the plan'),
    ...plans.flatMap((p, k) => [line(236, 164 + k * 18, 264, 164 + k * 18, style(p)), t(272, 168 + k * 18, p.name)]),
    '</g></svg>',
  ].join('');
}
