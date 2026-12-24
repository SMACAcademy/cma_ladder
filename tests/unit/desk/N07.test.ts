import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N07';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['N07.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace('−', '-').replace(/[₹%,*\s]/g, ''));
const grid = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num));
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const turn = (m: number[][]) => m[0]!.map((_, c) => m.map((r) => r[c]!));
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
/** The pair that is left when each side answers the other with its best reply. */
const rest = (m: number[][]) => {
  const pairs = m.flatMap((r, i) => r.map((v, j) => ({ i, j, v }))).filter(({ i, j, v }) => !turn(m)[j]!.some((x) => x > v) && !m[i]!.some((x) => x < v));
  expect(pairs).toHaveLength(1);
  return pairs[0]!;
};

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, and no box carries the label “units”', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
    });
  });

  it('one table: best replies meet in the named pair, and the bold plan is worse', () => sweep(unit(1), (s) => {
    const [m, c] = [grid(s), values(s)];
    const { i, j, v } = rest(m);
    const [names, plans] = [s.prompt.tables![0]!.rows.map((r) => r[0]!), s.prompt.tables![0]!.head.slice(1)];
    const bold = names.indexOf(/wants the plan “(.+?)”/.exec(s.prompt.text)![1]!);
    expect(Math.max(...m.flat())).toBe(Math.max(...m[bold]!));
    expect([c.maximin, c.minimax, c.value, c.bold, c.less]).toEqual([v, v, v, m[bold]![j], v - m[bold]![j]!]);
    expect(s.answer[2]!.text).toContain(`**${names[i]}**`);
    expect(s.answer[2]!.text).toContain(`**${plans[j]}**`);
    expect(s.answer[2]!.text).toContain('favours');
  }));

  it('campaign: every profit of the table, the careful choice and the cost at which both are equal', () => {
    const chosen = new Set<number>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [market, price, vary] = [read(s, /market of ([\d,]+)/), read(s, /sells at (₹ [\d,]+)/), read(s, /cost is (₹ [\d,]+)/)];
      const table = grid(s);
      const mine = table.map((r) => r.slice(0, 3).map((x) => (market * x * price - market * x * vary) / 100 - r[3]!));
      const shown = s.answer[0]!.tables![0]!.rows.map((r) => r.slice(1).map(num));
      expect(shown.map((r) => r.slice(0, 3))).toEqual(mine);
      expect(shown.map((r) => r[3])).toEqual(mine.map((r) => [...r].sort((a, b) => a - b)[0]));
      const lows = mine.map((r) => Math.min(...r));
      const i = lows.indexOf(Math.max(...lows));
      expect(c.low).toBe(lows[i]);
      expect(c.gap).toBe(lows[i]! - lows[3]!);
      // With the cost named in part (d), the worst case of the last campaign equals that of the choice.
      expect(Math.min(...mine[3]!.map((x) => x + table[3]![3]!)) - c.most!).toBe(lows[i]);
      // It has the largest share in every column, as the marketing head says.
      for (const k of [0, 1, 2]) expect(Math.max(...table.map((r) => r[k]!))).toBe(table[3]![k]);
      expect(s.answer.at(-1)!.text).toContain(`should choose **${s.prompt.tables![0]!.rows[i]![0]}**`);
      const quiet = mine.map((r) => r[0]!);
      const top = quiet.indexOf(Math.max(...quiet));
      if (top === i) expect(s.answer.at(-1)!.text).toContain('also the best campaign if the rival does nothing');
      else expect(s.answer.at(-1)!.text).toContain(`${s.prompt.tables![0]!.rows[top]![0]} would bring more`);
      // Only one campaign is best against a silent rival.
      expect(quiet.filter((x) => x === quiet[top])).toHaveLength(1);
      // The question gives one fact for each middle plan. The reason is the fact of the chosen plan, and the other is weighed.
      const [names, advice] = [s.prompt.tables![0]!.rows.map((r) => r[0]!), s.answer.at(-1)!.text];
      const facts = /not in the table\. (.+?\.) (.+\.)$/.exec(s.prompt.text)!.slice(1);
      const about = (name: string) => facts.filter((f) => f.startsWith(name.split(' ')[0]!));
      expect([about(names[1]!), about(names[2]!)]).toEqual([[facts[0]], [facts[1]]]);
      expect(advice).toContain(`${facts[i - 1]} This speaks for the choice`);
      expect(advice).not.toContain(facts[2 - i]!);
      expect(advice).toContain(`speaks for “${names[3 - i]}”. It would have to be worth more than ₹ ${(lows[i]! - lows[3 - i]!).toLocaleString('en-IN')} a year`);
      chosen.add(i);
    });
    expect(chosen.size).toBeGreaterThanOrEqual(2);
  });

  it('dominance: each line that goes is beaten by what is named, over the cells still there', () => sweep(unit(3), (s) => {
    const c = values(s);
    const m = grid(s);
    const [names, plans] = [s.prompt.tables![0]!.rows.map((r) => r[0]!), s.prompt.tables![0]!.head.slice(1)];
    let [rows, cols] = [[0, 1, 2, 3], [0, 1, 2, 3]];
    let halves = 0;
    for (const line of s.answer[0]!.text.split('\n').filter((l) => /^\d\. /.test(l))) {
      const [, kind, gone, by] = /^\d\. (Row|Column) \*\*(.+?)\*\* .+? goes: (.+?) \(/.exec(line)!;
      const row = kind === 'Row';
      const list = row ? names : plans;
      const across = row ? cols : rows;
      const at = (name: string) => across.map((o) => (row ? m[list.indexOf(name)]![o]! : m[o]![list.indexOf(name)]!));
      const pair = /^the average of (.+) and (.+)$/.exec(by!);
      if (pair) halves += 1;
      const better = pair ? at(pair[1]!).map((v, k) => (v + at(pair[2]!)[k]!) / 2) : at(by!);
      at(gone!).forEach((v, k) => expect(row ? better[k]! - v : v - better[k]!, line).toBeGreaterThanOrEqual(0));
      const live = row ? rows : cols;
      for (const name of pair ? [pair[1]!, pair[2]!, gone!] : [by!, gone!]) expect(live).toContain(list.indexOf(name));
      if (row) rows = rows.filter((r) => r !== list.indexOf(gone!));
      else cols = cols.filter((r) => r !== list.indexOf(gone!));
    }
    const left = rest(m);
    expect([rows, cols, halves]).toEqual([[left.i], [left.j], 1]);
    const cost = read(s, /costs .+? (₹ \d+) lakh/);
    expect([c.maximin, c.minimax, c.year, c.net]).toEqual([left.v, left.v, left.v * 4, left.v * 4 - cost * 4]);
  }));

  it('wages: the union in the rows, and the price of the wrong rule', () => sweep(unit(4), (s) => {
    const c = values(s);
    const m = grid(s);
    const gains = turn(m);
    const { i, j, v } = rest(gains);
    const offers = s.prompt.tables![0]!.rows.map((r) => r[0]!);
    const lows = m.map((r) => Math.min(...r));
    const advised = lows.indexOf(Math.max(...lows));
    expect(s.prompt.text).toContain(`highest: “${offers[advised]}”`);
    expect([c.value, c.slip, c.more]).toEqual([v, gains[i]![advised], gains[i]![advised]! - v]);
    expect(c.year).toBe(c.more! * read(s, /its ([\d,]+) /) * read(s, /year of (\d+)/));
    expect(s.answer[1]!.tables![0]!.rows.slice(0, 3).map((r) => r.slice(1, 4).map(num))).toEqual(gains);
    expect(s.answer.at(-1)!.text).toContain(`offer **${offers[j]}**`);
    expect(Math.max(...m[j]!)).toBe(v);
  }));

  it('wages: the foundry has to settle safety with any offer, and no offer is called a temptation', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => { if (s.prompt.text.includes('Dakshin')) seen.add(s.answer.at(-1)!.text); });
    expect(seen.size).toBeGreaterThan(0);
    for (const t of seen) expect(t).toMatch(/should also settle the safety gear/);
  });

  it('theory: every case comes up', () => {
    const firms = new Set<string>();
    sweep(unit(5), (s) => firms.add(s.prompt.text.split(' ')[0]!));
    expect(firms.size).toBe(4);
  });
});
