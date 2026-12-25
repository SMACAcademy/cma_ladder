import { describe, expect, it } from 'vitest';
import { COST, EQUAL, NEW_COST, NOW, THEN, pack } from '@/content/T/T17.pack';
import { templates } from '@/generators/T/T17';
import { packSuite } from './C01.suite';

describe('T17 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    const round = (xs: number[]) => xs.map((x) => Math.round(x * 1000) / 1000);
    expect(round([NOW.inSystem, NOW.waiting, 60 * NOW.timeInSystem, 60 * NOW.timeWaiting, NOW.waitingIfAny])).toEqual([4, 3.2, 20, 16, 5]);
    expect(round([THEN.inSystem, 60 * EQUAL.timeWaiting])).toEqual([1.5, 8]);
    expect([COST, NEW_COST]).toEqual([800, 525]);
    const table = pack.lesson.flatMap((b) => (b.type === 'example' ? (b.table?.rows ?? []) : [])).map((r) => r[2]!.split('= ').at(-1));
    expect(table).toEqual(['4', '3.2', '20 minutes', '16 minutes', '5', '20 minutes', '20%', '12.8%', '51.2%']);
  });
});
