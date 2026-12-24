import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A85';
import { deskSuite } from './desk.suite';

describe('the written questions of A85', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A85.d1', 'A85.d2', 'A85.d3']));
  deskSuite(units, { theory: ['A85.d3'], noAccounts: ['A85.d1', 'A85.d2'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('six events are right by hand', () => {
    // 9,30,000 − 8,00,000; 80% of 8,00,000; 2,40,000 over ten years for six months; 6,000 shares at 60.
    expect(values(1)).toEqual({ gap: 130_000, bad: 640_000, cost: 4_240_000, dep: 12_000, correct: 6_668_000, fall: 360_000 });
  });

  it('a corrected balance sheet is right by hand', () => {
    // 8,000 at 410; 70,50,000 + 3,20,000 + 4,50,000 + 4,00,000 − 6,12,000; time given by 26 March, so only the dividend leaves.
    expect(values(2)).toEqual({ shares: 3_280_000, stock: 2_750_000, bad: 612_000, debtors: 2_668_000, retained: 7_608_000, current: 2_050_000 });
  });

  it('a waiver of April leaves the whole loan current', () => {
    const late = Array.from({ length: 20 }, (_, i) => deskSheet(units[1]!, i + 1)).find((s) => s.prompt.text.includes('On 18 April 2027'))!;
    const [loan, part] = [/owes a bank ₹ ([\d,]+), of which ₹ ([\d,]+)/.exec(late.prompt.text)!].flatMap((m) => [m[1]!, m[2]!]).map((x) => Number(x.replace(/,/g, ''))) as [number, number];
    const dividend = Number(/dividend of ₹ ([\d,]+)/.exec(late.prompt.text)![1]!.replace(/,/g, ''));
    const draft = Number(late.prompt.tables![0]!.rows.find((r) => r[0] === 'Current liabilities')![1]!.replace(/,/g, ''));
    expect(late.checkpoints.at(-1)!.value).toBe(draft - dividend - part + loan);
  });
});
