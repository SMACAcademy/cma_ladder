import { describe, expect, it } from 'vitest';
import { CABLE, pack, sheet, split } from '@/content/A/A74.pack';
import { templates } from '@/generators/A/A74';
import { packSuite } from './C01.suite';

describe('A74 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the Balance Sheet of the example agrees, and so do its printed lines', () => {
    expect(sheet.gap).toBe(0);
    // 440 + 190 + 142 and 560 + 212.
    expect([sheet.equity, sheet.nonCurrentLiabilities, sheet.currentLiabilities, sheet.nonCurrentAssets, sheet.currentAssets]).toEqual([440, 190, 142, 560, 212]);
    expect(split).toEqual({ current: 30, nonCurrent: 90 });
    const rows = pack.lesson.flatMap((b) => (b.type === 'example' ? (b.table?.rows ?? []) : []));
    const at = rows.findIndex((r) => r[0]?.includes('Total equity'));
    const add = (xs: string[][]) => xs.reduce((s, r) => s + (r[2] === '–' ? 0 : Number(r[2])), 0);
    expect(add(rows.slice(0, at))).toBe(772);
    expect(add(rows.slice(at + 1, -1))).toBe(772);
    expect(rows.filter((r) => r[2] === '–').map((r) => r[0]?.replaceAll('*', ''))).toEqual(['Shareholders’ funds', 'Non-current liabilities', 'Current liabilities', 'Non-current assets', 'Current assets']);
    // All balances of the list: debits equal credits.
    const x = CABLE;
    expect(x.plant + x.shed + x.software + x.subsidiary + x.boiler + x.deposit + x.stock + x.debtors + x.bank + x.divBank + x.prepaid + x.accrued + x.advance).toBe(
      x.shares + x.general + x.surplus + x.debentures + x.loan + x.credit + x.small + x.others + x.unclaimed + x.interest + x.gst + x.tax + x.dep + x.doubtful,
    );
  });
});
