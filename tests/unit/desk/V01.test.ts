import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V01';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const ask = (text: string, x: RegExp) => Number(x.exec(text)![1]!.replace(/,/g, ''));

describe('worked by hand from the printed figures', () => {
  it('launch: working capital adds up to nil, and both kinds of advice occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const t = s.answer.flatMap((p) => p.tables ?? []);
      const flat = (x: string) => (x === '—' ? 0 : Number(x.replace(/[(),*]/g, '')) * (x.includes('(') ? -1 : 1));
      const stock = t.find((x) => x.caption?.startsWith('Working capital'))!.rows.map((r) => flat(r[3]!));
      expect(stock.reduce((a, b) => a + b, 0)).toBe(0);
      const flows = t.find((x) => x.caption?.startsWith('Cash flows'))!;
      for (const r of flows.rows) expect(r.slice(1, 5).reduce((a, x) => a + flat(x), 0)).toBeCloseTo(flat(r[5]!), 6);
      const pv = t.at(-1)!.rows;
      const total = pv.slice(0, 5).reduce((a, r) => a + flat(r[3]!), 0);
      expect(Math.abs(total - flat(pv[5]![3]!))).toBeLessThanOrEqual(3);
      expect(s.answer[5]!.text.includes('**Launch it.**')).toBe(total > 0);
      seen.add(total > 0);
    });
    expect(seen.size).toBe(2);
  });

  it('exchange: the least extra output is the first that pays, and both kinds of advice occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const plan = ask(s.prompt.text, /would make ([\d,]+) /);
      const go = s.answer[4]!.text.includes('**Replace the old');
      expect(c.need! <= plan).toBe(go);
      const l = (x: RegExp) => s.answer[2]!.tables![0]!.rows.filter((r) => x.test(r[0]!)).map((r) => Number(r[2]!.replace(/[(),*]/g, '')))[0]!;
      expect(Math.abs(l(/^Yearly/) + l(/^Overhaul/) + l(/^Last/) - l(/^Less/) - (go ? 1 : -1) * c.npv!)).toBeLessThanOrEqual(2);
      seen.add(go);
    });
    expect(seen.size).toBe(2);
  });

  it('speed: the present values add up, and the sale brings gains and losses', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      expect(c.b2!).toBeGreaterThan(c.b1!);
      expect(line(s, /Figures in/, /^Total/, 5)).toBe(c.worth);
      seen.add(/and the (gain|loss) at the sale/.exec(s.answer[3]!.text)![1]!);
    });
    expect(seen.size).toBe(2);
  });

  it('report: the manager is wrong each time, though at times the advice stands', () => {
    const seen = new Set<boolean>();
    sweep(unit(4), (s) => {
      const c = values(s);
      const go = s.answer[4]!.text.includes('**Accept the plan.**');
      const plan = ask(s.prompt.text, /The sheet has ₹ ([\d,]+)/);
      expect(c.least! < plan).toBe(go);
      expect(s.answer[0]!.tables![0]!.rows).toHaveLength(6);
      seen.add(go);
    });
    expect(seen.size).toBe(2);
  });
});
