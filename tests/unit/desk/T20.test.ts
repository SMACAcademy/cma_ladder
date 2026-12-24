import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T20';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T20.d1', 'T20.d3'], noAccounts: units.map((u) => u.id) });
const [theory, loop] = units as [(typeof units)[number], (typeof units)[number]];
const get = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));

describe('answers hold together over many seeds', () => {
  it('pace and cards: the day is filled exactly, and one box less would not last', () => sweep(loop, (s) => {
    const v = values(s);
    const [demand, perHour, box] = [get(s, /need ([\d,]+) /), get(s, /uses ([\d,]+) an hour/), get(s, /box holds (\d+)/)];
    const minutes = (s.prompt.text.includes('one shift') ? 1 : 2) * (480 - get(s, /with (\d+) minutes/));
    expect(v.takt! * demand).toBe(minutes * 60);
    // The line uses one part for each unit, so an hour of work holds as many takts as parts.
    expect(perHour * v.takt!).toBe(3600);
    expect(v.days! * demand).toBe(get(s, /made\. ([\d,]+) are in/));
    const want = perHour * get(s, /back full, ([\d.]+) hours/) * (1 + get(s, /margin of (\d+)%/) / 100);
    expect(v.cards! * box).toBeGreaterThanOrEqual(want - 1e-6);
    expect((v.cards! - 1) * box).toBeLessThan(want);
    const price = get(s, /cost ₹ ([\d,]+) each/);
    expect(v.money).toBe(get(s, /Today, (\d+) kanban/) * box * price - v.cards! * box * price);
    expect(v.saving! * 100).toBeCloseTo(v.money! * get(s, /costs (\d+)% of/), 6);
  }));

  it('theory: all five firms and all four second questions come up', () => {
    const texts = Array.from({ length: 150 }, (_, i) => deskSheet(theory, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split('. ')[0])).size).toBe(5);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(4);
  });

  it('the third unit: all five cases and all three second questions come up', () => {
    const texts = Array.from({ length: 120 }, (_, i) => deskSheet(units[2]!, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split('\n')[0])).size).toBe(5);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(3);
  });
});
