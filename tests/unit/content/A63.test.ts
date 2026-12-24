import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A63.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A63';
import { at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Months from the end of the named day's month (or its first day) to 31 March 2027. */
const monthsLeft = (q: McqQuestion, re: RegExp) => {
  const d = new Date(`${re.exec(q.prompt.text)?.[1]} UTC`);
  return (2027 - d.getUTCFullYear()) * 12 + 3 - d.getUTCMonth() - (d.getUTCDate() > 1 ? 1 : 0);
};
const loan = (q: McqQuestion) => {
  const x = n(/US\$ ([\d,]+)/.exec(q.prompt.text)?.[1]);
  const [f, l] = pc(q) as [number, number];
  const [open, close] = rs(q) as [number, number];
  const interest = (x * f * close) / 100;
  const local = (x * l * open) / 100;
  return { interest, local, loss: x * close - x * open };
};

describe('A63 borrowing costs: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A63.specific-loan-less-income': (q) => ((rs(q)[0] as number) * (pc(q)[0] as number)) / 100 - (rs(q)[1] as number),
      'A63.expensed-after-the-asset-is-ready': (q) => (((rs(q)[0] as number) * (pc(q)[0] as number)) / 1200) * monthsLeft(q, /ready for use on (\d+ \w+ 2026)/),
      'A63.one-loan-for-several-uses': (q) => {
        const rows = (q.prompt.tables?.[0]?.rows ?? []).map((x) => n(x[1]));
        expect(rows.reduce((a, b) => a + b, 0)).toBe(rs(q)[0]);
        return ((rows[0] as number) * (pc(q)[0] as number)) / 100;
      },
      'A63.capitalisation-rate': (q) => {
        const rows = (q.prompt.tables?.[0]?.rows ?? []).slice(0, 2).map((x) => [n(x[1]), n(x[2])] as [number, number]);
        return rows.reduce((s, [x, i]) => s + x * i, 0) / rows.reduce((s, [x]) => s + x, 0);
      },
      'A63.general-loans-by-dates': (q) => {
        const [a, b, c, d] = ['1 April 2026', '1 July 2026', '1 October 2026', '1 January 2027'].map((x) => at(q, x)) as [number, number, number, number];
        // Balance in each quarter, at a quarter of the rate.
        return ((a + (a + b) + (a + b + c) + (a + b + c + d)) * (pc(q)[0] as number)) / 400;
      },
      'A63.specific-and-general-with-the-limit': (q) => {
        const [spent, own, pool] = rs(q) as [number, number, number];
        const [i, g] = pc(q) as [number, number];
        const wanted = ((spent - own) * g) / 100;
        const there = (pool * g) / 100;
        return (own * i) / 100 + (wanted > there ? there : wanted);
      },
      'A63.second-year-with-a-progress-payment': (q) => {
        const [spent, before, more, paid] = rs(q) as [number, number, number, number];
        return [spent, before, more, -paid].reduce((s, x) => s + (x * (pc(q)[0] as number)) / 100, 0);
      },
      'A63.a-pause-in-the-work': (q) => (((rs(q)[0] as number) * (pc(q)[0] as number)) / 1200) * (monthsLeft(q, /began on (1 \w+ 2026)/) - cap(q, /for (\d) other months/)),
      'A63.a-park-completed-in-parts': (q) => {
        const [a, b] = rs(q) as [number, number];
        return ((a * (12 - monthsLeft(q, /ready for use on (\d+ \w+ 2026)/)) + b * 12) * (pc(q)[0] as number)) / 1200;
      },
      // Never more than the local interest, and never more than all that the foreign loan has cost.
      'A63.borrowing-cost-of-a-dollar-loan': (q) => Math.min(loan(q).local, loan(q).interest + loan(q).loss),
      'A63.exchange-loss-left-for-as-11': (q) => loan(q).loss + loan(q).interest - loan(q).local,
    },
  });
  intermediateChecks(templates, pack);

  it('the limit bites in some questions and not in others', () => {
    const share = (id: string, test: (q: McqQuestion) => boolean) => Array.from({ length: 200 }, (_, i) => test(build<McqQuestion>(templates, id, i + 1))).filter(Boolean).length;
    const limit = share('A63.specific-and-general-with-the-limit', (q) => (rs(q)[0] as number) - (rs(q)[1] as number) > (rs(q)[2] as number));
    const over = share('A63.borrowing-cost-of-a-dollar-loan', (q) => loan(q).interest + loan(q).loss > loan(q).local);
    for (const x of [limit, over]) {
      expect(x).toBeGreaterThan(30);
      expect(x).toBeLessThan(170);
    }
  });
});
