import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N09.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N09';
import { answerOf, build, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string) => Number(s.replace(/[₹%,\s]/g, ''));
const cells = (q: McqQuestion, t: number) => q.prompt.tables![t]!.rows;
const find = (q: McqQuestion, re: RegExp) => Number(re.exec(q.prompt.text)![1]);
/** A pile of 100 cards, each with a value on it: the random number is the place of the card. */
const pile = (q: McqQuestion, t: number) => cells(q, t).flatMap(([v, c]) => Array.from({ length: num(c!) }, () => num(v!)));
const run = (q: McqQuestion, t: number) => cells(q, q.prompt.tables!.length - 1)[t]!.slice(1).map((x) => pile(q, t)[Number(x)]!);
const both = (q: McqQuestion) => run(q, 0).map((x, i) => [x, run(q, 1)[i]!] as const);
const starred = (q: McqQuestion) => [...q.prompt.text.matchAll(/\*\*(\d\d)\*\*/g)].map((x) => Number(x[1])) as [number, number];
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const rule = (q: McqQuestion) => {
  const [, a, b, m] = /\((?:(\d+) × )?last number(?: \+ (\d+))?\) ÷ (\d+)/.exec(q.prompt.text)!;
  return { step: (r: number) => { const x = r * Number(a ?? 1) + Number(b ?? 0); return x - Math.floor(x / Number(m)) * Number(m); }, seed: find(q, /seed is (\d+)/) };
};
const job = (q: McqQuestion) => { const [a, d] = [find(q, /A always takes (\d+)/), find(q, /and D (\d+) days/)]; return (b: number, c: number) => Math.max(a + b + d, a + c + d); };

describe('N09 simulation: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N09.number-by-the-rule': (q) => { const { step, seed } = rule(q); return String(step(step(seed))); },
      'N09.string-that-repeats': (q) => { const { step, seed } = rule(q); let [n, r] = [1, step(seed)]; const first = r; while ((r = step(r)) !== first) n += 1; return String(n); },
      'N09.range-with-three-digits': (q) => {
        const v = /value (\d+)\?/.exec(q.prompt.text)![1];
        const rows = cells(q, 0);
        const i = rows.findIndex((r) => r[0] === v);
        const upTo = (k: number) => Math.round(total(rows.slice(0, k).map((r) => Number.parseFloat(r[1]!))) * 10);
        const three = (x: number) => String(x).padStart(3, '0');
        return `${three(upTo(i))} – ${three(upTo(i + 1) - 1)}`;
      },
      'N09.profit-of-one-week': (q) => { const [price, fixed] = rs(q) as [number, number]; const [n1, n2] = starred(q); const u = pile(q, 0)[n1]!; return u * price - u * pile(q, 1)[n2]! - fixed; },
      'N09.average-profit-of-five-weeks': (q) => { const [price, fixed] = rs(q) as [number, number]; return (total(both(q).map(([u, c]) => u * (price - c))) - 5 * fixed) / 5; },
      'N09.profit-in-the-long-run': (q) => { const [price, fixed] = rs(q) as [number, number]; const mean = (t: number) => total(pile(q, t)) / 100; return Math.round(mean(0) * price - mean(0) * mean(1) - fixed); },
      'N09.chance-from-many-runs': (q) => {
        const runs = cells(q, 0).map((r) => Number(r[1]));
        const mark = q.prompt.text.includes('loss') ? cells(q, 0).map((r) => r[0]!.startsWith('Loss')) : [false, false, false, true, true];
        return `${Math.round((1000 * total(runs.filter((_, i) => mark[i]))) / total(runs)) / 10}%`;
      },
      // In all: what came in less what was done, with the days replayed one unit at a time.
      'N09.left-over-with-carry': (q) => { const queue: number[] = []; for (const [cap, inn] of both(q)) { queue.push(...Array.from({ length: inn }, () => 1)); queue.splice(0, cap); } return queue.length; },
      'N09.spare-capacity-with-carry': (q) => { const queue: number[] = []; let free = 0; for (const [cap, inn] of both(q)) { queue.push(...Array.from({ length: inn }, () => 1)); free += cap - queue.splice(0, cap).length; } return free; },
      'N09.cheapest-booking': (q) => {
        const [day, high] = rs(q) as [number, number];
        const costs = cells(q, 0).map((r) => [num(r[0]!), total(run(q, 0).map((n) => num(r[0]!) * day + (n > num(r[0]!) ? n - num(r[0]!) : 0) * high))] as const);
        const best = [...costs].sort((a, b) => a[1] - b[1])[0]!;
        return `${best[0]} ${/(\w+) needed$/.exec(cells(q, 1)[0]![0]!)![1]} a day`;
      },
      'N09.days-of-one-project-run': (q) => { const [n1, n2] = starred(q); return job(q)(pile(q, 0)[n1]!, pile(q, 1)[n2]!); },
      'N09.chance-of-being-late': (q) => { const limit = find(q, /allows (\d+) days/); return `${20 * both(q).filter(([b, c]) => job(q)(b, c) > limit).length}%`; },
      'N09.average-penalty-of-a-project': (q) => { const limit = find(q, /allows (\d+) days/); return (rs(q)[0]! * total(both(q).map(([b, c]) => Math.max(0, job(q)(b, c) - limit)))) / 5; },
      'N09.late-receipts-in-a-run': (q) => {
        const parts = [...q.prompt.text.matchAll(/(\d+)%/g)].map((x) => Number(x[1]));
        expect(total(parts)).toBe(100);
        return total([...run(q, 0)].reverse().map((s, i) => (s * parts[i]!) / 100));
      },
      'N09.loan-after-three-months': (q) => {
        const [open, floor] = rs(q) as [number, number];
        const rate = find(q, /Interest of (\d+)%/) / 100;
        let [cash, owed] = [open, 0];
        for (const [inn, out] of both(q)) {
          cash += inn - out - owed * rate;
          const move = cash < floor ? floor - cash : -Math.min(owed, cash - floor);
          [cash, owed] = [cash + move, owed + move];
          expect(cash).toBeGreaterThanOrEqual(floor);
        }
        return owed;
      },
      'N09.runs-for-a-smaller-error': (q) => { const [big, small] = rs(q) as [number, number]; return find(q, /After (\d+) runs/) * (big / small) ** 2; },
      'N09.error-of-an-average': (q) => { const n = num(/of ([\d,]+) runs/.exec(q.prompt.text)![1]!); const e = rs(q)[1]! / Math.sqrt(n); return `₹ ${e.toLocaleString('en-IN')}`; },
    },
  });
  intermediateChecks(templates, pack);

  const many = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));

  it('each event has its own table and its own row of numbers', () => {
    for (const t of templates) {
      const q = build<McqQuestion>(templates, t.id, 5);
      const last = q.prompt.tables?.at(-1);
      if (!last || !/^Number for/.test(last.rows[0]?.[0] ?? '')) continue;
      expect(q.prompt.tables!.length - 1, t.id).toBe(last.rows.length);
      for (let k = 0; k < last.rows.length; k++) expect(pile(q, k), `${t.id} ${k}`).toHaveLength(100);
    }
  });

  it('shares of runs: whole sentences for both forms of the question', () => {
    const text = many('N09.chance-from-many-runs').map((q) => JSON.stringify(q)).join('\n');
    expect(text).not.toMatch(/(runs|lines|that) hits/);
    expect(text).toContain('end in a loss, or');
    expect(text).toContain('earn more than this mark, or');
  });

  it('cheapest booking: small, middle and large bookings all win', () => {
    const places = many('N09.cheapest-booking').map((q) => cells(q, 0).findIndex((r) => answerOf(q).startsWith(`${r[0]} `)));
    for (const p of [0, 1, 2]) expect(places.filter((x) => x === p).length, `place ${p}`).toBeGreaterThan(15);
  });

  it('projects: B and C both decide the end in many runs', () => {
    const runs = many('N09.average-penalty-of-a-project').flatMap((q) => both(q));
    expect(runs.filter(([b, c]) => b > c).length / runs.length).toBeGreaterThan(0.3);
    expect(runs.filter(([b, c]) => c > b).length / runs.length).toBeGreaterThan(0.3);
  });
});
