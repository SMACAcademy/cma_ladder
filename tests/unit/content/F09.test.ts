import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F09.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/F/F09';
import { answerOf, at, build, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => (q.prompt.tables?.[0]?.rows ?? []) as string[][];
const cellN = (q: Question, row: number, col: number) => n(rows(q)[row]![col]!);
const total = (q: Question) => rows(q).filter((r) => r[0] !== 'Current liabilities').reduce((s, r) => s + n(r[1]!), 0);
const yearRow = (q: Question, y: string) => n(rows(q).find((r) => r[0] === y)![1]!);
const nums = (s: string) => [...s.matchAll(/\d+/g)].map((m) => Number(m[0]));

describe('F09 comparative and common-size statements: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F09.change-in-percent': (q) => Math.abs((cellN(q, 0, 2) / cellN(q, 0, 1) - 1) * 100),
      'F09.last-year-from-the-change': (q) => (rs(q)[0]! * 100) / (100 + (/with a rise/.test(q.prompt.text) ? 1 : -1) * pc(q)[0]!),
      'F09.profit-change-of-two-years': (q) => {
        const net = (c: number) => cellN(q, 0, c) - cellN(q, 1, c) - cellN(q, 2, c);
        return (100 * (net(2) - net(1))) / net(1);
      },
      'F09.line-as-share-of-sales': (q) => (100 * cellN(q, 2, 1)) / (at(q, 'Sales before returns') - at(q, 'Sales returns')),
      'F09.profit-from-common-size-lines': (q) => (((rs(q)[0]! * (100 - total(q))) / 100) * (100 - pc(q)[0]!)) / 100,
      'F09.asset-as-share-of-total': (q) => {
        const name = /shown for (\w+) in/.exec(q.prompt.text)![1]!;
        return (100 * n(rows(q).find((r) => r[0]!.toLowerCase() === name)![1]!)) / total(q);
      },
      'F09.figure-from-its-share': (q) => (rs(q)[0]! / at(q, 'Current liabilities')) * at(q, 'Stock'),
      'F09.trend-percentage': (q) => (100 * yearRow(q, /percentage of (\S+)\?/.exec(q.prompt.text)![1]!)) / yearRow(q, '2023-24'),
      'F09.trend-on-a-new-base': (q) => (100 * yearRow(q, '2026-27')) / yearRow(q, '2024-25'),
      'F09.growth-of-one-year-from-the-trend': (q) => {
        const [, a, b] = /from (\S+) to (\S+)\?/.exec(q.prompt.text)!;
        return (100 * (yearRow(q, b!) - yearRow(q, a!))) / yearRow(q, a!);
      },
      'F09.figure-from-the-trend': (q) => {
        const [, b, c] = /year, are (\d+) for 2025-26 and (\d+) for/.exec(q.prompt.text)!;
        return (rs(q)[0]! / Number(b)) * Number(c);
      },
      'F09.gross-profit-growth-from-margin-and-sales': (q) => {
        const [a, b, g] = pc(q) as [number, number, number];
        return (100 * (((100 + g) * b) / 100 - a)) / a;
      },
      'F09.share-from-two-trends': (q) => {
        const [sales, cost] = nums(q.prompt.text.split('This year')[1]!) as [number, number];
        return (pc(q)[0]! * cost) / sales;
      },
      'F09.why-gross-profit-changed': (q) => {
        const [s0, s1] = rs(q) as [number, number];
        const [a, b] = pc(q) as [number, number];
        const say = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
        return `More sales: +${say(((s1 - s0) * a) / 100)}. Lower margin: −${say((s1 * (a - b)) / 100)}`;
      },
      'F09.growth-without-price-rise': (q) => {
        const [, s, p] = /stand at (\d+) .* prices at (\d+)\./.exec(q.prompt.text)!;
        return (100 * Number(s)) / Number(p) - 100;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('both directions of a change are asked', () => {
    const seen = new Set<boolean>();
    for (let s = 1; s <= 40; s++) {
      const q = build<McqQuestion>(templates, 'F09.change-in-percent', s);
      seen.add(/ fall in a/.test(q.prompt.text));
      expect(n(answerOf(q))).toBeGreaterThan(0);
    }
    expect(seen.size).toBe(2);
  });
});
