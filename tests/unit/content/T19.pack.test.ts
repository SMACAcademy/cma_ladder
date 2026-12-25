import { describe, expect, it } from 'vitest';
import { FAST, LAMP, SLOW, WORK, pack } from '@/content/T/T19.pack';
import { bestPlan } from '@/engine/operations/balancing';
import { templates } from '@/generators/T/T19';
import { packSuite } from './C01.suite';

describe('T19 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect(WORK).toBe(160);
    expect(SLOW.plan.map((s) => [s.tasks.join(''), s.work])).toEqual([['AB', 55], ['DC', 55], ['EFG', 50]]);
    expect(FAST.plan.map((s) => [s.tasks.join(''), s.work])).toEqual([['AC', 50], ['BE', 40], ['D', 35], ['FG', 35]]);
    // Four stations cannot be avoided at 50 seconds, and three not at 60.
    expect([bestPlan(LAMP, 50).length, bestPlan(LAMP, 60).length]).toEqual([4, 3]);
    const text = JSON.stringify(pack.lesson);
    for (const figure of ['2.67', '88.9%', '11.1%', '80.0%', '97.0%']) expect(text).toContain(figure);
  });
});
