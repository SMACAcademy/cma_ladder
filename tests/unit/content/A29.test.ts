import { describe } from 'vitest';
import { pack } from '@/content/A/A29.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A29';
import { n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, k = 1) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n((r[k] ?? '').replace(/[₹\s]/g, '')));
const rate = (q: McqQuestion) => Number(/(\d+)%/.exec(q.conventions.join(' '))?.[1]);
/** Months from a printed first day until 31 March after it. */
const LEFT: Record<string, number> = { April: 12, May: 11, June: 10, July: 9, August: 8, September: 7, October: 6, November: 5, December: 4, January: 3, February: 2, March: 1 };
const months = (q: McqQuestion) => LEFT[/on 1 ([A-Z][a-z]+) 20/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN;

describe('A29 frameworks, principles, and capital against revenue: templates', () => {
  templateSuite(templates, {
    atLeast: 25,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      // Surplus and the change in the net claims of the business.
      'A29.from-cash-surplus-to-profit': (q) => {
        const [d0, d1, k0, k1, rent] = col(q) as [number, number, number, number, number];
        return (rs(q)[0] as number) + (d1 - k1 + rent) - (d0 - k0);
      },
      'A29.profit-after-prudence': (q) => {
        const [cost, value] = [col(q, 1), col(q, 2)] as [number[], number[]];
        const kept = cost.reduce((s, x, i) => s + Math.min(x, value[i] as number), 0);
        return (rs(q)[0] as number) - (cost.reduce((a, b) => a + b, 0) - kept) - (rs(q)[2] as number);
      },
      'A29.cost-of-a-machine-in-place': (q) => {
        const [listed, , freight, base] = rs(q) as [number, number, number, number];
        return (listed * (100 - (pc(q)[0] as number))) / 100 + freight + base;
      },
      'A29.cost-of-a-self-built-store': (q) => {
        const [goods, spoilt, wages, plans, huts, back] = col(q) as [number, number, number, number, number, number];
        return huts - back + plans + wages + (goods - spoilt);
      },
      'A29.asset-after-a-part-is-replaced': (q) => {
        const [cost, part, fresh] = rs(q) as [number, number, number];
        const life = Number(/over (\d+) years/.exec(q.prompt.text)?.[1]);
        const left = life - (2026 - Number(/1 April (20\d\d) for/.exec(q.prompt.text)?.[1]));
        return (cost * left) / life - (part * left) / life + fresh;
      },
      'A29.charge-of-the-launch-year': (q) => {
        const [search, price, test, course, ads] = col(q) as [number, number, number, number, number];
        const life = Number(/last (\d+) years/.exec(q.prompt.text)?.[1]);
        return search + course + ads + ((price + test - (rs(q)[0] as number)) * months(q)) / (12 * life);
      },
      // All receipts, less those that are no sales of the year, plus what is still owed.
      'A29.sales-income-behind-the-receipts': (q) => {
        const all = col(q);
        return all.reduce((a, b) => a + b, 0) - all.slice(2).reduce((a, b) => a + b, 0) + (rs(q)[0] as number);
      },
      'A29.result-of-the-regular-trade': (q) => {
        const [price, cost, fee, book, claim] = col(q) as [number, number, number, number, number];
        return (rs(q)[0] as number) - price + cost + fee + book - claim;
      },
      'A29.second-year-after-a-wrong-class': (q) => {
        const [cost, profit] = rs(q) as [number, number];
        const start = cost - (cost * rate(q) * months(q)) / 1200;
        return profit - (start * rate(q)) / 100;
      },
      'A29.capital-after-three-corrections': (q) => {
        const [capital, plant, fixing, advance] = rs(q) as [number, number, number, number];
        return capital + ((plant - fixing) * (100 - rate(q))) / 100 - advance;
      },
    },
  });
  intermediateChecks(templates, pack);
});
