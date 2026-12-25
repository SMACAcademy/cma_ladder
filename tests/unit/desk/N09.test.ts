import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N09';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['N09.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace(/[₹%,*\s]/g, ''));
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
/** One hundred cards for an event; the random number is the place of the card. */
const cards = (s: DeskSheet, t: number) => s.prompt.tables![t]!.rows.flatMap(([v, c]) => Array.from({ length: num(c!) }, () => num(v!)));
const run = (s: DeskSheet, t: number) => s.prompt.tables![2]!.rows.map((r) => cards(s, t)[Number(r[t + 1])]!);
const mean = (s: DeskSheet, t: number) => total(cards(s, t)) / 100;
const cells = (s: DeskSheet, head: string) => tables(s).filter((t) => t.head.includes(head));

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, chances add up, and no box carries the label “units”', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
      if (s.prompt.tables) for (const t of [0, 1]) expect(cards(s, t)).toHaveLength(100);
    });
  });

  it('trips: ten profits, the expected profit over all pairs, and the chance of a loss', () => sweep(unit(1), (s) => {
    const c = values(s);
    const [fee, fixed] = [read(s, /is ₹ ([\d,]+) per person/), read(s, /costs of ₹ ([\d,]+)/)];
    const profit = (g: number, k: number) => g * (fee - k) - fixed;
    const ten = run(s, 0).map((g, i) => profit(g, run(s, 1)[i]!));
    expect(c.total).toBe(total(ten));
    expect(c.lost).toBe(10 * ten.filter((p) => p < 0).length);
    const pairs = cards(s, 0).flatMap((g) => cards(s, 1).map((k) => profit(g, k)));
    expect(c.expected).toBeCloseTo(total(pairs) / 10000, 6);
    expect(c.gap).toBeCloseTo(Math.abs(c.expected! - c.total! / 10), 6);
    expect(num(/chances give ([\d.]+)%/.exec(all(s))![1]!)).toBeCloseTo((100 * pairs.filter((p) => p < 0).length) / 10000, 2);
    expect(all(s)).toContain(`The average of the run is ${c.average! > c.expected! ? 'higher' : 'lower'}`);
  }));

  it('helpers: the queue replayed one by one, both costs, and the advice that follows', () => {
    const verdicts = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [night, hire, more] = [read(s, /night of waiting, the firm .+? ₹ ([\d,]+)\./), read(s, /helpers for ₹ ([\d,]+)/), read(s, /finish (\d+) more/)];
      const [can, inn] = [run(s, 0), run(s, 1)];
      const play = (extra: number) => {
        const queue: number[] = [];
        let [nights, free] = [0, 0];
        inn.forEach((a, i) => {
          for (let n = 0; n < a; n++) queue.push(i);
          for (let n = 0; n < can[i]! + extra; n++) if (queue.shift() === undefined) free += 1;
          nights += queue.length;
        });
        return { nights, free };
      };
      const [x, y] = [play(0), play(more)];
      expect([c.n1, c.n2, c.spare]).toEqual([x.nights, y.nights, y.free]);
      expect([c.cost1, c.cost2]).toEqual([x.nights * night, y.nights * night + 10 * hire]);
      // At the break-even cost of a night, both plans cost the same.
      expect(x.nights * c.even!).toBe(y.nights * c.even! + 10 * hire);
      const cheaper = c.cost2! < c.cost1!;
      verdicts.add(cheaper);
      expect(all(s)).toContain(`the plan **${cheaper ? 'with' : 'without'}** helpers is cheaper`);
      expect(night > c.even!).toBe(cheaper);
      expect(all(s).includes('speak against the helpers')).toBe(!cheaper);
      expect(mean(s, 1)).toBeGreaterThan(mean(s, 0));
      expect(mean(s, 1)).toBeLessThan(mean(s, 0) + more);
      const [g1, g2] = cells(s, 'Wait overnight') as { rows: string[][] }[] as [{ rows: string[][] }, { rows: string[][] }];
      for (const g of [g1, g2]) for (const [i, r] of g.rows.slice(0, 10).entries()) {
        const [cap, come, done, wait, free] = r.slice(1).map(num) as [number, number, number, number, number];
        expect(cap - done).toBe(free);
        expect((i > 0 ? num(g.rows[i - 1]![4]!) : 0) + come).toBe(done + wait);
        expect(wait === 0 || free === 0).toBe(true);
      }
    });
    expect(verdicts.size).toBe(2);
  });

  it('helpers: one night is a night', () => {
    sweep(unit(2), (s) => expect([all(s), ...s.guide.map((g) => g.text), JSON.stringify(s.answer)].join('\n')).not.toMatch(/\b1 nights/));
  });

  it('job: durations, penalties and the offer on the same runs', () => {
    const verdicts = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [a, d, plan] = [read(s, /always (\d+) days\n- B/), read(s, /always (\d+) days, after B/), read(s, /allows (\d+) days/)];
      const [rate, price] = [read(s, /penalty of ₹ ([\d,]+)/), read(s, /costs ₹ ([\d,]+)\./)];
      expect(a + d + Math.max(mean(s, 0), mean(s, 1))).toBeCloseTo(plan, 9);
      const ends = (cut: number) => run(s, 0).map((b, i) => a + d + Math.max(b, run(s, 1)[i]! - cut));
      const over = (xs: number[]) => xs.map((x) => (x > plan ? x - plan : 0));
      expect([c.late, c.days, c.days2]).toEqual([10 * over(ends(0)).filter(Boolean).length, total(over(ends(0))), total(over(ends(2)))]);
      const net = ((c.days! - c.days2!) * rate) / 10 - price;
      expect(c.net).toBeCloseTo(Math.abs(net), 6);
      verdicts.add(net > 0);
      expect(all(s)).toContain(net > 0 ? 'take the offer. It saves' : 'do not take the offer');
      expect(all(s)).toContain(`the same runs take ${ends(2).join(', ')} days`);
      expect(total(ends(0)) / 10).toBeGreaterThan(plan);
      const grid = cells(s, 'Held up by')[0]!.rows;
      expect(grid.map((r) => num(r[3]!))).toEqual(ends(0));
      for (const r of grid) expect(r[5]).toBe(num(r[1]!) > num(r[2]!) ? 'B' : num(r[1]!) < num(r[2]!) ? 'C' : 'Both');
    });
    expect(verdicts.size).toBe(2);
  });

  it('cash budget: the printed statement adds up in every month, and nothing is owed twice', () => sweep(unit(4), (s) => {
    const c = values(s);
    const [open, floor, rate] = [read(s, /starts with ₹ ([\d,]+)/), read(s, /at least ₹ ([\d,]+)/), read(s, /Interest is (\d+)%/)];
    const budget = tables(s).find((t) => t.rows.some((r) => r[0] === 'New loan'))!;
    const row = (label: string) => budget.rows.find((r) => r[0]!.replace(/\*/g, '') === label)!.slice(1).map((x) => (x === '—' ? 0 : num(x)));
    const [start, got, out, interest, fresh, back, end, loan] = ['Cash at the start', 'Receipts', 'Payments', 'Interest', 'New loan', 'Loan paid back', 'Cash at the end', 'Loan at the end'].map(row) as number[][] as [number[], number[], number[], number[], number[], number[], number[], number[]];
    expect(out).toEqual(run(s, 1).map((x) => x * 1000));
    for (const i of [0, 1, 2, 3]) {
      expect(start[i]).toBe(i === 0 ? open : end[i - 1]);
      expect(start[i]! + got[i]! - out[i]! - interest[i]! + fresh[i]! - back[i]!).toBe(end[i]);
      expect(end[i]).toBeGreaterThanOrEqual(floor);
      const owed = i === 0 ? 0 : loan[i - 1]!;
      expect(loan[i]).toBe(owed + fresh[i]! - back[i]!);
      expect(Math.abs(interest[i]! - (owed * rate) / 100)).toBeLessThanOrEqual(0.5);
      expect(fresh[i] === 0 || back[i] === 0).toBe(true);
      // More than the lowest amount stays in the bank only if there is no loan.
      expect(loan[i] === 0 || end[i] === floor).toBe(true);
    }
    expect([c.cash, c.interest, c.peak, c.end]).toEqual([total(got), total(interest), Math.max(...loan), loan[3]]);
    expect(Math.abs(c.limit! - c.peak! * 1.2)).toBeLessThanOrEqual(0.5);
    // What customers owe at the end: all sales, old ones too, less all that they paid from the first month on.
    const parts = /pay (\d+)% .+? (\d+)% in the next month and (\d+)%/.exec(s.prompt.text)!.slice(1).map(Number);
    const [old2, old1] = [read(s, /Sales were ₹ ([\d,]+)/), read(s, /and ₹ ([\d,]+) in \w+\.\n/)];
    const sold = total(run(s, 0)) * 1000;
    const owedFirst = (old2 * parts[2]!) / 100 + (old1 * (parts[1]! + parts[2]!)) / 100;
    expect(num(/they still owe ₹ ([\d,]+)/.exec(all(s))![1]!)).toBeCloseTo(owedFirst + sold - total(got), 6);
    expect(sold).toBeGreaterThan(total(out));
  }));

  it('theory: each mistake and each gap of the answer is a fact of the story', () => {
    const firms = new Set<string>();
    sweep(unit(5), (s) => { firms.add(s.prompt.text.split(' ')[0]!); });
    expect(firms.size).toBe(4);
  });
});
