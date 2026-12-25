import { describe, expect, it } from 'vitest';
import { CAP_RATE, COLLAR_RATE, FACTOR, PAYS, costs, pack } from '@/content/R/R10.pack';
import { templates } from '@/generators/R/R10';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R10 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the worked example agrees with a hand working', () => {
    expect(FACTOR).toBeCloseTo(1 / 1.04 + 1 / 1.04 ** 2 + 1 / 1.04 ** 3 + 1 / 1.04 ** 4, 4);
    expect(PAYS.map(Math.round)).toEqual([0, 6_00_000, 18_00_000, 0]);
    expect(Math.round(28_00_000 / 3.6299)).toBe(7_71_371);
    expect(CAP_RATE).toBeCloseTo((7_71_371 / 40e7) * 200, 5);
    expect(CAP_RATE.toFixed(2)).toBe('0.39');
    expect(COLLAR_RATE.toFixed(2)).toBe('0.14');
    expect((7.6 - CAP_RATE).toFixed(2)).toBe('7.21');
    const text = JSON.stringify(pack.lesson);
    for (const x of ['9.39%', '7.21%', '0.14% a year', '6,00,000', '18,00,000', '7,71,371']) expect(text).toContain(x);
  });

  it('the table of costs holds, and so do the figures drawn from it', () => {
    const f = (r: number) => Object.fromEntries(Object.entries(costs(r)).map(([k, v]) => [k, v.toFixed(2)]));
    expect(f(6)).toEqual({ open: '7.00', swap: '8.60', cap: '7.39', collar: '7.64' });
    expect(f(7)).toEqual({ open: '8.00', swap: '8.60', cap: '8.39', collar: '8.14' });
    expect(f(8)).toEqual({ open: '9.00', swap: '8.60', cap: '9.39', collar: '9.14' });
    expect(f(9)).toEqual({ open: '10.00', swap: '8.60', cap: '9.39', collar: '9.14' });
  });

  it('figures of hand-written questions and scenes hold', () => {
    expect(8 + 1.2 + 0.4 - (8.2 + 1.2)).toBeCloseTo(0.2, 9);
    expect(((7 - 0.3 + 6 - 0.3) / 100) * 10e7).toBeCloseTo(1_24_00_000, 4);
    // 0.2% a year is worth 0.6% over a time with an annuity factor of 3: three to four years at 7.8%.
    const a = (n: number) => (1 - 1.078 ** -n) / 0.078;
    expect(a(3)).toBeLessThan(3);
    expect(a(4)).toBeGreaterThan(3);
    // A premium of 0.9% over three years at 8%.
    expect(0.9 / ((1 - 1.08 ** -3) / 0.08)).toBeCloseTo(0.35, 2);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });

  it('the wrong answers on the floor of the trust come from the slips that are named', () => {
    const q = pack.handwritten.find((x) => x.prompt.text.includes('buys a floor at 6%')) as { options: { id: string; text: string }[]; errors: { value: string; mistake: string }[] };
    const slip = (text: string) => q.errors.find((e) => e.value === q.options.find((o) => o.text === text)!.id)!.mistake;
    // Without the payment, without the premium, and with the 1% paid in place of received.
    expect([(6.7 + 4.7) * 10, (7 + 6) * 10, (6.7 + 3.7) * 10].map(Math.round)).toEqual([114, 130, 104]);
    expect(slip('₹ 1,14,00,000')).toContain('Forgot the payment');
    expect(slip('₹ 1,30,00,000')).toContain('Forgot the premium');
    expect(slip('₹ 1,04,00,000')).toContain('side of the seller');
  });
});
