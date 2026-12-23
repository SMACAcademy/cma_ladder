import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/C/C11.pack';
import { templates } from '@/generators/C/C11';
import { answerOf, at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const head = (q: McqQuestion) => q.prompt.tables?.[0]?.head ?? [];
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const num = (s: string | undefined) => (s === '—' ? 0 : n(s));

/** The table of percentages as a solved pair of equations (Cramer's rule), and the column asked about. */
function solve(q: McqQuestion) {
  const [own = [], s = [], t = []] = rows(q).map((r) => r.slice(1).map(num));
  const [a, b] = [(t[2] ?? 0) / 100, (s[3] ?? 0) / 100];
  expect((s[0] ?? 0) + (s[1] ?? 0) + (s[3] ?? 0)).toBe(100);
  expect((t[0] ?? 0) + (t[1] ?? 0) + (t[2] ?? 0)).toBe(100);
  const det = 1 - a * b;
  const x = ((own[2] ?? 0) + a * (own[3] ?? 0)) / det;
  const y = ((own[3] ?? 0) + b * (own[2] ?? 0)) / det;
  const col = head(q).slice(1).findIndex((h) => new RegExp(`overhead of ${h} after`).test(q.prompt.text));
  return { own, s, t, x, y, col };
}

describe('C11 direct expenses and sharing overheads: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C11.direct-expenses-of-a-product': (q) => {
        const v = rows(q).map((r) => n(r[1]));
        const [units = NaN, rate = NaN, hire = NaN, design = NaN, grant = NaN] = v;
        return units * rate + (hire - grant) + design;
      },
      'C11.know-how-for-the-year': (q) => ((rs(q)[0] ?? NaN) * cap(q, /first year it made ([\d,]+)/)) / cap(q, /to make ([\d,]+) valves/),
      'C11.which-basis-was-used': (q) => {
        const charged = rs(q).slice(1);
        const total = charged.reduce((a, b) => a + b, 0);
        expect(total).toBe(rs(q)[0]);
        const fits = rows(q).filter((r) => {
          const xs = r.slice(1).map(n);
          const all = xs.reduce((a, b) => a + b, 0);
          return xs.every((v, i) => Math.abs((v / all) * total - (charged[i] ?? NaN)) < 1e-6);
        });
        expect(fits).toHaveLength(1);
        return fits[0]?.[0] ?? '';
      },
      'C11.power-by-horse-power-hours': (q) => {
        const work = rows(q).map((r) => [r[0], n(r[1]) * n(r[2])] as const);
        const own = work.find((r) => q.prompt.text.endsWith(`charge to ${r[0]}?`))?.[1] ?? NaN;
        return own * ((rs(q)[0] ?? NaN) / work.reduce((s, r) => s + r[1], 0));
      },
      'C11.primary-total-of-a-department': (q) => {
        const [own = [], area = [], staff = [], plant = []] = rows(q).map((r) => r.slice(1).map(n));
        const col = head(q).slice(1).findIndex((h) => new RegExp(`overhead of ${h} after`).test(q.prompt.text));
        const part = (xs: number[]) => (xs[col] ?? NaN) / xs.reduce((a, b) => a + b, 0);
        const [rent = NaN, welfare = NaN, dep = NaN] = rs(q);
        return (own[col] ?? NaN) + rent * part(area) + welfare * part(staff) + dep * part(plant);
      },
      'C11.direct-method-share': (q) => {
        const [x = NaN, y = NaN, z = NaN] = pc(q);
        expect(x + y + z).toBe(100);
        return (((rs(q)[0] ?? NaN) / (100 - z)) * x);
      },
      'C11.step-method-second-department': (q) => {
        const [canteen = NaN, repairs = NaN] = rs(q);
        const served = rows(q).slice(0, 3).map((r) => n(r[1]));
        return repairs + (canteen / served.reduce((a, b) => a + b, 0)) * at(q, 'Repairs');
      },
      'C11.step-method-production-total': (q) => {
        const { own, s, t, col } = solve(q);
        const names = head(q).slice(1);
        expect(q.prompt.text).toContain(`closing ${names[2]} first`);
        const held = (own[3] ?? 0) + ((own[2] ?? 0) * (s[3] ?? 0)) / 100;
        return (own[col] ?? NaN) + ((own[2] ?? 0) * (s[col] ?? 0)) / 100 + (held * (t[col] ?? 0)) / (100 - (t[2] ?? 0));
      },
      'C11.full-cost-by-equations': (q) => {
        const [own = NaN, other = NaN] = rs(q);
        const [b = NaN, a = NaN] = pc(q);
        return (own + (a * other) / 100) / (1 - (a * b) / 10_000);
      },
      'C11.production-total-by-equations': (q) => {
        const { own, s, t, x, y, col } = solve(q);
        const both = [0, 1].map((c) => (own[c] ?? 0) + (x * (s[c] ?? 0)) / 100 + (y * (t[c] ?? 0)) / 100);
        // Nothing is lost on the way.
        expect((both[0] ?? 0) + (both[1] ?? 0)).toBeCloseTo(own.reduce((a, b) => a + b, 0), 4);
        return both[col] ?? NaN;
      },
      'C11.amount-that-comes-back': (q) => {
        const [own = NaN, other = NaN] = rs(q);
        const [b = NaN, a = NaN] = pc(q);
        return (other + own * (b / 100)) * (a / 100);
      },
      'C11.own-cost-from-full-cost': (q) => {
        const [x = NaN, other = NaN] = rs(q);
        const [b = NaN, a = NaN] = pc(q);
        return x - (a / 100) * (other + (b / 100) * x);
      },
    },
  });
  levelSuite(templates, pack);

  it('the two principles are put as those of CAS 3, since other texts also list ability to pay', () => {
    for (const id of ['C11.true-principles-of-sharing', 'C11.tf-primary-distribution', 'C11.three-statements-distribution']) {
      for (let seed = 1; seed <= 300; seed++) {
        const text = JSON.stringify(build(templates, id, seed));
        for (const [line] of text.matchAll(/[^".]*(?:ability of|to pay)[^".]*/g)) expect(line, `${id} ${seed}`).toContain('CAS 3');
      }
    }
  });

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const cas = build<McqQuestion>(templates, 'C11.how-cas-10-treats-it', seed);
      const text = cas.prompt.text;
      if (/Damages|Interest|flood|assumed/.test(text)) expect(answerOf(cas), text).toBe('Leave it out');
      if (/grant|recovered|Trade discount/.test(text)) expect(answerOf(cas), text).toBe('Deduct it');
      if (/one-time|lump sum|good for about/.test(text)) expect(answerOf(cas), text).toBe('Spread it over output');
      const basis = build<McqQuestion>(templates, 'C11.basis-for-an-expense', seed);
      if (/Rent|building/.test(basis.prompt.text)) expect(answerOf(basis), basis.prompt.text).toBe('Floor area');
      const kind = build<McqQuestion>(templates, 'C11.kind-of-expense', seed);
      if (/\b(one|single|only for one)\b (?!of)/.test(kind.prompt.text.split('\n')[0] ?? '')) expect(answerOf(kind), kind.prompt.text).toMatch(/^(Direct expense of the job or product|Production overhead)$/);
      expect(cellOf(kind, 'x')).toBeUndefined();
    }
  });
});
