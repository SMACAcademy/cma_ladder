import { describe, expect, it } from 'vitest';
import { PEOPLE_HOURS, WEEKS, YEARS, pack } from '@/content/K/K07.pack';
import { templates } from '@/generators/K/K07';
import { packSuite } from './C01.suite';

describe('K07 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the box score of the lesson adds up', () => {
    expect(WEEKS.map((w) => w.profit)).toEqual([64_000, 64_000, 1_53_600]);
    expect(WEEKS.map((w) => (100 * w.free) / PEOPLE_HOURS)).toEqual([15, 35, 15]);
    expect(WEEKS.map((w) => w.average)).toEqual([420, 420, 363]);
    expect(WEEKS[2]!.profit - WEEKS[1]!.profit).toBe(320 * 280);
  });

  it('profit and cash over four years follow from full costing', () => {
    // Price 380, variable 180, fixed factory 12,00,000 at 120 a fan, other fixed cost 3,00,000.
    YEARS.forEach(({ down, profit, cash }) => {
      const made = 10_000 - down;
      expect(profit).toBe(10_000 * 380 - (made * 180 + 12_00_000 + down * 300) - 3_00_000);
      expect(cash).toBe(10_000 * 380 - made * 180 - 12_00_000 - 3_00_000);
    });
  });

  it('the question on the lesson names the year that the lesson shows', () => {
    const text = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question.prompt.text] : [])).find((t) => t.includes('Vedika Fans'))!;
    const year = YEARS[Number(/In year (\d)/.exec(text)![1]) - 1]!;
    expect([year.down, year.profit]).toEqual([1_000, 3_80_000]);
  });
});
