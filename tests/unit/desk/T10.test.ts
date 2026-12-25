import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T10';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T10.d1', 'T10.d3'], noAccounts: units.map((u) => u.id) });
const [theory, progress] = units as [(typeof units)[number], (typeof units)[number]];
const get = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));

describe('answers hold together over many seeds', () => {
  it('the late order: the new rate just finishes it, and the hours fill week and overtime', () => sweep(progress, (s) => {
    const v = values(s);
    const [total, days, gone, made] = [get(s, /for ([\d,]+) /), get(s, /over (\d+) working/), get(s, /After (\d+) days/), get(s, /days, ([\d,]+) are ready/)];
    expect(made + v.rate! * (days - gone)).toBe(total);
    expect(made + v.gap!).toBe((total / days) * gone);
    const rows = s.prompt.tables![0]!.rows;
    const minutes = v.rate! * 6 * Number(rows[0]![2]) + Number(rows[1]![1]) * Number(rows[1]![2]) + Number(rows[2]![1]) * Number(rows[2]![2]) + rows.reduce((a, r) => a + Number(r[3]), 0);
    expect(minutes).toBe((48 + v.extra!) * 60);
    const both = [v.extra! * get(s, /overtime at ₹ ([\d,]+)/), ((v.extra! * 60) / Number(rows[0]![2])) * get(s, /step for ₹ ([\d,]+)/)];
    expect(v.cost).toBe(Math.min(...both));
    expect(s.answer.some((a) => a.text.includes(both[0]! < both[1]! ? '**Overtime costs less' : '**The workshop costs less'))).toBe(true);
  }));

  it('theory: all five firms and all four second questions come up', () => {
    const texts = Array.from({ length: 120 }, (_, i) => deskSheet(theory, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split('. ')[0])).size).toBe(5);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(4);
  });

  it('the third unit: all five cases and all three second questions come up', () => {
    const texts = Array.from({ length: 120 }, (_, i) => deskSheet(units[2]!, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split('\n')[0])).size).toBe(5);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(3);
  });
});
