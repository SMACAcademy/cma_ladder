import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T17';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['T17.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const plain = (s: string) => Number(s.replace(/[₹,%*\s]/g, ''));
const rows = (s: DeskSheet) => s.answer.flatMap((p) => p.tables ?? [])[0]!.rows;

describe('worked by hand from the printed figures', () => {
  it('boxes for people, minutes and hours do not carry the label “units” on the screen', () => {
    for (const u of units) sweep(u, (s) => { for (const c of s.checkpoints) expect(c.unit, `${u.id} ${c.id}`).not.toBe('units'); });
  });

  it('one counter: Little’s law links numbers and times, and the table of costs adds up to the advice', () => {
    const advice = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const come = read(s, /, (\d+) \S+ arrive/);
      expect((come * c.stay!) / 60).toBeCloseTo(c.inside!, 9);
      expect(c.stay! - c.wait!).toBeCloseTo(60 / read(s, /can serve (\d+)/), 9);
      const waits = Number(/Waiting: .* = \*\*([\d.]+)\*\*/.exec(s.answer[1]!.text)![1]);
      expect(waits).toBeCloseTo((come * c.wait!) / 60, 2);
      const t = rows(s).map((r) => r.slice(1).map(plain));
      expect(t[0]!.map((x, i) => x + t[1]![i]!)).toEqual(t[2]);
      expect(t[2]).toEqual([c.cost1, c.cost2]);
      const yes = /\*\*Yes\.\*\*/.test(s.answer.at(-1)!.text);
      expect(yes).toBe(c.cost2! < c.cost1!);
      advice.add(yes);
    });
    expect(advice.size).toBe(2);
  });

  it('hours of a year: all cases together fill the year, and each share follows from the one before', () => sweep(unit(2), (s) => {
    const c = values(s);
    const year = 8 * read(s, /on (\d+) days/);
    const use = read(s, /needs (\d+) minutes/) / read(s, /every (\d+) minutes/);
    expect(c.idle! + c.one! + c.waits!).toBe(year);
    expect((year - c.idle!) / year).toBeCloseTo(use, 9);
    expect(c.one! / c.idle!).toBeCloseTo(use, 9);
    expect(c.stands! / c.waits!).toBeCloseTo(use, 9);
    // Hours of waiting in the year = sum of n − 1 over all hours; over the arrivals, this is the average wait.
    let [total, h] = [0, c.waits! - c.stands!];
    for (let n = 2; n < 900; n++) { total += (n - 1) * h; h *= use; }
    expect((60 * total) / ((year * 60) / read(s, /every (\d+) minutes/))).toBeCloseTo(c.wait!, 5);
  }));

  it('team: one person fewer cannot cope, totals add up, and the chosen team is the cheapest', () => {
    const chosen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [come, each, pay, stand] = [read(s, /, (\d+) \S+ arrive/), read(s, /can \w+ (\d+) /), read(s, /is paid ₹ ([\d,]+)/), read(s, /the firm, ₹ ([\d,]+)/)];
      const words = ['none', 'one', 'two', 'three', 'four', 'five'];
      const t = rows(s).map((r) => ({ n: words.indexOf(r[0]!.toLowerCase()), lost: plain(r[3]!), wages: plain(r[4]!), total: plain(r[5]!) }));
      expect((t[0]!.n - 1) * each).toBeLessThanOrEqual(come);
      expect(t[0]!.n * each).toBeGreaterThan(come);
      t.forEach((p, i) => {
        expect(p.lost).toBeCloseTo((8 * stand * come) / (p.n * each - come), 5);
        expect(p.wages).toBe(p.n * 8 * pay);
        expect([p.lost, p.total]).toEqual([c[`lost${i + 1}`], c[`cost${i + 1}`]]);
        expect(p.total).toBe(p.lost + p.wages);
      });
      const best = t.reduce((a, b) => (b.total < a.total ? b : a));
      expect(s.answer[3]!.text).toContain(`employ **${words[best.n]} `);
      chosen.add(`${best.n - t[0]!.n}`);
    });
    expect(chosen.size).toBeGreaterThan(1);
  });

  it('theory: every second question comes up', () => {
    const asks = new Set<string>();
    sweep(unit(4), (s) => asks.add(s.prompt.text.split('\n').at(-1)!));
    expect(asks.size).toBe(3);
  });
});
