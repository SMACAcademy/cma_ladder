import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T19';
import type { DeskSheet } from '@/desk/types';
import { bestPlan } from '@/engine/operations/balancing';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['T19.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string) => Number(s.replace('−', '-').replace(/[₹,%*\s]/g, ''));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const read = (s: DeskSheet, re: RegExp) => plain(re.exec(s.prompt.text)![1]!);
const tables = (s: DeskSheet) => s.answer.flatMap((p) => p.tables ?? []);
interface Task { id: string; time: number; after: string[] }
const tasksOf = (s: DeskSheet): Task[] => s.prompt.tables![0]!.rows.map((r) => ({ id: r[0]!, time: Number(r[1]), after: r[2] === '–' ? [] : r[2]!.split(', ') }));
const cycleOf = (s: DeskSheet) => (read(s, /shift of (\d+) hours/) * 3600 - read(s, /still for (\d+) minutes/) * 60) / read(s, /line for ([\d,]+) /);
const followers = (list: Task[], id: string): Set<string> => new Set(list.filter((t) => t.after.includes(id)).flatMap((t) => [t.id, ...followers(list, t.id)]));

/** A printed plan: order kept, no station too full, figures added up, and each choice the best one by `score`. */
function checkPlan(s: DeskSheet, t: number, score?: (x: Task) => number): number {
  const list = tasksOf(s);
  const cycle = cycleOf(s);
  const rows = tables(s)[t]!.rows.slice(0, -1);
  const done: string[] = [];
  const free = (room: number) => list.filter((x) => !done.includes(x.id) && x.time <= room && x.after.every((a) => done.includes(a)));
  rows.forEach((r) => {
    let room = cycle;
    for (const part of r[1]!.split(' + ')) {
      const [, id, time] = /^([A-J]) \((\d+)\)$/.exec(part)!;
      const choice = free(room);
      const me = choice.find((x) => x.id === id)!;
      expect(me.time).toBe(Number(time));
      if (score) for (const x of choice) expect(score(x)).toBeLessThanOrEqual(score(me));
      done.push(id!);
      room -= me.time;
    }
    if (score) expect(free(room)).toEqual([]);
    expect([Number(r[2]), Number(r[3])]).toEqual([cycle - room, room]);
  });
  expect(done.sort()).toEqual(list.map((x) => x.id));
  expect(tables(s)[t]!.rows.at(-1)!.slice(2).map(plain)).toEqual([add(list.map((x) => x.time)), rows.length * cycle - add(list.map((x) => x.time))]);
  return rows.length;
}

describe('worked by hand from the printed figures', () => {
  it('boxes for goods, seconds and stations do not carry the label “units” on the screen', () => {
    for (const u of units) sweep(u, (s) => { for (const c of s.checkpoints) expect(c.unit, `${u.id} ${c.id}`).not.toBe('units'); });
  });

  it('plan: follows the rule step by step, and the last part is right about fewer stations', () => {
    const ends = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const n = checkPlan(s, 0, (x) => x.time);
      const content = add(tasksOf(s).map((x) => x.time));
      expect([c.sec, c.work, c.n, c.idle]).toEqual([cycleOf(s), content, n, n * cycleOf(s) - content]);
      expect(c.lost).toBeCloseTo((c.idle! * read(s, /line for ([\d,]+) /) * read(s, /at (₹ [\d,]+) an hour/)) / 3600, 6);
      // The hours of idle time are printed exactly enough to give the wages again.
      const hours = Number(/÷ 3,600 = (?:about )?([\d.]+) hours/.exec(s.answer.find((p) => p.text.includes('Idle time in a day'))!.text)![1]);
      expect(Math.abs(hours - (c.idle! * read(s, /line for ([\d,]+) /)) / 3600)).toBeLessThan(0.0051);
      const fewer = s.answer.at(-1)!.text.includes('\nYes.');
      const least = bestPlan(tasksOf(s), cycleOf(s)).length;
      expect(least < n).toBe(fewer);
      if (fewer) expect(checkPlan(s, 1)).toBe(least);
      ends.add(fewer);
    });
    expect(ends.size).toBe(2);
  });

  it('two ways: output follows the slowest station, and each plan wins at times', () => {
    const wins = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const loads = s.prompt.tables![0]!.rows.map((r) => Number(r[1]));
      const m = /task of (\d+) seconds moves from station (\d) to station (\d)/.exec(s.prompt.text)!.map(Number);
      const after = loads.map((x, i) => x - (i + 1 === m[2] ? m[1]! : 0) + (i + 1 === m[3] ? m[1]! : 0));
      const top = Math.max(...loads);
      expect(loads.indexOf(top) + 1).toBe(m[2]);
      expect(loads.filter((x) => x === top)).toHaveLength(1);
      const helped = loads.map((x) => (x === top ? x / 2 : x));
      expect([c.out0, c.out1, c.out2]).toEqual([28_800 / top, 28_800 / Math.max(...after), 28_800 / Math.max(...helped)]);
      const [gain, rent, pay] = [read(s, /contribution of (₹ [\d,]+)/), read(s, /rented for (₹ [\d,]+)/), read(s, /at (₹ [\d,]+) an hour/)];
      expect([c.gain1, c.gain2]).toEqual([(c.out1! - c.out0!) * gain - rent, (c.out2! - c.out0!) * gain - 8 * pay]);
      const best = c.gain1! > c.gain2! ? 'Plan 1' : 'Plan 2';
      expect(s.answer[3]!.text).toContain(`**${best}** is better by`);
      expect(s.answer.at(-1)!.text).toContain(`needs only ${Math.min(...loads)} seconds`);
      wins.add(best);
    });
    expect(wins.size).toBe(2);
  });

  it('two rules: each plan follows its rule, and either rule may win', () => {
    const wins = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const list = tasksOf(s);
      for (const r of tables(s)[0]!.rows) expect(Number(r[3])).toBe(followers(list, r[0]!).size);
      const n1 = checkPlan(s, 1, (x) => x.time);
      const n2 = checkPlan(s, 2, (x) => 1000 * followers(list, x.id).size + x.time);
      const day = read(s, /shift of (\d+) hours/) * read(s, /at (₹ [\d,]+) an hour/);
      expect([c.sec, c.n1, c.w1, c.n2, c.w2]).toEqual([cycleOf(s), n1, n1 * day, n2, n2 * day]);
      const best = n1 < n2 ? 'rule 1' : 'rule 2';
      const end = s.answer.at(-1)!.text;
      expect(end).toContain(`Here ${best} saves`);
      const least = bestPlan(list, cycleOf(s)).length;
      if (end.includes('stations exists')) expect(least).toBeLessThan(Math.min(n1, n2));
      else expect(least).toBe(Math.min(n1, n2));
      wins.add(best);
    });
    expect(wins.size).toBe(2);
  });

  it('theory: every second question comes up', () => {
    const asks = new Set<string>();
    sweep(unit(4), (s) => asks.add(s.prompt.text.split('\n').at(-1)!.slice(0, 20)));
    expect(asks.size).toBe(3);
  });
});
