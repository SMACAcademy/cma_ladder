import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N10';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });

const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace(/[₹%,*\s]/g, '').replace('−', '-'));
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
const answerTable = (s: DeskSheet, head: string) => s.answer.flatMap((p) => p.tables ?? []).find((t) => t.head.includes(head))!;
interface Node { id: string; time: number; after: string[] }
const split = (x: string) => (x === 'None' ? [] : x.split(', '));
/** The longest chain by trying every one of them, after changes of single times. */
function longest(jobs: readonly Node[], change: Record<string, number> = {}): number {
  let best = 0;
  const grow = (j: Node, so: number): void => {
    const now = so + j.time + (change[j.id] ?? 0);
    best = Math.max(best, now);
    jobs.filter((k) => k.after.includes(j.id)).forEach((k) => grow(k, now));
  };
  jobs.filter((j) => j.after.length === 0).forEach((j) => grow(j, 0));
  return best;
}
const gainOf = (cell: string) => (cell.startsWith('(') ? -num(cell.replace(/[()]/g, '')) : cell === 'Nil' ? 0 : num(cell));

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, and one day is a day', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
      expect(JSON.stringify(s)).not.toMatch(/\b1 days\b/);
    });
  });

  it('offers: the answer keeps the conditions, its floats fit together, and the best of four choices is advised', () => {
    const picks = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const times = new Map(s.prompt.tables![0]!.rows.map(([id, t]) => [id!, Number(t)]));
      const jobs: Node[] = answerTable(s, 'Comes right after').rows.map(([id, list]) => ({ id: id!, time: times.get(id!)!, after: split(list!) }));
      // Every pair of the list stands in a sentence of the question, and no other.
      const said = [...s.prompt.text.matchAll(/- ([^.]+) must be finished before ([^.]+) can start/g)].flatMap((m) => m[1]!.match(/[A-Z]/g)!.flatMap((a) => m[2]!.match(/[A-Z]/g)!.map((b) => `${a}${b}`)));
      expect(jobs.flatMap((j) => j.after.map((a) => `${a}${j.id}`)).sort()).toEqual(said.sort());
      expect(c.end).toBe(longest(jobs));
      for (const r of answerTable(s, 'Interfering').rows) {
        const [total, free, indep, inter] = r.slice(3).map(Number) as [number, number, number, number];
        expect(longest(jobs, { [r[0]!]: total })).toBe(c.end);
        expect(longest(jobs, { [r[0]!]: total + 1 })).toBe(c.end! + 1);
        expect(free + inter).toBe(total);
        expect(indep).toBeLessThanOrEqual(free);
      }
      const [x, y] = [...s.prompt.text.matchAll(/one for \*\*(\w)\*\* would/g)].map((m) => m[1]!) as [string, string];
      const [dx, dy] = [...s.prompt.text.matchAll(/may take (\d+) days? longer/g)].map((m) => Number(m[1])) as [number, number];
      const [sx, sy] = [...s.prompt.text.matchAll(/would take ₹ ([\d,]+) less/g)].map((m) => num(m[1]!)) as [number, number];
      const p = num(/after that costs ₹ ([\d,]+)/.exec(s.prompt.text)![1]!);
      const net = [[dx, 0, sx], [0, dy, sy], [dx, dy, sx + sy]].map(([a, b, g]) => g! - p * (longest(jobs, { [x]: a!, [y]: b! }) - c.end!));
      expect(answerTable(s, 'Gain').rows.map((r) => gainOf(r[4]!.replace(/\*/g, '')))).toEqual(net);
      const best = Math.max(0, ...net);
      const alone = [longest(jobs, { [x]: dx }) - c.end!, longest(jobs, { [y]: dy }) - c.end!];
      const late = alone.findIndex((d) => d > 0);
      expect(all(s)).toContain(late < 0 ? 'By itself, each offer fits into it.' : `By itself, the offer for ${[x, y][late]} makes the project 1 day late. The offer for ${[y, x][late]} alone does not move the end.`);
      expect(/The project is then 1 day late\. The saving/.test(all(s))).toBe(late >= 0 && net.indexOf(best) === late);
      // Independent float of the activity asked about, from the latest ends of the work before it.
      const start = (id: string): number => Math.max(0, ...jobs.find((j) => j.id === id)!.after.map((p) => start(p) + times.get(p)!));
      const lastEnd = (id: string): number => Math.min(c.end!, ...jobs.filter((j) => j.after.includes(id)).map((j) => lastEnd(j.id) - j.time));
      const next = Math.min(c.end!, ...jobs.filter((j) => j.after.includes(x)).map((j) => start(j.id)));
      expect(Number(answerTable(s, 'Interfering').rows.find((r) => r[0] === x)![5])).toBe(Math.max(0, next - Math.max(0, ...jobs.find((j) => j.id === x)!.after.map(lastEnd)) - times.get(x)!));
      expect(best).toBeGreaterThan(0);
      const pick = [`the offer for ${x}`, `the offer for ${y}`, 'both offers'][net.indexOf(best)]!;
      expect(all(s)).toContain(`should take **${pick}**`);
      picks.add(net.indexOf(best).toString());
    });
    expect(picks.size).toBe(3);
  });

  it('review: the pace gives the end, the old path is not the longest any more, and the cheapest of four choices is advised', () => {
    const picks: string[] = [];
    sweep(unit(2), (s) => {
      const c = values(s);
      const day = num(/end of day (\d+)/.exec(s.prompt.text)![1]!);
      const date = num(/client allows (\d+)/.exec(s.prompt.text)![1]!);
      const p = num(/penalty of ₹ ([\d,]+)/.exec(s.prompt.text)![1]!);
      const jobs: Node[] = s.prompt.tables![0]!.rows.map(([id, list, t, state]) => {
        const m = /(\d+)% done in (\d+)/.exec(state!);
        // Total time at this pace, less the days spent.
        return { id: id!, after: split(list!), time: state === 'Finished' ? 0 : m ? Math.round((100 / Number(m[1])) * Number(m[2]) - Number(m[2])) : Number(t) };
      });
      expect(c.end).toBe(day + longest(jobs));
      const z = /more people to \*\*(\w)\*\*/.exec(s.prompt.text)![1]!;
      expect(longest(jobs, { [z]: -1 })).toBe(longest(jobs));
      const offers = [...s.prompt.text.matchAll(/would do \*\*(\w)\*\* in (\d+) days? less, for ₹ ([\d,]+)\./g)].map((m) => ({ id: m[1]!, d: Number(m[2]), a: num(m[3]!) }));
      const cost = (xs: typeof offers) => xs.reduce((a, o) => a + o.a, 0) + p * Math.max(0, day + longest(jobs, Object.fromEntries(xs.map((o) => [o.id, -o.d]))) - date);
      const four = [cost([]), cost([offers[0]!]), cost([offers[1]!]), cost(offers)];
      expect(answerTable(s, 'Offers taken').rows.map((r) => num(r[4]!))).toEqual(four);
      const k = four.indexOf(Math.min(...four));
      const act = ['take neither offer', `take only the offer for ${offers[0]!.id}`, `take only the offer for ${offers[1]!.id}`, 'take both offers'][k]!;
      expect(all(s)).toContain(`**${act}**`);
      expect(c.least).toBe(four[k]);
      picks.push(String(k));
    });
    expect(new Set(picks).size).toBe(4);
    expect(Math.max(...[...new Set(picks)].map((k) => picks.filter((x) => x === k).length)) / picks.length).toBeLessThan(0.5);
  });

  it('crane: every order played day by day, never two at the machine, and the cheapest way advised', () => {
    const picks: string[] = [];
    sweep(unit(3), (s) => {
      const c = values(s);
      const jobs: Node[] = s.prompt.tables![0]!.rows.map(([id, list, t]) => ({ id: id!, time: Number(t), after: split(list!) }));
      const table = answerTable(s, 'Longest path').rows;
      for (const [order, path, days] of table) {
        const ids = order!.split(', then ');
        const bound = jobs.map((j) => (ids.indexOf(j.id) > 0 ? { ...j, after: [...j.after, ids[ids.indexOf(j.id) - 1]!] } : j));
        expect(longest(bound)).toBe(num(days!));
        expect(path!.split(' – ').reduce((a, id) => a + jobs.find((j) => j.id === id)!.time, 0)).toBe(num(days!));
      }
      expect(c.one).toBe(Math.min(...table.map((r) => num(r[2]!))));
      // Orders that are missing would make work wait for itself.
      const trio = table[0]![0]!.split(', then ');
      const earlier = (a: string, b: string): boolean => jobs.find((j) => j.id === b)!.after.some((q) => q === a || earlier(a, q));
      const allowed = trio.flatMap((a) => trio.flatMap((b) => trio.map((d) => [a, b, d]))).filter((o) => new Set(o).size === 3 && !earlier(o[1]!, o[0]!) && !earlier(o[2]!, o[0]!) && !earlier(o[2]!, o[1]!));
      expect(table).toHaveLength(allowed.length);
      const totals = answerTable(s, 'Way').rows.map((r) => num(r[4]!));
      expect(totals).toEqual([c.pen, num(/hired for ₹ ([\d,]+)/.exec(s.prompt.text)![1]!), c.third]);
      const k = totals.indexOf(Math.min(...totals));
      if (k === 2) expect(/the client must be told now/.test(all(s))).toBe(c.hand! > num(/client allows (\d+)/.exec(s.prompt.text)![1]!));
      expect(all(s)).toMatch([/should \*\*work with one/, /should \*\*hire the second/, /should \*\*do \w /][k]!);
      picks.push(String(k));
    });
    expect(new Set(picks).size).toBe(3);
  });

  it('people: both charts added up again, no plan that ends in time needs fewer, and both answers come up', () => {
    const picks: boolean[] = [];
    sweep(unit(4), (s) => {
      const c = values(s);
      const [a, b] = s.answer.flatMap((p) => p.tables ?? []).map((t) => t.rows.map((r) => { const d = r[0]!.match(/\d+/g)!.map(Number); return { from: d[0]!, to: d.at(-1)!, need: num(r[2]!), sum: r[1]!.match(/\d+/g)!.map(Number).reduce((x, y) => x + y, 0) }; })) as [{ from: number; to: number; need: number; sum: number }[], { from: number; to: number; need: number; sum: number }[]];
      for (const chart of [a, b]) {
        chart.forEach((r, i) => { expect(r.need).toBe(r.sum); expect(r.from).toBe(i === 0 ? 1 : chart[i - 1]!.to + 1); });
        expect(chart.reduce((x, r) => x + (r.to - r.from + 1) * r.need, 0)).toBe(c.work);
      }
      const low = num(/more than (\d+) workers/.exec(s.prompt.text)![1]!);
      expect([Math.max(...a.map((r) => r.need)), Math.max(...b.map((r) => r.need))]).toEqual([c.peak, low]);
      expect(a.at(-1)!.to).toBe(b.at(-1)!.to);
      expect(a.reduce((x, r) => x + (r.to - r.from + 1) * Math.max(0, r.need - low), 0)).toBe(c.extra);
      const move = c.cost! > c.risk!;
      picks.push(move);
      expect(all(s)).toContain(move ? 'take the planner’s plan' : 'start all work early and pay the helpers');
    });
    const share = picks.filter(Boolean).length / picks.length;
    expect(share).toBeGreaterThan(0.25);
    expect(share).toBeLessThan(0.75);
  });
});
