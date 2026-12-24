import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A55';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A55.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of A55', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A55.d1', 'A55.d2', 'A55.d3', 'A55.d4']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('stock not valued at cost', () => {
    const s = deskSheet(unit(1), 7);
    expect(cells(s)).toEqual(['94,400', '7,46,000', '44,000', '10,00,000', '1,89,600', '3,68,500', '20,000', '28,000', '5,10,000', '18,000', '1,14,000']);
    expect(s.conventions[0]).toMatch(/20% below cost.*20% above cost/);
    // Cost of sales 1,18,000 + 7,46,000 + 44,000 − 1,58,000 = 7,50,000. Stock 1,58,000 + 3,48,500 + 28,000 − 3,82,500.
    expect(values(s)).toEqual({ close: 158_000, rate: 25, stock: 152_000, loss: 134_000, claim: 100_500 });
  });

  it('slow-moving goods', () => {
    const s = deskSheet(unit(2), 7);
    expect(cells(s)).toEqual(['1,28,000', '6,62,000', '7,60,000', '2,00,000', '2,28,500', '4,91,000', '12,000', '40,000']);
    expect(s.prompt.text).toMatch(/₹ 40,000, .* ₹ 20,000 .* ₹ 21,000\. .* ₹ 4,000 /);
    // Cost of sales 1,28,000 + 6,62,000 − 2,20,000 = 5,70,000. Normal stock 1,80,000 + 2,28,500 − 75% of 4,70,000.
    expect(values(s)).toEqual({ rate: 25, normal: 56_000, total: 60_000, loss: 48_000, claim: 32_000 });
  });

  it('incomplete records', () => {
    const s = deskSheet(unit(3), 7);
    expect(cells(s)).toEqual(['93,000', '73,000', '62,000', '4,00,500', '3,500', '3,73,000', '2,000', '77,000', '77,000', '60,000']);
    expect(s.prompt.text).toMatch(/₹ 9,000\. .* ₹ 42,000 /);
    expect(s.conventions.join(' ')).toMatch(/plus 25%.*₹ 28,000.*₹ 12,000 .*₹ 3,000 /);
    // 93,000 + 3,58,000 − 4,57,000 ÷ 1.25 = 85,400, of which 22,400 lay with customers. Claim 54,000 × 2/3.
    expect(values(s)).toEqual({ credit: 408_000, bought: 373_000, owned: 85_400, burnt: 63_000, claim: 36_000 });
    // Purchases are printed net, so that the debit side adds up as printed.
    const debit = s.answer.flatMap((b) => b.tables ?? []).find((t) => t.caption?.startsWith('Memorandum'))!.rows.map((r) => r.slice(0, 2));
    expect(debit).toContainEqual(['To Purchases, less own use and samples (note 3)', '3,58,000']);
    expect(debit.some(([label]) => label?.startsWith('Less'))).toBe(false);
  });

  it('two fires', () => {
    const s = deskSheet(unit(4), 7);
    expect(cells(s)).toEqual(['1,00,000 | —', '5,12,000 | 1,52,500', '— | 24,000', '4,00,000 | 1,70,000', '1,20,000 | 5,100']);
    expect(s.conventions[0]).toMatch(/25% of sales.* 5% .*12%/);
    // 75 × 1.12 = 84 on 105. Stock 1,12,000 + 5,12,000 − 3,20,000, then 1,20,000 + 1,28,500 − 1,36,000. Policy left 75,000.
    expect(values(s)).toEqual({ rate: 20, stock1: 304_000, claim1: 115_000, stock2: 112_500, claim2: 71_600 });
  });
});
