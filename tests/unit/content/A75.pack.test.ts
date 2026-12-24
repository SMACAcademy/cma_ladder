import { describe, expect, it } from 'vitest';
import { changes, closing, oci, pack, tci } from '@/content/A/A75.pack';
import { templates } from '@/generators/A/A75';
import { packSuite } from './C01.suite';

describe('A75 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the Statement of Changes in Equity of the example adds down and across', () => {
    // 240 + (30 − 6) + 9.
    expect([oci.never, oci.later, tci]).toEqual([24, 9, 273]);
    // 80 + 45; 110 + 20; 210 + 240 − 6 − 60 − 20; 50 + 30; 6 + 9.
    expect(closing).toEqual([125, 130, 364, 80, 15]);
    const total = closing.reduce((a, b) => a + b, 0);
    expect(total).toBe(456 + tci + 45 - 60);
    expect(changes.every((r) => r.length === 6)).toBe(true);
    const rows = pack.lesson.flatMap((b) => (b.type === 'example' ? (b.table?.rows ?? []) : []));
    const x = (s: string | undefined) => (s === '–' ? 0 : Number((s ?? '').replace(/[*(),]/g, '')) * (s?.includes('(') ? -1 : 1));
    for (const r of rows) expect(r.slice(1, -1).reduce((s, c) => s + x(c), 0)).toBe(x(r.at(-1)));
  });
});
