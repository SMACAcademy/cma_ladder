import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R13';
import { NOTES } from '@/desk/P14/R13.theory';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R13.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*US$€£+]/g, '').replace('−', '-'));
const quotes = (t: string) => [...t.matchAll(/bid (\d+\.\d+), ask (\d+\.\d+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);

describe('worked by hand from the printed figures', () => {
  it('the day: the columns add up, and both targets are reached if the deals are played through', () => {
    const [long, buys] = [new Set<boolean>(), new Set<string>()];
    sweep(unit(1), (s) => {
      const v = values(s);
      const t = s.answer[0]!.tables![0]!.rows;
      const col = (k: number) => t.slice(0, -1).reduce((sum, r) => sum + (r[k] === '—' ? 0 : read(r[k]!)), 0);
      expect([col(1), col(2)]).toEqual([read(t.at(-1)![1]!), read(t.at(-1)![2]!)]);
      expect([Math.abs(col(1)), col(2)]).toEqual([v.position, v.cash]);
      const m = [...s.answer[2]!.text.matchAll(/\*\*(buy|sell) US \$ ([\d,]+) (for value today|forward)\*\*/g)].map((x) => (x[1] === 'buy' ? 1 : -1) * read(x[2]!));
      const want = [/square exchange/.test(s.prompt.text) ? 0 : read(/overbought by US \$ ([\d,]+)\. Which/.exec(s.prompt.text)![1]!), read(/ask for a credit balance of US \$ ([\d,]+)/.exec(s.prompt.text)![1]!)];
      expect([col(1) + m[0]! + m[1]!, col(2) + m[0]!]).toEqual(want);
      const [now] = quotes(s.prompt.text);
      expect(v.paid).toBe(Math.round(Math.abs(m[0]!) * (m[0]! > 0 ? now![1] : now![0]) + 1e-6));
      expect(s.answer[4]!.text.includes('this is a **gain**')).toBe(col(1) > 0);
      long.add(col(1) > 0);
      buys.add(m.map((x) => (x > 0 ? 'b' : 's')).join(''));
    });
    expect(long.size).toBe(2);
    expect(buys.size).toBeGreaterThanOrEqual(3);
  });

  it('the trader: each bank is tried for each deal, and one or two banks may win', () => {
    const wins = new Set<boolean>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const t = s.prompt.text;
      const [d1, f1, d2, f2] = quotes(t);
      const [inn, out, other] = [...t.matchAll(/\*\*(?:US \$|£|€) ([\d,]+)\*\*/g)].map((m) => read(m[1]!)) as [number, number, number];
      const fee = read(/charges ₹ ([\d,]+) for each/.exec(t)![1]!);
      const all = [0, 1].flatMap((i) => [0, 1].map((j) => (inn - out) * [d1, d2][i]![0] - other * [f1, f2][j]![1] - fee * (i + j)));
      expect(Math.abs(Math.max(...all) - v.left!)).toBeLessThan(1.6);
      expect(Math.abs(out * d1![1] - out * d1![0] - v.saved!)).toBeLessThan(0.6);
      const split = Math.max(all[1]!, all[2]!) > Math.max(all[0]!, all[3]!);
      expect(s.answer[3]!.text.includes('Two banks bring')).toBe(split);
      wins.add(split);
    });
    expect(wins.size).toBe(2);
  });

  it('the rate card: premiums, turned quotation and the cheapest date hold', () => {
    sweep(unit(3), (s) => {
      const v = values(s);
      const [q0, q1, q3, q6] = s.prompt.tables![0]!.rows.map((r) => [read(r[1]!), read(r[2]!)] as const) as [readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number]];
      expect(q0[0] * (1 + v.sells! / 40_000)).toBeCloseTo(q3[0], 2);
      expect(q0[1] * (1 + v.buys! / 40_000)).toBeCloseTo(q3[1], 2);
      const back = /Bid: .* = ([\d.]+)\. Ask: .* = ([\d.]+)\./.exec(s.answer[2]!.text)!.slice(1).map(Number);
      expect(back[0]!).toBeLessThan(back[1]!);
      expect(back[0]! * q0[1]).toBeCloseTo(100, 1);
      const yearly = [q1, q3, q6].map((q, i) => (q[1] / q0[1] - 1) / [1, 3, 6][i]!);
      expect(s.answer[4]!.text).toContain(`lowest for **${['1 month', '3 months', '6 months'][yearly.indexOf(Math.min(...yearly))]}**`);
    });
  });

  it('notes: every one comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(NOTES.length);
  });
});
