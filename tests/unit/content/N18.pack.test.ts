import { describe, expect, it } from 'vitest';
import { MARGIN, OLD_MIX, PROFIT, SALES, pack } from '@/content/N/N18.pack';
import { templates } from '@/generators/N/N18';
import { packSuite } from './C01.suite';

describe('N18 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the proud report by hand', () => {
    expect([180 + 24, 160 + 70]).toEqual([...PROFIT]);
    expect(SALES).toEqual([800, 1000]);
    expect(MARGIN).toEqual([25.5, 23]);
    expect(OLD_MIX).toBe(27.5);
    expect(0.75 * 32 + 0.25 * 14).toBe(27.5);
    expect(0.25 * 32 + 0.75 * 14).toBe(18.5);
    expect(1.32 / 1.1).toBeCloseTo(1.2, 12);
    expect(3.5 / 0.58).toBeCloseTo(6.03, 2);
  });

  it('every named program carries its date', () => {
    const text = JSON.stringify(pack.lesson);
    expect(text).toContain('as of December 2026');
  });
});
