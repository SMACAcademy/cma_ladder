import { describe, expect, it } from 'vitest';
import { DAY, DEALS, DISCOUNT, END, OPEN, PREMIUM, ROUND, SPREAD, pack } from '@/content/R/R13.pack';
import { templates } from '@/generators/R/R13';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const two = (x: number) => Math.round(x * 100) / 100;

describe('R13 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the quotation of Meru Bank agrees with a hand working', () => {
    expect(40_000 * 92.3).toBe(36_92_000);
    expect(two(SPREAD)).toBe(0.27);
    expect([ROUND.bid, ROUND.ask].map((x) => Math.round(x * 1e4) / 1e4)).toEqual([1.0805, 1.0834]);
    expect(PREMIUM.map(two)).toEqual([2.82, 3.03]);
    expect(two(DISCOUNT)).toBe(-3);
  });

  it('the day of the dealer adds up, column by column', () => {
    let [p, c] = [OPEN.position, OPEN.cash];
    for (const d of DAY) { p += d.position * d.amount; c += d.cash * d.amount; }
    expect([p, c]).toEqual([-30_000, 70_000]);
    expect(END).toEqual({ position: p, cash: c });
    expect(DEALS).toEqual({ today: 30_000, forward: 20_000 });
    const table = pack.lesson.flatMap((b) => (b.type === 'example' && b.table ? [b.table] : []))[0]!;
    const read = (s: string) => (s === '—' ? 0 : Number(s.replace(/[*,+]/g, '').replace('−', '-')));
    for (const k of [1, 2]) expect(table.rows.slice(0, -1).reduce((s, r) => s + read(r[k]!), 0)).toBe(read(table.rows.at(-1)![k]!));
  });

  it('figures of cards, checks and hand-written questions hold', () => {
    expect([two(300 / 90), two((1 - 90 / 93) * 100)]).toEqual([3.33, 3.23]);
    expect(30_000 * 104.2 - (50_000 * 104.2 - 20_000 * 104.6)).toBeCloseTo(8_000, 6);
    expect([(1.38 / 92) * 200, two((1.5 / 92.2) * 200)].map(two)).toEqual([3, 3.25]);
    expect(92.55 * 1.002).toBeCloseTo(92.7351, 6);
  });

  it('the drawing has no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(1);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
