import { describe, expect, it } from 'vitest';
import { capRate, capitalised, generalCost, generalInterest, idleIncome, pack, specificCost } from '@/content/A/A63.pack';
import { templates } from '@/generators/A/A63';
import { packSuite } from './C01.suite';

describe('A63 topic pack', () => {
  packSuite(pack, templates, 15);

  it('ties the option of AS 11 to depreciable assets, and dates the circular', () => {
    const text = JSON.stringify(pack.lesson);
    expect(text).toMatch(/loan for a depreciable asset/);
    expect(text).toMatch(/circular of 9 August 2012/);
  });

  it('the hotel of the example', () => {
    expect([idleIncome, specificCost, generalInterest, capRate, generalCost]).toEqual([30_000, 570_000, 600_000, 10, 150_000]);
    expect(capitalised).toBe(720_000);
  });

  it('the dollar loan of the lesson, at both closing rates', () => {
    const parts = (close: number) => {
      const interest = 2000 * close;
      const saved = 50_000 * 90 * 0.1 - interest;
      const loss = 50_000 * (close - 90);
      return [interest, saved, loss, Math.max(0, loss - saved)];
    };
    expect(parts(95)).toEqual([190_000, 260_000, 250_000, 0]);
    expect(parts(96)).toEqual([192_000, 258_000, 300_000, 42_000]);
  });
});
