/**
 * E02 figure templates on capital and investment (c12): net investment, next year's capital stock, and saving
 * and investment out of the national income. Every wrong option is the exact result of a named slip; each
 * verify reworks the answer from the printed figures.
 */
import type { McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { count, err, mcqMeta, numericMcq, shows, withRetries, type McqBody, type OptionFormat } from './E02.shared';

const crore = (n: number) => `${formatRupees(n)} crore`;
const CRORE: OptionFormat = { dp: 0, text: crore, roundingNote: 'Amounts in the options are rounded to the nearest whole number of crores.' };
const cells = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/[^\d]/g, '')));

export const netInvestmentTemplate: Template<McqQuestion> = {
  ...mcqMeta('net-investment', 'c12', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const fixed = rng.step(400, 1800, 20);
    const stocks = rng.step(60, 380, 20);
    const wear = rng.step(80, 520, 20);
    const net = fixed + stocks - wear;
    if (net <= 0) return null;
    return numericMcq(rng, {
      prompt: rich('The table shows an economy’s figures for a year. What is its net investment?', [
        table(['Item', '₹ crore'], [['Fixed investment', count(fixed)], ['Increase in inventories', count(stocks)], ['Depreciation', count(wear)]]),
      ]),
      conventions: ['Gross investment is fixed investment plus inventory investment.'],
      hints: ['First find gross investment. Then allow for the capital worn out.'],
      working: [
        { title: 'Gross investment', text: `₹ ${count(fixed)} crore + ₹ ${count(stocks)} crore = ${crore(fixed + stocks)}` },
        { title: 'Net investment', text: `${crore(fixed + stocks)} − ${crore(wear)} = ${crore(net)}` },
      ],
      explanation: `Net investment is gross investment less depreciation: ${crore(net)}.`,
      answer: net,
      errors: [
        err(fixed + stocks, 'Stopped at gross investment.', `Depreciation of ${crore(wear)} must be taken away to get net investment.`, true),
        err(fixed - wear, 'Left out inventory investment.', 'A rise in stocks is part of gross investment.'),
        err(fixed + stocks + wear, 'Added depreciation.', 'Depreciation is capital used up, so it is taken away.'),
        err(fixed - stocks - wear, 'Took the rise in inventories away.', 'A rise in stocks is an investment and is added.'),
      ],
      format: CRORE,
    });
  }, 40),
  verify(q) {
    const [fixed = NaN, stocks = NaN, wear = NaN] = cells(q);
    return shows(q, fixed - wear + stocks);
  },
};

const OWNERS = [['A shirt factory', 'sewing machines'], ['A press', 'printing machines'], ['A weaving mill', 'looms'], ['A bakery chain', 'ovens'], ['A bus company', 'buses'], ['A dairy', 'cooling tanks']] as const;

export const capitalStockTemplate: Template<McqQuestion> = {
  ...mcqMeta('capital-stock-next-year', 'c12', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const [who, what] = rng.pick(OWNERS);
    const open = rng.step(80, 400, 10);
    const bought = rng.step(20, 120, 5);
    const worn = rng.step(5, 60, 5);
    if (bought === worn) return null;
    const close = open + bought - worn;
    const each = rng.pick([20, 25, 40, 50]);
    const unit: OptionFormat = { dp: 0, text: (n) => `${count(n)} units`, roundingNote: 'Figures in the options are rounded to the nearest whole number.' };
    return numericMcq(rng, {
      prompt: rich(`${who} starts the year with ${count(open)} ${what}. During the year it buys ${count(bought)} new ones, and ${count(worn)} old ones wear out and are scrapped. Each of them can turn out ${each} units a day. What is its productive capacity per day at the start of the next year?`),
      conventions: ['Old and new ones are equally productive.'],
      hints: ['Find the capital stock at the end of the year first. Investment adds to it and wear reduces it.'],
      working: [
        { title: 'Net investment', text: `${count(bought)} − ${count(worn)} = ${bought > worn ? count(bought - worn) : `−${count(worn - bought)}`} ${what}` },
        { title: 'New capital stock', text: `${count(open)} + ${count(bought)} − ${count(worn)} = ${count(close)} ${what}` },
        { title: 'Capacity', text: `${count(close)} × ${each} = ${count(close * each)} units a day` },
      ],
      explanation: `Capital stock is a stock and investment is the flow into it. The stock ends at ${count(close)} ${what}, which can make ${count(close * each)} units a day.`,
      answer: close * each,
      errors: [
        err((open + bought) * each, 'Left out the ones that wore out.', `${count(worn)} were scrapped, so only net investment adds to capacity.`, true),
        err(open * each, 'Gave the capacity at the start of the year.', 'The stock has changed during the year.'),
        err((open - worn) * each, 'Left out the new ones.', `${count(bought)} were bought during the year.`),
        err((open + bought + worn) * each, 'Added the ones that wore out.', 'What is scrapped leaves the capital stock.'),
      ],
      format: unit,
    });
  }, 40),
  verify(q) {
    const [open = NaN, bought = NaN, worn = NaN, each = NaN] = [...q.prompt.text.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, '')));
    return shows(q, open * each + bought * each - worn * each);
  },
};
