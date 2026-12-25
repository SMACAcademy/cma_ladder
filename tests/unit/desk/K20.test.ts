import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K20';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K20.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const cell = (x: string) => (x.includes('(') ? -1 : 1) * Number(x.replace(/[*(),₹\s]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('two starts: both win at times, and the ends of the plan average to its worth', () => {
    const [wins, hangs] = [new Set<string>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const c = values(s);
      const rows = s.answer[3]!.tables![0]!.rows;
      const best = Math.max(c.big!, c.small!);
      expect(rows.reduce((a, r) => a + Number(r[1]), 0)).toBeCloseTo(1, 9);
      // Rounded at each step, so a few rupees apart.
      expect(Math.abs(rows.reduce((a, r) => a + Number(r[1]) * cell(r[2]!), 0) - best)).toBeLessThan(5);
      expect(Math.round(1000 * rows.filter((r) => cell(r[2]!) < 0).reduce((a, r) => a + Number(r[1]), 0)) / 10).toBeCloseTo(c.lose!, 9);
      expect(JSON.stringify(s)).not.toContain('tenths');
      wins.add(/\*\*Start (small|large)\./.exec(s.answer[6]!.text)![1]!);
      const other = Math.min(c.big!, c.small!);
      const hang = best - c.right! < other;
      hangs.add(hang);
      expect(s.answer[5]!.text.includes('The advice hangs on this right.')).toBe(hang);
    });
    expect(wins.size).toBe(2);
    expect(hangs.size).toBe(2);
  });

  it('report: below the ceiling, bought at times and refused at others', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      expect(c.worth!).toBeLessThan(c.sure!);
      const [paths, parts] = s.answer[1]!.tables!;
      expect(paths!.rows.reduce((a, r) => a + Number(r[3]), 0)).toBeCloseTo(1, 9);
      // For each batch, both reports together give its average without a report.
      const sums = parts!.rows.map((r) => cell(r[1]!) + cell(r[2]!));
      expect(Math.max(...sums)).toBe(c.blind);
      seen.add(s.answer[4]!.text.includes('**Buy the report.**'));
    });
    expect(seen.size).toBe(2);
  });

  it('land: the estimate lies on the side of the turning point that the advice names', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const p = 100 * Number(/\(chance (0\.\d+)\)/.exec(s.prompt.text)![1]);
      const waits = s.answer[4]!.text.includes('**Take the right.**');
      expect(p < c.turn!).toBe(waits);
      // The turning point, once more from the printed amounts. Without the right, there is no later purchase.
      const [cost, good, bad, fee, more] = (s.prompt.text.match(/₹ [\d,]+/g) ?? []).map(cell) as [number, number, number, number, number];
      const f = Number(/is (0\.\d{3})/.exec((s.conventions ?? []).join(' '))![1]);
      const [now, right] = [good - bad, (good - cost - more) * f];
      expect(Math.abs((100 * (cost - bad - fee)) / (now - right) - c.turn!)).toBeLessThanOrEqual(0.5001);
      expect(s.prompt.text).toContain('Without the right, the land goes to another buyer.');
      seen.add(waits);
    });
    expect(seen.size).toBe(2);
  });
});
