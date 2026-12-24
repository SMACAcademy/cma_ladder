import { describe, expect, it } from 'vitest';
import { LOOM, loom, loomLines, pack } from '@/content/A/A73.pack';
import { templates } from '@/generators/A/A73';
import { packSuite } from './C01.suite';

describe('A73 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the statement of the example, added up by hand', () => {
    expect(loomLines.materials).toBe(3_640_000);
    expect(loom.totalIncome).toBe(8_400_000 + 120_000 + 60_000);
    // 36,40,000 - 1,20,000 + 16,50,000 + 1,50,000 + 4,00,000 + 8,30,000
    expect(loom.totalExpenses).toBe(6_550_000);
    expect(loom.beforeTax).toBe(8_580_000 - 6_550_000 - 345_000);
    expect(loom.profit).toBe(1_685_000 - 620_000);
    expect(LOOM.paid).toBe(loomLines.finance / 2);
    // The dye house is far above 1% of revenue, and the profit left makes it worth a line.
    expect(LOOM.closure / loomLines.revenue).toBeGreaterThan(0.04);
  });
});
