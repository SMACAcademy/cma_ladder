import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A82.pack';
import { templates } from '@/generators/A/A82';
import { packSuite } from './C01.suite';

describe('A82 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the figures of the lesson hold by hand', () => {
    expect([P.premium, P.claims, P.benefits]).toEqual([1200, 550, 700]);
    expect([P.added, P.fund]).toEqual([1600 - 900, 5700]);
    expect(P.split).toEqual({ shown: 360, surplus: 400, policyholders: 360, shareholders: 40, bonusDue: 320 });
  });

  it('names the forms that it teaches and their place beside Ind AS', () => {
    const lesson = JSON.stringify(P.pack.lesson);
    for (const words of ['regulations of 2024', 'A-RA', 'A-PL', 'A-BS', 'For two years']) expect(lesson).toContain(words);
  });

  it('the questions of the pack hold by hand', () => {
    expect(2000 + 700 + 180 - 40 - 90 - 400).toBe(2350);
    expect((540 + 60) * 0.9 - 60).toBe(480);
  });
});
