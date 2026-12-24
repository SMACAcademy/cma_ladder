import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A45';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A45.d${n}`)!;

describe('the written questions of A45', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A45.d1', 'A45.d2', 'A45.d3', 'A45.d4']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  deskSuite(units, { theory: ['A45.d4'] });

  // Worked by hand from the printed question of seed 7.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(unit(n), 7).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // 4,02,000 / 3 x 2 x 2/4; 7,84,000 x 15% x 2/4; 1,92,000 + 10,080 - 30,000 + 20,000 + 1,34,000 + 58,800; 2,88,000 x 1.025; 1,68,000 x 7/12 x 2/4.
    expect(checkpoints(1)).toEqual({ goodwill: 1_34_000, share: 58_800, due: 3_84_880, final: 2_95_200, time: 49_000 });
  });
  it('d2 agrees with a hand working', () => {
    // 5,000 + 32,000 - 16,000; 16,000 + 32,000 - 30,000; 3,00,000 - 62,000; half; (3,00,000 - 32,000) / 2.
    expect(checkpoints(2)).toEqual({ second: 21_000, third: 18_000, shared: 2_38_000, mine: 1_19_000, reserve: 1_34_000 });
  });
});
