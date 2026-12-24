import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A60';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

describe('the written questions of A60', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A60.d1', 'A60.d2', 'A60.d3']));
  deskSuite(units);
});

const unit = (n: number) => units[n - 1]!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r[1]);

/** Each question worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the machine with a new motor', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['32,00,000', '5,18,400', '30,000', '80,000', '45,000', '20,000', '45,000', '70,000']);
    expect(s.prompt.text).toMatch(/10% on the list price\. The motor made up ₹ 5,40,000 .* life of 6 years.* life of 10 years.*₹ 8,80,000\. The new motor will last 8/);
    // 28,80,000 + 30,000 + 80,000 + 25,000. Yearly 90,000 + 2,47,500. New: 1,10,000 + 2,47,500.
    expect(values(s)).toEqual({ cost: 3_015_000, opening: 3_015_000 - 675_000, lost: 360_000, now: 357_500, closing: 2_340_000 - 360_000 + 880_000 - 357_500 });
  });

  it('the land and the machine', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['47,00,000', '45,00,000', '56,00,000', '13,00,000', '9,30,000']);
    expect(s.prompt.text).toContain('life of 10 years');
    // Machine: 13,00,000 less 5,20,000 is 7,80,000. New charge 9,30,000 over 6 years, against 1,30,000 on cost.
    expect(values(s)).toEqual({ back: 200_000, landUp: 900_000, machineUp: 150_000, dep: 155_000, extra: 25_000, closing: 1_025_000 });
  });

  it('the plant that has to be taken down', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/₹ 16,10,000\..*life of 8 years.*₹ 25,00,000\. The discount rate is 8%.*₹ 0\.54 now.*₹ 16,34,640/);
    // 13,50,000, then 14,58,000, then 15,74,640. Yearly depreciation 3,70,000. Rise 60,000 on 22,20,000, over 6 years.
    expect(values(s)).toEqual({ pv: 1_350_000, cost: 2_960_000, end: 1_574_640, charge: 370_000 + 116_640, later: 380_000 });
  });
});
