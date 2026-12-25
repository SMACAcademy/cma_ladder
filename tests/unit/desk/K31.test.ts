import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K31';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K31.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
const all = (s: ReturnType<typeof deskSheet>) => s.answer.map((p) => p.text).join('\n');

describe('K31 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('three months: every sheet worked again from units, days and hours', () => {
    const orders = new Set<string>();
    sweep(unit(1), (s) => {
      const t = s.prompt.text;
      const people = num(/(\d+) operators/.exec(t)?.[1]);
      const [hl, hs] = [Number(/time of ([\d.]+) hours each/.exec(t)![1]), Number(/ with ([\d.]+) hours\. /.exec(t)![1])];
      const f = num(/budgeted at ₹ ([\d,]+) a month/.exec(t)?.[1]) / (people * 200);
      const rows = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => num(x)));
      const v = values(s);
      for (const r of rows) expect(r[2]! * hl + r[3]! * hs).toBeCloseTo(v.standard!, 6);
      // The month of each cause is read from the story, and not from its place.
      const told = [/stayed closed/, /orders were short/, /orders came back/].map((re) => ['April', 'May', 'June'].findIndex((m) => re.test(new RegExp(`- ${m}: (.+)`).exec(t)![1]!)));
      orders.add(told.join(''));
      const [closed, slack, rush] = told.map((i) => rows[i]!) as [number[], number[], number[]];
      expect(closed[1]).toBe(closed[0]! * people * 8);
      expect([slack[0], rush[0]]).toEqual([25, 25]);
      expect(v.calendar).toBe((200 - 8 * closed[0]!) * people * f);
      expect(v.capacity).toBe((200 * people - slack[1]!) * f);
      expect(v.slackPace).toBeCloseTo((v.standard! - slack[1]!) * f, 6);
      expect(v.rushPace).toBeCloseTo((rush[1]! - v.standard!) * f, 6);
      // The parts of each month lead to the same volume variance.
      expect(v.capacity! - v.slackPace!).toBeCloseTo(v.calendar!, 6);
      expect(v.rushPace! - (rush[1]! - 200 * people) * f).toBeCloseTo(v.calendar!, 6);
      // The story: a good pace in the slack month, a poor one and overtime in the rush, which the standard pace would not have needed.
      expect(v.standard!).toBeGreaterThan(slack[1]!);
      expect(rush[1]!).toBeGreaterThan(200 * people);
      expect(v.standard!).toBeLessThan(200 * people);
      expect(v.overtime).toBe((rush[1]! - 200 * people) * 1.5 * num(/the usual ₹ ([\d,]+)/.exec(t)?.[1]));
      const month = (i: number) => ['April', 'May', 'June'][i]!;
      expect(all(s)).toContain(`- **${month(told[0]!)}:** only days were missing`);
      expect(all(s)).toContain(`- **${month(told[2]!)}:** here the pace is the problem`);
    });
    expect(orders.size).toBe(3);
  });

  it('a plan with a gap: the recommended pair reaches the goal, and the other does not', () => {
    const picks = new Set<string>();
    sweep(unit(2), (s) => {
      const t = s.prompt.text;
      const [n, p, m, w, f] = s.prompt.tables![0]!.rows.map((r) => num(r[1])) as [number, number, number, number, number];
      const g = (re: RegExp) => num(re.exec(t)?.[1]);
      const goal = (g(/want (\d+)%/) * g(/capital of ₹ ([\d,]+)/)) / 100;
      const wage = (w * g(/ratio from (\d+)%/)) / g(/% to (\d+)%/);
      const fewer = n * (1 - g(/lose (\d+)%/) / 100);
      const many = n * (1 + g(/bring (\d+)% more/) / 100);
      const ac = fewer * (p + g(/price by ₹ ([\d,]+)/) - m - wage) - f - g(/operators for ₹ ([\d,]+)/);
      const bc = many * (p - m - wage) - f - g(/operators for ₹ ([\d,]+)/) - g(/Spend ₹ ([\d,]+)/) - g(/hired for ₹ ([\d,]+)/);
      const v = values(s);
      expect([v.gap, v.ac, v.bc].map((x) => Math.round(x!))).toEqual([goal - (n * (p - m - w) - f), ac, bc].map((x) => Math.round(x)));
      expect(many).toBeGreaterThan(g(/Above ([\d,]+) units/));
      const pick = /Take up (.) and C/.exec(all(s))![1]!;
      picks.add(pick);
      expect(pick === 'A' ? ac : bc).toBeGreaterThan(goal);
      expect(pick === 'A' ? bc : ac).toBeLessThan(goal);
      // The least units named still reach the goal, and one unit fewer does not.
      const least = num(/still holds with ([\d,]+) units/.exec(all(s))?.[1]);
      const [units0, each, profit] = pick === 'A' ? [fewer, p + g(/price by ₹ ([\d,]+)/) - m - wage, ac] : [many, p - m - wage, bc];
      expect(profit - (units0 - least) * each).toBeGreaterThanOrEqual(goal - 1e-6);
      expect(profit - (units0 - least + 1) * each).toBeLessThan(goal);
      if (pick === 'B') expect(least).toBeGreaterThan(0);
    });
    expect(picks.size).toBe(2);
  });

  it('two shops: worked by hand in every sheet, and the manager is wrong in both directions', () => {
    const ways = new Set<number>();
    sweep(unit(3), (s) => {
      const r = s.prompt.tables![0]!.rows.map((x) => x.slice(1).map((y) => num(y))) as [number, number][];
      const v = values(s);
      const ratio = r.map(([h, o]) => o / h);
      const way = ratio[2]! > ratio[0]! ? 1 : -1;
      ways.add(way);
      expect(way * (ratio[3]! - ratio[1]!)).toBeGreaterThan(0);
      expect(s.prompt.text.includes('bonus will be cut')).toBe(way === 1);
      expect(all(s).includes('Both shops became quicker')).toBe(way === 1);
      expect(all(s).includes('higher bonus has not been earned')).toBe(way === -1);
      expect(v.expected).toBeCloseTo(r[2]![0] * ratio[0]! + r[3]![0] * ratio[1]!, 6);
      expect(way * (v.pace! - v.moved!)).toBe(r[2]![1] + r[3]![1] - r[0]![1] - r[1]![1]);
      // Moving the hours: each moved hour loses or gains the gap between the ratios.
      expect(v.moved).toBeCloseTo(Math.abs(r[0]![0] - r[2]![0]) * (ratio[0]! - ratio[1]!), 6);
    });
    expect(ways.size).toBe(2);
  });

  it('prints whole cells and every case', () => {
    for (const x of cells(deskSheet(unit(3), 4))) expect(x).toMatch(/^[\d,]+ \| [\d,]+$/);
    const firms = new Set<string>();
    sweep(unit(4), (s) => firms.add(s.prompt.text.split(' is ')[0]!));
    expect(firms.size).toBe(3);
  });

  it('the units that reject many draws build for every seed', () => {
    for (const n of [2, 3]) sweep(unit(n), (s) => expect(unit(n).verify(s)).toBe(true), 1500);
  });
});
