import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V32.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/V/V32';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** '−3.5%' as −3.5. */
const s = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[^\d.-]/g, ''));
const rows = (q: Question) => q.prompt.tables![0]!.rows;
const d = (q: Question, re: RegExp) => Number(re.exec(q.prompt.text)![1]);
const signed = (x: number) => `${x < 0 ? '−' : '+'}${Number(Math.abs(x).toFixed(2))} point${Math.abs(Math.abs(x) - 1) < 1e-9 ? '' : 's'}`;
const said = (a: number) => `${signed(a)}: the price is too ${a > 0 ? 'low' : 'high'}`;

describe('V32 capital asset pricing model in depth: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V32.another-point-on-the-capital-line': (q) => {
        const [r, sd, f, x] = pc(q) as [number, number, number, number];
        const w = x / sd; // w in P, the rest lent or borrowed
        return w * r + (1 - w) * f;
      },
      'V32.gap-between-the-two-lines': (q) => {
        const [sd, m, sm, f] = pc(q) as [number, number, number, number];
        const r = d(q, /market is (0\.\d+)/);
        const w = sd / sm;
        const cov = r * sd * sm;
        return w * m + (1 - w) * f - (f + (cov / sm ** 2) * (m - f));
      },
      'V32.beta-behind-a-fair-return': (q) => {
        const b = Number(answerOf(q));
        const [r, f, m] = pc(q) as [number, number, number];
        expect(f + b * (m - f)).toBeCloseTo(r, 9);
        return b;
      },
      'V32.fair-return-of-a-third-share': (q) => {
        const [r1, r2] = pc(q) as [number, number];
        const [b1, b2, b3] = [...q.prompt.text.matchAll(/beta of (\d(?:\.\d)?)/g)].map((m) => Number(m[1])) as [number, number, number];
        // C as a mix of A and B with the same beta.
        const w = (b3 - b1) / (b2 - b1);
        return w * r2 + (1 - w) * r1;
      },
      'V32.share-off-the-line': (q) => {
        const xs = rows(q).map((r) => [s(r[1]), s(r[2])] as const);
        const found: string[] = [];
        xs.forEach(([b, r], i) => {
          const o = xs.filter((_, k) => k !== i);
          const slope = (a: readonly [number, number], c: readonly [number, number]) => (c[1] - a[1]) / (c[0] - a[0]);
          if (Math.abs(slope(o[0]!, o[1]!) - slope(o[1]!, o[2]!)) > 1e-6) return;
          const need = o[0]![1] + (b - o[0]![0]) * slope(o[0]!, o[1]!);
          expect(Math.abs(r - need)).toBeGreaterThan(1);
          found.push(`Share ${'ABCD'[i]}: its price is too ${r > need ? 'low' : 'high'}`);
        });
        expect(found, q.id).toHaveLength(1);
        return found[0]!;
      },
      'V32.alpha-from-price-and-dividend': (q) => {
        const [p0, div, p1] = [cap(q, /stands at ₹ (\d+)/), cap(q, /dividend of ₹ (\d+)/), cap(q, /price of ₹ (\d+)/)];
        const [f, p] = pc(q) as [number, number];
        return said(((p1 + div) / p0 - 1) * 100 - (f + d(q, /beta is (\d\.\d)/) * p));
      },
      'V32.alpha-from-two-states-of-the-market': (q) => {
        const [[, mu, su], [, md, sd]] = rows(q) as [string[], string[]];
        const b = (s(su) - s(sd)) / (s(mu) - s(md));
        const f = pc(q)[0]!;
        return said((s(su) + s(sd)) / 2 - f - b * ((s(mu) + s(md)) / 2 - f));
      },
      'V32.price-after-the-risk-changes': (q) => {
        const t = q.prompt.text;
        const [g, f] = [cap(q, /grow by (\d+)%/), cap(q, /risk-free rate is (\d+)%/)];
        const move = /goes from ([\d.]+)%? to ([\d.]+\d|\d)/.exec(t)!;
        const other = Number((/The beta of ([\d.]+\d|\d) stays/.exec(t) ?? /market premium of (\d+)% stays/.exec(t))![1]);
        const price = (x: number) => 100 / (f + x * other - g);
        const change = (price(Number(move[2])) / price(Number(move[1])) - 1) * 100;
        return `It ${change > 0 ? 'rises' : 'falls'} by ${Math.abs(change).toFixed(1)}%`;
      },
      'V32.beta-from-two-market-states': (q) => {
        const [x1, y1, x2, y2] = pc(q) as [number, number, number, number];
        return (y1 - y2) / (x1 - x2);
      },
      'V32.beta-from-the-sums-of-five-years': (q) => {
        const [k, m, y, my, mm] = rows(q).map((r) => n(r[1])) as [number, number, number, number, number];
        return (my / k - (m / k) * (y / k)) / (mm / k - (m / k) ** 2);
      },
      'V32.alpha-hidden-in-the-intercept': (q) => {
        const [, a, b] = /S = (−?[\d.]+) \+ ([\d.]+) × M/.exec(q.prompt.text)!;
        const f = pc(q)[0]!;
        // At a market return equal to the risk-free rate, the model asks for that rate.
        return signed(s(a) + Number(b) * f - f);
      },
      'V32.shares-to-sell-for-a-lower-beta': (q) => {
        const v = cap(q, /worth ₹ ([\d,]+)/);
        const sold = n(answerOf(q));
        expect(((v - sold) * d(q, /has a beta of (\d\.\d+)/)) / v).toBeCloseTo(d(q, /wants a beta of ([\d.]+\d|\d)/), 9);
        return sold;
      },
      'V32.money-to-move-between-two-shares': (q) => {
        const v = cap(q, /worth ₹ ([\d,]+)/);
        const x = n(answerOf(q));
        const [b, t, p, c] = [d(q, /beta is ([\d.]+\d)/), d(q, /down to ([\d.]+\d) and/), d(q, /P \(beta ([\d.]+)\)/), d(q, /Q \(beta ([\d.]+)\)/)];
        expect((v * b - x * p + x * c) / v).toBeCloseTo(t, 9);
        return x;
      },
      'V32.borrowed-money-when-the-market-falls': (q) => {
        const [own, loan] = [cap(q, /has ₹ (\d+) lakh/), cap(q, /borrows ₹ (\d+) lakh/)];
        const [f, fall] = pc(q) as [number, number];
        const end = (own + loan) * (1 + (f + d(q, /beta of (\d\.\d)/) * (-fall - f)) / 100) - loan * (1 + f / 100);
        return (1 - end / own) * 100;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('shares to sell: the rule “value × fall in beta” is always among the options', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'V32.shares-to-sell-for-a-lower-beta', seed);
      expect(q.errors.some((e) => e.mistake.startsWith('Multiplied the value by the fall')), `seed ${seed}`).toBe(true);
    }
  });

  it('signed answers: both signs are right often enough, and the options stay apart', () => {
    for (const id of ['V32.alpha-from-price-and-dividend', 'V32.alpha-from-two-states-of-the-market', 'V32.alpha-hidden-in-the-intercept', 'V32.price-after-the-risk-changes']) {
      let up = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const values = q.options.map((o) => (o.text.startsWith('It falls') ? -1 : 1) * s(/^(?:It \w+ by )?([−+]?[\d.]+)/.exec(o.text)![1]));
        expect(new Set(values).size, `${id} ${seed}`).toBe(4);
        if (/^(\+|It rises)/.test(answerOf(q))) up++;
      }
      expect(up, id).toBeGreaterThan(90);
      expect(up, id).toBeLessThan(210);
    }
  });
});
