import { describe, expect, it } from 'vitest';
import { BY_MULTIPLE, END, EQUITY, EQUITY_FLOW, FACTORS, FIRM, FIRM_FLOW, ON_CARDS, pack } from '@/content/V/V20.pack';
import { templates } from '@/generators/V/V20';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V20 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the worked example agrees with a hand working', () => {
    expect([FIRM_FLOW, EQUITY_FLOW]).toEqual([100, 90]);
    expect(FACTORS).toEqual([1, 2, 3].map((y) => Math.round(1000 / 1.12 ** y) / 1000));
    expect(END).toBe(1950);
    expect(FIRM).toBe(Math.round(89.3 + 91.655 + 92.56 + 1388.4));
    expect([FIRM, EQUITY]).toEqual([1662, 1272]);
    expect(BY_MULTIPLE).toBe(258);
  });

  it('cards and hand-written figures hold', () => {
    expect(ON_CARDS.earnings).toBeCloseTo(15, 9);
    expect(ON_CARDS.cheaper).toBeCloseTo(20, 9);
    expect(ON_CARDS.book).toBeCloseTo(1.5, 9);
    expect(ON_CARDS.rights).toBe(240);
    expect([900 / 5, 36 / 0.15, (180 + 240) / 2, 36 / 180]).toEqual([180, 240, 210, 0.2]);
    expect(532 * 0.6 + 275 * 0.25 + 352 * 0.15).toBeCloseTo(440.75, 9);
    expect((900 + 180) / 4).toBe(270);
    expect(90 + 25 - 70 - (85 - 15) + 60).toBe(35);
    expect(90 + 25 - 70 - (85 + 15) + 60).toBe(5);
    expect(12 - 40 / 25).toBeCloseTo(10.4, 9);
    expect(10.4 / 0.6).toBeCloseTo(17.33, 2);
    expect(10.4 / 0.4).toBeCloseTo(26, 9);
    expect(8 / 0.6).toBeCloseTo(13.33, 2);
    expect(9.6 / 0.6).toBeCloseTo(16, 9);
    expect((200 * 9) / 13).toBeCloseTo(138.46, 2);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
