import { describe, expect, it } from 'vitest';
import { hours, net, pack, payback } from '@/content/D/D09.pack';
import { templates } from '@/generators/D/D09';
import { packSuite } from './C01.suite';

describe('D09 topic pack', () => {
  packSuite(pack, templates, 15);

  it('names both Indian filings in XBRL, with their date, and prints no limit that may change', () => {
    const text = JSON.stringify(pack.lesson);
    for (const w of ['December 2026', 'AOC-4 XBRL', 'CRA-4', 'within 30 days after the company receives']) expect(text).toContain(w);
    expect(text).not.toMatch(/crore/);
  });

  it('the figures of the software robot hold', () => {
    // 4,800 bills of 5 minutes
    expect([hours, net, payback]).toEqual([400, 60_000, 5]);
  });
});
