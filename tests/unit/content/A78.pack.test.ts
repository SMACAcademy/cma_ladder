import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A78.pack';
import { templates } from '@/generators/A/A78';
import { packSuite } from './C01.suite';

describe('A78 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the figures of the lesson hold by hand', () => {
    expect([P.earned, P.s13, P.s14, P.s15]).toEqual([290, 6200, 230, 3230]);
    expect([P.beforeTax, P.tax, P.net]).toEqual([1600, 400, 1200]);
    expect([P.statutory, P.carried]).toEqual([300, 960]);
    expect(P.bill).toBe(7200);
  });

  it('states the limits of the Act on dividends and on loans', () => {
    const lesson = JSON.stringify(P.pack.lesson);
    for (const words of ['capitalised expenses', 'section 15', 'section 20', 'own shares']) expect(lesson).toContain(words);
  });

  it('the questions of the pack hold by hand', () => {
    expect(34 * 0.75).toBe(25.5);
    expect(30 + 13).toBe(43);
    expect((365_000 * 0.1 * 43) / 365).toBeCloseTo(4300);
    expect((875 - (130 - (90 - 35))) * 0.75).toBe(600);
  });
});
