import { describe, expect, it } from 'vitest';
import { addedInYear, altmanScore, altmanZone, average, beneishScore, beneishWarns, paidInYear, percentChange, percentOf, period, piotroski, purchasesOf, receivedInYear } from '@/engine/finance/statements';

describe('ratios and balances worked back', () => {
  it('periods and percentages', () => {
    expect(average(40, 60)).toBe(50);
    expect(period(1_00_000, 12_00_000, 12)).toBe(1);
    expect(period(1_46_000, 7_30_000, 365)).toBe(73);
    expect(percentOf(45, 180)).toBe(25);
    expect(percentChange(200, 150)).toBe(-25);
  });
  it('payments, receipts, purchases and additions', () => {
    expect(paidInYear(80, 96, 105)).toBe(71);
    expect(receivedInYear(300, 1_000, 260, 40)).toBe(1_000);
    expect(purchasesOf(500, 60, 90)).toBe(530);
    expect(addedInYear(600, 80, 900)).toBe(380);
  });
});

describe('Altman', () => {
  const x = { x1: 0.2, x2: 0.3, x3: 0.1, x4: 1.5, x5: 1.4 };
  it('uses the weights of each version', () => {
    expect(altmanScore('public', x)).toBeCloseTo(0.24 + 0.42 + 0.33 + 0.9 + 1.4, 10);
    expect(altmanScore('private', x)).toBeCloseTo(0.1434 + 0.2541 + 0.3107 + 0.63 + 1.3972, 10);
    expect(altmanScore('general', x)).toBeCloseTo(1.312 + 0.978 + 0.672 + 1.575, 10);
  });
  it('draws the zones of each version, with the limits themselves in the grey zone', () => {
    expect([1.8, 1.81, 2.99, 3].map((z) => altmanZone('public', z))).toEqual(['distress', 'grey', 'grey', 'safe']);
    expect([1.22, 1.3, 2.95].map((z) => altmanZone('private', z))).toEqual(['distress', 'grey', 'safe']);
    expect([1.05, 1.5, 2.7].map((z) => altmanZone('general', z))).toEqual(['distress', 'grey', 'safe']);
  });
});

describe('Beneish', () => {
  it('a firm that did not change and has no accruals scores −2.48', () => {
    const flat = { dsri: 1, gmi: 1, aqi: 1, sgi: 1, depi: 1, sgai: 1, tata: 0, lvgi: 1 };
    expect(beneishScore(flat)).toBeCloseTo(-2.48, 10);
    expect(beneishWarns(-2.48)).toBe(false);
    expect(beneishWarns(-1.5)).toBe(true);
    expect(beneishScore({ ...flat, tata: 0.1 })).toBeCloseTo(-2.0121, 10);
  });
});

describe('Piotroski', () => {
  const before = { roa: 0.05, cfo: 0.06, leverage: 0.3, currentRatio: 1.5, grossMargin: 0.3, assetTurnover: 1.2 };
  it('gives nine points to a firm that did better on all counts and none to one that did worse', () => {
    expect(piotroski({ roa: 0.07, cfo: 0.09, leverage: 0.2, currentRatio: 1.6, grossMargin: 0.32, assetTurnover: 1.3 }, before, false).filter(Boolean)).toHaveLength(9);
    expect(piotroski({ roa: -0.01, cfo: -0.02, leverage: 0.4, currentRatio: 1.2, grossMargin: 0.2, assetTurnover: 1 }, before, true).filter(Boolean)).toHaveLength(0);
  });
  it('no change earns no point', () => {
    expect(piotroski(before, before, false)).toEqual([true, true, false, true, false, false, true, false, false]);
  });
});
