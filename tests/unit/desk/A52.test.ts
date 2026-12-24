import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A52';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A52.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of A52', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A52.d1', 'A52.d2', 'A52.d3', 'A52.d4', 'A52.d5']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('debtors system', () => {
    const s = deskSheet(unit(1), 7);
    expect(cells(s)).toEqual(['58,200', '22,000', '5,500', '46,000', '2,49,000', '5,400', '4,200', '1,00,000', '1,44,800', '1,26,800', '1,600', '1,200', '15,000', '2,600']);
    expect(s.conventions.join(' ')).toMatch(/cost plus 20%.*10% a year/);
    // One-sixth of 2,40,600 is 40,100, less 15,000, 2,600, 1,600, 1,200 and 4,600.
    expect(values(s)).toEqual({ stock: 57_000, debtors: 33_000, reserve: 9500, net: 199_500, profit: 15_100 });
  });

  it('stock and debtors system with losses', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toMatch(/₹ 4,400 were lost .* ₹ 22,000 were burnt .* ₹ 9,000/);
    expect(cells(s)).toEqual(['49,600', '27,500', '2,56,800', '8,800', '74,000', '1,66,400', '7,600', '1,56,300', '2,000', '18,000']);
    expect(s.conventions[0]).toContain('profit of 25% on that price');
    // Load on net sales of 2,32,800 is 58,200, less breakage at cost 3,300. Fire: 16,500 − 9,000.
    expect(values(s)).toEqual({ stock: 38_400, debtors: 28_000, gross: 54_900, fire: 7500, profit: 27_400 });
  });

  it('dearer credit sales and a count', () => {
    const s = deskSheet(unit(3), 7);
    expect(s.prompt.text).toMatch(/charged 20% above .* had been charged ₹ 8,640/);
    expect(cells(s)).toEqual(['40,800', '2,44,000', '1,20,000', '1,44,000', '52,500', '46,400']);
    expect(s.conventions[0]).toContain('cost plus 60%');
    // Sales kept 2,55,360, less five-eighths of 2,32,800. Book stock 44,800 against 46,400 counted.
    expect(values(s)).toEqual({ extra: 24_000, gap: 1600, gross: 109_860, profit: 58_360 });
  });

  it('final accounts at cost', () => {
    const s = deskSheet(unit(4), 7);
    expect(s.prompt.text).toMatch(/₹ 21,900 were burnt .* ₹ 8,000 from .* ₹ 3,200 is .* ₹ 3,000 were unpaid/);
    expect(cells(s)).toEqual(['57,600', '28,000', '44,000', '2,68,500', '4,200', '1,35,000', '1,47,000', '1,45,900', '2,100', '22,400', '21,000', '29,400']);
    expect(s.conventions[0]).toContain('cost plus 50%');
    // Goods sold 2,70,600 at invoice price cost 1,80,400. Charges: 19,200 + 24,000 + 4,400 + 2,100 + 6,600.
    expect(values(s)).toEqual({ gross: 101_600, net: 45_300, debtors: 27_000, balance: 86_400 });
  });

  it('wholesale price', () => {
    const s = deskSheet(unit(5), 7);
    expect(s.prompt.text).toMatch(/wholesale price is cost plus 25%, and the retail price is cost plus 60%/);
    expect(cells(s)).toEqual(['1,16,000 | 30,000', '5,70,000 | —', '4,37,500 | —', '2,30,000 | —', '— | 3,07,200', '57,000 | 34,000']);
    // At cost: dealers 3,50,000, sent 1,84,000, public 1,92,000. Reserves 6,000 and 4,000.
    expect(values(s)).toEqual({ own: 152_000, branch: 20_000, grossB: 67_200, netH: 78_500, total: 111_700 });
  });
});
