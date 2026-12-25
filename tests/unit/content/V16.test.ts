import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V16.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V16';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const cents = (x: number) => Math.round(x * 100 + 1e-7) / 100;
const cr = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d.]+) crore/g)].map((m) => Number(m[1]));
const g = (q: McqQuestion, start: string, col = 1) => n(q.prompt.tables!.flatMap((t) => t.rows).find((r) => r[0]!.startsWith(start))![col]!);
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;

describe('V16 Securitisation: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V16.loss-of-one-class': (q) => {
        let left = cr(q)[0]!;
        const name = /does (class [AB]) bear/.exec(q.prompt.text)![1]!;
        for (const s of ['Class C', 'Class B', 'Class A']) {
          const hit = Math.min(left, g(q, s));
          if (s.toLowerCase() === name.toLowerCase()) { expect(hit).toBeGreaterThan(0); return cents(hit); }
          left -= hit;
        }
        return NaN;
      },
      'V16.still-owed-after-a-payment-in-order': (q) => {
        const [x, y] = cr(q) as [number, number];
        expect(x).toBeLessThan(g(q, 'Class A'));
        expect(x + y).toBeGreaterThan(g(q, 'Class A'));
        return cents(g(q, 'Class A') + g(q, 'Class B') - (x + y));
      },
      'V16.excess-spread-of-a-year': (q) => {
        const p = cr(q)[0]!;
        const [r, c, f, l] = pc(q).map((x) => (p * x) / 100) as [number, number, number, number];
        return cents(r - c - f - l);
      },
      'V16.protection-that-the-senior-class-needs': (q) => { const [f, l, r] = pc(q) as [number, number, number]; return cents(((f * l) / 100) * cap(q, /stands (\d) times/) - r); },
      'V16.what-a-class-gets-back': (q) => {
        let left = cr(q)[0]! * (1 - pc(q)[0]! / 100);
        for (const s of ['Excess', 'Cash', 'Class C']) left -= g(q, s);
        expect(left).toBeGreaterThan(0);
        expect(left).toBeLessThan(g(q, 'Class B'));
        return cents(g(q, 'Class B') - left);
      },
      'V16.left-for-the-junior-class': (q) => {
        const [p, l] = cr(q) as [number, number];
        const [r, f] = pc(q) as [number, number];
        const yearly = (p * (r - f) - g(q, 'Class A') * g(q, 'Class A', 2) - g(q, 'Class B') * g(q, 'Class B', 2)) / 100;
        const got = cents(yearly / 4 - l);
        expect(got).toBeGreaterThan(0);
        return got;
      },
      'V16.part-that-the-lender-keeps': (q) => {
        const long = cap(q, /given for (\d+) months/) > 24 && !q.prompt.text.includes('home loans');
        return cents(cr(q)[0]! * (long ? 0.1 : 0.05));
      },
      'V16.interest-only-after-prepayment': (q) => {
        const [r, e] = pc(q).map((x) => x / 100) as [number, number];
        const y = cap(q, /in (\d) equal parts/);
        const p = cr(q)[0]!;
        let [owed, got] = [p, p * r];
        owed = (owed - p / y) * (1 - e);
        const part = owed / (y - 1);
        while (owed > 1e-6) { got += owed * r; owed -= part; }
        return cents(got);
      },
      'V16.return-after-early-repayment': (q) => cents((100 + pc(q)[0]!) / (cap(q, /pays ₹ (\d+)/) / 100) - 100),
      'V16.principal-only-when-rates-move': (q) => {
        const [r1, r2] = pc(q) as [number, number];
        const [y1, y2] = [...q.prompt.text.matchAll(/end of year (\d)/g)].map((m) => m[1]!) as [string, string];
        const t = q.prompt.tables![0]!;
        const f = (r: number, y: string) => { const x = Number(t.rows.find((z) => z[0] === y)![t.head.indexOf(`Factor at ${r}%`)]); expect(x).toBeCloseTo(pow(r, Number(y)), 4); return cents(cr(q)[0]! * x); };
        const change = f(r2, y2) - f(r1, y1);
        expect(change > 0).toBe(q.prompt.text.includes('certificates rise?'));
        return cents(Math.abs(change));
      },
      'V16.smallest-pool-that-pays': (q) => {
        const [own, share, a, b, fee] = pc(q) as [number, number, number, number, number];
        const size = n(answerOf(q));
        const cost = (size * (a * share + b * (100 - share))) / 10_000 + (size * fee) / 100 + cr(q)[0]! / cap(q, /same size for (\d) years/);
        expect(Math.abs(cost - (size * own) / 100)).toBeLessThan(0.0002);
        return size;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('rates move both ways, and home loans need no more than 5%', () => {
    const over = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));
    const up = over('V16.principal-only-when-rates-move').filter((q) => q.prompt.text.includes('certificates rise?')).length;
    expect(up).toBeGreaterThan(60);
    expect(up).toBeLessThan(140);
    const homes = over('V16.part-that-the-lender-keeps').filter((q) => q.prompt.text.includes('home loans'));
    expect(homes.length).toBeGreaterThan(20);
    for (const q of homes) expect(n(answerOf(q)) / cr(q)[0]!).toBeCloseTo(0.05, 9);
  });
});
