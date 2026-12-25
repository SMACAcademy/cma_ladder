import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V36.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V36';
import { answerOf, build, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const all = (s: string) => [...s.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
const text = (q: McqQuestion) => [...q.prompt.text.matchAll(/−?\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '').replace('−', '-')));
const cells = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.map((c) => Number(c.replace(/[₹,%+\s]/g, '').replace('−', '-'))));
const col = (q: McqQuestion, k: number) => cells(q).map((r) => r[k]!);
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
type N5 = [number, number, number, number, number];
/** Own weight, own return, benchmark weight, benchmark return of each class. */
const classes = (q: McqQuestion) => cells(q).map((r) => ({ w: r[1]! / 100, r: r[2]!, v: r[3]! / 100, b: r[4]! }));
/** The size of a signed answer, after its sign has been compared. */
const signed = (q: McqQuestion, x: number) => { expect(answerOf(q).startsWith('−')).toBe(x < 0); return Math.abs(x); };
/** The part in shares by the printed zones: three rows, the first two with an upper end. */
const zone = (q: McqQuestion, price: number) => {
  const rows = q.prompt.tables![0]!.rows;
  const ends = rows.map((r) => (r[0]!.includes('up to') ? all(r[0]!).at(-1)! : Infinity));
  return all(rows[ends.findIndex((e) => price <= e)]![1]!)[0]! / 100;
};

describe('V36 Timing, selection, style and portfolio revision: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V36.allocation-effect-of-one-class': (q) => { const [w, v, b, whole] = text(q) as N5; return signed(q, ((w - v) * (b - whole)) / 100); },
      // Without the whole benchmark the total is the same.
      'V36.allocation-effect-of-the-whole-portfolio': (q) => signed(q, total(classes(q).map((c) => c.w * c.b)) - total(classes(q).map((c) => c.v * c.b))),
      'V36.selection-effect-of-one-class': (q) => { const [v, b, , r] = text(q) as N5; return signed(q, (v / 100) * (r - b)); },
      'V36.interaction-left-over-from-a-lead': (q) => { const c = classes(q); return signed(q, total(c.map((x) => x.w * x.r)) - total(c.map((x) => x.w * x.b)) - total(c.map((x) => x.v * x.r)) + total(c.map((x) => x.v * x.b))); },
      'V36.class-that-brought-most-of-the-lead': (q) => { const c = classes(q); const whole = total(c.map((x) => x.v * x.b)); const part = c.map((x) => x.w * (x.r - whole) - x.v * (x.b - whole)); return q.prompt.tables![0]!.rows[part.indexOf(Math.max(...part))]![0]!; },
      'V36.gain-from-moving-beta': (q) => { const [usual, held, m, f] = text(q) as N5; return signed(q, held * (m - f) - usual * (m - f)); },
      'V36.return-of-a-manager-with-two-betas': (q) => { const t = q.prompt.text.replace(/−\s?/g, '-'); const [a, b, c] = /over bills: (-?[\d.]+) \+ ([\d.]+) × X \+ ([\d.]+) × D/.exec(t)!.slice(1).map(Number) as [number, number, number]; const [f, m] = /bills make ([\d.]+)% and the market makes (-?[\d.]+)%/.exec(t)!.slice(1).map(Number) as [number, number]; return signed(q, f + a + (m > f ? b + c : b) * (m - f)); },
      'V36.rupees-that-perfect-timing-would-add': (q) => { const s = text(q)[0]!; const bills = Number(/Bills make ([\d.]+)%/.exec(q.prompt.text)![1]); const grow = (xs: number[]) => xs.reduce((a, x) => a * (1 + x / 100), s); return Math.round(grow(col(q, 1).map((x) => Math.max(x, bills))) - grow(col(q, 1))); },
      'V36.score-of-a-row-of-forecasts': (q) => { const [g, hg, b, hb] = text(q) as N5; return signed(q, (hg / g + hb / b - 1) * 100); },
      'V36.lead-that-is-left-after-the-style': (q) => { const n = [...q.prompt.text.replace(/−/g, '-').matchAll(/(-?[\d.]*\d)%/g)].map((m) => Number(m[1])); const [a, b, c, x, y, z, own] = n as [...N5, number, number]; expect(a + b + c).toBe(100); return signed(q, own - (a * x + b * y + c * z) / 100); },
      'V36.part-that-differs-from-the-index': (q) => total(cells(q).map((r) => Math.max(0, r[1]! - r[2]!))),
      'V36.months-until-a-switch-pays': (q) => { const [s, a, b, x, y, t] = text(q) as [...N5, number]; return (12 * (((x + y) / 100) * s + t)) / (s * ((b - a) / 100)); },
      'V36.return-that-justifies-a-switch': (q) => { const [w, paid, r, sale, tax, buy] = text(q) as [...N5, number]; const net = w * (1 - sale / 100); const left = (net - ((net - paid) * tax) / 100) / (1 + buy / 100); return ((w * (1 + r / 100)) / left - 1) * 100; },
      'V36.units-traded-under-constant-rupee-value': (q) => { const [s, a, b] = text(q) as N5; expect(q.prompt.text.includes('bought')).toBe(b < a); return Math.abs(s / a - s / b); },
      'V36.worth-after-a-run-of-constant-rupee-value': (q) => { const [s, k] = text(q) as N5; const p = col(q, 1); return Math.round(s + k * total(p.slice(1).map((x, i) => x / p[i]! - 1))); },
      'V36.sale-by-fixed-sum-and-by-fixed-part': (q) => { const [t, s, , , up] = text(q) as N5; const gain = (s * up) / 100; return gain - (s + gain - (s / t) * (t + gain)); },
      'V36.trade-under-a-variable-ratio-plan': (q) => { const [a, sum, b] = text(q) as N5; const u = sum * zone(q, a) * (b / a); const whole = u + sum * (1 - zone(q, a)); expect(q.prompt.text.includes('be sold')).toBe(b > a); return Math.round(Math.abs(u - whole * zone(q, b))); },
      'V36.worth-after-a-run-of-a-variable-ratio-plan': (q) => { const [s, a, , b, , c] = text(q) as [...N5, number]; const two = s * (1 + zone(q, a) * (b / a - 1)); return Math.round(two * (1 + zone(q, b) * (c / b - 1))); },
      'V36.payment-in-a-plan-with-a-rising-target': (q) => { const [k, , n, u, p] = text(q) as N5; return Math.round(n * k - u * p); },
      'V36.sum-that-lowers-the-average-cost': (q) => { const [n, cost, price, goal] = text(q) as N5; return ((n * (cost - goal)) / (goal - price)) * price; },
      'V36.fixed-sum-against-a-fixed-number-of-units': (q) => { const p = col(q, 1); return total(p) / p.length - p.length / total(p.map((x) => 1 / x)); },
    },
  });
  financeChecks(templates, pack);

  it('gains and losses, rises and falls, buying and selling all come up', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      for (const id of ['allocation-effect-of-one-class', 'selection-effect-of-one-class', 'interaction-left-over-from-a-lead', 'gain-from-moving-beta', 'lead-that-is-left-after-the-style']) seen.add(`${id}${answerOf(build<McqQuestion>(templates, `V36.${id}`, seed)).startsWith('−')}`);
      const units = build<McqQuestion>(templates, 'V36.units-traded-under-constant-rupee-value', seed);
      seen.add(units.prompt.text.includes('bought') ? 'buy' : 'sell');
      const betas = text(build<McqQuestion>(templates, 'V36.gain-from-moving-beta', seed));
      seen.add(betas[1]! > betas[0]! ? 'more' : 'less');
    }
    expect(seen.size).toBe(14);
  });
});
