import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A73.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A73';
import { answerOf, at, build, cap, has, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
/** The lines of a list, added with the signs given here, apart from the generator. */
const added = (q: McqQuestion, plus: readonly string[], less: readonly string[]) =>
  plus.filter((l) => has(q, l)).reduce((s, l) => s + at(q, l), 0) - less.filter((l) => has(q, l)).reduce((s, l) => s + at(q, l), 0);

describe('A73 statement of profit and loss: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A73.total-expenses': (q) => added(q, ['Cost of materials consumed', 'Employee benefits expense', 'Finance costs', 'Depreciation and amortisation expense', 'Other expenses'], ['Rise in inventories of finished goods']),
      'A73.profit-before-tax': (q) => {
        const x = (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1])) as [number, number, number, number, number, number];
        const gain = /profit on sale/.test(q.prompt.tables?.[0]?.rows[3]?.[0] ?? '');
        return x[0] + x[1] - x[2] + (gain ? x[3] : -x[3]) - x[4];
      },
      'A73.revenue-from-operations': (q) => added(q, ['Sale of goods, GST included', 'Repair services to customers, without GST', 'Sale of metal scrap from the factory'], ['GST included in the sales above']),
      'A73.other-income': (q) => added(q, ['Interest on fixed deposits with a bank', 'Rent from a floor that is spare for the time being', 'Dividend on shares held', 'Net gain on sale of investments'], ['Property tax and upkeep of that floor']),
      'A73.cost-of-materials-consumed': (q) => added(q, ['Raw materials on 1 April', 'Purchases of raw materials', 'Carriage inwards on raw materials'], ['Raw materials on 31 March', 'Raw materials returned to suppliers']),
      'A73.changes-in-inventories': (q) => {
        const x = (q.prompt.tables?.[0]?.rows ?? []).slice(1).reduce((s, r) => s + n(r[2]) - n(r[1]), 0);
        return `${x > 0 ? 'Deducted from' : 'Added to'} expenses: ${inr(x)}`;
      },
      'A73.employee-benefits-expense': (q) => {
        const x = (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1])) as [number, number, number, number, number, number, number];
        expect(x[1]).toBe(x[2]);
        return x[0] + 2 * x[1] - x[3] + x[4] + x[5];
      },
      'A73.finance-costs': (q) => {
        const from = new Date(`${/on (1 \w+ 2026)/.exec(q.prompt.text)?.[1]} UTC`);
        const months = 15 - from.getUTCMonth();
        return ((rs(q)[0] as number) * (pc(q)[0] as number) * months) / 1200 + at(q, 'Interest on a bank loan') + at(q, 'Commitment and guarantee charges on that loan');
      },
      'A73.other-expenses': (q) => {
        const from = new Date(`${/from (1 \w+ 202\d)/.exec(q.prompt.text)?.[1]} UTC`);
        const months = (2027 - from.getUTCFullYear()) * 12 + 3 - from.getUTCMonth();
        const x = (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1])) as [number, number, number, number, number, number];
        return x[0] + x[0] / 11 + (x[1] / 12) * months + x[2] + x[3] + x[4];
      },
      'A73.limit-for-a-separate-line': (q) => ((rs(q)[0] as number) > 10_000_000 ? (rs(q)[0] as number) / 100 : 100_000),
      'A73.tax-of-an-earlier-year': (q) => {
        const [provision, , assessed] = rs(q) as [number, number, number];
        return `${assessed > provision ? 'A further charge' : 'A credit'} of ${inr(assessed - provision)}`;
      },
      'A73.tax-expense-for-the-year': (q) => {
        const x = (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1])) as [number, number, number, number, number, number];
        return x[0] - x[2] + x[3] - x[4] + x[5];
      },
      'A73.profit-after-both-taxes': (q) => {
        const [before, penalty, books, law] = rs(q) as [number, number, number, number];
        const rate = cap({ ...q, prompt: { text: q.conventions[0] as string } }, /(\d+)%/) / 100;
        return before - (before + penalty + books - law) * rate - (law - books) * rate;
      },
      'A73.most-that-may-be-paid-to-directors': (q) => {
        const t = q.prompt.text;
        const rate = /whole-time directors\. Without/.test(t) && /managing director and two/.test(t) ? 10 : /others together/.test(t) ? 1 : /its directors together/.test(t) ? 3 : 5;
        return ((rs(q)[0] as number) * rate) / 100;
      },
      'A73.net-profit-for-managerial-remuneration': (q) => {
        const x = (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1])) as [number, number, number, number, number, number];
        expect(x[3]).toBeGreaterThan(x[4]);
        // Take out the whole profit on the building, and give credit for what gives back depreciation.
        return (rs(q)[0] as number) + x[0] + x[1] + x[2] - (x[3] - x[5]) + (x[4] - x[5]);
      },
      'A73.commission-after-charging-it': (q) => {
        const [profit, advance] = rs(q) as [number, number];
        const rate = (pc(q)[0] as number) / 100;
        return profit - profit / (1 + rate) - advance;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each limit of section 197 turns up, with its own board', () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'A73.most-that-may-be-paid-to-directors', seed);
      seen.add(Math.round((n(answerOf(q)) / (rs(q)[0] as number)) * 100));
    }
    expect([...seen].sort((a, b) => a - b)).toEqual([1, 3, 5, 10]);
  });
});
