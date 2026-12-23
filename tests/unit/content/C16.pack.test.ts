import { describe, expect, it } from 'vitest';
import { ADD, END, LESS, START, pack } from '@/content/C/C16.pack';
import { templates } from '@/generators/C/C16';
import { packSuite } from './C01.suite';

describe('C16 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the worked example agrees with a hand working', () => {
    expect(ADD.map((x) => x[1])).toEqual([3500, 12_000, 4500, 2000]);
    expect(LESS.map((x) => x[1])).toEqual([8000, 9000, 3000, 24_000]);
    // 96,000 + 22,000 − 44,000
    expect([START, END]).toEqual([96_000, 74_000]);
  });

  it('the memorandum account of the lesson adds up on both sides', () => {
    const rows = pack.lesson.flatMap((b) => (b.type === 'example' && b.table?.caption?.startsWith('Memorandum') ? b.table.rows : []));
    const read = (x: string | undefined) => Number((x ?? '').replace(/,/g, ''));
    for (const i of [1, 3]) expect(rows.slice(0, -1).reduce((s, r) => s + read(r[i]), 0)).toBe(1_18_000);
    expect(rows.at(-1)).toEqual(['Total', '1,18,000', 'Total', '1,18,000']);
  });
});
