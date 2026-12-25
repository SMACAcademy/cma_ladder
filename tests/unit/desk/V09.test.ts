import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V09';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V09.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const cell = (x: string) => (/^[(−]/.test(x.replace(/\*/g, '')) ? -1 : 1) * Number(x.replace(/[^\d.]/g, ''));
const last = (s: DeskSheet) => s.answer.at(-1)!.text;
const rupees = (s: DeskSheet) => (s.prompt.text.match(/₹ [\d,]+\d/g) ?? []).map(cell);

describe('worked by hand from the printed figures', () => {
  it('two ways out: the ends add up, average to the expected NPV, and all four cases come up', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [outlay, s1] = rupees(s) as [number, number];
      const ends = s.answer.find((p) => p.text.includes('(c) Ends'))!.tables![0]!.rows;
      expect(ends.reduce((a, r) => a + Number(r[1]), 0)).toBeCloseTo(1, 9);
      expect(Math.abs(ends.reduce((a, r) => a + Number(r[1]) * cell(r[2]!), 0) - c.mean!)).toBeLessThan(1);
      const four = s.answer[0]!.tables![0]!.rows.slice(0, 4);
      expect(Math.abs(four.reduce((a, r) => a + Number(r[1]) * cell(r[2]!), 0) - c.held!)).toBeLessThan(1);
      expect(Math.abs(c.held! + c.gain! - outlay - c.mean!)).toBeLessThan(0.001);
      // The lowest price decides the first square.
      expect(last(s).includes('sell after a low year 1')).toBe(s1 > c.price!);
      seen.add(`${s1 > c.price!} ${last(s).includes('**Start the plan.**')}`);
    });
    expect(seen.size).toBe(4);
  });

  it('stages: the ends of the plan give the expected NPV, and the offer is taken and refused', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [test, trial, , , , , offer] = rupees(s) as number[];
      const t = s.prompt.text;
      const [p, q, f1] = [/passed with a chance of (0\.\d)/, /strong with a chance of (0\.\d)/, /Factors: (0\.\d+)/].map((r) => Number(r.exec(t)![1])) as [number, number, number];
      const ends = [[p * q, c.strong! - trial! * f1], [p * (1 - q), c.weak! - trial! * f1], [1 - p, 0]] as const;
      expect(ends.reduce((a, [w, x]) => a + w * (x - test!), 0)).toBeCloseTo(c.npv!, 3);
      expect(last(s).includes('**Accept')).toBe(offer! > c.npv!);
      seen.add(`${last(s).includes('**Accept')} ${s.answer[0]!.text.includes('**Sell the patent**')}`);
    });
    expect(seen.size).toBe(4);
  });

  it('buy or rent: at the turning point both starts are level, and three kinds of advice come up', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [good, poor, buy, rent] = rupees(s) as [number, number, number, number];
      const fs = /Factors: ([\d., ]+) for/.exec(s.prompt.text)![1]!.split(', ').map(Number);
      const all = fs.reduce((a, x) => a + x, 0);
      const p = c.turn! / 10000;
      const now = (p * good + (1 - p) * poor) * all - buy;
      const first = (p * good + (1 - p) * poor - rent) * fs[0]! + p * c.after!;
      expect(Math.abs(now - first)).toBeLessThan(600);
      const est = Number(/good with a chance of (0\.\d)/.exec(s.prompt.text)![1]);
      expect(c.now! > c.first!).toBe(est > p);
      seen.add(/\*\*Buy now/.test(last(s)) ? 'buy' : c.now! > c.first! ? 'limit' : 'rent');
    });
    expect(seen.size).toBe(3);
  });
});
