import { describe, expect, it } from 'vitest';
import { YEARS, pack, profit } from '@/content/F/F09.pack';
import { templates } from '@/generators/F/F09';
import { packSuite } from './C01.suite';

describe('F09 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the example says what its figures say', () => {
    expect(profit).toEqual([80_000, 96_000, 120_000]);
    expect(profit.map((p, i) => p / YEARS.sales[i]!)).toEqual([0.16, 0.16, 0.16]);
    const example = pack.lesson.find((b) => b.type === 'example') as { table: { rows: string[][] } };
    expect(example.table.rows).toEqual([
      ['Net sales', '100%', '100%', '120', '150'],
      ['Cost of goods sold', '60%', '64%', '124', '160'],
      ['Operating expenses', '24%', '20%', '110', '125'],
      ['Net profit', '16%', '16%', '120', '150'],
    ]);
  });
});
