import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V11.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V11';
import { build, cap, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { lk, sizeChecks, waysOut } from './V10.kit';

/** The five sums of the table, and the factors as words. */
function sheet(q: McqQuestion) {
  const x = q.prompt.tables![0]!.rows.map((r) => Number(r[1]!.replace(/,/g, '')));
  return { S: x[0]!, V: x[1]!, F: x[2]!, I: x[3]! };
}
type Sheet = ReturnType<typeof sheet>;
const worth = (s: Sheet, m: { p?: number; u?: number; v?: number; i?: number; f?: number }) =>
  s.S * (1 + (m.p ?? 0)) * (1 + (m.u ?? 0)) - s.V * (1 + (m.v ?? 0)) * (1 + (m.u ?? 0)) - s.F * (1 + (m.f ?? 0)) - s.I * (1 + (m.i ?? 0));
/** The change at which `f` is nil, by halving. */
function root(f: (x: number) => number, lo = 0, hi = 5): number {
  const sign = Math.sign(f(lo));
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === sign) lo = m; else hi = m; }
  return lo;
}
const bad = { 'selling price': 'p', 'number of units sold': 'u', 'variable cost per unit': 'v', 'fixed costs': 'f', outlay: 'i' } as const;
const down = (k: string) => (k === 'p' || k === 'u' ? -1 : 1);
const marginBy = (s: Sheet, k: string) => 100 * root((x) => worth(s, { [k]: down(k) * x }));
const bold = (q: McqQuestion) => /\*\*(.+?)\*\*/.exec(q.prompt.text)![1]!;
const two = (x: number) => (Math.round(x * 100 + 1e-7) / 100).toFixed(2);
const factorOf = (q: McqQuestion) => Number(/worth ₹ ([\d.]+) today/.exec(q.conventions[0]!)![1]);
/** The unit figures of a story, and its NPV for a price and a number of units. */
function plan(q: McqQuestion) {
  const [out, fixed] = lk(q) as [number, number];
  const [units, price, cost] = [cap(q, /sell ([\d,]+) units/), cap(q, /units at ₹ (\d+) each/), cap(q, /cost is ₹ (\d+) a unit/)];
  const A = factorOf(q);
  return { units, price, cost, npv: (p: number, n: number) => ((n * (p - cost)) / 1e5 - fixed) * A - out };
}
/** NPV after tax, year by year. */
const taxed = (out: number, cash: number, n: number, A: number, t: number) => (cash - t * (cash - out / n)) * A - out;

describe('V11 sensitivity and scenario analysis: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V11.margin-of-one-factor': (q) => marginBy(sheet(q), bad[bold(q) as keyof typeof bad]),
      'V11.margin-of-the-yearly-net-cash-flow': (q) => { const [out, cash] = lk(q) as [number, number]; return 100 * root((x) => cash * (1 - x) * factorOf(q) - out, 0, 1); },
      'V11.npv-after-one-change': (q) => worth(sheet(q), { [bad[bold(q) as keyof typeof bad]]: ((q.prompt.text.includes('** rises') ? 1 : -1) * pc(q)[0]!) / 100 }),
      'V11.unit-figure-at-which-npv-is-nil': (q) => {
        const each = cap(q, /of ₹ (\d+) for each/);
        const k = q.prompt.text.includes('a selling price') ? 'p' : 'v';
        return each * (1 + (down(k) * marginBy(sheet(q), k)) / 100);
      },
      'V11.factor-to-watch-when-the-price-is-fixed': (q) => {
        const s = sheet(q);
        const all = (['u', 'v', 'f', 'i'] as const).map((k) => [k, marginBy(s, k)] as const).sort((a, b) => a[1] - b[1]);
        const say = { u: 'Units sold: a fall', v: 'Variable cost per unit: a rise', f: 'Fixed costs: a rise', i: 'Outlay: a rise' };
        return `${say[all[0]![0]]} of ${two(all[0]![1])}%`;
      },
      'V11.lowest-price-that-still-pays': (q) => { const p = plan(q); return root((x) => p.npv(x, p.units), 0, 2000); },
      'V11.fall-in-units-that-ends-the-npv': (q) => { const p = plan(q); return 100 * root((x) => p.npv(p.price, p.units * (1 - x)), 0, 1); },
      'V11.margin-of-working-capital': (q) => {
        const [machines, w, cash] = lk(q) as [number, number, number];
        const f = Number(/worth ₹ ([\d.]+\d)\.$/.exec(q.conventions[0]!)![1]);
        return 100 * root((x) => cash * factorOf(q) - machines - w * (1 + x) * (1 - f));
      },
      'V11.room-in-the-cost-of-capital': (q) => {
        const [k, lo, hi] = pc(q) as [number, number, number];
        const [a, b] = lk(q) as [number, number];
        const irr = root((r) => a + ((b - a) * (r - lo)) / (hi - lo), lo, hi);
        return (irr / k - 1) * 100;
      },
      'V11.share-of-the-life-that-may-be-lost': (q) => {
        const [out, cash] = lk(q) as [number, number];
        const rows = q.prompt.tables![0]!.rows.map((r) => r.map(Number)) as [number, number][];
        const line = (n: number) => { const i = rows.findIndex((r) => r[0] >= n); const [a, b] = [rows[i - 1]!, rows[i]!]; return a[1] + (b[1] - a[1]) * (n - a[0]); };
        const plan = rows.at(-1)![0];
        return 100 * (1 - root((n) => cash * line(n) - out, rows[0]![0] + 1e-9, plan) / plan);
      },
      'V11.npv-when-receipts-start-late': (q) => { const [out, cash] = lk(q) as [number, number]; return cash * factorOf(q) * Number(/worth ₹ ([\d.]+\d)\.$/.exec(q.conventions[0]!)![1]) - out; },
      'V11.margin-of-the-price-after-tax': (q) => {
        const [npv, s, v] = lk(q) as [number, number, number];
        const t = pc(q)[0]! / 100;
        const line = q.prompt.text.includes('**selling price**') ? s : v;
        return 100 * root((x) => npv - x * line * (1 - t) * factorOf(q));
      },
      'V11.margin-of-the-outlay-after-tax': (q) => {
        const [out, cash] = lk(q) as [number, number];
        return 100 * root((x) => taxed(out * (1 + x), cash, cap(q, /for (\d+) years/), factorOf(q), pc(q)[0]! / 100));
      },
      'V11.tax-rate-at-which-the-npv-is-nil': (q) => {
        const [out, cash] = lk(q) as [number, number];
        return 100 * root((t) => taxed(out, cash, cap(q, /for (\d+) years/), factorOf(q), t), 0, 1);
      },
      'V11.npv-of-the-worst-or-best-case': (q) => {
        const c = q.prompt.text.includes('below nil') ? 1 : 3;
        const [out, cash, , f] = q.prompt.tables![0]!.rows.map((r) => Number(r[c])) as [number, number, number, number];
        return c === 1 ? out - cash * f : cash * f - out;
      },
      'V11.outlay-the-average-case-can-bear': (q) => {
        const [out] = lk(q) as [number];
        const pv = q.prompt.tables![0]!.rows.reduce((s, r) => s + (parseFloat(r[1]!) * Number(r[2])) / 100, 0);
        return (pv / out - 1) * 100;
      },
      'V11.npv-when-two-factors-move-together': (q) => {
        const [a, b] = pc(q) as [number, number];
        const s = q.prompt.text.includes('price cut') ? -1 : 1;
        return worth(sheet(q), { p: (s * a) / 100, u: (-s * b) / 100 });
      },
      'V11.extra-units-that-save-a-price-cut': (q) => {
        const p = plan(q);
        const cut = p.price * (1 - cap(q, /cut the price by (\d+)%/) / 100);
        expect(p.npv(cut, p.units), q.id).toBeLessThan(0);
        return 100 * root((x) => p.npv(cut, p.units * (1 + x)));
      },
      'V11.factor-that-can-end-the-project': (q) => {
        const s = sheet(q);
        const likely = q.prompt.tables![1]!.rows.map((r) => Number(/(\d+)%/.exec(r[1]!)![1]) / 100);
        const hit = (['p', 'u', 'v', 'i'] as const).filter((k, i) => worth(s, { [k]: down(k) * likely[i]! }) < 0);
        expect(hit, q.id).toHaveLength(1);
        const say = { p: 'Selling price', u: 'Units sold', v: 'Variable cost per unit', i: 'Outlay' };
        return `${say[hit[0]!]}, with a margin of ${two(marginBy(s, hit[0]!))}%`;
      },
    },
  });
  intermediateChecks(templates, pack);
  sizeChecks(templates, 14);
  waysOut(templates, 'V11.factor-to-watch-when-the-price-is-fixed', ['Units sold', 'Variable cost'], 0.3);
  waysOut(templates, 'V11.factor-that-can-end-the-project', ['Selling price', 'Units sold', 'Variable cost', 'Outlay']);

  it('the worst case adds up as printed: no present value ends on half a paisa', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const q = build<McqQuestion>(templates, 'V11.npv-of-the-worst-or-best-case', seed);
      const [pv, out, npv] = (q.working?.map((w) => w.text).join(' ') ?? '').match(/= ₹ ([\d.]+) lakh.*− ₹ ([\d.]+) lakh = −?₹ ([\d.]+) lakh/)!.slice(1).map(Number) as [number, number, number];
      expect(Math.abs(Math.abs(pv - out) - npv), q.id).toBeLessThan(1e-6);
    }
  });

  it('the printed NPV is what the table adds up to', () => {
    for (const id of ['V11.margin-of-one-factor', 'V11.npv-when-two-factors-move-together', 'V11.factor-that-can-end-the-project']) {
      for (let seed = 1; seed <= 100; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        expect(Number(q.prompt.tables![0]!.rows[4]![1])).toBe(worth(sheet(q), {}));
      }
    }
  });
});
