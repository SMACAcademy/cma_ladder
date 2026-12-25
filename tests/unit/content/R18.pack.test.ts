import { describe, expect, it } from 'vitest';
import { EVEN, FORWARD, GET, GET_FORWARD, NET, PAY, optionAt, pack } from '@/content/R/R18.pack';
import { templates } from '@/generators/R/R18';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R18 topic pack', () => {
  packSuite(pack, templates, 18);

  it('the group of four agrees with a hand working', () => {
    expect(NET.pays).toEqual([270, 310, 320, 190]);
    expect(NET.gets).toEqual([320, 270, 240, 260]);
    expect(NET.net).toEqual([50, -40, -80, 70]);
    expect([NET.before, NET.after]).toEqual([1090, 120]);
    expect(NET.pairs).toBe(80 + 10 + 40 + 30 + 10 + 40);
  });

  it('the bill of the instrument maker agrees with a hand working', () => {
    expect(FORWARD).toBeCloseTo(28209300, 4);
    expect([PAY.place, PAY.rupees, PAY.cost].map(Math.round)).toEqual([300000, 27660000, 28351500]);
    expect(optionAt(96).total).toBeCloseTo(303000 * 93 + 372690, 4);
    expect(optionAt(90).total).toBeCloseTo(303000 * 90 + 372690, 4);
    expect(optionAt(96).total - FORWARD).toBeCloseTo(342390, 4);
    expect(EVEN).toBeCloseTo(91.87, 6);
    expect([GET.loan, GET.rupees, GET.proceeds].map(Math.round)).toEqual([300000, 27630000, 28044450]);
    expect(GET_FORWARD).toBeCloseTo(28303275, 4);
  });

  it('figures of cards, checks and hand-written questions hold', () => {
    expect(9180000 * 1.05).toBeCloseTo(9639000, 4);
    expect((1 - 93 / (92 * 1.03)) * 100).toBeCloseTo(1.9, 1);
    expect(80000 * 3 - -420000 * 3).toBe(1500000);
    expect((206000 / 1.03) * 120 * 1.055).toBeCloseTo(25320000, 3);
    expect((206000 / 1.03) * 120 * 1.035).toBeCloseTo(24840000, 3);
    expect(Math.round((206000 / 1.02) * 120 * 1.055)).toBe(25568235);
    expect(206000 * 120 * 1.055).toBeCloseTo(26079600, 3);
    expect(9000000 * 0.03 - 1000 * 90).toBe(180000);
  });

  it('the rule on set-off in India is told with its date and its limits', () => {
    const lesson = pack.lesson.flatMap((b) => (b.type === 'text' ? [b.md] : [])).join('\n');
    expect(lesson).toMatch(/since 1 October 2026, a bank \*\*may allow\*\* export money to be set off against import bills if both are with the same partner abroad, or with companies of its group/);
    expect(lesson).toContain('within the time in which export money has to come home');
  });

  it('the drawing has no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(1);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
