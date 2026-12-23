import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/E/E06';
import { answerText, num, topicSuite } from './E24.suite';

describe('E06 theory of production', () => {
  topicSuite(pack, templates, false);

  it('lesson story table adds up and marks each stage where it should', () => {
    const tbl = pack.lesson.find((b) => b.type === 'table');
    if (tbl?.type !== 'table') throw new Error('no table');
    const signed = (s: string | undefined) => (s?.startsWith('−') ? -num(s) : num(s));
    let total = 0;
    tbl.table.rows.forEach((row, i) => {
      total += signed(row[2]);
      expect(num(row[1]), `row ${i}`).toBe(total);
      expect(num(row[3]), `row ${i}`).toBeCloseTo(total / (i + 1), 2);
    });
    expect(tbl.table.rows[3]?.[2]).toBe(tbl.table.rows[3]?.[3]);
    expect(tbl.table.rows[6]?.[2]).toBe('0');
  });

  it('the marginal product from two averages agrees with a fresh calculation', () => {
    const q = pack.handwritten.find((x) => x.id === 'hw:E06:06') as McqQuestion;
    expect(num(answerText(q))).toBe(6 * 45 - 5 * 48);
  });
});
