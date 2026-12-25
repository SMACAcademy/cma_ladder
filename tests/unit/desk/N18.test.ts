import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N18';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['N18.d3', 'N18.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace(/[₹%,*\s+]/g, '').replace('−', '-'));
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const table = (s: DeskSheet, t = 0) => s.prompt.tables![t]!;
const count = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])]) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      expect(all(s)).not.toMatch(/NaN|undefined/);
    });
  });

  it('lines: the clean list, the dashboard as it was, and the advice', () => {
    const seen = new Map<string, number>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const rows = table(s).rows;
      const [a, b] = table(s, 1).rows.map((r) => r[0]!) as [string, string];
      const goods = table(s, 1).rows.map((r) => num(r[1]!) / 100) as [number, number];
      const numbers = rows.map((r) => r[0]!);
      expect(numbers.length - new Set(numbers).size).toBe(1);
      const [bill, back, rent] = [read(s, /sales bill costs ₹ ([\d,]+)/), read(s, /each return ₹ ([\d,]+)/), read(s, /Rent of ₹ ([\d,]+)/)];
      const thin = String(read(s, /Bill (\d+) was entered/));
      const seenBills = new Set<string>();
      const net: Record<string, number> = { [a]: 0, [b]: 0 };
      const own: Record<string, number> = { [a]: 0, [b]: 0 };
      const dash: Record<string, number> = { [a]: 0, [b]: 0 };
      for (const [no = '', line = '', kind = '', amount = ''] of rows) {
        dash[line]! += num(amount);
        if (seenBills.has(no)) continue;
        seenBills.add(no);
        net[line]! += (kind === 'return' ? -1 : 1) * num(amount) * (no === thin ? 1000 : 1);
        own[line]! += kind === 'return' ? back : bill;
      }
      expect([c.na, c.nb]).toEqual([net[a], net[b]]);
      const left = [net[a]! * (1 - goods[0]) - own[a]!, net[b]! * (1 - goods[1]) - own[b]!] as [number, number];
      expect(c.la).toBeCloseTo(left[0], 6);
      expect(c.both).toBeCloseTo(left[0] + left[1] - rent, 6);
      expect(c.one).toBeCloseTo(left[0] - rent, 6);
      const shared = ((own[a]! + own[b]! + rent) * dash[b]!) / (dash[a]! + dash[b]!);
      const [, word = '', shown = ''] = /shows a (profit|loss) of ₹ ([\d,]+)/.exec(s.prompt.text)!;
      const says = dash[b]! * (1 - goods[1]) - shared;
      expect(Math.abs((word === 'profit' ? 1 : -1) * num(shown) - says)).toBeLessThan(1.01);
      // The answer rebuilds the figure of the dashboard step by step.
      const [, g = '', h = '', f = ''] = /of this is ₹ [\d,]+\. ([\d,]+) − ([\d,]+) = (−?[\d,]+), which is the/.exec(all(s))!;
      expect(num(g) - num(h)).toBe(num(f));
      expect(num(f)).toBe((word === 'profit' ? 1 : -1) * num(shown));
      const keep = left[1] > 0;
      expect(all(s).includes(`**Keep ${b}.**`)).toBe(keep);
      expect(all(s).includes('the opposite decision')).toBe(says > 0 !== keep);
      count(seen, `${keep} ${says > 0 !== keep}`);
    });
    expect(seen.size).toBe(4);
    for (const n of seen.values()) expect(n).toBeGreaterThan(20);
  });

  it('carriers: ahead in both areas and behind as a whole; the best plan of all four', () => {
    const seen = new Map<string, number>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const x = table(s).rows.map((r) => r.slice(1).map(num)) as [number[], number[]];
      const [P, Q] = [/late with/, /only/].map((_, i) => table(s).head[1 + 2 * i]!.split(':')[0]!) as [string, string];
      const part = (i: number, r: number[]) => r[2 * i + 1]! / r[2 * i]!;
      const whole = (i: number) => (x[0][2 * i + 1]! + x[1][2 * i + 1]!) / (x[0][2 * i]! + x[1][2 * i]!);
      for (const r of x) expect(part(0, r)).toBeLessThan(part(1, r));
      expect(whole(0)).toBeGreaterThan(whole(1));
      expect(read(s, /is late with ([\d.]+)%/)).toBeCloseTo(100 * whole(0), 0);
      const fee = [read(s, new RegExp(`${P} takes ₹ ([\\d,]+)`)), read(s, new RegExp(`${Q} takes ₹ ([\\d,]+)`))];
      const harm = read(s, /costs the firm ₹ ([\d,]+)/);
      const [, n1 = '', n2 = ''] = /Next year, ([\d,]+) parcels go to .+ and ([\d,]+) to /.exec(s.prompt.text)!;
      const next = [num(n1), num(n2)];
      const plan = (i: number, j: number) => next[0]! * (fee[i]! + part(i, x[0]) * harm) + next[1]! * (fee[j]! + part(j, x[1]) * harm);
      expect(c.p).toBeCloseTo(plan(0, 0), 4);
      expect(c.q).toBeCloseTo(plan(1, 1), 4);
      const plans = [plan(0, 0), plan(1, 1), plan(0, 1), plan(1, 0)];
      expect(c.best).toBeCloseTo(Math.min(...plans), 4);
      const best = plans.indexOf(Math.min(...plans));
      const text = s.answer.at(-1)!.text;
      expect(text).toContain(best === 0 ? `**Give all parcels to ${P}.**` : best === 1 ? `**Give all parcels to ${Q}.**` : '**Share the parcels by area:**');
      if (best > 1) expect(num(/costs ₹ ([\d,]+) less than the plan/.exec(text)![1]!)).toBeCloseTo(plans[1]! - plans[best]!, 4);
      count(seen, best > 1 ? 'split' : String(best));
    });
    expect(seen.size).toBe(3);
    for (const n of seen.values()) expect(n).toBeGreaterThan(20);
  });

  it('tools: every fact and both endings; the facts of the answers stand in the case', () => {
    const kinds = new Set<string>();
    sweep(unit(3), (s) => {
      kinds.add(s.prompt.text.slice(0, 7) + s.answer[1]!.text.slice(0, 12));
      const told = s.prompt.text.toLowerCase();
      const facts = [...s.answer[0]!.text.matchAll(/^\d\. \*\*[^*]+\*\* ([^.]+)\./gm)].map((m) => m[1]!.toLowerCase());
      expect(facts).toHaveLength(4);
      for (const f of facts) expect(told).toContain(f);
    });
    expect(kinds.size).toBe(12);
  });

  it('claims: the figures of the answers follow from the case', () => {
    const kinds = new Set<string>();
    sweep(unit(4), (s) => {
      kinds.add(s.prompt.text.slice(0, 7) + s.answer[1]!.text.slice(0, 12));
      expect(s.prompt.text.match(/^\d\. “/gm)).toHaveLength(4);
    });
    expect(kinds.size).toBe(8);
    expect([(30 - 10) / 10, (2100 - 2000) / 2000]).toEqual([2, 0.05]);
    expect([(500 - 200) / 200, (12360 - 12000) / 12000]).toEqual([1.5, 0.03]);
    expect(sum([92]) / 500).toBeCloseTo(0.184, 9);
    expect((1 + 5) / 2).toBe(3);
    expect([2 / (5 * 2), Math.round((100 * 40) / (60 * 12)) / 100]).toEqual([0.2, 0.06]);
  });
});
