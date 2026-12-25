import { describe, expect, it } from 'vitest';
import { assignTasks, balanceDelay, bestPlan, cycleTime, efficiency, followersOf, leastStations, openTasks, workContent, type LineTask } from '@/engine/operations/balancing';
import { makeRng } from '@/generators/rng';

const LINE: LineTask[] = [
  { id: 'A', time: 40, after: [] }, { id: 'B', time: 25, after: ['A'] }, { id: 'C', time: 15, after: ['A'] },
  { id: 'D', time: 30, after: ['B'] }, { id: 'E', time: 20, after: ['C'] }, { id: 'F', time: 35, after: ['D', 'E'] },
];

describe('balancing a line', () => {
  it('works the plan done by hand for a cycle of 60 seconds', () => {
    expect(cycleTime(27_000, 450)).toBe(60);
    expect([workContent(LINE), leastStations(165, 60), leastStations(180, 60)]).toEqual([165, 3, 3]);
    // A leaves 20: C fits, B does not. Then B and D, then E and F.
    expect(assignTasks(LINE, 60)).toEqual([{ tasks: ['A', 'C'], work: 55, idle: 5 }, { tasks: ['B', 'D'], work: 55, idle: 5 }, { tasks: ['E', 'F'], work: 55, idle: 5 }]);
    expect(efficiency(165, 3, 60)).toBeCloseTo(0.9167, 4);
    expect(balanceDelay(165, 3, 60)).toBeCloseTo(15 / 180, 10);
  });

  it('knows followers and open tasks', () => {
    expect(followersOf(LINE, 'B')).toEqual(['D', 'F']);
    expect(followersOf(LINE, 'A')).toHaveLength(5);
    expect(openTasks(LINE, ['A', 'C']).map((t) => t.id)).toEqual(['B', 'E']);
    expect(assignTasks(LINE, 65, 'followers')[0]!.tasks).toEqual(['A', 'B']);
  });

  it('never beats the fewest stations, and keeps order and cycle on random lines', () => {
    const rng = makeRng('lines');
    for (let k = 0; k < 200; k++) {
      const tasks: LineTask[] = Array.from({ length: 8 }, (_, i) => ({ id: 'ABCDEFGH'[i]!, time: rng.int(5, 30), after: Array.from('ABCDEFGH').slice(0, i).filter(() => rng.bool(0.3)) }));
      const cycle = rng.int(30, 60);
      const plan = assignTasks(tasks, cycle);
      const best = bestPlan(tasks, cycle);
      for (const p of [plan, assignTasks(tasks, cycle, 'followers'), best]) {
        const order = p.flatMap((s) => s.tasks);
        expect([...order].sort()).toEqual([...'ABCDEFGH']);
        for (const t of tasks) for (const a of t.after) expect(order.indexOf(a)).toBeLessThan(order.indexOf(t.id));
        for (const s of p) {
          expect(s.work + s.idle).toBe(cycle);
          expect(s.idle).toBeGreaterThanOrEqual(0);
        }
        expect(best.length).toBeLessThanOrEqual(p.length);
      }
      expect(best.length).toBeGreaterThanOrEqual(leastStations(workContent(tasks), cycle));
    }
  });

  it('refuses a task longer than the cycle and a circle', () => {
    expect(() => assignTasks(LINE, 39)).toThrow(RangeError);
    expect(() => assignTasks([{ id: 'A', time: 1, after: ['B'] }, { id: 'B', time: 1, after: ['A'] }], 5)).toThrow(RangeError);
  });
});
