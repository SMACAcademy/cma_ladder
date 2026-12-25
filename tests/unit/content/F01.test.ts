import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F01.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F01';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { col, financeChecks, times } from './finance.kit';

describe('F01 goals, functions and the finance head: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F01.wealth-of-one-shareholder': (q) => cap(q, /holds ([\d,]+)/) * n(q.prompt.tables![0]!.rows.find((r) => r[0] === 'Market price')![1]),
      'F01.gain-in-wealth-over-a-year': (q) => cap(q, /held ([\d,]+)/) * (rs(q)[1]! + rs(q)[2]! - rs(q)[0]!),
      'F01.market-value-of-a-firm': (q) => {
        const [shares, , price, bonds, quote] = q.prompt.tables![0]!.rows.map((r) => n(r[1])) as [number, number, number, number, number];
        return shares * price + bonds * quote;
      },
      'F01.same-profit-but-not-the-same-wealth': (q) => {
        const f = col(q, 'Present');
        const gap = times(col(q, 'Plan X').map((x, i) => x - col(q, 'Plan Y')[i]!), f);
        return `Plan ${gap > 0 ? 'X' : 'Y'}, by ₹ ${Math.round(Math.abs(gap)).toLocaleString('en-IN')}`;
      },
      'F01.more-profit-but-less-for-each-share': (q) => {
        const [old, fresh] = [cap(q, /has ([\d,]+) equity/), cap(q, /issues ([\d,]+) new/)];
        const eps = (old * rs(q)[0]! + fresh * rs(q)[1]! * (pc(q)[0]! / 100)) / (old + fresh);
        return `Profit rises, and earnings per share fall to ₹ ${toDecimals(eps, 2)}`;
      },
    },
  });
  financeChecks(templates, pack);

  it('no two dangers share a remedy that would cure both', () => {
    const cures = new Map<string, string>();
    for (let i = 1; i <= 60; i++) {
      const q = build<McqQuestion>(templates, 'F01.match-conflict-and-remedy', i);
      const rows = q.prompt.tables![0]!.rows;
      for (const [no, letter] of [...answerOf(q).matchAll(/(\d)-([P-S])/g)].map((m) => [m[1], m[2]])) cures.set(rows.find((r) => r[0] === no)![1]!, rows.find((r) => r[2] === letter)![3]!);
    }
    const [idle, hasty] = [/take life easy/, /this year’s bonus/].map((re) => [...cures].find(([l]) => re.test(l))![1]);
    // Pay for lasting results would answer both, so only one of the two may speak of time.
    expect(idle).not.toMatch(/last|year|long/);
    expect(hasty).toMatch(/several years/);
  });
});
