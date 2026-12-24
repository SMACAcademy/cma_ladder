import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P12/C47';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C47.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string) => Number(s.replace(/[₹,%*\s]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('EVA: the capital charge is what each source asks for, and the statement adds up', () => sweep(unit(1), (s) => {
    const m = /bonds is (\d+)%.* market (\d+)%.* company ([\d.]+)\. .* tax is (\d+)%/.exec(s.prompt.text)!.slice(1).map(Number) as [number, number, number, number];
    const [[, pbit], [, equity], [name, loan]] = s.prompt.tables![0]!.rows as [string[], string[], string[]];
    const [p, e, d, i] = [plain(pbit!), plain(equity!), plain(loan!), parseInt(name!, 10)];
    const askedByOwners = (e * (m[0] + m[2] * (m[1] - m[0]))) / 100;
    const askedByLenders = ((d * i) / 100) * (1 - m[3] / 100);
    const c = values(s);
    expect((c.k! / 100) * (e + d)).toBeCloseTo(askedByOwners + askedByLenders, 4);
    expect(c.eva).toBeCloseTo(p - (p * m[3]) / 100 - askedByOwners - askedByLenders, 4);
    expect(c.net! - c.eva!).toBeCloseTo(askedByOwners, 4);
    const v = (l: RegExp) => line(s, /^Economic value added/, l);
    expect(v(/^Profit before/) - v(/^Less: income tax/)).toBe(v(/^Operating profit/));
    expect(v(/^Operating profit/) - v(/^Less: capital/)).toBe(v(/^Economic value/));
  }));

  it('research: the adjustment moves the lead to the division that does research, and both statements add up', () => sweep(unit(2), (s) => {
    const c = values(s);
    expect(c.eva1).toBeLessThan(c.eva2!);
    expect(c.adj).toBeGreaterThan(c.eva2!);
    const [spent, years, k] = [plain(/spent (₹ [\d,]+)/.exec(s.prompt.text)![1]!), Number(/evenly over (\d)/.exec(s.prompt.text)![1]), Number(/divisions is (\d+)%/.exec(s.prompt.text)![1])];
    expect(c.gain).toBeCloseTo((spent * (years - 1)) / years - (spent * k) / 100, 4);
    const v = (l: RegExp) => line(s, /^Adjusted EVA/, l);
    expect(v(/^Operating profit after tax as/) + v(/^Add/) - v(/^Less: part/)).toBe(v(/^Adjusted operating/));
    expect(v(/^Adjusted operating/) - v(/^Less: capital/)).toBe(v(/^Adjusted economic/));
    for (const col of [1, 2]) expect(line(s, /^EVA with/, /^Operating/, col) - line(s, /^EVA with/, /^Less/, col)).toBe(line(s, /^EVA with/, /^Economic/, col));
  }));

  it('leverage: the profit gives the printed leverage back, and EVA is net profit less what the shareholders expect', () => sweep(unit(4), (s) => {
    const c = values(s);
    const l = Number(/leverage is ([\d.]+) times/.exec(s.prompt.text)![1]);
    const [ke, tax] = [Number(/expect ([\d.]+)%/.exec(s.prompt.text)![1]), Number(/tax is (\d+)%/.exec(s.prompt.text)![1])];
    expect(c.pbit! / (c.pbit! - c.interest!)).toBeCloseTo(l, 8);
    const [a, b] = s.prompt.tables![0]!.rows.map((r) => plain(r[1]!)) as [number, number];
    expect(((c.pbit! - c.interest!) * (100 - tax)) / 100 - ((a + b) * ke) / 100).toBeCloseTo(c.eva!, 4);
    const v = (r: RegExp) => line(s, /^Economic value added/, r);
    expect(v(/^Profit before/) - v(/^Less: income tax/)).toBe(v(/^Operating profit/));
    expect(v(/^Operating profit/) - v(/^Less: capital/)).toBe(v(/^Economic value/));
  }));

  it('scorecard: eight measures and three points, with all three second parts in use', () => {
    const asks = new Set<string>();
    sweep(unit(3), (s) => asks.add(s.prompt.text.split('\n').at(-1)!));
    expect(asks.size).toBe(3);
  });
});
