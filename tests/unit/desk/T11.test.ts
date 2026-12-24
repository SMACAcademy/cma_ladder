import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T11';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T11.d1'], noAccounts: units.map((u) => u.id) });
const [theory, watch, sample, number] = units as [(typeof units)[number], (typeof units)[number], (typeof units)[number], (typeof units)[number]];
const get = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const cell = (s: DeskSheet, r: number, c = 1) => s.prompt.tables![0]!.rows[r]![c]!;
const num = (x: string) => Number(x.replace(/[,%]/g, ''));

describe('answers hold together over many seeds', () => {
  it('time study: the spoilt reading stands out, and a shift is filled exactly', () => sweep(watch, (s) => {
    const v = values(s);
    const [bad, name] = [get(s, /In cycle (\d),/), /element “([^”]+)”/.exec(s.prompt.text)![1]!];
    const row = s.prompt.tables![0]!.rows.find((r) => r[0] === name)!;
    const good = row.slice(1, 6).map(Number).filter((_, i) => i !== bad - 1);
    expect(Number(row[bad])).toBeGreaterThan(1.4 * Math.max(...good));
    expect(good.reduce((a, b) => a + b, 0) * num(row[6]!)).toBeCloseTo(v.spoilt! * 400, 6);
    // Work and rest of all units fill the 8 hours.
    expect(v.output! * v.normal! * (1 + get(s, /allowance of (\d+)%/) / 100)).toBeCloseTo(8 * 3600, 6);
    expect((v.wages! / 100) * v.output!).toBeCloseTo(get(s, /is paid ₹ ([\d,]+)/), 6);
  }));

  it('work sampling: idle, machine and hand time add up to the period', () => sweep(sample, (s) => {
    const v = values(s);
    const hours = get(s, /over (\d+) hours/);
    const made = num(cell(s, 2));
    expect(v.each! * made + (hours * 3600 * num(cell(s, 1))) / num(cell(s, 0))).toBeCloseTo(hours * 3600, 4);
    const [a, b] = cell(s, 3).split(':').map(Number) as [number, number];
    const machine = (v.each! * b) / (a + b);
    expect((v.standard! - machine) / (v.each! - machine)).toBeCloseTo((num(cell(s, 4)) / 100) * (1 + get(s, /allowance is (\d+)%/) / 100), 6);
    const per = get(s, /month has (\d+)/) * 8 * (1 - get(s, /absent for (\d+)%/) / 100);
    expect(v.workers! * per).toBeGreaterThanOrEqual(v.hours!);
    expect((v.workers! - 1) * per).toBeLessThan(v.hours!);
  }));

  it('number of readings: just enough, and one fewer misses the limit', () => sweep(number, (s) => {
    const v = values(s);
    const error = (n: number) => (2 * v.sd!) / Math.sqrt(n);
    expect(error(v.need!)).toBeLessThanOrEqual(0.05 * v.mean! + 1e-9);
    expect(error(v.need! - 1)).toBeGreaterThan(0.05 * v.mean!);
    expect(error(4 * v.need!)).toBeCloseTo(0.025 * v.mean!, 9);
    expect(v.cost).toBe(3 * v.need! * get(s, /reading costs ₹ (\d+)/));
  }));

  it('theory: all five firms and all three second questions come up', () => {
    const texts = Array.from({ length: 100 }, (_, i) => deskSheet(theory, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split(' wants to ')[0])).size).toBe(5);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(3);
  });
});
