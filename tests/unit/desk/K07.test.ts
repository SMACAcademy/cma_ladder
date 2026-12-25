import { describe, expect, it } from 'vitest';
import { cellsOf } from '@/desk/P16/K06.kit';
import { units } from '@/desk/P16/K07';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

const [streams, box, stock, reports] = units as unknown as [DeskUnit, DeskUnit, DeskUnit, DeskUnit];
const say = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const num = (re: RegExp, s: DeskSheet) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const cell = (x: string) => (x === 'Nil' ? 0 : (x.startsWith('−') ? -1 : 1) * Number(x.replace(/[^\d]/g, '')));
const rowOf = (s: DeskSheet, part: number, label: string) => s.answer[part]!.tables![0]!.rows.find((r) => r[0] === label)!.slice(1).map((x) => cell(String(x)));

describe('K07 written questions', () => {
  deskSuite(units, { theory: ['K07.d4'], noAccounts: units.map((u) => u.id) });

  it('d1 is a whole question, and the weaker stream is kept at times and given up at others', () => {
    expect(streams.marks).toBe(14);
    const seen = { keep: 0, close: 0 };
    sweep(streams, (s) => {
      const [sales, material, pay, machines] = ['Sales', 'Material used', 'Pay of all who work for the stream', 'Machines and repairs'].map((l) => cellsOf(s, l)) as [number[], number[], number[], number[]];
      const lost = sales[1]! - material[1]! - pay[1]! - machines[1]!;
      expect(values(s).change!).toBeCloseTo(Math.abs(lost), 4);
      const keep = say(s).includes('**Do not give up');
      expect(keep).toBe(lost > 0);
      seen[keep ? 'keep' : 'close'] += 1;
      // The usual report always shows a loss, so its loss cannot decide.
      expect(values(s).usual!).toBeGreaterThan(0);
      const profit = rowOf(s, 0, 'Profit of the stream');
      const [firm, space, before, end] = ['Less board, audit and yearly accounts', `Less space that nobody uses`, 'Before the change in stock', 'Profit in the accounts'].map((l) => cell(String(s.answer[1]!.tables![0]!.rows.find((r) => String(r[0]).startsWith(l))![1]))) as [number, number, number, number];
      expect(profit[0]! + profit[1]! - firm - space).toBe(before);
      expect(end - before).toBe(num(/ and ₹ ([\d,]+) at its end/, s) - num(/full cost was ₹ ([\d,]+)/, s));
    }, 150);
    expect(Math.min(seen.keep, seen.close)).toBeGreaterThan(30);
  });

  it('d2: either offer can be the better one, both never fit, and neither would have fitted before', () => {
    const wins = { P: 0, Q: 0 };
    sweep(box, (s) => {
      const v = values(s);
      const pick = /\*\*Take offer (P|Q)\.\*\*/.exec(say(s))![1] as 'P' | 'Q';
      expect(pick).toBe(v.gainP! > v.gainQ! ? 'P' : 'Q');
      wins[pick] += 1;
      const hours = [...say(s).matchAll(/Hours: .*? = ([\d,]+)\./g)].map((m) => Number(m[1]!.replace(/,/g, '')));
      expect(hours).toHaveLength(2);
      expect(hours[0]! + hours[1]!).toBeGreaterThan(v.free1!);
      expect(Math.max(...hours)).toBeLessThanOrEqual(v.free1!);
      expect(Math.max(...hours)).toBeGreaterThan(v.free0!);
      // The remark of the manager is true, and still no reason.
      const units = num(/sends ([\d,]+)/, s);
      const average = num(/needs material for ₹ ([\d,]+)/, s) + num(/stream are ₹ ([\d,]+)/, s) / units;
      expect(num(/a week at ₹ ([\d,]+) each/, s)).toBeLessThan(average);
    }, 150);
    expect(Math.min(wins.P, wins.Q)).toBeGreaterThan(30);
  });

  it('d3: profit and cash of all years differ only by the stock, and the proposal is right at times', () => {
    const seen = { yes: 0, no: 0 };
    sweep(stock, (s) => {
      const [profit, fall, cash] = ['Profit in the accounts', 'Add fall in stock at full cost', 'Cash from operations'].map((l) => rowOf(s, 1, l)) as [number[], number[], number[]];
      profit.forEach((p, i) => expect(p + fall[i]!).toBe(cash[i]!));
      const v = values(s);
      expect(cash.reduce((a, b) => a + b, 0)).toBe(v.cash!);
      expect(v.prop!).toBeGreaterThan(v.p3!);
      expect(v.propCash!).toBeLessThan(v.p3!);
      const ahead = s.prompt.text.includes('will be rebuilt');
      expect(say(s).includes('**Reject the proposal.**')).toBe(!ahead);
      seen[ahead ? 'yes' : 'no'] += 1;
    }, 150);
    expect(Math.min(seen.yes, seen.no)).toBeGreaterThan(30);
  });

  it('d4: three second questions, three signs, and the things of the answer stand in the case', () => {
    const asks = new Set<string>();
    const used = new Set<string>();
    const things = ['lathe', 'fitter', 'brass', 'valve', 'clerk', 'cloth', 'sewer', 'row', 'foundry', 'turning shop', 'pig iron', 'standard', 'leaflet', 'typing', 'card', 'press', 'sales office', 'cellar', 'crown', 'oven', 'polish', 'ceramic', 'dentist', 'moulding'];
    sweep(reports, (s) => {
      asks.add(/\n\(b\) (.{16})/.exec(s.prompt.text)![1]!);
      expect(s.answer[0]!.text.match(/\n\d\. /g)).toHaveLength(3);
      expect(s.answer[1]!.text.match(/\n\d\. /g)).toHaveLength(3);
      const [q, a] = [s.prompt.text.toLowerCase(), say(s).toLowerCase()];
      for (const x of things) if (new RegExp(`\\b${x}`).test(a)) { used.add(x); expect(q, x).toContain(x); }
    }, 90);
    expect(asks.size).toBe(3);
    expect(used.size).toBeGreaterThan(18);
  });

  it('d4: cloth that fills a hall keeps its bookings at arrival and at cutting', () => {
    sweep(reports, (s) => {
      if (s.prompt.text.includes('Each piece of cloth is booked') && say(s).includes('go at once')) expect(say(s)).toContain('Arrival and cutting stay');
    }, 90);
  });
});
