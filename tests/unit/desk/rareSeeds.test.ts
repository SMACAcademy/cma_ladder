import { describe, expect, it } from 'vitest';
import { deskUnit } from '@/desk';
import { deskSheet } from '@/desk/desk';

/** Seeds that once gave no question, or one whose own check disagreed. The learner must always get a sound one. */
const RARE: [unitId: string, seed: number][] = [
  ['C20.d3', 828794], ['C23.d1', 281987], ['C24.d3', 584154], ['C28.d3', 732692], ['C28.d4', 791914], ['C30.d2', 550328],
  ['C34.d2', 308855], ['C34.d3', 681048], ['C36.d2', 130112], ['C45.d1', 282892], ['C45.d6', 352353],
  ['F21.d2', 411293], ['F21.d2', 698074], ['F21.d3', 47415], ['F21.d3', 248275],
];

describe('a written question is found for every seed', () => {
  it.each(RARE)('%s with seed %i', async (unitId, seed) => {
    const unit = (await deskUnit(unitId))!;
    expect(unit.verify(deskSheet(unit, seed))).toBe(true);
  });
});
