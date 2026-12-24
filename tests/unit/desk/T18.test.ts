import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T18';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['T18.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string) => Number(s.replace('−', '-').replace(/[₹,%*\s]/g, ''));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const read = (s: DeskSheet, re: RegExp) => plain(re.exec(s.prompt.text)![1]!);
const tables = (s: DeskSheet) => s.answer.flatMap((p) => p.tables ?? []);
/** Values for the printed random numbers, read off the ranges printed in the answer. */
const looked = (s: DeskSheet, answerTable: number, numberTable: number, row = 0) => {
  const ranges = tables(s)[answerTable]!.rows.map((r) => ({ v: Number(r[0]), ends: r[3]!.split(' – ').map(Number) }));
  expect(ranges[0]!.ends[0]).toBe(0);
  expect(ranges.at(-1)!.ends[1]).toBe(99);
  ranges.slice(1).forEach((r, i) => expect(r.ends[0]).toBe(ranges[i]!.ends[1]! + 1));
  const given = s.prompt.tables![answerTable]!.rows;
  ranges.forEach((r, i) => expect(r.ends[1]! - r.ends[0]! + 1).toBe(parseInt(given[i]![1]!, 10)));
  const all = s.prompt.tables![numberTable]!.rows;
  const numbers = all.length > 2 ? all.map((r) => r[row + 1]!) : all[row]!.slice(1);
  return numbers.map((n) => ranges.find((r) => Number(n) >= r.ends[0]! && Number(n) <= r.ends[1]!)!.v);
};

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, so that it can be read on a phone', () => {
    for (const u of units) sweep(u, (s) => { for (const t of [...(s.prompt.tables ?? []), ...tables(s)]) expect(t.head.length, u.id).toBeLessThanOrEqual(7); });
  });

  it('boxes for goods, minutes and thousands do not carry the label “units” on the screen', () => {
    for (const u of units) sweep(u, (s) => { for (const c of s.checkpoints) expect(c.unit, `${u.id} ${c.id}`).not.toBe('units'); });
  });

  it('two quantities: each day by itself, and the better one is advised', () => {
    const advice = new Set<number>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const demand = looked(s, 0, 1);
      const [cost, price] = [read(s, /morning at (₹ [\d,]+)/), read(s, /sells them at (₹ [\d,]+)/)];
      const scrap = plain(/at (₹ [\d,]+) each\. The first/.exec(s.prompt.text)![1]!);
      const quantities = [read(s, /if (\d+) are bought/), read(s, /for (\d+) a day/)];
      const rows = tables(s)[1]!.rows.slice(0, -1);
      quantities.forEach((q, k) => {
        const sold = demand.map((d) => (d < q ? d : q));
        expect(rows.map((r) => Number(r[3 + k]))).toEqual(sold);
        expect(c[`sold${k + 1}`]).toBe(add(sold));
        expect(c[`profit${k + 1}`]).toBe(add(sold.map((x) => x * (price - cost) - (q - x) * (cost - scrap))));
      });
      const better = c.profit1! > c.profit2! ? 0 : 1;
      expect(s.answer.at(-1)!.text).toContain(`Buying **${quantities[better]} a day**`);
      advice.add(better);
    });
    expect(advice.size).toBe(2);
  });

  it('cash: the balance is carried from week to week, and the limit covers every week', () => sweep(unit(2), (s) => {
    const c = values(s);
    const [r, p] = [looked(s, 0, 2, 0), looked(s, 1, 2, 1)];
    let b = read(s, /has (₹ \d+) thousand/);
    const shown = tables(s)[2]!.rows.slice(1, -1);
    shown.forEach((row, i) => { b += r[i]! - p[i]!; expect(plain(row[4]!)).toBe(b); expect(b + c.loan!).toBeGreaterThanOrEqual(0); });
    expect(shown.some((row) => plain(row[4]!) === -c.loan!)).toBe(true);
    expect([c.in, c.out, c.close]).toEqual([add(r), add(p), b]);
    const loans = shown.filter((row) => plain(row[4]!) < 0).length;
    expect(s.answer[3]!.text).toContain(loans === 1 ? 'One week ends' : `${loans} weeks end`);
  }));

  it('desk: starts, ends and waits fit together, and the averages follow', () => sweep(unit(3), (s) => {
    const c = values(s);
    const [gaps, services] = [looked(s, 0, 2, 0), looked(s, 1, 2, 1)];
    const rows = tables(s)[2]!.rows.slice(0, -1).map((r) => r.map(Number) as [number, number, number, number, number, number]);
    rows.forEach(([, come, start, end, wait, idle], i) => {
      const before = i === 0 ? 0 : rows[i - 1]![3];
      expect(come).toBe(add(gaps.slice(0, i + 1)));
      expect(start).toBe(Math.max(come, before));
      expect(end - start).toBe(services[i]);
      expect([wait, idle]).toEqual([start - come, start - before]);
      expect(wait * idle).toBe(0);
    });
    expect([c.work, c.end, c.wait, c.idle]).toEqual([add(services), rows.at(-1)![3], add(rows.map((r) => r[4])), add(rows.map((r) => r[5]))]);
    expect(s.answer.at(-1)!.text).toContain(`still ${rows.filter((r) => r[4] > 0).length} of the 7`);
  }));

  it('stock rules: each order arrives two days later, goods add up, and the cheaper rule is chosen', () => {
    const chosen = new Set<string>();
    sweep(unit(4), (s) => {
      const c = values(s);
      const demand = looked(s, 0, 1);
      const [keep, order, short] = [read(s, /overnight costs (₹ [\d,]+)/), read(s, /an order costs (₹ [\d,]+)/), read(s, /not supplied costs (₹ [\d,]+)/)];
      ['A', 'B'].forEach((name, k) => {
        const [level, quantity] = [read(s, new RegExp(`Rule ${name}: if (\\d+)`)), read(s, new RegExp(`Rule ${name}: .*order (\\d+)`))];
        const days = tables(s)[1 + k]!.rows.slice(0, -1).map((r) => r.map((x) => (x === '–' ? 0 : Number(x))) as [number, number, number, number, number, number, number]);
        let stock = read(s, /day 1 is (\d+)/);
        days.forEach(([, got, want, sold, lost, close, ordered], i) => {
          expect(want).toBe(demand[i]);
          expect(got).toBe(days[i - 2]?.[6] ?? 0);
          expect(sold + lost).toBe(want);
          expect(close).toBe(stock + got - sold);
          expect(lost > 0 ? close : 0).toBe(0);
          const onTheWay = (days[i - 1]?.[6] ?? 0) > 0;
          expect(ordered).toBe(close <= level && !onTheWay ? quantity : 0);
          stock = close;
        });
        const cost = keep * add(days.map((d) => d[5])) + order * days.filter((d) => d[6] > 0).length + short * add(days.map((d) => d[4]));
        expect(c[`cost${k + 1}`]).toBe(cost);
      });
      const best = c.cost1! < c.cost2! ? 'A' : 'B';
      expect(s.answer.at(-1)!.text).toMatch(new RegExp(`Rule ${best} costs ₹ [\\d,]+ less in these 8 days, since (?:fewer|less)`));
      chosen.add(best);
    });
    expect(chosen.size).toBe(2);
  });

  it('theory: every second question comes up', () => {
    const asks = new Set<string>();
    sweep(unit(5), (s) => asks.add(s.prompt.text.split('\n').at(-1)!));
    expect(asks.size).toBe(3);
  });
});
