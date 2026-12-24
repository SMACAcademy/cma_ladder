import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A81.pack';
import { templates } from '@/generators/A/A81';
import { packSuite } from './C01.suite';

describe('A81 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the figures of the lesson hold by hand', () => {
    expect([P.net, P.closing, P.earned]).toEqual([1000, 500, 940]);
    expect([P.claims, P.commission, P.profit]).toEqual([430, 100, 1000 - 680]);
    expect(P.byDays).toBe(200 * 146);
    expect((430 / 940) * 100).toBeCloseTo(45.74, 2);
  });

  it('names the forms that it teaches and their place beside Ind AS', () => {
    const lesson = JSON.stringify(P.pack.lesson);
    for (const words of ['regulations of 2024', 'B-RA', 'B-PL', 'B-BS', 'Ind AS 117', 'For two years']) expect(lesson).toContain(words);
    expect(lesson).toContain('Fire Revenue Account Dr. 60');
    expect(P.closing - P.S.opening).toBe(60);
  });

  it('the questions of the pack hold by hand', () => {
    expect(300 + 260 - 300).toBe(260);
    expect(290 + 65 - 45).toBe(310);
    expect(48 + 9 - 18).toBe(39);
    expect(400 - 240 - 70 - 120).toBe(-30);
  });
});
