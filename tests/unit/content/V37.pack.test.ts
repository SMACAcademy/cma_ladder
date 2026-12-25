import { describe, expect, it } from 'vitest';
import { STEP, answersToNews } from '@/content/V/V37.drawing';
import { AFTER, CHANCE, DAYS, GAPS, HOPE, LINE, RUNS, pack } from '@/content/V/V37.pack';
import { templates } from '@/generators/V/V37';
import { packSuite } from './C01.suite';
import { crossings } from './V32.kit';

const num = (s: string) => Number(s.replace(/\*/g, '').replace('−', '-').replace('+', ''));

describe('V37 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the licence: price before, after a yes and after a no', () => {
    expect(AFTER).toEqual({ yes: 258, no: 213 });
    expect([STEP.before, STEP.after]).toEqual([HOPE.price, AFTER.yes]);
    // The price of today is the average of the two.
    expect(0.6 * AFTER.yes + 0.4 * AFTER.no).toBeCloseTo(240, 9);
  });

  it('the event study: each line of the table', () => {
    expect(GAPS).toEqual([0.2, 0.9, 4.1, 0.3, -0.2]);
    const block = pack.lesson.find((b) => b.type === 'example')!;
    let total = 0;
    (block.type === 'example' ? block.table!.rows : []).forEach((r, i) => {
      const [, s, m, e, a, sum] = r.map(num) as [number, number, number, number, number, number];
      expect([s, m]).toEqual([DAYS.share[i], DAYS.market[i]]);
      expect(e).toBeCloseTo(LINE.a + LINE.b * m, 9);
      expect(a).toBeCloseTo(s - e, 9);
      total += a;
      expect(sum).toBeCloseTo(total, 9);
    });
    expect(total).toBeCloseTo(5.3, 9);
  });

  it('the runs test and the other figures in the text', () => {
    expect(CHANCE.expected).toBe(50.5);
    expect(CHANCE.deviation).toBeCloseTo(4.924, 3);
    expect((RUNS.seen - 50.5) / 4.9).toBeCloseTo(-0.71, 2);
    expect(2 / Math.sqrt(900)).toBeCloseTo(0.067, 3);
    expect(2048 / 2 ** 10).toBe(2);
    expect(1000 / 2 ** 5).toBe(31.25);
  });

  it('no line of the drawing touches a word, no words overlap, and none is cut off', () => {
    expect(crossings(answersToNews)).toEqual([]);
  });
});
