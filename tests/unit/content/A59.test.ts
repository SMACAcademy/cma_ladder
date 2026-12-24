import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A59.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A59';
import { answerOf, build, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, i = 1) => (q.prompt.tables?.[0]?.rows ?? []).map((x) => n(x[i]));
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const four = (q: McqQuestion) => col(q) as [number, number, number, number];

describe('A59 GAAP, accounting standards and AS 1: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A59.cost-on-the-accrual-basis': (q) => {
        const [paid, old, ahead, due] = four(q);
        return paid + due - (old + ahead);
      },
      'A59.what-prudence-records': (q) => four(q)[0] + four(q)[1],
      'A59.effect-of-a-new-stock-formula': (q) => {
        const [a, b, left] = [...q.prompt.text.matchAll(/([\d,]+) units/g)].map((m) => n(m[1])) as [number, number, number];
        const [p, second] = rs(q) as [number, number];
        // Every unit in hand moves from the later price towards the earlier one, by the share of the first lot.
        const change = (left * (p - second) * a) / (a + b);
        return `Profit is ${change < 0 ? 'lower' : 'higher'} by ₹ ${Math.abs(Math.round(change)).toLocaleString('en-IN')}`;
      },
      'A59.which-is-a-small-company': (q) => {
        const ok = rows(q).filter((x) => x[1] === 'Not listed' && n(x[2]) <= 250 && Math.max(n(x[4]), n(x[5])) <= 50);
        expect(ok).toHaveLength(1);
        // Other income would push it over the limit, so that slip can be made.
        expect(n(ok[0]?.[2]) + n(ok[0]?.[3])).toBeGreaterThan(250);
        return ok[0]?.[0] as string;
      },
      'A59.which-company-applies-ind-as': (q) => {
        const covered = rows(q).filter((x) => x[1] !== 'SME exchange only' && (x[1] !== 'Not listed' || n(x[2]) >= 250));
        expect(covered).toHaveLength(1);
        return covered[0]?.[0] as string;
      },
      'A59.net-worth-for-the-test': (q) => {
        const x = col(q);
        const all = x.reduce((a, b) => a + b, 0);
        return `₹ ${all - (x[4] as number) - 2 * (x[5] as number)} crore`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('insurers have a date for Ind AS, and a listing under way counts', () => {
    const lesson = JSON.stringify(pack.lesson);
    expect(lesson).toContain('["Insurer","Any","1 April 2026, or a year later if the regulator has agreed"]');
    expect(lesson).toContain('Shares or debt securities, in India or abroad, already listed or in the process of being listed');
    expect(lesson).toContain('Not allowed by Ind AS 1');
    const right = new Set(Array.from({ length: 300 }, (_, i) => answerOf(build<McqQuestion>(templates, 'A59.true-road-map', i + 1))));
    expect(right).toContain('Insurers apply Ind AS from 1 April 2026, or a year later if their regulator has agreed.');
    expect(right).toContain('Insurers do not yet have a date from which to apply Ind AS.');
  });

  it('the company that applies Ind AS comes in by listing in some questions and by net worth in others', () => {
    const board = Array.from({ length: 100 }, (_, i) => rows(build<McqQuestion>(templates, 'A59.which-company-applies-ind-as', i + 1)).some((x) => x[1]?.startsWith('Main board'))).filter(Boolean).length;
    expect(board).toBeGreaterThan(30);
    expect(board).toBeLessThan(70);
  });
});
