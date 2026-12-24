import { describe, expect, it } from 'vitest';
import type { DeskSheet } from '@/desk/types';
import { units } from '@/desk/P12/C50';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['C50.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string): number => (s === 'Nil' ? 0 : s.startsWith('(') ? -plain(s.slice(1, -1)) : Number(s.replace(/[₹,%*\s]/g, '')));
const body = (s: DeskSheet, caption: RegExp) => s.answer.flatMap((p) => p.tables ?? []).find((t) => caption.test(t.caption ?? ''))!.rows.map((r) => r.slice(1).map(plain));
const text = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');

describe('worked by hand from the printed figures', () => {
  it('order: money in less money out gives each payoff, and the four orders follow from the table', () => sweep(unit(1), (s) => {
    const [, c, p, r] = /at ₹ (\d+) each and sells them at ₹ (\d+)\..+?for ₹ (\d+) each/.exec(s.prompt.text)!.map(Number);
    const d = /will be (\d+), (\d+), (\d+) or (\d+)/.exec(s.prompt.text)!.slice(1).map(Number);
    const t = body(s, /^Profit/);
    const rows = t.map((x) => x.slice(0, 4));
    rows.forEach((row, i) => row.forEach((x, j) => {
      let cash = -d[i]! * c!;
      for (let piece = 1; piece <= d[i]!; piece++) cash += piece <= d[j]! ? p! : r!;
      expect(x).toBe(cash);
    }));
    const pick = (score: number[]) => d[score.indexOf(Math.max(...score))]!;
    const miss = rows.map((row) => Math.max(...row.map((x, j) => Math.max(...rows.map((o) => o[j]!)) - x)));
    expect([...text(s).matchAll(/order \*\*(\d+) /g)].map((m) => Number(m[1]))).toEqual([
      pick(rows.map((x) => Math.min(...x))), pick(rows.map((x) => Math.max(...x))), pick(rows.map((x) => x[0]! + x[1]! + x[2]! + x[3]!)), pick(miss.map((x) => -x)),
    ]);
    expect(body(s, /^Regrets/).map((x) => x[4])).toEqual(miss);
  }));

  it('order: Laplace and minimax regret often lead to two different orders', () => {
    let apart = 0;
    sweep(unit(1), (s) => {
      const m = [...text(s).matchAll(/order \*\*(\d+) /g)].map((x) => x[1]);
      if (m[2] !== m[3]) apart++;
    }, 60);
    expect(apart).toBeGreaterThan(20);
    expect(apart).toBeLessThan(60);
  });

  it('plans: only the named plan is dominated, and both plans meet at the coefficient', () => {
    const chosen = new Set<string>();
    sweep(unit(2), (s) => {
      const rows = s.prompt.tables![0]!.rows.map((r) => ({ name: r[0]!, v: r.slice(1).map(plain) }));
      const out = rows.filter((a) => rows.some((b) => b !== a && a.v.every((x, i) => x <= b.v[i]!)));
      expect(out.map((r) => r.name)).toEqual([/\*\*([^*]+)\*\*\. In no event/.exec(text(s))![1]]);
      const w = Number(/optimism of (\d+)%/.exec(s.prompt.text)![1]) / 100;
      const at = (v: number[], a: number) => a * Math.max(...v) + (1 - a) * Math.min(...v);
      const top = [...rows].sort((a, b) => at(b.v, w) - at(a.v, w))[0]!;
      const named = /weighed result, [\d,]+: \*\*(.+?)\*\*/.exec(text(s))![1]!;
      expect(named).toBe(top.name);
      expect(values(s).hope).toBeCloseTo(at(top.v, w), 4);
      const pair = /optimism are (.+?) and (.+?) equally/.exec(s.prompt.text)!.slice(1).map((n) => rows.find((r) => r.name === n)!.v);
      expect(at(pair[0]!, values(s).equal! / 100)).toBeCloseTo(at(pair[1]!, values(s).equal! / 100), 4);
      chosen.add(['bold', 'safe'][[0, 1].findIndex((i) => pair[i] === top.v)] ?? 'middle');
    });
    expect(chosen.size).toBeGreaterThan(1);
  });

  it('ways of making: the table of costs gives each choice, and the middle column decides at the end', () => sweep(unit(3), (s) => {
    const given = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(plain));
    const c = body(s, /^Total cost/);
    const x = /will take ([\d,]+), ([\d,]+) or ([\d,]+)/.exec(s.prompt.text)!.slice(1).map(plain);
    c.forEach((row, i) => row.forEach((v, j) => expect((v - given[i]![0]!) / x[j]!).toBe(given[i]![1])));
    const v = values(s);
    expect(v.cap).toBe(Math.min(...c.map((r) => Math.max(...r))));
    expect(v.least).toBe(Math.min(...c.flat()));
    const careful = c.find((r) => Math.max(...r) === v.cap)!;
    expect(careful[1]! - Math.min(...c.map((r) => r[1]!))).toBe(v.extra);
    const greatest = c.map((r) => Math.max(...r.map((y, j) => y - Math.min(...c.map((o) => o[j]!)))));
    expect(body(s, /^Regrets/).map((r) => r[3])).toEqual(greatest);
    expect(Math.min(...greatest)).toBe(v.miss);
  }));

  it('theory: each of the three second parts comes up', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => seen.add(/\n\(b\) (.{12})/.exec(s.prompt.text)![1]!));
    expect(seen.size).toBe(3);
  });
});
