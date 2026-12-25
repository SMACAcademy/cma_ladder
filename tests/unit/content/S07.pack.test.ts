import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S07.pack';
import { templates } from '@/generators/S/S07';
import { packSuite } from './C01.suite';

describe('S07 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the table of the worked example adds up', () => {
    const block = pack.lesson.find((b) => b.type === 'example')!;
    const rows = block.type === 'example' ? block.table!.rows : [];
    for (const c of [1, 2]) expect(rows.slice(0, 5).reduce((a, r) => a + Number(r[c]), 0)).toBe(Number(rows[5]![c]));
    for (const r of rows) {
      const gap = Number(r[1]) - Number(r[2]);
      expect(r[3]).toBe(gap === 0 ? '0' : `${Math.abs(gap)} ${gap > 0 ? 'dearer' : 'cheaper'}`);
    }
  });
});
