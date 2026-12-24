import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T09';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T09.d1', 'T09.d3'], noAccounts: units.map((u) => u.id) });
const [theory, choice] = units as [(typeof units)[number], (typeof units)[number]];
const digits = (t: string) => Number(t.replace(/[^\d]/g, ''));
const get = (s: DeskSheet, re: RegExp) => digits(re.exec(s.prompt.text)![1]!);

describe('answers hold together over many seeds', () => {
  it('three processes: costs meet at the crossing points, and the choice is the cheapest', () => sweep(choice, (s) => {
    const v = values(s);
    const ways = s.prompt.tables![0]!.rows.map((r) => (units: number) => digits(r[1]!) + units * digits(r[2]!));
    expect(ways[0]!(v.first!)).toBe(ways[1]!(v.first!));
    expect(ways[1]!(v.second!)).toBe(ways[2]!(v.second!));
    // The answer says what holds at the two volumes themselves.
    expect(s.answer.some((a) => a.text.includes('units themselves, two processes cost the same'))).toBe(true);
    const volume = get(s, /Next year, ([\d,]+) /);
    expect(v.total).toBe(Math.min(...ways.map((w) => w(volume))));
    expect(v.profit).toBe(volume * get(s, /sold at ₹ ([\d,]+) each/) - v.total!);
    expect(v.profit).toBeGreaterThan(0);
    // After the fall, the best process and the one before it cost the same.
    const left = volume * (1 - v.fall! / 100);
    const best = ways.findIndex((w) => w(volume) === v.total);
    expect(ways[best]!(left)).toBeCloseTo(ways[best - 1]!(left), 4);
  }));

  it('both the half-automatic and the automatic process are chosen in some seeds', () => {
    const all = Array.from({ length: 100 }, (_, i) => deskSheet(choice, i + 1).answer.map((a) => a.text).join('\n'));
    expect(all.filter((t) => t.includes('Choose **half automatic**')).length).toBeGreaterThan(20);
    expect(all.filter((t) => t.includes('Choose **automatic**')).length).toBeGreaterThan(20);
  });

  it('theory: all five firms and all three second questions come up', () => {
    const texts = Array.from({ length: 120 }, (_, i) => deskSheet(theory, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split('. ')[0])).size).toBe(5);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(3);
  });

  it('the third unit: all five cases and all three second questions come up', () => {
    const texts = Array.from({ length: 120 }, (_, i) => deskSheet(units[2]!, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split('\n')[0])).size).toBe(5);
    expect(texts.every((t) => !/\ba [aeiou]/.test(t))).toBe(true);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(3);
  });
});
