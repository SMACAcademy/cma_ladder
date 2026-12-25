import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A85.pack';
import { templates } from '@/generators/A/A85';
import { packSuite } from './C01.suite';

describe('A85 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the example holds by hand', () => {
    expect([P.more, P.badDebt, P.writeDown]).toEqual([250_000, 300_000, 70_000]);
    expect(P.correct).toBe(5_780_000);
  });

  it('the questions of the pack hold by hand', () => {
    expect(6_400_000 + 120_000 - 300_000 - 70_000).toBe(6_150_000);
    expect(6_400_000 - 120_000 - 370_000).toBe(5_910_000);
    expect(6_400_000 - 370_000).toBe(6_030_000);
    expect(6_400_000 - 380_000 - 370_000).toBe(5_650_000);
    expect(4_200_000 + 1_800_000 - 600_000).toBe(5_400_000);
  });
});
