import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R10.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R10';
import { answerOf, build, cap as grab, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const CR = 1e7;
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const crore = (q: McqQuestion, re = /₹ (\d+) crore/) => grab(q, re) * CR;
const inr = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const pct = (x: number) => `${(Math.round(x * 100 + 1e-7) / 100).toFixed(2)}%`;
const all = (s: string) => [...s.matchAll(/(\d+\.\d+)%/g)].map((m) => Number(m[1]));
/** Cost of a loan on a reference rate, as a call or a put would leave it. */
const call = (r: number, k: number) => (r > k ? r - k : 0);
const put = (r: number, k: number) => (r < k ? k - r : 0);

describe('R10 Caps, floors and collars: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'R10.payment-under-a-cap': (q) => { const [, cap, ref] = pc(q) as [number, number, number]; return (crore(q) * call(ref, cap) * grab(q, /of (\d+) days/)) / 36500; },
      'R10.cap-on-a-part-of-the-loan': (q) => {
        const [m, cap, p, ref] = pc(q) as [number, number, number, number];
        const [L, C] = [grab(q, /loan of ₹ (\d+)/), grab(q, /on ₹ (\d+) crore only/)];
        return ((L - C) * (ref + m) + C * (Math.min(cap, ref) + m + p)) / L;
      },
      'R10.payment-under-a-floor': (q) => { const [f, ref] = pc(q) as [number, number]; return (crore(q) * put(ref, f) * grab(q, /of (\d+) month/)) / 1200; },
      'R10.yield-of-notes-with-a-floor': (q) => { const [less, f, p, ref] = pc(q) as [number, number, number, number]; return ref - less + put(ref, f) - p; },
      'R10.row-of-payments-under-a-cap': (q) => {
        const k = pc(q)[0]!;
        const pay = /two-year cap/.test(q.prompt.text) ? call : put;
        let t = 0;
        table(q).rows.slice(0, 4).forEach((r) => { t += (crore(q) * pay(n(r[1]), k)) / 200; });
        return t;
      },
      'R10.worth-of-one-caplet': (q) => {
        const k = pc(q)[0]!;
        expect(table(q).rows.reduce((t, r) => t + n(r[1]), 0)).toBe(100);
        return table(q).rows.reduce((t, r) => t + ((crore(q) * call(n(r[0]), k)) / 200) * (n(r[1]) / 100), 0) * grab(q, /year is (0\.\d+)/);
      },
      'R10.cost-of-a-loan-with-a-cap': (q) => { const [m, cap, p, ref] = pc(q) as [number, number, number, number]; return ref + m - call(ref, cap) + p; },
      'R10.premium-as-a-yearly-rate': (q) => {
        const f = grab(q, /factor is (\d+\.\d+)/);
        const [years, i] = [grab(q, /for its (\d) years/), Number(/at (\d+\.\d)% for/.exec(q.prompt.text)![1])];
        let a = 0;
        for (let k = 1; k <= 2 * years; k++) a += 1 / (1 + i / 100) ** k;
        expect(Math.abs(a - f)).toBeLessThan(0.00006);
        return ((Number(/premium of ₹ ([\d,]+) is/.exec(q.prompt.text)![1]!.replace(/,/g, '')) / f) * 200) / crore(q);
      },
      'R10.rate-from-which-a-cap-pays-off': (q) => { const [, cap, p] = pc(q) as [number, number, number]; expect(call(cap + p, cap)).toBeCloseTo(p, 9); return cap + p; },
      'R10.cost-of-a-loan-with-a-collar': (q) => { const [m, cap, f, p, ref] = pc(q) as [number, number, number, number, number]; return ref + m - call(ref, cap) + put(ref, f) + p; },
      'R10.net-premium-of-a-collar': (q) => { const [c, , f] = pc(q) as [number, number, number]; return (crore(q) * (c - f)) / 100; },
      'R10.zero-cost-collar-from-a-price-list': (q) => {
        const [m, cap] = pc(q) as [number, number];
        const rows = table(q).rows;
        const cost = rows.find((r) => r[0] === pct(cap))![1];
        const hits = rows.filter((r) => r[3] === cost);
        expect(hits).toHaveLength(1);
        // Dearer caps have lower strikes, dearer floors have higher ones.
        const prem = rows.map((r) => n(r[3]));
        expect([...prem].sort((a, b) => a - b)).toEqual(prem);
        const f = n(hits[0]![2]);
        return `Floor at ${pct(f)}; loan between ${pct(f + m)} and ${pct(cap + m)}`;
      },
      'R10.who-pays-under-a-collar': (q) => {
        const [cap, f, ref] = pc(q) as [number, number, number];
        const [, who, bank] = /^(.*?) has a collar with (.*?) on/.exec(q.prompt.text)!;
        const net = ((call(ref, cap) - put(ref, f)) * crore(q)) / 200;
        return net === 0 ? 'Nothing is paid' : `${net > 0 ? bank : who} pays ${inr(Math.abs(net))}`;
      },
      'R10.floor-premium-out-of-cap-and-swap': (q) => {
        const [k, swap] = pc(q) as [number, number];
        const cap = Number(/costs ₹ ([\d,]+) today/.exec(q.prompt.text)![1]!.replace(/,/g, ''));
        // Buy cap, sell floor, receive the market rate in a new swap: a sure row of swap − k.
        return cap + ((k - swap) / 100) * crore(q) * grab(q, /years is (\d+\.\d+)/);
      },
      'R10.swap-made-of-cap-and-floor': (q) => {
        const [swap, k, c, k2, f] = pc(q) as [number, number, number, number, number];
        expect(k2).toBe(k);
        const made = Math.round((k + (c - f) / grab(q, /years is (\d+\.\d+)/)) * 100) / 100;
        return made < swap ? `Cap and floor, at ${pct(made)} against ${pct(swap)}` : `Swap, at ${pct(swap)} against ${pct(made)}`;
      },
      'R10.rate-below-which-the-cap-beats-the-swap': (q) => { const [, swap, cap, p] = pc(q) as [number, number, number, number]; expect(cap).toBeGreaterThan(swap - p); return swap - p; },
      'R10.cheapest-tool-at-a-given-rate': (q) => {
        const [m, ref] = pc(q) as [number, number];
        const [s, c, l] = table(q).rows;
        const [cap2, f2] = all(l![1]!) as [number, number];
        const cost: [string, number][] = [['Swap', all(s![1]!)[0]!], ['Cap', ref - call(ref, all(c![1]!)[0]!) + n(c![2])], ['Collar', ref - call(ref, cap2) + put(ref, f2) + all(l![2]!)[0]!]];
        cost.sort((x, y) => x[1] - y[1]);
        return `${cost[0]![0]}, at ${pct(cost[0]![1] + m)} a year`;
      },
      'R10.cap-or-swap-along-a-path': (q) => {
        const [cap, p, swap] = pc(q) as [number, number, number];
        let d = 0;
        for (const r of table(q).rows[0]!.slice(1)) d += n(r) - call(n(r), cap) + p - swap;
        return `${d < 0 ? 'Cap' : 'Swap'}, cheaper by ${inr((Math.abs(d) * crore(q)) / 100)}`;
      },
      'R10.tool-that-keeps-to-a-limit': (q) => {
        const [m, top, ref] = pc(q) as [number, number, number];
        const cost = (r: string[], x: number) => {
          const k = all(r[1]!);
          if (r[0] === 'Swap') return k[0]! + m;
          return x - call(x, k[0]!) + (k[1] ? put(x, k[1]) : 0) + m + all(r[2]!)[0]!;
        };
        // Try every reference rate up to 20% against the limit.
        const safe = table(q).rows.filter((r) => Array.from({ length: 201 }, (_, i) => i / 10).every((x) => cost(r, x) <= top + 1e-9));
        expect(safe).toHaveLength(3);
        const best = safe.sort((x, y) => cost(x, ref) - cost(y, ref))[0]!;
        return `${best[0]}, with an expected cost of ${pct(cost(best, ref))}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('no answer can be guessed from its kind', () => {
    const kinds = (id: string, of: (q: McqQuestion) => string) => {
      const m = new Map<string, number>();
      for (let s = 1; s <= 200; s++) { const k = of(build<McqQuestion>(templates, id, s)); m.set(k, (m.get(k) ?? 0) + 1); }
      return m;
    };
    const first = (q: McqQuestion) => answerOf(q).split(',')[0]!;
    for (const [id, of, least] of [
      ['R10.who-pays-under-a-collar', (q) => (/Nothing/.test(answerOf(q)) ? 'none' : /Bank/.test(answerOf(q)) ? 'bank' : 'firm'), 3],
      ['R10.swap-made-of-cap-and-floor', first, 2],
      ['R10.cheapest-tool-at-a-given-rate', first, 3],
      ['R10.cap-or-swap-along-a-path', first, 2],
      ['R10.tool-that-keeps-to-a-limit', (q) => first(q).replace(/ [AB]$/, ''), 3],
    ] as [string, (q: McqQuestion) => string, number][]) {
      const m = kinds(id, of);
      expect(m.size, id).toBe(least);
      expect(Math.min(...m.values()), `${id} ${JSON.stringify([...m])}`).toBeGreaterThan(20);
    }
  });

  it('one sum of money takes a singular verb', () => {
    for (const t of templates) for (let s = 1; s <= 25; s++) expect(JSON.stringify(build(templates, t.id, s))).not.toMatch(/₹ [\d.,]+( crore| lakh)? (are|were|have) /);
  });
});
