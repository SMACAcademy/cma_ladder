import { describe, expect, it } from 'vitest';
import { cellsOf, rowsOf } from '@/desk/P16/K06.kit';
import { units } from '@/desk/P16/K08';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

const [project, steps, dmaic] = units as unknown as [DeskUnit, DeskUnit, DeskUnit];
const say = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');

describe('K08 written questions', () => {
  deskSuite(units, { theory: ['K08.d3'], noAccounts: units.map((u) => u.id) });

  it('d1: either process can win, and the higher rate decides nothing', () => {
    const seen = { first: 0, second: 0, worse: 0, better: 0 };
    sweep(project, (s) => {
      const v = values(s);
      const [cost, paid, price] = [cellsOf(s, 'Cost of a defect'), cellsOf(s, 'Part of it paid to others'), cellsOf(s, 'Cost of the project, paid once')];
      const k = v.gainA! > v.gainB! ? 0 : 1;
      const pay = (n: number) => 2 * n * cost[k]! * (paid[k]! / 100) - price[k]!;
      expect(pay(v.least!)).toBeGreaterThanOrEqual(-1e-6);
      expect(pay(v.least! - 1)).toBeLessThan(0);
      expect(say(s)).toContain(`**Start with ${s.prompt.tables![0]!.head[k + 1]!.toLowerCase()}.**`);
      seen[k === 0 ? 'first' : 'second'] += 1;
      const worse = v.rateA! > v.rateB! ? 0 : 1;
      expect(say(s).includes('also has the higher rate')).toBe(worse === k);
      seen[worse === k ? 'worse' : 'better'] += 1;
    }, 150);
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(25);
  });

  it('d2: units flow from step to step, and each step is the best one at times', () => {
    const best = new Set<number>();
    let other = 0;
    sweep(steps, (s) => {
      const [counts, money] = [rowsOf(s, 0), rowsOf(s, 1)];
      counts.forEach((r, i) => { if (i > 0) expect(r[0]).toBe(counts[i - 1]![0]! - counts[i - 1]![2]!); });
      money.forEach((r, i) => { if (i > 0) expect(r[1]!).toBeGreaterThan(money[i - 1]![1]!); });
      const gains = counts.map((r, i) => (r[1]! * money[i]![0]! + r[2]! * money[i]![1]!) / 2 - money[i]![2]!);
      const k = gains.indexOf(Math.max(...gains));
      expect(values(s).gain!).toBeCloseTo(gains[k]!, 4);
      best.add(k);
      if (!say(s).includes('also has the most units')) other += 1;
    }, 150);
    expect(best.size).toBeGreaterThanOrEqual(3);
    expect(other).toBeGreaterThan(20);
  });

  it('d3: five steps in their order, three second questions, and the things of the answer stand in the case', () => {
    const asks = new Set<string>();
    const used = new Set<string>();
    const things = ['cloth', 'yard', 'client', 'clerk', 'temperature', 'filling head', 'cold room', 'machine', 'new roll', 'both presses', 'kind of paper', 'divers', 'farmers', 'medicines', 'employee', 'director', 'evenings', 'signed'];
    sweep(dmaic, (s) => {
      asks.add(/\n\(b\) (.{12})/.exec(s.prompt.text)![1]!);
      expect([...s.answer[0]!.text.matchAll(/\d\. \*\*(\w)/g)].map((m) => m[1]).join('')).toBe('DMAIC');
      expect(s.answer[1]!.text.match(/\n\d\. /g)).toHaveLength(3);
      const [q, a] = [s.prompt.text.toLowerCase(), say(s).toLowerCase()];
      for (const x of things) if (a.includes(x)) { used.add(x); expect(q, x).toContain(x); }
    }, 90);
    expect(asks.size).toBe(3);
    expect(used.size).toBeGreaterThan(14);
  });
});
