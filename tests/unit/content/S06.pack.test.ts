import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S06.pack';
import { templates } from '@/generators/S/S06';
import { packSuite } from './C01.suite';

describe('S06 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the worked example hold', () => {
    const block = pack.lesson.find((b) => b.type === 'example')!;
    expect(block.type === 'example' && block.table!.rows.map((r) => r[2])).toEqual(['$ 12,000', '₹ 3', '₹ 36,000 more']);
    expect([30000 - 18000, 87 - 84, 30000 * 87 - 18000 * 87 - (30000 * 84 - 18000 * 84), (40000 - 30000) * 3]).toEqual([12000, 3, 36000, 30000]);
  });
});
