import { describe, expect, it } from 'vitest';
import { BY_SALES, BY_TIME, DUE, INTEREST, LINES, ON_DEATH, REST, TAKEN, pack } from '@/content/A/A45.pack';
import { templates } from '@/generators/A/A45';
import { packSuite } from './C01.suite';

describe('A45 topic pack', () => {
  it('the lesson teaches section 37, which the questions ask about', () => {
    expect(JSON.stringify(pack.lesson)).toMatch(/section 37\*\* gives the estate the choice/);
  });

  packSuite(pack, templates, 14);

  it('the worked examples agree with a hand working', () => {
    expect([BY_TIME, BY_SALES]).toEqual([50_000, 60_000]);
    // 1,50,000 − 8,000 + 10,000 + 24,000 + 12,000 + 40,000.
    expect([DUE, REST, INTEREST]).toEqual([2_28_000, 1_00_000, 3000]);
    // 20,000; 20,000 − 6,000; 6,000 + 20,000 − 15,000.
    expect(LINES.map((l) => l.writtenOff)).toEqual([20_000, 14_000, 11_000]);
    expect(ON_DEATH).toEqual({ cost: 2_00_000, value: 1_65_000, reserve: 1_80_000 });
    expect([ON_DEATH.cost - TAKEN.cost, ON_DEATH.value - TAKEN.value, ON_DEATH.reserve - TAKEN.reserve]).toEqual([1_20_000, 1_20_000, 1_20_000]);
  });
});
