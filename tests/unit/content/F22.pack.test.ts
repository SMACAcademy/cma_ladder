import { describe, expect, it } from 'vitest';
import { CASH, CYCLE, DAYS_OF, LEVELS, pack } from '@/content/F/F22.pack';
import { templates } from '@/generators/F/F22';
import { packSuite } from './C01.suite';

describe('F22 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson', () => {
    expect(DAYS_OF).toEqual({ material: 30, progress: 10, finished: 20, debtors: 45, creditors: 45 });
    expect([CYCLE, CASH]).toEqual([105, 60]);
    expect([12 / 80, 12 / 100]).toEqual([LEVELS.profit / (LEVELS.fixed + LEVELS.low), LEVELS.profit / (LEVELS.fixed + LEVELS.high)]);
  });
});
