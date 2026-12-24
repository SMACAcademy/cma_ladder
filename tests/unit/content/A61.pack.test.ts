import { describe, expect, it } from 'vitest';
import { IMPORT, debtLoss, goods, pack, premium, premiumNow } from '@/content/A/A61.pack';
import { templates } from '@/generators/A/A61';
import { packSuite } from './C01.suite';

describe('A61 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the import of the example', () => {
    expect(goods).toBe(5_280_000);
    expect(debtLoss).toEqual([90_000, 90_000]);
    expect(premium).toBe(120_000);
    expect(premiumNow).toBe(60_000);
    // All that is paid is the cost of the goods and the premium.
    expect(goods + premium).toBe(IMPORT.usd * IMPORT.forward);
  });

  it('the operation in the lesson', () => {
    expect(60_000 * 88 - 50_000 * 86 - 10_000 * 87).toBe(110_000);
  });
});
