import { describe, expect, it } from 'vitest';
import { CAPITAL, COVER, CURRENT, RISE, YEAR, pack } from '@/content/R/R11.pack';
import { templates } from '@/generators/R/R11';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R11 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the year of the worked example', () => {
    expect(CURRENT).toBe(420 + 340 + 40 + 66 - 600 - 190 - 85 - 6);
    expect(CAPITAL).toBe(33);
    expect(RISE).toBe(16);
    expect(CURRENT + CAPITAL + YEAR.errors - RISE).toBe(0);
    expect(COVER).toBeCloseTo(280 / 50, 9);
    const md = pack.lesson.flatMap((b) => (b.type === 'example' ? [b.md] : [])).join('');
    expect(md).toContain('−180 + 150 − 45 + 60 = **−15**');
    expect(md).toContain('−15 + 33 − 2 = **16**');
  });

  it('hand-written sums', () => {
    expect(12 - 3).toBe(9);
    expect([7 + 18, -7 - 18]).toEqual([25, -25]);
  });

  it('states the weights of the drawing right with their date, and they add up', () => {
    const text = JSON.stringify(pack.lesson);
    const weights = ['43.38', '29.31', '12.28', '7.59', '7.44'];
    for (const w of weights) expect(text).toContain(`${w}%`);
    expect(weights.reduce((s, w) => s + Number(w), 0)).toBeCloseTo(100, 9);
    expect(text).toContain('fixed on 1 August 2022');
  });

  it('teaches the reference rates in use, and India’s place in the World Bank Group', () => {
    const text = JSON.stringify(pack);
    expect(text).toContain('LIBOR, the old reference rate, has ended');
    expect(text).toContain('has not joined the ICSID');
    expect(text).not.toMatch(/\b\d{3} (member|countries)/);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
