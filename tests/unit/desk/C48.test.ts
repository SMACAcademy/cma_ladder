import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P12/C48';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string) => Number(s.replace(/[₹,%*\s]/g, ''));
const find = (text: string, re: RegExp) => plain(re.exec(text)![1]!);

describe('worked by hand from the printed figures', () => {
  it('boxes for hours and people do not carry the label “units” on the screen', () => {
    for (const u of units) sweep(u, (s) => { for (const c of s.checkpoints) expect(c.unit, `${u.id} ${c.id}`).not.toBe('units'); });
  });

  it('two orders: index and factors are true, the statements add up, and only fixed overhead parts full cost from the lowest price', () => sweep(unit(4), (s) => {
    const rate = find(s.prompt.text, /curve of (\d+)%/);
    const b = Math.round((Number(/= −(0\.\d+); log of 2/.exec(s.prompt.text)![1]) / 0.301) * 1000) / 1000;
    expect(b).toBeCloseTo(-Math.log2(rate / 100), 3);
    for (const [x, f] of s.prompt.tables![1]!.rows) expect(Math.abs(Number(f) - Number(x) ** -b)).toBeLessThan(0.00051);
    const c = values(s);
    for (const r of s.answer[1]!.tables![0]!.rows.slice(0, 2)) expect(plain(r[1]!.split('=')[1]!) * plain(r[0]!.replace('First', ''))).toBeCloseTo(plain(r[2]!), 4);
    const v = (cap: RegExp, l: RegExp) => line(s, cap, l);
    for (const [cap, full] of [[/^First order/, c.full1], [/^Repeat order/, c.full2]] as const) {
      expect(v(cap, /^Material/) + v(cap, /^Wages/) + v(cap, /^Variable/) + v(cap, /^Fixed/)).toBe(v(cap, /^Full cost/));
      expect(v(cap, /^Full cost/)).toBeCloseTo(full!, 4);
    }
    expect(c.full2! - c.low!).toBeCloseTo(v(/^Repeat order/, /^Fixed/), 4);
    expect(c.full2).toBeLessThan(c.full1!);
  }));

  it('quotation: the table halves nothing but the average, and the columns add up', () => sweep(unit(1), (s) => {
    const t = s.answer[0]!.tables![0]!.rows;
    const rate = find(s.prompt.text, /curve of (\d+)%/) / 100;
    let average = find(s.prompt.text, /took ([\d,]+) labour/);
    t.forEach((r, i) => {
      if (i > 0) average *= rate;
      expect(plain(r[1]!.split('=').at(-1)!)).toBeCloseTo(average, 6);
      expect(plain(r[2]!)).toBeCloseTo(average * Number(r[0]), 6);
    });
    const made = find(s.prompt.text, /has built (\d+)/);
    const more = find(s.prompt.text, /price for (\d+) more/);
    expect(Number(t.at(-1)![0])).toBe(made + more);
    expect(values(s).hours).toBe(plain(t.at(-1)![2]!) - plain(t.find((r) => Number(r[0]) === made)![2]!));
    const v = (l: RegExp) => line(s, /^Quotation/, l);
    expect(v(/^Material/) + v(/^Wages/) + v(/^Variable/) + v(/^Fixed/)).toBe(v(/^Total cost/));
    expect(v(/^Total cost/) + v(/^Profit/)).toBe(v(/^Price/));
    expect(plain(s.prompt.tables![0]!.rows[0]![1]!) * more).toBe(v(/^Material/));
  }));

  it('past months: averages of the table give the rate, and the plan has just enough fitters', () => sweep(unit(2), (s) => {
    const x = find(s.prompt.text, /show (\d+) units/);
    const [may, june] = [find(s.prompt.text, /units in ([\d,]+) labour/), find(s.prompt.text, /more in ([\d,]+) hours/)];
    const c = values(s);
    const [a1, a2] = [may / x, (may + june) / (2 * x)];
    expect((100 * a2) / a1).toBeCloseTo(c.rate!, 6);
    expect(4 * x * a2 * (a2 / a1) - may - june).toBeCloseTo(c.july!, 4);
    const month = find(s.prompt.text, /works (\d+) hours/);
    expect(c.men! * month).toBeGreaterThanOrEqual(c.july!);
    expect((c.men! - 1) * month).toBeLessThan(c.july!);
    expect(c.plain! * month).toBeGreaterThanOrEqual(2 * june);
    expect((c.plain! - 1) * month).toBeLessThan(2 * june);
  }));

  it('contract: only labour differs, and both a profit and a loss come up', () => {
    const ends = new Set<string>();
    sweep(unit(3), (s) => {
      const v = (l: RegExp, col: number) => line(s, /^Contract for/, l, col);
      for (const col of [1, 2]) {
        expect(v(/^Material/, col) + v(/^Labour/, col) + v(/^Fixed/, col)).toBe(v(/^Total/, col));
        expect(v(/^Contract price/, col) - v(/^Total/, col)).toBe(v(/^Profit or/, col));
      }
      expect(v(/^Material/, 1) + v(/^Fixed/, 1)).toBe(v(/^Material/, 2) + v(/^Fixed/, 2));
      expect(v(/^Contract price/, 1)).toBe(v(/^Total/, 1) * 1.25);
      const box = s.checkpoints.at(-1)!;
      expect(v(/^Profit or/, 2)).toBe((box.label === 'Actual loss' ? -1 : 1) * box.value);
      ends.add(box.label);
    });
    expect(ends.size).toBe(2);
  });
});
