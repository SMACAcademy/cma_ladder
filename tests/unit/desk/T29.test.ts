import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T29';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['T29.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const plain = (x: string | undefined) => Number((x ?? '').replace(/[₹,%*\s]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('boxes for counts do not carry the label “units” on the screen', () => {
    for (const u of units) sweep(u, (s) => { for (const c of s.checkpoints) expect(c.unit).not.toBe('units'); });
  });

  it('record: at the chosen stock the last part pays and the next does not', () => {
    const stocks = new Set<number>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const t = s.prompt.tables![0]!.rows.map((r) => plain(r[1]));
      expect(t.reduce((a, b) => a + b, 0)).toBe(50);
      expect(t.reduce((a, b, k) => a + b * k, 0)).toBe(50 * c.mean!);
      const enough = (k: number) => t.slice(0, k + 1).reduce((a, b) => a + b, 0) * 2;
      expect(enough(c.stock!)).toBeGreaterThan(c.level!);
      expect(enough(c.stock! - 1)).toBeLessThan(c.level!);
      expect(c.buffer).toBe(c.stock! - c.mean!);
      expect(c.more).toBeGreaterThan(0);
      stocks.add(c.stock!);
    });
    expect(stocks.size).toBeGreaterThan(2);
  });

  it('parts bought once: the number costs least, and the shaft is bought at times only', () => {
    const buy = new Set<boolean>();
    const numbers = new Set<number>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const p = s.prompt.tables![0]!.rows.map((r) => plain(r[1]));
      expect(p.reduce((a, b) => a + b, 0)).toBe(100);
      const [price, loss] = [read(s, /A spare \w+ costs ₹ ([\d,]+)/), read(s, /but missing costs ₹ ([\d,]+)/)];
      const total = (n: number) => n * price + (p.reduce((a, v, k) => a + (k > n ? v * (k - n) : 0), 0) * loss) / 100;
      expect(c.none).toBe(total(0));
      expect(c.total).toBe(total(c.number!));
      for (let k = 0; k <= 4; k++) expect(total(k)).toBeGreaterThanOrEqual(c.total!);
      expect(c.last).toBeGreaterThanOrEqual(price);
      expect(c.next).toBeLessThan(price);
      buy.add(c.shaft! >= read(s, /The spare costs ₹ ([\d,]+)/));
      numbers.add(c.number!);
    });
    expect([buy.size, numbers.size]).toEqual([2, 3]);
  });

  it('round: days, units and rupees agree', () => {
    sweep(unit(3), (s) => {
      const c = values(s);
      const days = [1, 2].map((i) => s.prompt.tables![0]!.rows.reduce((a, r) => a + plain(r[i]), 0));
      const more = 1 + read(s, /and (\d+)% more/) / 100;
      expect(c.out! * read(s, /every (\d+) weeks/)).toBe(read(s, /runs (\d+) /));
      expect(7 * c.away!).toBe(c.out! * days[0]!);
      expect(c.pool).toBeCloseTo((c.out! * days[0]! * more) / 7, 9);
      expect(c.small).toBeCloseTo((c.out! * days[1]! * more) / 7, 9);
      const hold = (read(s, /costs ₹ ([\d,]+)\. Holding/) * read(s, /stock costs (\d+)%/)) / 100;
      expect(c.saving! + read(s, /would cost ₹ ([\d,]+)/)).toBeCloseTo((c.pool! - c.small!) * hold, 6);
      expect(c.saving).toBeGreaterThan(0);
    });
  });

  it('theory: every second question comes up', () => {
    const asks = new Set<string>();
    sweep(unit(4), (s) => asks.add(s.prompt.text.split('\n').at(-1)!));
    expect(asks.size).toBe(3);
  });
});
