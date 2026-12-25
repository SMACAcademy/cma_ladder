import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V28.pack';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/V/V28';
import { possible } from '@/engine/investment/portfolio';
import { cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const flat = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[₹%,\s]/g, ''));
const col = (q: McqQuestion, i: number, t = 0) => q.prompt.tables![t]!.rows.map((r) => flat(r[i]));
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: readonly number[]) => add(xs) / xs.length;
/** With its sign, rounded, as an option prints it. */
const signed = (x: number, dp: number) => `${x < 0 ? '−' : ''}${Math.abs(x).toFixed(dp)}`;
const names = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r[0]!);

describe('V28 return and risk of a portfolio: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V28.return-of-two-holdings-from-prices': (q) => {
        const [k, a, b, d] = [1, 2, 3, 4].map((i) => col(q, i)) as [number[], number[], number[], number[]];
        const start = k.map((x, i) => x * a[i]!);
        // Average of the two returns, weighted by the money at the start.
        return add(k.map((_, i) => (start[i]! / add(start)) * ((b[i]! - a[i]! + d[i]! / 10) / a[i]!) * 100));
      },
      'V28.steady-rate-behind-two-uneven-years': (q) => {
        const start = rs(q)[0]!;
        const minus = /returned (−)?/.exec(q.prompt.text)![1] ? [-1, 1] : [1, -1];
        const end = pc(q).slice(0, 2).reduce((v, r, i) => v * (1 + (minus[i]! * r) / 100), start);
        return (Math.sqrt(end / start) - 1) * 100;
      },
      'V28.return-needed-from-the-last-holding': (q) => {
        const m = col(q, 1);
        const r = q.prompt.tables![0]!.rows.map((x) => flat(x[2]!.replace('To be found', '0')));
        return ((pc(q)[0]! - add(m.map((x, i) => (x / add(m)) * r[i]!))) * add(m)) / m[2]!;
      },
      'V28.covariance-from-past-years': (q) => {
        const [x, y] = [col(q, 1), col(q, 2)];
        return signed(add(x.map((v, i) => (v - mean(x)) * (y[i]! - mean(y)))) / (x.length - (q.prompt.text.includes('sample') ? 1 : 0)), 1);
      },
      'V28.correlation-over-past-years': (q) => {
        const [x, y] = [col(q, 1), col(q, 2)];
        const s = (a: number[], b: number[]) => add(a.map((v, i) => v * b[i]!)) / 4 - mean(a) * mean(b);
        return signed(s(x, y) / Math.sqrt(s(x, x) * s(y, y)), 2);
      },
      'V28.risk-of-a-mixture-straight-from-the-states': (q) => {
        const [p, a, b] = [1, 2, 3].map((i) => col(q, i)) as [number[], number[], number[]];
        const w = pc(q)[0]! / 100;
        const e = (r: number[]) => add(r.map((x, i) => p[i]! * x));
        const c = (r: number[], s: number[]) => add(r.map((x, i) => p[i]! * (x - e(r)) * (s[i]! - e(s))));
        // The long way, with two variances and the covariance.
        return Math.sqrt(w * w * c(a, a) + (1 - w) ** 2 * c(b, b) + 2 * w * (1 - w) * c(a, b));
      },
      'V28.variance-of-three-equal-holdings': (q) => {
        const m = [1, 2, 3].map((i) => col(q, i));
        return (m[0]![0]! + m[1]![1]! + m[2]![2]! + 2 * (m[0]![1]! + m[0]![2]! + m[1]![2]!)) / 9;
      },
      'V28.risk-of-three-securities': (q) => {
        const [w, sd, r] = [col(q, 1), col(q, 2), col(q, 1, 1)];
        const [a, b, c] = w.map((x, i) => (x * sd[i]!) / 100) as [number, number, number];
        // First two shares as one security, then the third.
        const ab = a * a + b * b + 2 * a * b * r[0]!;
        return Math.sqrt(ab + c * c + 2 * c * (a * r[1]! + b * r[2]!));
      },
      'V28.correlation-behind-the-risk-of-three': (q) => {
        const w = col(q, 1);
        const sd = col(q, 2);
        const [ab, ac] = q.prompt.tables![1]!.rows.slice(0, 2).map((r) => flat(r[1])) as [number, number];
        const [a, b, c] = w.map((x, i) => (x * sd[i]!) / 100) as [number, number, number];
        const r = (cap(q, /shares is ([\d.]+) in/) - (a * a + b * b + c * c) - 2 * a * (b * ab + c * ac)) / (2 * b * c);
        return signed(r, 2);
      },
      'V28.part-of-one-holding-in-the-risk': (q) => {
        const w = col(q, 1).map((x) => x / 100);
        const m = [1, 2, 3].map((i) => col(q, i, 1));
        const k = names(q).findIndex((x) => q.prompt.text.includes(x));
        const total = cap(q, /portfolio is ([\d.]+)\./);
        return (100 * w[k]! * add(w.map((x, i) => x * m[k]![i]!))) / total;
      },
      'V28.addition-that-lowers-the-risk': (q) => {
        const own = pc(q)[0]!;
        const [s, r] = [col(q, 1), col(q, 2)];
        return names(q)[s.findIndex((x, i) => x * r[i]! < own)]!;
      },
      'V28.own-risk-as-a-standard-deviation': (q) => {
        const [s, r2] = pc(q) as [number, number];
        return s * Math.sqrt(1 - r2 / 100);
      },
      'V28.beta-from-ready-sums': (q) => {
        const n = cap(q, /over (\d+) years/);
        const [m, s, ms, mm] = col(q, 1) as [number, number, number, number];
        return (ms / n - (m / n) * (s / n)) / (mm / n - (m / n) ** 2);
      },
      'V28.risk-of-a-portfolio-from-betas-and-own-risks': (q) => {
        const [w, b, o] = [1, 2, 3].map((i) => col(q, i)) as [number[], number[], number[]];
        const beta = add(w.map((x, i) => (x / 100) * b[i]!));
        return Math.hypot(beta * pc(q)[0]!, ...w.map((x, i) => (x / 100) * o[i]!));
      },
      'V28.beta-after-one-share-is-exchanged': (q) => {
        const [all, move] = rs(q) as [number, number];
        const [b, o, i] = [...q.prompt.text.matchAll(/beta of (\d(?:\.\d+)?)/g)].map((x) => Number(x[1])) as [number, number, number];
        const rest = (b * all - o * move) / (all - move);
        return (rest * (all - move) + i * move) / all;
      },
      'V28.market-part-of-the-variance-of-a-portfolio': (q) => {
        const beta = add(col(q, 1).map((x, i) => (x / 100) * col(q, 2)[i]!));
        const [s, m] = pc(q) as [number, number];
        return (100 * beta * beta * m * m) / (s * s);
      },
      'V28.which-share-is-riskier-for-this-holder': (q) => {
        const [s, r] = [col(q, 1), col(q, 2)];
        const x = q.prompt.text.includes('savings') ? s : s.map((v, i) => v * r[i]!);
        return names(q)[x.indexOf(Math.max(...x))]!;
      },
    },
  });
  intermediateChecks(templates, pack);
});

const over = (id: string, seeds: number, look: (q: McqQuestion) => void) => {
  const t = templates.find((x) => x.id === id)!;
  for (let s = 1; s <= seeds; s++) look(buildQuestion(t, s).question as McqQuestion);
};

describe('V28: faults found on examination', () => {
  it('the words about a covariance fit the sums, and do not count years', () => {
    over('V28.covariance-from-past-years', 200, (q) => {
      const products = q.working!.find((w) => w.title.startsWith('Products'))!.text.split(';').map(flat);
      const total = add(products);
      expect(q.explanation).not.toMatch(/mostly/);
      expect(q.explanation.includes('on the same side')).toBe(total > 0);
      const [same, apart] = [add(products.filter((x) => x > 0)), -add(products.filter((x) => x < 0))];
      expect(same > apart).toBe(total > 0);
    });
  });
  it('a squared correlation is never offered below nil', () => {
    over('V28.correlation-over-past-years', 200, (q) => {
      const slip = q.errors.find((e) => e.mistake.startsWith('Squared'));
      const text = slip && q.options.find((o) => o.id === slip.value)?.text;
      if (text) expect(flat(text)).toBeGreaterThanOrEqual(0);
    });
  });
  it('the three correlations of a question can hold together', () => {
    let seen = 0;
    for (const t of templates) for (let s = 1; s <= 150; s++) {
      const q = buildQuestion(t, s).question as McqQuestion;
      for (const tb of q.prompt.tables ?? []) {
        if (tb.head[0] !== 'Pair' || tb.head[1] !== 'Correlation' || tb.rows.length !== 3) continue;
        const [a, b, c] = tb.rows.map((r) => (r[1] === 'Lost' ? flat(q.options.find((o) => o.id === q.answer)!.text) : flat(r[1]))) as [number, number, number];
        expect(possible([[1, a, b], [a, 1, c], [b, c, 1]])).toBe(true);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(200);
  });
  it('beta is never worked out from the own risk of a share', () => {
    const shown = templates.flatMap((t) => [1, 2, 3, 4, 5, 6, 7, 8].map((s) => JSON.stringify(buildQuestion(t, s).question))).join('');
    expect(shown).not.toMatch(/correlation × own risk/);
  });
});
