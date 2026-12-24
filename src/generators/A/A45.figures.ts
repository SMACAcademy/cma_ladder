/**
 * A45 figure templates: what is due to the estate of a partner, the profit up to the death by time and by sales, the executor’s
 * account, and the joint life policy by each way of recording it.
 */
import { loanInstalments, policyAtSurrenderValue, policyOnDeath, profitBySales, profitByTime, ratioText, shareOut } from '@/engine/accounting/partnership';
import type { Fraction } from '@/engine/math/fraction';
import type { Template } from '../api';
import { at, leaving, lowest, namesIn, others } from './A44.figures';
import { RATIOS3, RUPEES, amounts, err, figureTemplate, grab, listed, money, people, percents, ratiosIn, rupees, sum, twoMarks, val, whole } from './A42.shared';

const NO_BOOKS = 'Goodwill is not kept in the books.';
/** The last days of the months April to December, by the number of months that have then passed since 1 April. */
export const DAYS: Record<number, string> = { 2: '31 May', 3: '30 June', 4: '31 July', 5: '31 August', 6: '30 September', 7: '31 October', 8: '30 November', 9: '31 December' };
const MONTH = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
type Asked = { prompt: { text: string } };
/** The place of the partner who dies, and the months from 1 April to the death, read from the question. */
const deadIn = (q: Asked) => namesIn(q.prompt.text).indexOf(/(\w+) (?:dies|died) on/.exec(q.prompt.text)?.[1] ?? '');
const monthsIn = (q: Asked) => MONTH.indexOf(/(?:dies|died) on \d+ (\w+)/.exec(q.prompt.text)?.[1] ?? '') + 1;
const partIn = (q: Parameters<typeof ratiosIn>[0]) => at(ratiosIn(q)[0] ?? [], deadIn(q)) / sum(ratiosIn(q)[0] ?? []);

/** Ratios, partners and the one who dies. */
function firm(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0]) {
  const names = people(rng, 3);
  const old = rng.pick(RATIOS3) as readonly number[];
  const who = rng.int(0, 2);
  const s = sum(old);
  return { names, old, who, s, dead: names[who] as string, mine: at(old, who), of: (x: number) => (x * at(old, who)) / s };
}

// ---------------------------------------------------------------- c1: what is due

const survivorPays = figureTemplate({
  id: 'A45.goodwill-debited-to-a-survivor',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { names, old, who, s, dead, mine, of } = firm(rng);
    const [i, j] = others(who);
    const [a, b] = [at(old, i), at(old, j)];
    const value = s * (a + b) * rng.step(1000, 6000, 200);
    if (value < 90_000 || value > 4_50_000 || a === b) return null;
    const right = (of(value) * a) / (a + b);
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${dead} dies on 31 March 2026, and the goodwill of the firm is worth ${rupees(value)}. ${names[i]} and ${names[j]} go on and keep their ratio between themselves. How much is debited to ${names[i]} for the share of ${dead} in the goodwill?`,
      conventions: [NO_BOOKS],
      hints: [`Find the share of ${dead} first. Who takes it over, and in what ratio?`],
      working: [
        { title: `Share of ${dead}`, text: `${rupees(value)} × ${mine}/${s} = ${rupees(of(value))}` },
        { title: names[i] as string, text: `${rupees(of(value))} × ${a}/${a + b} = ${rupees(right)}` },
      ],
      explanation: `The two gain in the ratio ${ratioText(lowest([a, b]))}, so ${names[i]} is debited with ${rupees(right)}.`,
      answer: right,
      errors: [
        err((value * a) / s, `Took the share of ${names[i]} in the whole goodwill.`, `Only the share of ${dead} changes hands.`, true),
        err((of(value) * a) / s, 'Used the share in the old firm.', 'Only the two survivors pay for the share.'),
        err((of(value) * b) / (a + b), `Gave the part of ${names[j]}.`, `${names[i]} gains ${a} parts out of ${a + b}.`),
        err(of(value) / 2, 'Divided the amount equally.', `The two keep their ratio, ${ratioText(lowest([a, b]))}.`),
        err(of(value), 'Charged one survivor with the whole amount.', 'Both survivors gain.'),
      ],
    };
  },
  check: (q) => {
    const o = ratiosIn(q)[0] ?? [];
    const [i, j] = others(deadIn(q));
    return ((amounts(q)[0] ?? NaN) * partIn(q) * at(o, i)) / (at(o, i) + at(o, j));
  },
});

const DUE = { capital: 'Capital on 1 April 2026', drawn: 'Drawings since 1 April 2026', reserve: 'General reserve of the firm', loss: 'Loss on revaluation, for the firm', goodwill: 'Goodwill of the firm, not in the books', profit: 'Estimated profit of the firm up to the death' } as const;
const dueToEstate = figureTemplate({
  id: 'A45.amount-due-to-the-executor',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { names, old, s, dead, mine, of } = firm(rng);
    const m = rng.pick([3, 4, 5, 6, 7, 8]);
    const capital = rng.step(1_20_000, 2_80_000, 5000);
    const drawn = rng.step(12_000, 36_000, 1500);
    const [reserve, loss, goodwill, profit] = [s * rng.step(4000, 10_000, 500), s * rng.step(1000, 4000, 500), s * rng.step(8000, 20_000, 1000), s * rng.step(4000, 12_000, 500)];
    const firmPart = of(reserve - loss + goodwill + profit);
    const right = capital - drawn + firmPart;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${dead} dies on ${DAYS[m]} 2026. The table shows the capital and drawings of ${dead} and some figures of the firm. None of the figures of the firm has been entered in the partners’ accounts yet. How much is due to the executor of ${dead}?`,
      tables: [money([[DUE.capital, capital], [DUE.drawn, drawn], [DUE.reserve, reserve], [DUE.loss, loss], [DUE.goodwill, goodwill], [DUE.profit, profit]])],
      hints: ['Two figures concern this partner alone. Of the others only a share counts.'],
      working: [
        { title: 'For the firm', text: `${rupees(reserve)} − ${rupees(loss)} + ${rupees(goodwill)} + ${rupees(profit)} = ${rupees(reserve - loss + goodwill + profit)}` },
        { title: `Share of ${dead}`, text: `${rupees(reserve - loss + goodwill + profit)} × ${mine}/${s} = ${rupees(firmPart)}` },
        { title: 'Due', text: `${rupees(capital)} − ${rupees(drawn)} + ${rupees(firmPart)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is due. It is moved from the capital account to the executor’s account.`,
      answer: right,
      errors: [
        err(right - of(profit), 'Left out the profit up to the death.', 'The partner shares profits up to that day.', true),
        err(right + 2 * of(loss), 'Added the loss on revaluation.', 'The loss was made while this partner was in the firm.'),
        err(right + drawn, 'Forgot the drawings.', 'What has been taken out lowers the claim.'),
        err(right - of(goodwill), 'Left out the goodwill.', 'The survivors take over a share of the future profits and pay for it.'),
        err(right + of(loss), 'Left out the loss on revaluation.', 'All partners bear it in the old ratio.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l) ?? NaN;
    return v(DUE.capital) - v(DUE.drawn) + (v(DUE.reserve) - v(DUE.loss) + v(DUE.goodwill) + v(DUE.profit)) * partIn(q);
  },
});

const withDeed = figureTemplate({
  id: 'A45.claim-with-interest-and-salary-to-date',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const dead = people(rng, 1)[0] as string;
    const m = rng.pick([3, 4, 5, 7, 8]);
    const rate = rng.pick([6, 8, 9, 10, 12]);
    const capital = rng.step(1_20_000, 3_00_000, 6000);
    const salary = rng.step(4000, 12_000, 500);
    const [drawn, charged, share] = [rng.step(20_000, 60_000, 2000), rng.step(300, 1500, 100), rng.step(12_000, 50_000, 1000)];
    const ioc = (capital * rate * m) / 1200;
    if (!whole(ioc)) return null;
    const right = capital + ioc + salary * m + share - drawn - charged;
    return {
      text: `${dead}, a partner, dies on ${DAYS[m]} 2026. The capital of ${dead} on 1 April 2026 was ${rupees(capital)}. The deed gives interest on capital at ${rate}% a year and a salary of ${rupees(salary)} a month, and neither has been entered since 1 April. Up to the death ${dead} drew ${rupees(drawn)}, on which interest of ${rupees(charged)} is charged. After all this, the share of ${dead} in the remaining profit up to the death is ${rupees(share)}. What balance does the capital account show?`,
      conventions: ['Capitals fluctuate. Interest on capital is worked out on the capital of 1 April, by months. There are no other entries.'],
      hints: ['Which items grow with time, and for how many months?'],
      working: [
        { title: 'Interest on capital', text: `${rupees(capital)} × ${rate}% × ${m}/12 = ${rupees(ioc)}` },
        { title: 'Salary', text: `${rupees(salary)} × ${m} = ${rupees(salary * m)}` },
        { title: 'Credits', text: `${rupees(capital)} + ${rupees(ioc)} + ${rupees(salary * m)} + ${rupees(share)} = ${rupees(capital + ioc + salary * m + share)}` },
        { title: 'Balance', text: `${rupees(capital + ioc + salary * m + share)} − ${rupees(drawn)} − ${rupees(charged)} = ${rupees(right)}` },
      ],
      explanation: `The balance is ${rupees(right)}. Interest and salary run for the ${m} months up to the death.`,
      answer: right,
      errors: [
        err(right - ioc + (capital * rate) / 100, 'Gave interest on capital for the whole year.', `Only ${m} months had passed.`, true),
        err(right - ioc - salary * m, 'Left out the interest on capital and the salary.', 'The deed gives both up to the death.'),
        err(right + 2 * charged, 'Added the interest on drawings.', 'The partner owes this interest to the firm.'),
        err(right - salary * m, 'Left out the salary.', 'It is due for every month up to the death.'),
        err(right + salary, 'Counted one month too many for the salary.', `From 1 April to ${DAYS[m]} there are ${m} months.`),
        err(right - share, 'Left out the share of profit.', 'It is due besides interest and salary.'),
      ],
    };
  },
  check: (q) => {
    const [capital = NaN, salary = NaN, drawn = NaN, charged = NaN, share = NaN] = amounts(q);
    return capital * (1 + ((percents(q)[0] ?? NaN) * monthsIn(q)) / 1200) + salary * monthsIn(q) + share - drawn - charged;
  },
});

// ---------------------------------------------------------------- c2: profit by time

const byTime = figureTemplate({
  id: 'A45.share-of-profit-by-time',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { names, old, s, dead, mine, of } = firm(rng);
    const m = rng.pick([2, 3, 4, 5, 7, 8, 9]);
    const profit = 12 * s * rng.step(1000, 4500, 100);
    if (profit < 1_20_000 || profit > 6_00_000) return null;
    const now = profitByTime(profit, m);
    const right = of(now);
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${dead} dies on ${DAYS[m]} 2026. The books are closed on 31 March, and the profit of the year to 31 March 2026 was ${rupees(profit)}. What is the share of ${dead} in the profit up to the death?`,
      conventions: ['This profit is estimated by time, on the basis of the profit of the last year. Time is counted by months.'],
      hints: ['How many months had passed since 1 April?'],
      working: [
        { title: 'Profit up to the death', text: `${rupees(profit)} × ${m}/12 = ${rupees(now)}` },
        { title: `Share of ${dead}`, text: `${rupees(now)} × ${mine}/${s} = ${rupees(right)}` },
      ],
      explanation: `The share is ${rupees(right)}, for ${m} months.`,
      answer: right,
      errors: [
        err(of(profit), 'Gave the share in the profit of a whole year.', `Only ${m} months had passed.`, true),
        err(now, 'Gave the whole profit of the firm up to the death.', `The share of ${dead} is ${mine}/${s}.`),
        err(of(profitByTime(profit, m - 1)), 'Counted one month too few.', `From 1 April to ${DAYS[m]} there are ${m} months.`),
        err(of(profitByTime(profit, 12 - m)), 'Took the months after the death.', 'The estate has no share in the profit of that time.'),
        err(now / 3, 'Divided the profit equally.', `The partners share ${ratioText(old)}.`),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * monthsIn(q) * partIn(q)) / 12,
});

const byAverage = figureTemplate({
  id: 'A45.share-of-profit-by-average-and-time',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { names, old, s, dead, mine, of } = firm(rng);
    const m = rng.pick([3, 4, 5, 7, 8, 9]);
    const avg = 12 * s * rng.step(800, 3000, 100);
    const loss = rng.step(12_000, 60_000, 3000);
    const first = avg + rng.step(6000, 60_000, 3000);
    const last = 3 * avg + loss - first;
    if (avg < 80_000 || avg > 3_00_000 || last < 60_000 || last === first) return null;
    const now = profitByTime(avg, m);
    const right = of(now);
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${dead} dies on ${DAYS[m]} 2026, and the books are closed on 31 March. By the deed the profit up to the death is estimated by time, on the basis of the average result of the last three years. These years brought a profit of ${rupees(first)}, a loss of ${rupees(loss)} and a profit of ${rupees(last)}. What is the share of ${dead}?`,
      conventions: ['Time is counted by months.'],
      hints: ['How does a loss enter an average?', 'Then take the part of a year that had passed.'],
      working: [
        { title: 'Average', text: `(${rupees(first)} − ${rupees(loss)} + ${rupees(last)}) ÷ 3 = ${rupees(avg)}` },
        { title: 'Up to the death', text: `${rupees(avg)} × ${m}/12 = ${rupees(now)}` },
        { title: `Share of ${dead}`, text: `${rupees(now)} × ${mine}/${s} = ${rupees(right)}` },
      ],
      explanation: `The share is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(of(profitByTime((first + loss + last) / 3, m)), 'Added the loss as if it were a profit.', 'A loss lowers the average.', true),
        err(of(avg), 'Took a whole year.', `Only ${m} months had passed.`),
        err(of(profitByTime(last, m)), 'Used the last year only.', 'The deed says the average of three years.'),
        err(of(profitByTime((first + last - loss) / 2, m)), 'Divided by the two years with a profit.', 'The year with a loss counts as a year.'),
        err(of(profitByTime(avg, m - 1)), 'Counted one month too few.', `From 1 April to ${DAYS[m]} there are ${m} months.`),
        err(now / 3, 'Divided the profit equally.', `The partners share ${ratioText(old)}.`),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, loss = NaN, b = NaN] = amounts(q);
    return (((a - loss + b) / 3) * monthsIn(q) * partIn(q)) / 12;
  },
});

// ---------------------------------------------------------------- c3: profit by sales

const bySales = figureTemplate({
  id: 'A45.share-of-profit-by-sales',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { names, old, s, dead, mine, of } = firm(rng);
    const m = rng.pick([3, 4, 5, 6, 7, 8]);
    const rate = rng.pick([8, 10, 12, 15]);
    const sales = rng.step(12_00_000, 36_00_000, 1_00_000);
    const profit = (sales * rate) / 100;
    const toDate = 100 * s * Math.round((sales * m * rng.pick([0.7, 0.8, 1.25, 1.4])) / (12 * 100 * s));
    const now = profitBySales(profit, sales, toDate);
    const right = of(now);
    if (!whole(right, now)) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${dead} dies on ${DAYS[m]} 2026. In the year to 31 March 2026 the firm had sales of ${rupees(sales)} and a profit of ${rupees(profit)}. The sales from 1 April 2026 to the death were ${rupees(toDate)}. What is the share of ${dead} in the profit up to the death?`,
      conventions: ['This profit is estimated from the sales, at the rate of profit on sales of the last year.'],
      hints: ['What part of the sales was profit last year?'],
      working: [
        { title: 'Rate of last year', text: `${rupees(profit)} ÷ ${rupees(sales)} = ${rate}%` },
        { title: 'Profit up to the death', text: `${rupees(toDate)} × ${rate}% = ${rupees(now)}` },
        { title: `Share of ${dead}`, text: `${rupees(now)} × ${mine}/${s} = ${rupees(right)}` },
      ],
      explanation: `The share is ${rupees(right)}. The number of months plays no part on this basis.`,
      answer: right,
      errors: [
        err(of(profitByTime(profit, m)), 'Estimated the profit by time.', 'The question asks for the basis of sales.', true),
        err(now, 'Gave the whole profit of the firm up to the death.', `The share of ${dead} is ${mine}/${s}.`),
        err(of(profit), 'Gave the share in last year’s profit.', 'Only the sales since 1 April count.'),
        err(profitByTime(right, m), 'Took the time into account a second time.', `The sales of ${rupees(toDate)} are already those of ${m} months.`),
        err(now / 3, 'Divided the profit equally.', `The partners share ${ratioText(old)}.`),
      ],
    };
  },
  check: (q) => {
    const [sales = NaN, profit = NaN, toDate = NaN] = amounts(q);
    return (toDate / sales) * profit * partIn(q);
  },
});

const changedRate = figureTemplate({
  id: 'A45.share-of-profit-with-changed-sales-and-rate',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { names, old, s, dead, mine, of } = firm(rng);
    const m = rng.pick([3, 4, 5, 6, 7, 8]);
    const rate = rng.pick([10, 12, 15, 16]);
    const fall = rng.pick([2, 3, 4]);
    const grow = rng.pick([10, 20, 25, 30]);
    const before = 100 * s * rng.step(500, 1800, 20);
    const sales = (before * (100 + grow)) / 100;
    const now = (sales * (rate - fall)) / 100;
    const right = of(now);
    if (!whole(right, now, sales) || before < 4_00_000 || before > 15_00_000) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${dead} dies on ${DAYS[m]} 2026. The sales from 1 April to that day were ${grow}% higher than in the same months of the year before, when they were ${rupees(before)}. The rate of profit on sales was ${rate}% in the last year. Costs have gone up since, and the rate is taken to be ${fall} percentage points lower. What is the share of ${dead} in the profit up to the death?`,
      conventions: ['This profit is estimated on the basis of sales.'],
      hints: ['Find the sales of this year up to the death, and then the rate that applies to them.'],
      working: [
        { title: 'Sales to the death', text: `${rupees(before)} × ${100 + grow}% = ${rupees(sales)}` },
        { title: 'Profit', text: `${rupees(sales)} × (${rate}% − ${fall}%) = ${rupees(now)}` },
        { title: `Share of ${dead}`, text: `${rupees(now)} × ${mine}/${s} = ${rupees(right)}` },
      ],
      explanation: `The share is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(of((sales * rate) / 100), 'Kept the rate of the last year.', `The rate is now ${rate - fall}%.`, true),
        err(of((before * (rate - fall)) / 100), 'Used the sales of the year before.', `The sales are ${grow}% higher this year.`),
        err(of((sales * rate * (100 - fall)) / 10_000), `Took ${fall}% off the rate.`, `The rate falls by ${fall} percentage points, from ${rate}% to ${rate - fall}%.`),
        err(profitByTime(right, m), 'Took the time into account a second time.', `The sales are already those of ${m} months.`),
        err(of((before * (100 - grow) * (rate - fall)) / 10_000), 'Took the sales to be lower.', 'They have gone up.'),
        err(now, 'Gave the whole profit of the firm up to the death.', `The share of ${dead} is ${mine}/${s}.`),
      ],
    };
  },
  check: (q) => {
    const [grow = NaN, rate = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * (1 + grow / 100) * (rate - grab(q, /to be (\d) percentage/)) * partIn(q)) / 100;
  },
});

const twoBases = figureTemplate({
  id: 'A45.share-by-sales-against-share-by-time',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { names, old, s, dead, mine, of } = firm(rng);
    const m = rng.pick([3, 4, 5, 6, 7, 8]);
    const rate = rng.pick([8, 10, 12, 15]);
    const sales = rng.step(12_00_000, 36_00_000, 1_20_000);
    const profit = (sales * rate) / 100;
    const more = rng.pick([true, false]);
    const toDate = 100 * s * Math.round((sales * m * (more ? rng.pick([1.25, 1.4, 1.5]) : rng.pick([0.6, 0.7, 0.75]))) / (12 * 100 * s));
    const [a, b] = [profitBySales(profit, sales, toDate), profitByTime(profit, m)];
    const right = of(Math.abs(a - b));
    if (!whole(of(a), of(b), a, b)) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${dead} dies on ${DAYS[m]} 2026. In the year to 31 March 2026 the sales were ${rupees(sales)} and the profit was ${rupees(profit)}. The sales from 1 April 2026 to the death were ${rupees(toDate)}. By how much is the share of ${dead} in the profit up to the death ${more ? 'larger' : 'smaller'} on the basis of sales than on the basis of time?`,
      conventions: ['Both estimates start from the figures of the last year. Time is counted by months.'],
      hints: ['Work out the profit of the firm on each basis first.'],
      working: [
        { title: 'By sales', text: `${rupees(toDate)} × ${rate}% = ${rupees(a)}` },
        { title: 'By time', text: `${rupees(profit)} × ${m}/12 = ${rupees(b)}` },
        { title: 'Difference for the firm', text: rupees(Math.abs(a - b)) },
        { title: `Share of ${dead}`, text: `${rupees(Math.abs(a - b))} × ${mine}/${s} = ${rupees(right)}` },
      ],
      explanation: `The difference is ${rupees(right)}. The sales of these months were ${more ? 'above' : 'below'} an even part of the year’s sales.`,
      answer: right,
      errors: [
        err(Math.abs(a - b), 'Gave the difference for the whole firm.', `The share of ${dead} is ${mine}/${s}.`, true),
        err(of(a), 'Gave the share on the basis of sales.', 'The question asks how far the two shares are apart.'),
        err(of(b), 'Gave the share on the basis of time.', 'The question asks how far the two shares are apart.'),
        err(Math.abs(a - b) / 3, 'Divided the difference equally.', `The partners share ${ratioText(old)}.`),
        err(Math.abs(of(a) - of(profitByTime(profit, m - 1))), 'Counted one month too few.', `From 1 April to ${DAYS[m]} there are ${m} months.`),
        err(Math.abs(of(a) - of(profitByTime(profit, m + 1))), 'Counted one month too many.', `From 1 April to ${DAYS[m]} there are ${m} months.`),
      ],
    };
  },
  check: (q) => {
    const [sales = NaN, profit = NaN, toDate = NaN] = amounts(q);
    return Math.abs(toDate / sales - monthsIn(q) / 12) * profit * partIn(q);
  },
});

// ---------------------------------------------------------------- c4: the executor’s account

const LATER: Record<number, string> = { 3: '31 December 2026', 6: '31 March 2027', 9: '30 June 2027' };
const waiting = figureTemplate({
  id: 'A45.paid-to-the-executor-with-interest',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const dead = people(rng, 1)[0] as string;
    const months = rng.pick([3, 6, 9]);
    const rate = rng.pick([6, 8, 9, 10, 12]);
    const due = rng.step(1_80_000, 4_20_000, 10_000);
    const cash = rng.step(40_000, 1_20_000, 10_000);
    const rest = due - cash;
    const interest = (rest * rate * months) / 1200;
    if (!whole(interest)) return null;
    const right = rest + interest;
    return {
      text: `${dead}, a partner, died on 30 September 2026, and ${rupees(due)} is due to the executor of ${dead}. The firm pays ${rupees(cash)} on that day, and the rest on ${LATER[months]} with interest at ${rate}% a year. How much does it pay on ${LATER[months]}?`,
      conventions: ['Interest is counted by months.'],
      hints: ['On which amount, and for how many months, does interest run?'],
      working: [
        { title: 'Unpaid', text: `${rupees(due)} − ${rupees(cash)} = ${rupees(rest)}` },
        { title: 'Interest', text: `${rupees(rest)} × ${rate}% × ${months}/12 = ${rupees(interest)}` },
        { title: 'Payment', text: `${rupees(rest)} + ${rupees(interest)} = ${rupees(right)}` },
      ],
      explanation: `The firm pays ${rupees(right)}. The interest is an expense of the firm.`,
      answer: right,
      errors: [
        err(rest + (rest * rate) / 100, 'Took interest for a whole year.', `The rest was unpaid for ${months} months.`, true),
        err(rest + (due * rate * months) / 1200, 'Took interest on the whole claim.', `${rupees(cash)} was paid at once and bears no interest.`),
        err(rest, 'Left out the interest.', 'It was agreed for the unpaid amount.'),
        err(due + (due * rate * months) / 1200, 'Forgot the first payment.', `${rupees(cash)} has already been paid.`),
        err(rest + (rest * rate * (months - 1)) / 1200, 'Counted one month too few.', `From 30 September 2026 to ${LATER[months]} there are ${months} months.`),
      ],
    };
  },
  check: (q) => {
    const until = /the rest on \d+ (\w+)/.exec(q.prompt.text)?.[1];
    const months = until === 'December' ? 3 : until === 'March' ? 6 : 9;
    return ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)) * (1 + ((percents(q)[0] ?? NaN) * months) / 1200);
  },
});

const acrossYears = figureTemplate({
  id: 'A45.interest-of-a-year-with-a-payment-in-it',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const dead = people(rng, 1)[0] as string;
    const m = rng.pick([2, 3, 4, 5, 7, 8, 9]);
    const years = rng.pick([3, 4, 5]);
    const rate = rng.pick([6, 8, 9, 10, 12]);
    const loan = years * rng.step(30_000, 80_000, 2000);
    const plan = loanInstalments(loan, rate, years);
    const [first, second] = [plan[0]?.interest ?? NaN, plan[1]?.interest ?? NaN];
    const right = (first * m + second * (12 - m)) / 12;
    if (!whole(right, (first * m) / 12, (second * (12 - m)) / 12)) return null;
    const rest = loan - loan / years;
    return {
      text: `${dead}, a partner, died on ${DAYS[m]} 2026, and ${rupees(loan)} was moved to a loan account of the executor. The loan is repaid in ${years} equal yearly parts, on ${DAYS[m]} of each year from 2027, with interest at ${rate}% a year on the amount outstanding. The books are closed on 31 March. How much interest is charged for the year to 31 March 2028?`,
      conventions: ['Interest is counted by months. At the end of each year the interest that has built up is charged, even if it is paid later.'],
      hints: ['One payment falls within this year. What was outstanding before it, and what after it?'],
      working: [
        { title: `Before the payment, ${m} months`, text: `${rupees(loan)} × ${rate}% × ${m}/12 = ${rupees((first * m) / 12)}` },
        { title: `After it, ${12 - m} months`, text: `${rupees(rest)} × ${rate}% × ${12 - m}/12 = ${rupees((second * (12 - m)) / 12)}` },
        { title: 'Interest of the year', text: `${rupees((first * m) / 12)} + ${rupees((second * (12 - m)) / 12)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is charged for the year to 31 March 2028.`,
      answer: right,
      errors: [
        err(first, 'Took the whole loan for the whole year.', `A part of it was repaid on ${DAYS[m]} 2027.`, true),
        err(second, 'Took the smaller loan for the whole year.', `Until ${DAYS[m]} 2027 the whole loan was outstanding.`),
        err((first * (12 - m)) / 12, 'Gave the interest of the first year of the loan.', 'That year ended on 31 March 2027.'),
        err((first * (12 - m) + second * m) / 12, 'Exchanged the two parts of the year.', `The payment came ${m} months after 1 April 2027.`),
        err(first + (second * (12 - m)) / 12, 'Charged the whole loan for the whole year, and the rest of it as well.', 'Each month counts once: on the whole loan before the payment, and on the rest after it.'),
        err((second * (12 - m)) / 12, 'Counted only the time after the payment.', 'Interest also ran from 1 April 2027 to the payment.'),
      ],
    };
  },
  check: (q) => {
    const loan = amounts(q)[0] ?? NaN;
    const parts = grab(q, /in (\d) equal/);
    return ((loan * (percents(q)[0] ?? NaN)) / 100) * (1 - (12 - monthsIn(q)) / 12 / parts);
  },
});

// ---------------------------------------------------------------- c5 to c7: the joint life policy

const POLICY = 'The joint life policy covers the lives of all partners, and the firm pays the premiums.';

const policyShare = figureTemplate({
  id: 'A45.share-in-the-policy-money',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { names, old, who, s, dead, of } = firm(rng);
    const to = rng.int(0, 2);
    const [i, j] = others(to);
    const policy = s * rng.step(20_000, 60_000, 2000);
    if (policy < 1_50_000 || policy > 5_00_000) return null;
    const premium = s * rng.step(800, 2400, 200);
    const part = (x: number) => (x * at(old, to)) / s;
    const right = part(policy);
    const alone = who === to ? of(policy) : (policy * at(old, to)) / (s - at(old, who));
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. ${dead} dies on 31 December 2026, and the insurer pays ${rupees(policy)} on a joint life policy. The yearly premium of ${rupees(premium)} has always been charged to profit, for 2026–27 as well. How much of the policy money is credited to ${to === who ? `the account of ${dead}` : names[to]}?`,
      conventions: [POLICY],
      hints: ['Who has borne the premiums?'],
      working: [{ title: `Share of ${names[to]}`, text: `${rupees(policy)} × ${at(old, to)}/${s} = ${rupees(right)}` }],
      explanation: `${rupees(right)} is credited. The policy belonged to the firm, so all partners share its money in the old ratio.`,
      answer: right,
      errors: [
        err(policy, 'Gave the whole money to one partner.', 'The policy was taken by the firm, on the lives of all.', true),
        err(part(policy - premium), 'Deducted the premium of the year.', 'It has already been charged to profit.'),
        err(policy / 3, 'Divided the money equally.', `The partners share ${ratioText(old)}.`),
        ...(who === to ? [] : [err(alone, 'Divided the money among the survivors only.', `The estate of ${dead} has a share as well.`)]),
        err((policy * at(old, i)) / s, `Took the share of ${names[i]}.`, `The share of ${names[to]} is ${at(old, to)}/${s}.`),
        err((policy * at(old, j)) / s, `Took the share of ${names[j]}.`, `The share of ${names[to]} is ${at(old, to)}/${s}.`),
      ],
    };
  },
  check: (q) => {
    const to = /credited to (?:the account of )?(\w+)\?/.exec(q.prompt.text)?.[1] ?? '';
    const o = ratiosIn(q)[0] ?? [];
    return ((amounts(q)[0] ?? NaN) * at(o, namesIn(q.prompt.text).indexOf(to))) / sum(o);
  },
});

const chargedInAll = figureTemplate({
  id: 'A45.charged-to-profit-in-three-years',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const premium = rng.step(12_000, 40_000, 1000);
    const second = 500 * Math.round((premium * rng.pick([0.2, 0.3, 0.4])) / 500);
    const third = second + 500 * Math.round((premium * rng.pick([0.4, 0.5, 0.6])) / 500);
    const plan = policyAtSurrenderValue(premium, [0, second, third]);
    const right = sum(plan.map((p) => p.writtenOff));
    return {
      text: `A firm took out a joint life policy in April 2023 and pays a premium of ${rupees(premium)} every April. The surrender value was nil on 31 March 2024, ${rupees(second)} on 31 March 2025 and ${rupees(third)} on 31 March 2026. The policy stands in the books at its surrender value. How much has been charged to profit in the three years together?`,
      hints: ['Compare all that was paid with what is still in the books at the end.'],
      working: [
        { title: 'Premiums paid', text: `${rupees(premium)} × 3 = ${rupees(3 * premium)}` },
        { title: 'Charged to profit', text: `${rupees(3 * premium)} − ${rupees(third)} = ${rupees(right)}` },
        { title: 'Year by year', text: plan.map((p) => rupees(p.writtenOff)).join(' + ') },
      ],
      explanation: `${rupees(right)} has been charged. The rest of the premiums, ${rupees(third)}, is the asset in the balance sheet.`,
      answer: right,
      errors: [
        err(3 * premium, 'Took all premiums as an expense.', `A policy worth ${rupees(third)} is still in the books.`, true),
        err(3 * premium - second - third, 'Deducted two surrender values.', 'The last value already contains the one before it.'),
        err(third, 'Gave the amount that is left in the books.', 'This part has not been charged to profit.'),
        err(3 * premium - second, 'Used the surrender value of 2025.', 'Three years have passed, so the value of 2026 counts.'),
        err(premium - (third - second), 'Gave the charge of the last year only.', 'The question asks about three years.'),
      ],
    };
  },
  check: (q) => 3 * (amounts(q)[0] ?? NaN) - (amounts(q)[2] ?? NaN),
});

const writtenOff = figureTemplate({
  id: 'A45.policy-written-down-in-a-year',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const premium = rng.step(15_000, 48_000, 1500);
    const opening = rng.step(6000, 60_000, 1500);
    const rise = 500 * Math.round((premium * rng.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7])) / 500);
    const closing = opening + rise;
    const right = policyAtSurrenderValue(premium, [opening, closing])[1]?.writtenOff ?? NaN;
    return {
      text: `The Joint Life Policy Account of a firm showed ${rupees(opening)} on 1 April 2025, which was the surrender value on that day. A premium of ${rupees(premium)} was paid in the year and debited to this account. On 31 March 2026 the surrender value is ${rupees(closing)}. How much is moved from this account to the Profit and Loss Account for the year?`,
      conventions: ['The account is kept at surrender value. There is no Joint Life Policy Reserve.'],
      hints: ['What does the account show before the entry, and what has to be left in it?'],
      working: [
        { title: 'In the account', text: `${rupees(opening)} + ${rupees(premium)} = ${rupees(opening + premium)}` },
        { title: 'To profit and loss', text: `${rupees(opening + premium)} − ${rupees(closing)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is charged to profit. It is the part of the premium that did not raise the value of the policy.`,
      answer: right,
      errors: [
        err(premium, 'Charged the whole premium.', 'A part of it raised the surrender value.', true),
        err(rise, 'Gave the rise in the surrender value.', 'The rise stays in the account.'),
        err(Math.abs(premium - closing), 'Left out the opening balance.', 'The value of earlier years is in the account too.'),
        err(premium + rise, 'Added the rise to the premium.', 'The rise lowers the charge.'),
        err(opening, 'Wrote off the opening balance.', 'The policy is still worth more than that.'),
      ],
    };
  },
  check: (q) => {
    const [opening = NaN, premium = NaN, closing = NaN] = amounts(q);
    return opening + premium - closing;
  },
});

/** A policy on a death in 2026, with the figures of the last balance sheet. */
function policyCase(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0]) {
  const f = firm(rng);
  const premium = f.s * rng.step(1000, 3000, 200);
  const value = f.s * rng.step(3000, 9000, 500);
  const policy = f.s * rng.step(20_000, 50_000, 2000);
  return { ...f, premium, value, policy };
}

const deathAtValue = figureTemplate({
  id: 'A45.policy-at-surrender-value-on-a-death',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { names, old, s, dead, mine, of, premium, value, policy } = policyCase(rng);
    const gain = policyOnDeath({ money: policy, bookValue: value, premium });
    const right = of(gain);
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. The firm keeps its joint life policy in the books at surrender value, which was ${rupees(value)} on 31 March 2026. In April 2026 the premium of ${rupees(premium)} was paid and debited to the policy account. ${dead} dies on ${DAYS[rng.pick([3, 4, 5, 6])]} 2026, and the insurer pays ${rupees(policy)}. How much is credited to the account of ${dead} from the policy account?`,
      conventions: [POLICY, 'There is no Joint Life Policy Reserve.'],
      hints: ['What has been debited to the policy account before the money comes in?'],
      working: [
        { title: 'Debited so far', text: `${rupees(value)} + ${rupees(premium)} = ${rupees(value + premium)}` },
        { title: 'Balance for the partners', text: `${rupees(policy)} − ${rupees(value + premium)} = ${rupees(gain)}` },
        { title: `Share of ${dead}`, text: `${rupees(gain)} × ${mine}/${s} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is credited. Only what is above the amount in the books is new to the partners.`,
      answer: right,
      errors: [
        err(of(policy), 'Shared the whole policy money.', `${rupees(value + premium)} of it only replaces the asset in the books.`, true),
        err(of(policy - value), 'Forgot the premium of the year.', 'It was debited to the policy account, too.'),
        err(of(policy - premium), 'Forgot the value in the last balance sheet.', 'It stands as a debit in the policy account.'),
        err(of(policy - value + premium), 'Added the premium.', 'It is a debit in the policy account and lowers the balance.'),
        ...(of(policy) > value + premium ? [err(of(policy) - value - premium, `Charged ${dead} with all that is in the books.`, 'It is deducted from the money before the division, so all partners bear it.')] : []),
        err(gain, 'Gave the balance for all partners.', `The share of ${dead} is ${mine}/${s}.`),
        err(gain / 3, 'Divided the balance equally.', `The partners share ${ratioText(old)}.`),
      ],
    };
  },
  check: (q) => {
    const [value = NaN, premium = NaN, policy = NaN] = amounts(q);
    return (policy - value - premium) * partIn(q);
  },
});

const deathWithReserve = figureTemplate({
  id: 'A45.policy-with-a-reserve-on-a-death',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { names, old, s, dead, mine, of, premium, value, policy } = policyCase(rng);
    const gain = policyOnDeath({ money: policy, bookValue: value, premium, reserve: value });
    const right = of(gain);
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. On 31 March 2026 the books of the firm show a joint life policy at its surrender value of ${rupees(value)}, and a Joint Life Policy Reserve of the same amount. In April 2026 the premium of ${rupees(premium)} was paid and debited to the policy account; nothing has been added to the reserve for it. ${dead} dies on ${DAYS[rng.pick([3, 4, 5, 6])]} 2026, and the insurer pays ${rupees(policy)}. The reserve is moved to the policy account, and this account is closed. How much is credited to the account of ${dead}?`,
      conventions: [POLICY],
      hints: ['Write up the policy account: two debits and two credits before it is closed.'],
      working: [
        { title: 'Credits', text: `${rupees(policy)} + ${rupees(value)} = ${rupees(policy + value)}` },
        { title: 'Debits', text: `${rupees(value)} + ${rupees(premium)} = ${rupees(value + premium)}` },
        { title: 'Balance for the partners', text: `${rupees(policy + value)} − ${rupees(value + premium)} = ${rupees(gain)}` },
        { title: `Share of ${dead}`, text: `${rupees(gain)} × ${mine}/${s} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is credited. The reserve cancels the value of the policy in the books, so only the premium of the year is deducted.`,
      answer: right,
      errors: [
        err(of(policy - value - premium), 'Forgot the reserve.', 'It is a credit in the policy account when it is moved there.', true),
        err(of(policy), 'Shared the whole policy money.', 'The premium of the year is still a debit in the policy account.'),
        err(of(policy + value - premium), 'Forgot the value of the policy in the books.', 'It stands on the debit side of the policy account.'),
        err(of(policy - value), 'Deducted the surrender value in place of the premium.', 'The surrender value is cancelled by the reserve.'),
        err(gain, 'Gave the balance for all partners.', `The share of ${dead} is ${mine}/${s}.`),
        err(gain / 3, 'Divided the balance equally.', `The partners share ${ratioText(old)}.`),
      ],
    };
  },
  check: (q) => {
    const [, premium = NaN, policy = NaN] = amounts(q);
    return (policy - premium) * partIn(q);
  },
});

const onRetirement = figureTemplate({
  id: 'A45.policy-adjusted-on-a-retirement',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = people(rng, 3);
    const p = leaving(rng);
    if (!p) return null;
    const [i, j] = others(p.who);
    const [so, sn] = [sum(p.old), sum(p.pair)];
    const value = so * sn * rng.step(200, 2400, 100);
    const policy = 50_000 * Math.ceil((value * rng.pick([3, 4, 5])) / 50_000);
    if (value < 30_000 || value > 1_20_000) return null;
    const gain = (p.gain[0] as Fraction).toNumber();
    const right = Math.round(value * gain);
    const share = (at(shareOut(value, p.old), p.who) * at(p.pair, 0)) / sn;
    return {
      text: `${listed(names)} shared profits ${ratioText(p.old)}. ${names[p.who]} retires, and ${names[i]} and ${names[j]} will share ${ratioText(p.pair)}. The firm has a joint life policy for ${rupees(policy)}, with a surrender value of ${rupees(value)} on this day. Its premiums were charged to profit. The value of the policy is adjusted between the partners, without an entry in a policy account. How much is debited to ${names[i]}?`,
      conventions: [POLICY],
      hints: ['Nobody has died. What is the policy worth on this day?', 'Who gains a larger part of it?'],
      working: [
        { title: `Gain of ${names[i]}`, text: `${at(p.pair, 0)}/${sn} − ${at(p.old, i)}/${so} = ${p.gain[0]}` },
        { title: 'Debit', text: `${rupees(value)} × ${p.gain[0]} = ${rupees(right)}` },
      ],
      explanation: `${names[i]} is debited with ${rupees(right)}. ${names[p.who]} is credited with a share in the surrender value.`,
      answer: right,
      errors: [
        err(policy * gain, 'Used the sum assured.', 'It is paid only on a death or at the end of the policy.', true),
        err((value * at(p.pair, 0)) / sn, 'Used the whole new share.', 'The old share already belonged to this partner.'),
        err(share, `Divided the share of ${names[p.who]} in the new ratio.`, 'The gain of each partner decides.'),
        err((right * at(p.old, p.who)) / so, `Applied the gain to the share of ${names[p.who]} only.`, 'The gain is already a part of the whole value.'),
        err((value * at(p.old, i)) / so, 'Used the old share.', 'Only the part that is gained has to be paid for.'),
        err(value * (p.gain[1] as Fraction).toNumber(), `Gave the part of ${names[j]}.`, `${names[i]} gains ${p.gain[0]}.`),
      ],
    };
  },
  check: (q) => {
    const names = namesIn(q.prompt.text);
    const gone = names.indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
    const [o = [], w = []] = ratiosIn(q);
    return (amounts(q)[1] ?? NaN) * (at(w, 0) / sum(w) - at(o, others(gone)[0]) / sum(o));
  },
});

const separate = figureTemplate({
  id: 'A45.separate-policies-on-a-death',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { names, old, who, s, dead, mine, of } = firm(rng);
    const sums = [0, 1, 2].map(() => rng.step(60_000, 2_00_000, 10_000));
    const pct = rng.pick([20, 25, 30, 40]);
    const [i, j] = others(who);
    const rest = at(sums, i) + at(sums, j);
    const value = (rest * pct) / 100;
    const total = at(sums, who) + value;
    const right = of(total);
    if (!whole(value, right) || new Set(sums).size < 3) return null;
    return {
      text: `${listed(names)} share profits ${ratioText(old)}. The firm has a separate policy on the life of each partner, for ${rupees(at(sums, 0))}, ${rupees(at(sums, 1))} and ${rupees(at(sums, 2))} in the order of their names. All premiums were charged to profit. ${dead} dies on 31 December 2026, and the policy on that life is paid. The other two policies have a surrender value of ${pct}% of the sum assured. How much is credited to the account of ${dead} for the three policies?`,
      conventions: ['All policies belong to the firm. The policies on the lives of the survivors go on, and are taken at their surrender value.'],
      hints: ['One policy is paid in full. What are the other two worth to the firm on this day?'],
      working: [
        { title: 'Policies of the survivors', text: `(${rupees(at(sums, i))} + ${rupees(at(sums, j))}) × ${pct}% = ${rupees(value)}` },
        { title: 'All three', text: `${rupees(at(sums, who))} + ${rupees(value)} = ${rupees(total)}` },
        { title: `Share of ${dead}`, text: `${rupees(total)} × ${mine}/${s} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is credited. The firm paid for all three policies, so ${dead} had a share in each of them.`,
      answer: right,
      errors: [
        err(of(at(sums, who)), 'Left out the policies of the survivors.', `The firm paid for them too, and ${dead} had a share in their value.`, true),
        err(of(sum(sums)), 'Took all three policies at the sum assured.', 'Only the policy of the partner who died is paid in full.'),
        err(at(sums, who), 'Gave the estate the whole policy on that life.', 'The policy belongs to the firm.'),
        err(of((sum(sums) * pct) / 100), 'Took all three policies at surrender value.', 'One policy has been paid in full.'),
        err(total / 3, 'Divided the value equally.', `The partners share ${ratioText(old)}.`),
      ],
    };
  },
  check: (q) => {
    const sums = amounts(q).slice(0, 3);
    const own = at(sums, deadIn(q));
    return (own + ((sum(sums) - own) * (percents(q)[0] ?? NaN)) / 100) * partIn(q);
  },
});

export const figureTemplates: Template[] = [
  survivorPays, dueToEstate, withDeed, byTime, byAverage, bySales, changedRate, twoBases, waiting, acrossYears,
  policyShare, chargedInAll, writtenOff, deathAtValue, deathWithReserve, onRetirement, separate,
].map((t) => twoMarks(t));
