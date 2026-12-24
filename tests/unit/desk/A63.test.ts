import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A63';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units[n - 1]!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A63', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A63.d1', 'A63.d2', 'A63.d3']));
  deskSuite(units);
});

/** Each question worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the hospital', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/₹ 50,00,000 at 9% .*₹ 40,00,000 on 1 April 2026, ₹ 34,00,000 on 1 October 2026 and ₹ 36,00,000 on 1 January 2027.*at 5% a year/);
    expect(s.prompt.tables?.[0]?.rows).toEqual([['Debentures at 9%', '60,00,000'], ['Term loan at 12%', '30,00,000']]);
    // 4,50,000 − 25,000. General: 24,00,000 for half a year and 36,00,000 for a quarter, at 9,00,000 ÷ 90,00,000.
    expect(values(s)).toEqual({ specific: 425_000, rate: 10, general: 210_000, all: 635_000, rest: 690_000 });
  });

  it('the general loans are large enough for all that is drawn from general funds', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = deskSheet(unit(1), seed);
      const [own, ...paid] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number(m[1]!.replace(/,/g, ''))) as [number, number, number, number];
      const pool = (s.prompt.tables?.[0]?.rows ?? []).reduce((t, r) => t + Number(r[1]!.replace(/,/g, '')), 0);
      expect(paid.reduce((a, b) => a + b, 0) - own, `seed ${seed}`).toBeLessThanOrEqual(pool);
    }
  });

  it('the dollar loan', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/US\$ 1,00,000 at 5% .*in India at 8% .*₹ 84 on 1 April 2026 and ₹ 88 .*had been 13%/);
    // Paid 4,40,000. At home 6,72,000, or 10,92,000 at 13%.
    expect(values(s)).toEqual({ loss: 400_000, saved: 232_000, capital: 672_000, over: 168_000, high: 840_000 });
  });

  it('the two buildings', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/₹ 1,20,00,000 at 12% .*₹ 30,00,000 for the North building and ₹ 90,00,000 .*began on 1 May 2025.*1 October 2025 to 31 December 2025.*ready for use on 30 June 2026.*ready on 30 November 2026/);
    // 1,20,000 a month: eight months of the first year. Then 3 × 30,000 and 8 × 90,000.
    expect(values(s)).toEqual({ y1: 960_000, e1: 480_000, a2: 90_000, b2: 720_000, e2: 630_000 });
  });
});
