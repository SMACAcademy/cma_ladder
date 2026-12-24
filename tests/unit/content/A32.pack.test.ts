import { describe, expect, it } from 'vitest';
import { correctProfit, pack, supplierFix, suspenseLeft, vanDepreciation } from '@/content/A/A32.pack';
import { templates } from '@/generators/A/A32';
import { packSuite } from './C01.suite';

describe('A32 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example', () => {
    expect(supplierFix).toBe(5500);
    expect(vanDepreciation).toBe(6000);
    expect(suspenseLeft).toBe(9900 - 5500 + 1500 - 1800);
    expect(correctProfit).toBe(1_84_000 + 1500 + 60_000 - 6000 - 1800);
  });
});
