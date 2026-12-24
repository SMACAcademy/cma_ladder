import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A68';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A68.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A68', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A68.d1', 'A68.d2', 'A68.d3', 'A68.d4']));
  deskSuite(units, { theory: ['A68.d4'], noAccounts: ['A68.d1', 'A68.d2', 'A68.d3'] });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('three limits', () => {
    const s = deskSheet(unit(1), 7);
    expect(s.prompt.text).toContain('at ₹ 30 a share');
    expect(s.prompt.tables![0]!.rows.map((r) => r[1])).toEqual(['46,00,000', '17,80,000', '12,20,000', '18,80,000', '1,80,000', '1,12,80,000']);
    // 94,80,000 ÷ 4 ÷ 30; (94,80,000 − 56,40,000) ÷ 40; 25% of 4,60,000 shares is 1,15,000.
    expect(values(s)).toEqual({ funds: 9_480_000, byMoney: 79_000, byDebt: 96_000, paid: 2_370_000, left: 6_320_000 });
  });

  it('Balance Sheet after a buy-back', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toMatch(/investments for ₹ 3,45,000\. .* bought back 28,000 equity shares at ₹ 18 each/);
    expect(s.prompt.tables!.flatMap((t) => t.rows.map((r) => r[1]))).toEqual(['15,00,000', '70,000', '8,90,000', '5,20,000', '8,00,000', '2,90,000', '26,90,000', '3,70,000', '3,90,000', '3,00,000', '3,20,000']);
    // 8,90,000 − 1,54,000 − 2,80,000. Total 40,70,000 − 25,000 − 5,04,000.
    expect(values(s)).toEqual({ premium: 224_000, gr: 456_000, pl: 495_000, reserves: 1_231_000, bank: 161_000, total: 3_541_000 });
  });

  it('new preference shares and a bonus', () => {
    const s = deskSheet(unit(3), 7);
    expect(s.prompt.text).toMatch(/has 3,20,000 equity shares[^]*face value of ₹ 2,40,000 at a premium of 10%[^]*back 40,000 equity shares at ₹ 22 each[^]*for every four/);
    expect(s.prompt.tables![0]!.rows.map((r) => r[1])).toEqual(['1,60,000', '21,10,000']);
    expect(values(s)).toEqual({ premium: 480_000, fromGr: 296_000, crr: 160_000, bonus: 700_000, left: 1_114_000 });
  });
});
