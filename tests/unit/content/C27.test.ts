import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C27.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C27';
import { answerOf, at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** The height at x of the straight line through two points. */
const onLine = (x1: number, y1: number, x2: number, y2: number, x: number) => (y1 * (x2 - x) + y2 * (x - x1)) / (x2 - x1);
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];

describe('C27 budgets and flexible budgets: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C27.find-the-key-factor': (q) => {
        const units: [string, number][] = [
          ['Sales demand', n(rowsOf(q)[0]?.[2])],
          ...(['Machine hours', 'Hours of skilled workers', 'Supply of material'] as const).map((l, i): [string, number] => [l, n(rowsOf(q)[i + 1]?.[2]) / n(rowsOf(q)[i + 1]?.[1])]),
        ];
        return units.sort((a, b) => a[1] - b[1])[0]?.[0] ?? '';
      },
      'C27.units-the-firm-can-plan-to-sell': (q) => {
        const limit = rowsOf(q).map((r) => n(r[2]) / n(r[1])).sort((a, b) => a - b)[0] ?? NaN;
        const free = limit + cap(q, /with ([\d,]+) finished/) - cap(q, /end it with ([\d,]+)\./);
        expect(cap(q, /could sell ([\d,]+)/)).toBeGreaterThan(free); // demand is not the limit
        return free;
      },
      'C27.total-cost-at-a-third-level': (q) => {
        const [low, high] = (q.prompt.tables?.[0]?.head ?? []).slice(1).map((h) => n(h)) as [number, number];
        return rowsOf(q).reduce((s, r) => s + onLine(low, n(r[1]), high, n(r[2]), pc(q)[0] ?? NaN), 0);
      },
      'C27.cost-per-unit-at-another-output': (q) => {
        const [from, to] = [cap(q, /for ([\d,]+) /), cap(q, /output of ([\d,]+) units/)];
        const [label = '', selling] = [rowsOf(q)[1]?.[0], n(rowsOf(q)[1]?.[1])];
        const fixed = n(/\((\d+)%/.exec(label)?.[1]) / 100;
        const total = to * (at(q, 'Material and wages') + selling * (1 - fixed)) + from * (selling * fixed + at(q, 'Fixed overhead'));
        return total / to;
      },
      'C27.allowance-from-costs-per-unit': (q) => {
        const [a = NaN, b = NaN] = rs(q);
        const [x, y, z] = [cap(q, /when ([\d,]+) units were/), cap(q, /when ([\d,]+) were/), cap(q, /with ([\d,]+) units\?/)];
        return onLine(x, a * x, y, b * y, z);
      },
      'C27.total-cost-of-next-year': (q) => {
        const [g = NaN, d = NaN, dep = NaN] = pc(q).map((x) => x / 100);
        const m = at(q, 'Material') * (1 + g);
        return m + m * d + at(q, 'Other variable costs') * (1 + g) + at(q, 'Fixed costs') + (rs(q)[0] ?? NaN) * dep;
      },
      'C27.wages-when-productivity-rises': (q) => {
        // Take 100 hours at ₹ 1 now: more units, fewer hours for each, a dearer hour.
        const [g = NaN, r = NaN, p = NaN] = pc(q);
        const hours = (100 * (1 + g / 100)) / (1 + p / 100);
        return (rs(q)[0] ?? NaN) * (hours / 100) * (1 + r / 100);
      },
      'C27.overhead-rate-at-another-capacity': (q) => {
        const [now = NaN, to = NaN] = pc(q);
        const [v = NaN, p = NaN, f = NaN] = rowsOf(q).map((r) => n(r[1]));
        const held = (p * n(/\((\d+)%/.exec(rowsOf(q)[1]?.[0] ?? '')?.[1])) / 100;
        const total = onLine(0, held + f, now, v + p + f, to);
        return total / ((cap(q, /works ([\d,]+) direct/) * to) / now);
      },
      'C27.profit-at-a-higher-capacity': (q) => {
        const [now = NaN, then = NaN, cut = NaN, off = NaN] = pc(q);
        const units = cap(q, /makes ([\d,]+)/);
        const more = (units / now) * then;
        const [, , , over] = rowsOf(q);
        const share = n(/\((\d+)%/.exec(over?.[0] ?? '')?.[1]) / 100;
        const o = n(over?.[1]);
        const sales = more * at(q, 'Selling price') * (1 - cut / 100);
        const costs = more * at(q, 'Material') * (1 - off / 100) + more * at(q, 'Wages') + more * o * (1 - share) + units * o * share;
        return sales - costs;
      },
      'C27.cost-against-its-allowance': (q) => {
        const [b = NaN, spent = NaN] = rs(q);
        const f = (b * (pc(q)[0] ?? NaN)) / 100;
        const gap = Math.round(onLine(0, f, cap(q, /for ([\d,]+) units/), b, cap(q, /made ([\d,]+) units/)) - spent);
        return `₹ ${Math.abs(gap).toLocaleString('en-IN')} ${gap > 0 ? 'favourable' : 'adverse'}`;
      },
      'C27.control-ratio-from-a-budget': (q) => {
        const each = cap(q, /at (\d+) standard/);
        const hours = { budget: cap(q, /was ([\d,]+) /) * each, output: cap(q, /month ([\d,]+) were/) * each, worked: cap(q, /in ([\d,]+) hours/) };
        const kind = /What was the (\w+) ratio/.exec(q.prompt.text)?.[1];
        return 100 * (kind === 'activity' ? hours.output / hours.budget : kind === 'capacity' ? hours.worked / hours.budget : hours.output / hours.worked);
      },
      'C27.hours-worked-from-the-ratios': (q) => {
        const [a = NaN, e = NaN] = pc(q);
        return (cap(q, /was ([\d,]+) hours/) * a) / e;
      },
      'C27.packages-that-get-money': (q) => {
        let money = (rs(q)[0] ?? NaN) - n(rowsOf(q)[0]?.[2]);
        const order = rowsOf(q).slice(1).map((r) => ({ name: r[0] as string, cost: n(r[2]), each: n(r[3]) / n(r[2]) })).sort((a, b) => b.each - a.each);
        const got = order.filter((p) => p.cost <= money && ((money -= p.cost), true)).map((p) => p.name).sort();
        return got.length === 1 ? `${got[0]} only` : got.join(', ').replace(/, (\w)$/, ' and $1');
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every kind of ratio, every key factor and both directions come up', () => {
    const [ratios, factors] = [new Set<string>(), new Set<string>()];
    for (let seed = 1; seed <= 200; seed++) {
      ratios.add(/What was the (\w+) ratio/.exec(build<McqQuestion>(templates, 'C27.control-ratio-from-a-budget', seed).prompt.text)?.[1] ?? '');
      factors.add(answerOf(build<McqQuestion>(templates, 'C27.find-the-key-factor', seed)));
    }
    expect([ratios.size, factors.size]).toEqual([3, 4]);
  });

  it('keyed answers on the order of budgets follow the limit that the scene names', () => {
    const rules: [RegExp, string][] = [
      [/ageing rooms are full/, 'Production budget'], [/rationed/, 'Material budget'], [/trained welders/, 'Labour budget'], [/lenders will allow/, 'Cash budget'],
      [/more than the market will take/, 'Sales budget'], [/sales budget and the plan of finished stock/, 'Production budget'], [/production budget of a furniture maker/, 'Material usage budget'], [/Every functional budget/, 'Master budget'],
    ];
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C27.which-budget-comes-first', seed);
      const rule = rules.find(([re]) => re.test(q.prompt.text));
      expect(answerOf(q), q.prompt.text).toBe(rule?.[1]);
      seen.add(q.prompt.text);
    }
    expect(seen.size).toBe(8);
  });

  it('higher productivity lowers the wages, and either supply may be the scarce one', () => {
    const scarce = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const w = build<McqQuestion>(templates, 'C27.wages-when-productivity-rises', seed);
      const [g = NaN, r = NaN] = pc(w);
      expect(n(answerOf(w))).toBeLessThan((rs(w)[0] ?? NaN) * (1 + g / 100) * (1 + r / 100));
      scarce.add(/key factor is ([a-z ]+)\./.exec(build<McqQuestion>(templates, 'C27.units-the-firm-can-plan-to-sell', seed).working[0]?.text ?? '')?.[1] ?? '');
    }
    expect([...scarce].sort()).toEqual(['machine hours', 'material']);
  });

  it('the working of ranked packages goes through them in the order of benefit per rupee', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'C27.packages-that-get-money', seed);
      const names = (s: string, re: RegExp) => [...s.matchAll(re)].map((m) => m[1]);
      const steps = q.working[2]?.text ?? '';
      expect(names(steps, /\b([PQRS]) (?:takes|needs)/g)).toEqual(names(q.working[1]?.text ?? '', /\b([PQRS]) \d/g));
      expect(names(steps, /\b([PQRS]) takes/g).sort()).toEqual(names(answerOf(q), /\b([PQRS])\b/g));
    }
  });

  it('a package needed by law is never offered as an answer', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'C27.packages-that-get-money', seed);
      expect(q.options.every((o) => !/L/.test(o.text))).toBe(true);
      expect(cellOf(q, 'L', 3)).toBe('Required by law');
    }
  });
});
