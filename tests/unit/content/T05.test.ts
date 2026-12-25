import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T05.pack';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/T/T05';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, c = 1) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));
const total = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Stocks at the end of each period, one after the other. */
const walk = (make: number[], need: number[], open: number) => {
  let s = open;
  return need.map((d, i) => (s = s + make[i]! - d));
};
const steps = (xs: number[], up: number, down: number) => xs.slice(1).reduce((t, x, i) => t + (x > xs[i]! ? (x - xs[i]!) * up : (xs[i]! - x) * down), 0);
const four = (x: number) => [x, x, x, x];

describe('T05 aggregate planning: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T05.level-output': (q) => {
        const [open, close] = [cap(q, /starts with ([\d,]+)/), cap(q, /end with ([\d,]+)/)];
        // Try all rates in steps of a quarter unit until the year ends as wanted.
        const r = Array.from({ length: 16_000 }, (_, i) => i / 4).find((x) => walk(four(x), col(q), open).at(-1) === close);
        return r!;
      },
      'T05.stock-under-level-output': (q) => walk(four(cap(q, /makes ([\d,]+) [a-z]/)), col(q), cap(q, /starts with ([\d,]+)/))[cap(q, /end of Q(\d)/) - 1]!,
      'T05.opening-stock-for-level-output': (q) => {
        const r = cap(q, /rate of ([\d,]+) units/);
        let open = 0;
        while (Math.min(...walk(four(r), col(q), open)) < 0) open += 25;
        return open;
      },
      'T05.holding-cost-of-level-output': (q) => total(walk(four(cap(q, /makes ([\d,]+) [a-z]/)), col(q), 0)) * rs(q)[0]!,
      'T05.workers-for-a-month': (q) => {
        const each = cap(q, /has (\d+) working days/) * cap(q, /days of (\d+) hours/);
        let w = 0;
        while (w * each < cap(q, /make ([\d,]+) [a-z]/) * cap(q, /takes (\d+) hours/)) w++;
        return w;
      },
      'T05.cost-of-following-demand': (q) => steps([cap(q, /this year, ([\d,]+) units/), ...col(q)], rs(q)[0]!, rs(q)[1]!),
      'T05.cost-of-hiring-and-lay-off': (q) => steps([cap(q, /has (\d+) workers/), ...col(q).map((x) => x / cap(q, /makes (\d+) [a-z]/))], rs(q)[0]!, rs(q)[1]!),
      'T05.cheapest-way-to-fill-a-gap': (q) => {
        const need = cap(q, /needs ([\d,]+) [a-z]/) - cap(q, /it can make ([\d,]+)\./);
        // All splits between the two sources.
        const [o, s] = [rs(q)[0]!, rs(q)[1]!];
        return Math.min(...Array.from({ length: cap(q, /up to ([\d,]+) more/) / 50 + 1 }, (_, i) => i * 50).filter((x) => x <= need).map((x) => x * o + (need - x) * s));
      },
      'T05.steady-floor-and-subcontractor': (q) => {
        const d = col(q);
        const low = Math.min(...d);
        return (cap(q, /made ([\d,]+) units a quarter/) - low) * rs(q)[0]! + total(d.map((x) => x - low)) * rs(q)[1]!;
      },
      'T05.level-or-follow': (q) => {
        const [up, down, hold] = rs(q);
        const [r, before] = [cap(q, /rate of ([\d,]+) units/), cap(q, /made ([\d,]+) units a quarter/)];
        const lev = steps([before, ...four(r)], up!, down!) + total(walk(four(r), col(q), 0)) * hold!;
        const fol = steps([before, ...col(q)], up!, down!);
        return `${lev < fol ? 'Level output' : 'Following demand'}, by ₹ ${Math.abs(lev - fol).toLocaleString('en-IN')}`;
      },
      'T05.output-of-a-working-day': (q) => total(col(q, 2)) / total(col(q, 1)),
      'T05.stock-with-working-days': (q) => walk(col(q, 1).map((d) => d * cap(q, /makes (\d+) [a-z]/)), col(q, 2), cap(q, /October, ([\d,]+) units/))[1]!,
      'T05.level-output-with-waiting-customers': (q) => {
        const [h, w] = rs(q);
        return total(walk(four(cap(q, /makes ([\d,]+) [a-z]/)), col(q), 0).map((s) => (s > 0 ? s * h! : -s * w!)));
      },
    },
  });

  it('level output and following demand both win often', () => {
    let level = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'T05.level-or-follow', seed);
      if (q.options.find((o) => o.id === q.answer)!.text.startsWith('Level')) level++;
    }
    expect(level).toBeGreaterThan(40);
    expect(level).toBeLessThan(160);
  });

  it('a plan with one way is called pure, also when a subcontractor is that way', () => {
    const facts: string[] = [];
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<TfQuestion>(templates, 'T05.tf-pure-and-mixed', seed);
      facts.push(`${q.prompt.text} ${q.answer}`);
      expect(q.prompt.text).not.toMatch(/bought units on top/);
    }
    expect(facts.some((x) => /some stock and some bought units is a mixed plan.* true/s.test(x))).toBe(true);
    expect(facts.some((x) => /some stock and some bought units is a pure plan.* false/s.test(x))).toBe(true);
    const q = build<McqQuestion>(templates, 'T05.steady-floor-and-subcontractor', 1);
    expect(q.prompt.text).not.toMatch(/mix/);
    const cards = pack.cards.map((c) => JSON.stringify(c)).join('\n');
    expect(cards).toMatch(/stock alone, changes of staff alone, overtime alone or a subcontractor alone/);
  });

  it('level or follow: each wrong option names the step that was left out', () => {
    for (let seed = 1; seed <= 100; seed++) expect(JSON.stringify(build<McqQuestion>(templates, 'T05.level-or-follow', seed))).not.toMatch(/Did not carry all costs/);
  });

  it('level output in the stock questions meets the demand of the year', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = build<McqQuestion>(templates, 'T05.holding-cost-of-level-output', seed);
      expect(cap(q, /makes ([\d,]+) [a-z]/) * 4).toBe(total(col(q)));
    }
  });

  intermediateChecks(templates, pack);
});
