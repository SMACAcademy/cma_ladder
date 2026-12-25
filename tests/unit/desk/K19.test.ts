import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K19';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K19.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('two prices: the rule costs something at times and nothing at others', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const t = s.answer[5]!.text;
      const limit = Number(/even is (\d+)%/.exec(s.prompt.text)![1]);
      expect(JSON.stringify(s)).not.toContain('tenths');
      const free = t.includes('the rule costs nothing');
      seen.add(`${free} ${c.ea! > c.eb!}`);
      const better = c.ea! > c.eb! ? c.sa! : c.sb!;
      expect(better >= limit).toBe(free);
      // The four joint probabilities of each table add up to the printed total.
      for (const [i, total] of [[0, c.sa!], [1, c.sb!]] as const) {
        const rows = s.answer[2]!.tables![i]!.rows.slice(0, 4);
        expect(Math.round(1e4 * rows.reduce((a, r) => a + Number(r[5]), 0)) / 100).toBeCloseTo(total, 6);
      }
    });
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it('sample from a lot: both ways to deal with the lot and several rules come up', () => {
    const [does, rules] = [new Set<string>(), new Set<string>()];
    sweep(unit(2), (s) => {
      const t = s.answer[3]!.text;
      does.add(/\*\*(Check|Use) the/.exec(t)![1]!);
      rules.add(s.answer[5]!.text.split('.**')[0]!);
      const rows = s.answer[4]!.tables![0]!.rows;
      // The more faulty pieces, the likelier a bad lot.
      const chances = rows.map((r) => Number(r[1]!.replace('%', '')));
      expect([...chances].sort((a, b) => a - b)).toEqual(chances);
      const today = /found \*\*(\w+)\*\*/.exec(s.prompt.text)![1]!;
      // No faulty part may be let through on which somebody's safety hangs.
      expect(s.prompt.text).not.toMatch(/helmet|brake|gas|valve|buckle/i);
      expect(s.answer.map((p) => p.text).join(' ')).toContain('If a faulty piece could hurt somebody, no such rule would do');
      const row = rows[['none', 'one', 'two', 'three'].indexOf(today)]!;
      expect(row[3]).toBe(t.includes('**Check the whole lot.**') ? 'check the lot' : 'use the lot');
    });
    expect(does.size).toBe(2);
    expect(rules.size).toBeGreaterThanOrEqual(2);
  });

  it('one or two sites: the weighted results add up, and the large site has the better average at times', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const rows = s.answer[1]!.tables![0]!.rows;
      const cell = (x: string) => (x.includes('(') ? -1 : 1) * Number(x.replace(/[*(),]/g, ''));
      expect(rows.slice(0, 4).reduce((a, r) => a + cell(r[4]!), 0)).toBeCloseTo(c.ms!, 6);
      seen.add(c.mb! > c.ms!);
    });
    expect(seen.size).toBe(2);
  });
});
