import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { CA, CORE, FACE, LIMITS, NET, OCL, PAPER, pack } from '@/content/F/F27.pack';
import { templates } from '@/generators/F/F27';
import { packSuite } from './C01.suite';

describe('F27 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson', () => {
    expect([200 + 160 + 40, 90 + 30]).toEqual([CA, OCL]);
    expect([...LIMITS]).toEqual([0.75 * 280, 300 - 120, 0.75 * (CA - CORE) - 120]);
    expect(LIMITS.map((x) => toDecimals(CA / (OCL + x), 2))).toEqual(['1.21', '1.33', '1.67']);
    expect(FACE * 0.98 - 100_000).toBe(NET);
    expect(PAPER).toBeCloseTo((5 / 195) * 300, 6);
    // The lesson checks: more creditors, and dearer rating.
    expect(0.75 * CA - 110 - 30).toBe(160);
    expect(toDecimals((6 / 194) * 300, 1)).toBe('9.3');
  });

  it('figures set by the Reserve Bank carry their date', () => {
    const lines = JSON.stringify(pack).split(/\\n|"/).filter((s) => /₹ 150 crore|₹ 100 crore|₹ 5 crore\b.*credit|7 days to 1 year|nine months/i.test(s) && !/above ₹ 150/.test(s));
    expect(lines.length).toBeGreaterThanOrEqual(6);
    for (const s of lines) expect(s).toContain('December 2026');
  });
});
