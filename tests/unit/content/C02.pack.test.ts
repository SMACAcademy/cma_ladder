import { describe, expect, it } from 'vitest';
import { BAKERY_RESULT, pack } from '@/content/C/C02.pack';
import { templates } from '@/generators/C/C02';
import { packSuite } from './C01.suite';

describe('C02 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the bakery figures are the ones quoted in the lesson and its check', () => {
    // Rent 40,000 × 500/800; 95,000 + 25,000; 1,20,000 ÷ 20,000; 36,000 ÷ 240.
    expect(BAKERY_RESULT).toEqual({ rentToBaking: 25000, bakingTotal: 120000, perLoaf: 6, perDelivery: 150 });
  });
});
