import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P12/C46';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C46.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string) => Number(s.replace(/[₹,%*\s]|times?/g, ''));

describe('worked by hand from the printed figures', () => {
  it('two companies: the return is also return on assets × multiplier, and the company with more debt is named', () => sweep(unit(1), (s) => {
    const t = s.prompt.tables![0]!;
    const v = (row: number, col: number) => plain(t.rows[row]![col]!);
    const c = values(s);
    for (const [col, id] of [[1, 'r1'], [2, 'r2']] as const) expect(((100 * v(1, col)) / v(2, col)) * (v(2, col) / v(3, col))).toBeCloseTo(c[id]!, 6);
    // Sales that the first company would make at the turnover of the second, at its own margin.
    expect((((v(2, 1) * v(0, 2)) / v(2, 2)) * v(1, 1)) / v(0, 1) / v(3, 1)).toBeCloseTo(c.r3! / 100, 8);
    expect(1 - v(3, 2) / v(2, 2)).toBeGreaterThan(1 - v(3, 1) / v(2, 1));
    expect(s.answer.at(-1)!.text).toContain(`So ${t.head[2]} is the riskier company`);
  }));

  it('a project: residual income moves by the project’s own surplus, and ROI is a weighted average', () => sweep(unit(2), (s) => {
    const rows = s.prompt.tables![0]!.rows.map((r) => plain(r[1]!.split(' years')[0]!));
    const [fixed, working, profit, cost, earns, life] = rows as [number, number, number, number, number, number];
    const k = Number(/capital is (\d+)%/.exec(s.prompt.text)![1]) / 100;
    const c = values(s);
    const own = (earns - cost / life) / cost;
    expect(own).toBeGreaterThan(k);
    expect(own).toBeLessThan(profit / (fixed + working));
    expect(c.ri2! - c.ri1!).toBeCloseTo((own - k) * cost, 4);
    const w = cost / (cost + fixed + working);
    expect(w * own * 100 + (1 - w) * c.roi1!).toBeCloseTo(c.roi2!, 6);
    for (const col of [1, 2]) expect(line(s, /^The division/, /^Profit/, col) - line(s, /^The division/, /^Charge/, col)).toBe(line(s, /^The division/, /^Residual/, col));
  }));

  it('missing figures: every column of the report hangs together, and the comments name the right divisions', () => {
    const lows = new Set<string>();
    sweep(unit(3), (s) => {
      const names = s.prompt.tables![0]!.head.slice(1);
      const v = (l: RegExp, col: number) => plain(s.answer.flatMap((a) => a.tables ?? [])[0]!.rows.find((r) => l.test(r[0]!))![col]!);
      const [rois, ris] = [/^\*\*ROI/, /^\*\*Residual/].map((l) => [1, 2, 3].map((col) => v(l, col))) as [number[], number[]];
      for (const col of [1, 2, 3]) {
        expect(v(/^Margin/, col) * v(/^Asset turnover/, col)).toBeCloseTo(rois[col - 1]!, 8);
        expect((v(/^Operating profit/, col) / v(/^Operating assets/, col)) * 100).toBeCloseTo(rois[col - 1]!, 8);
        expect(v(/^Operating profit/, col) / v(/^Sales/, col)).toBeCloseTo(v(/^Margin/, col) / 100, 8);
        expect(v(/^Operating profit/, col) - v(/^Charge/, col)).toBe(ris[col - 1]);
      }
      // What the question prints is also in the report.
      s.prompt.tables![0]!.rows.forEach((r) => r.slice(1).forEach((c, i) => c !== '?' && expect(v(new RegExp(`^(\\*\\*)?${r[0]}`), i + 1)).toBe(plain(c))));
      const text = s.answer.at(-1)!.text;
      const low = names[rois.indexOf(Math.min(...rois))]!;
      expect(text).toContain(`By ROI, ${names[rois.indexOf(Math.max(...rois))]} is best`);
      expect(text).toContain(`By residual income, ${names[ris.indexOf(Math.max(...ris))]} is best`);
      expect(text).toContain(`${low} has the lowest ROI`);
      // The first division trails one other in turnover and one in margin: either answer earns the mark.
      if (low === names[0]) expect(s.guide.at(-1)!.text).toMatch(/turnover [\d.]+ or margin \d+%$/);
      lows.add(/thin/.test(text) ? 'margin' : 'turnover');
      expect(/thin/.test(text)).toBe(low === names[1]);
    });
    expect(lows.size).toBe(2);
  });

  it('theory: all three second parts come up, with seven points each time', () => {
    const asks = new Set<string>();
    sweep(unit(4), (s) => {
      asks.add(s.prompt.text.split('\n').at(-1)!);
      expect(s.answer.map((a) => a.text.split('\n').length - 1)).toEqual([4, 3]);
    });
    expect(asks.size).toBe(3);
  });
});
