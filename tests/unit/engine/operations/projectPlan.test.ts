import { describe, expect, it } from 'vitest';
import { dailyNeed, eventTimes, jobPaths, pathTime, schedule, toJobs, type Arrow, type Job } from '@/engine/operations/network';
import { endFrom, fewestDummies, fourFloats, lowestPeak, machineOrders, plansWithin, whatIsLeft, type Task } from '@/engine/operations/projectPlan';
import { makeRng } from '@/generators/rng';

const job = (id: string, time: number, after = ''): Job => ({ id, time, after: after === '' ? [] : after.split('') });
const longest = (jobs: readonly Job[]) => Math.max(...jobPaths(jobs).map((p) => pathTime(jobs, p)));

describe('the fewest dummies', () => {
  it('known cases', () => {
    // Nothing shared in part: no dummy. Twins: one. Shared in part: one. Two conditions that overlap: two.
    expect(fewestDummies([job('A', 1), job('B', 1, 'A'), job('C', 1, 'A'), job('D', 1, 'B')])).toBe(0);
    expect(fewestDummies([job('A', 1), job('B', 1, 'A'), job('C', 1, 'A'), job('D', 1, 'BC')])).toBe(1);
    expect(fewestDummies([job('A', 1), job('B', 1), job('C', 1, 'A'), job('D', 1, 'AB')])).toBe(1);
    expect(fewestDummies([job('A', 1), job('B', 1), job('C', 1, 'A'), job('D', 1, 'B'), job('E', 1, 'AB')])).toBe(2);
    expect(fewestDummies([job('A', 1), job('B', 1)])).toBe(1);
    // A and B are always wanted together, so they may end at one event: two dummies and not four.
    expect(fewestDummies([job('S', 1), job('T', 1), job('A', 1, 'S'), job('B', 1, 'T'), job('C', 1), job('F', 1), job('D', 1, 'ABC'), job('E', 1, 'ABF')])).toBe(2);
  });
});

describe('four floats', () => {
  it('hang together through the slack of the events', () => {
    const rng = makeRng('floats');
    for (let k = 0; k < 200; k++) {
      const arrows: Arrow[] = ([[1, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [4, 6], [5, 6]] as const).map(([from, to], i) => ({ id: `${i}`, from, to, time: i === 2 ? 0 : rng.int(1, 12), ...(i === 2 ? { dummy: true } : {}) }));
      const at = new Map(eventTimes(arrows).map((e) => [e.event, e]));
      fourFloats(arrows).forEach((f, i) => {
        const a = arrows[i]!;
        expect(f.total - f.head).toBe(f.free);
        expect(f.interfering).toBe(f.head);
        expect(f.independent).toBe(Math.max(0, f.free - f.tail));
        expect(f.total).toBe(at.get(a.to)!.latest - at.get(a.from)!.earliest - a.time);
      });
    }
  });
});

describe('a project that is half done', () => {
  const plan = [job('A', 4), job('B', 6), job('C', 5, 'A'), job('D', 3, 'AB'), job('E', 4, 'C'), job('F', 6, 'D')];
  it('counts from today along the longest way through what is left', () => {
    const left = whatIsLeft(plan, ['A', 'B'], { C: 4 });
    expect(left.map((j) => [j.id, j.time, j.after.join('')])).toEqual([['C', 4, ''], ['D', 3, ''], ['E', 4, 'C'], ['F', 6, 'D']]);
    expect(endFrom(7, left)).toBe(7 + 9);
    expect(endFrom(7, left)).toBe(7 + longest(left));
    expect(() => whatIsLeft(plan, ['A'], { D: 2 })).toThrow(/cannot have begun/);
  });
});

describe('one machine', () => {
  it('tries every order and leaves out those against the network', () => {
    const plan = [job('A', 4), job('B', 6), job('C', 5, 'A'), job('D', 3, 'B'), job('E', 4, 'C'), job('F', 6, 'D')];
    // C from 4 to 9, then D to 12 and F to 18. Or D from 6 to 9, then C to 14 and E to 18.
    expect(machineOrders(plan, ['C', 'D'])).toEqual([{ order: ['C', 'D'], duration: 18 }, { order: ['D', 'C'], duration: 18 }]);
    expect(machineOrders(plan, ['A', 'C'])).toEqual([{ order: ['A', 'C'], duration: schedule(plan).duration }]);
    expect(machineOrders(plan, ['A', 'B', 'F']).every((x) => x.duration >= schedule(plan).duration)).toBe(true);
  });
});

describe('people', () => {
  it('every plan keeps the network and the end, and the lowest peak is the lowest of all', () => {
    const tasks: Task[] = [{ ...job('A', 2), need: 3 }, { ...job('B', 1), need: 4 }, { ...job('C', 3, 'A'), need: 2 }, { ...job('D', 2, 'B'), need: 5 }];
    const all = [...plansWithin(tasks, 5)];
    // B may start on 0, 1 or 2, and D between the end of B and 3: 3 + 2 + 1 plans.
    expect(all).toHaveLength(6);
    for (const s of all) for (const t of tasks) {
      expect(s[t.id]! + t.time).toBeLessThanOrEqual(5);
      for (const p of t.after) expect(s[t.id]!).toBeGreaterThanOrEqual(s[p]! + tasks.find((x) => x.id === p)!.time);
    }
    expect(lowestPeak(tasks, 5)).toBe(Math.min(...all.map((s) => Math.max(...dailyNeed(tasks, s)))));
    expect(lowestPeak(tasks, 5)).toBe(7);
  });
  it('toJobs of a drawing gives the list back', () => {
    expect(toJobs([{ id: 'A', from: 1, to: 2, time: 3 }, { id: 'd', from: 2, to: 3, time: 0, dummy: true }, { id: 'B', from: 1, to: 3, time: 4 }, { id: 'C', from: 3, to: 4, time: 1 }])[2]!.after).toEqual(['A', 'B']);
  });
});
