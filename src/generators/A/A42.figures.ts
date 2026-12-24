/**
 * A42 figure templates: what the law gives without a deed, interest on capital and drawings, the appropriation of profit,
 * current accounts, guarantees and past adjustments. Options are exact results of named slips, and each `check` works
 * the figure again from the printed question.
 */
import { appropriate, commissionAfterItself, interestOnDrawings, pastAdjustment, shareOut, withGuarantee } from '@/engine/accounting/partnership';
import type { Template } from '../api';
import {
  RATIOS2, RUPEES, amounts, computedTextTemplate, entryText, err, figureTemplate, grab, listed, money, people, percents, ratiosIn, rupees, sum, twoMarks, val, whole,
} from './A42.shared';

const YEAR = 'The accounting year runs from 1 April 2025 to 31 March 2026.';
/** Dates in the year with the months that are left until 31 March. */
const DATES = [['1 July 2025', 9], ['1 August 2025', 8], ['1 October 2025', 6], ['1 December 2025', 4], ['1 January 2026', 3]] as const;
const left = (date: string): number => DATES.find(([d]) => d === date)?.[1] ?? NaN;
const datesIn = (text: string) => [...text.matchAll(/on (\d+ \w+ 202[56])/g)].map((m) => left(m[1] as string));

// ---------------------------------------------------------------- c1: without a deed

const equal = figureTemplate({
  id: 'A42.profit-share-without-a-deed',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, b] = people(rng, 2) as [string, string];
    const [ca, cb] = [rng.step(2_00_000, 5_00_000, 50_000), rng.step(1_00_000, 3_00_000, 50_000)];
    const salary = rng.step(24_000, 60_000, 6000);
    const profit = rng.step(1_40_000, 3_60_000, 4000);
    if (ca <= cb) return null;
    const interest = (ca * 6) / 100;
    return {
      text: `${a} and ${b} are partners with capitals of ${rupees(ca)} and ${rupees(cb)}. They have no agreement about profit, interest or salary. ${b} runs the shop alone and claims a salary of ${rupees(salary)} a year. ${a} claims a larger share for the larger capital. The net profit is ${rupees(profit)}. What is the share of ${a}?`,
      conventions: ['The Indian Partnership Act, 1932 applies where the partners have agreed nothing.'],
      hints: ['What does the Act say about salary, and about the ratio of profits, when the deed is silent?'],
      working: [
        { title: 'Claims', text: 'Without an agreement no partner has a salary or interest on capital, and capital does not decide the ratio.' },
        { title: 'Equal shares', text: `${rupees(profit)} ÷ 2 = ${rupees(profit / 2)}` },
      ],
      explanation: `Each partner takes ${rupees(profit / 2)}. Both claims need an agreement.`,
      answer: profit / 2,
      errors: [
        err((profit * ca) / (ca + cb), 'Shared the profit in the ratio of capitals.', 'Capital decides the ratio only if the partners agree so.', true),
        err((profit - salary) / 2, 'Allowed the salary first.', 'A partner has no right to pay for work in the business unless it is agreed.'),
        err((profit - interest - (cb * 6) / 100) / 2 + interest, 'Allowed interest on capital at 6%.', 'The 6% of the Act is for money lent beyond the capital agreed.'),
        err(((profit - salary) * ca) / (ca + cb), 'Allowed the salary and used the ratio of capitals.', 'Neither has been agreed.'),
      ],
    };
  },
  check: (q) => (amounts(q)[3] ?? NaN) / 2,
});

const loan = figureTemplate({
  id: 'A42.interest-on-a-partners-loan',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, b] = people(rng, 2) as [string, string];
    const lent = rng.step(80_000, 2_40_000, 20_000);
    const capital = rng.step(1_50_000, 3_50_000, 50_000);
    const bank = rng.pick([9, 10, 11, 12]);
    const [date, m] = rng.pick(DATES);
    const at = (p: number, rate: number, months: number) => (p * rate * months) / 1200;
    return {
      text: `${a}, a partner of ${b}, has a capital of ${rupees(capital)} and lent the firm a further ${rupees(lent)} on ${date}. Nothing was agreed about interest. The firm pays ${bank}% a year on its bank loan. What interest on the loan of ${a} is charged for the year to 31 March 2026?`,
      conventions: [YEAR, 'The Indian Partnership Act, 1932 applies where the partners have agreed nothing.'],
      hints: ['The Act gives a rate for money that a partner advances beyond the capital.', 'Count the months from the date of the loan.'],
      working: [
        { title: 'Rate', text: 'The Act allows 6% a year on an advance beyond the capital agreed.' },
        { title: 'Interest', text: `${rupees(lent)} × 6% × ${m}/12 = ${rupees(at(lent, 6, m))}` },
      ],
      explanation: `Interest is ${rupees(at(lent, 6, m))}. It is charged before the profit is shared, even in a year of loss.`,
      answer: at(lent, 6, m),
      errors: [
        err(at(lent, bank, m), 'Used the rate of the bank loan.', 'When nothing is agreed the Act fixes 6% a year.', true),
        err(at(lent, 6, 12), 'Took a whole year.', `The money was lent on ${date}, so ${m} months count.`),
        err(at(lent + capital, 6, m), 'Allowed interest on the capital too.', 'Interest on capital needs an agreement.'),
        err(at(lent, 6, 12 - m), 'Counted the months before the loan.', 'Interest runs from the date on which the money is lent.'),
        err(at(lent, 6, m - 1), 'Left out the month in which the money was lent.', `From ${date} to 31 March there are ${m} months.`),
        err(at(lent, bank, 12), 'Used the rate of the bank loan for a whole year.', 'The rate is 6%, and only from the date of the loan.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[1] ?? NaN) * 6 * (datesIn(q.prompt.text)[0] ?? NaN)) / 1200,
});

// ---------------------------------------------------------------- c4: interest on capital and on drawings

const onCapital = figureTemplate({
  id: 'A42.interest-on-capital-that-changed',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a] = people(rng, 1) as [string];
    const open = rng.step(2_00_000, 5_00_000, 20_000);
    const [i, j] = rng.pick([[0, 2], [0, 3], [1, 3], [1, 4], [2, 4]] as const);
    const [[d1, m1], [d2, m2]] = [DATES[i], DATES[j]];
    const [added, out] = [rng.step(40_000, 1_20_000, 20_000), rng.step(20_000, 60_000, 10_000)];
    const rate = rng.pick([6, 8, 9, 10, 12]);
    if (added === out) return null;
    const right = ((open * 12 + added * m1 - out * m2) * rate) / 1200;
    return {
      text: `The capital of ${a} was ${rupees(open)} on 1 April 2025. ${a} brought in ${rupees(added)} more on ${d1} and took back ${rupees(out)} of the capital on ${d2}. The deed allows interest on capital at ${rate}% a year. Find the interest for the year.`,
      conventions: [YEAR, 'Interest is counted by months.'],
      hints: ['Each sum earns interest only while it is in the firm.'],
      working: [
        { title: 'Opening capital', text: `${rupees(open)} × ${rate}% = ${rupees((open * rate) / 100)}` },
        { title: 'Added', text: `${rupees(added)} × ${rate}% × ${m1}/12 = ${rupees((added * rate * m1) / 1200)}` },
        { title: 'Taken back', text: `${rupees(out)} × ${rate}% × ${m2}/12 = ${rupees((out * rate * m2) / 1200)}` },
        { title: 'Interest', text: `${rupees((open * rate) / 100)} + ${rupees((added * rate * m1) / 1200)} − ${rupees((out * rate * m2) / 1200)} = ${rupees(right)}` },
      ],
      explanation: `The interest is ${rupees(right)}: a full year on the opening capital, and part of the year on each change.`,
      answer: right,
      errors: [
        err(((open + added - out) * rate) / 100, 'Allowed a full year on the closing capital.', 'The changes came during the year, so they count for a part of it.', true),
        err((open * rate) / 100, 'Took the opening capital only.', 'The sums added and taken back change the interest from their dates.'),
        err(((open * 12 + added * m1 + out * m2) * rate) / 1200, 'Added the interest on the sum taken back.', 'That sum stopped earning interest when it left the firm.'),
        err(((open * 12 + added * (12 - m1) - out * (12 - m2)) * rate) / 1200, 'Counted the months before each change.', 'What matters is the time from the change to the end of the year.'),
        err(((open * 12 + added * m1) * rate) / 1200, 'Left out the sum taken back.', 'It no longer earns interest after it is withdrawn.'),
      ],
    };
  },
  check: (q) => {
    const [open = NaN, added = NaN, out = NaN] = amounts(q);
    const [, m1 = NaN, m2 = NaN] = datesIn(q.prompt.text);
    return ((percents(q)[0] ?? NaN) * (open + (added * m1) / 12 - (out * m2) / 12)) / 100;
  },
});

const PLANS = [
  { when: 'at the beginning of each month', n: 12, avg: 6.5, twin: 5.5 },
  { when: 'at the end of each month', n: 12, avg: 5.5, twin: 6.5 },
  { when: 'at the beginning of each quarter', n: 4, avg: 7.5, twin: 4.5 },
  { when: 'at the end of each quarter', n: 4, avg: 4.5, twin: 7.5 },
] as const;

const regular = figureTemplate({
  id: 'A42.interest-on-regular-drawings',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a] = people(rng, 1) as [string];
    const p = rng.pick(PLANS);
    const each = p.n === 12 ? rng.step(4000, 16_000, 1000) : rng.step(12_000, 40_000, 2000);
    const rate = rng.pick([6, 8, 10, 12]);
    const year = each * p.n;
    const right = interestOnDrawings(year, rate, p.avg);
    return {
      text: `${a} drew ${rupees(each)} ${p.when} throughout the year. The deed charges interest on drawings at ${rate}% a year. What interest is charged to ${a}?`,
      conventions: [YEAR, 'Interest is counted by months.'],
      hints: ['How long was the first drawing out of the firm, and how long the last?', 'With equal drawings at equal gaps, the average of these two times will do.'],
      working: [
        { title: 'Drawings of the year', text: `${rupees(each)} × ${p.n} = ${rupees(year)}` },
        { title: 'Average time', text: `(${p.avg === 6.5 || p.avg === 7.5 ? 12 : p.n === 12 ? 11 : 9} + ${p.when.includes('end') ? 0 : p.n === 12 ? 1 : 3}) ÷ 2 = ${p.avg} months` },
        { title: 'Interest', text: `${rupees(year)} × ${rate}% × ${p.avg}/12 = ${rupees(right)}` },
      ],
      explanation: `The drawings were out for ${p.avg} months on average, so interest is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(interestOnDrawings(year, rate, p.twin), `Used ${p.twin} months, the average for drawings ${p.twin > p.avg ? 'at the beginning' : 'at the end'} of each period.`, `Here the money was drawn ${p.when}, so the average is ${p.avg} months.`, true),
        err(interestOnDrawings(year, rate, 12), 'Charged a full year on all the drawings.', 'Only money drawn on the first day is out for the whole year.'),
        err(interestOnDrawings(year, rate, 6), 'Used 6 months, the average for drawings in the middle of each period.', `Here the money was drawn ${p.when}.`),
        err(interestOnDrawings(year, rate, p.avg + 1), 'Counted one month too many.', `Take the average of the longest and the shortest time: ${p.avg} months.`),
        err(interestOnDrawings(year, rate, p.avg - 1), 'Counted one month too few.', `Take the average of the longest and the shortest time: ${p.avg} months.`),
      ],
    };
  },
  check: (q) => {
    const p = PLANS.find((x) => q.prompt.text.includes(x.when));
    const each = amounts(q)[0] ?? NaN;
    const gap = p?.n === 12 ? 1 : 3;
    const first = q.prompt.text.includes('beginning') ? 12 : 12 - gap;
    let s = 0;
    for (let m = first, k = 0; k < (p?.n ?? 0); k++, m -= gap) s += (each * m * (percents(q)[0] ?? NaN)) / 1200;
    return s;
  },
});

const DRAWN = [['1 May 2025', 11], ['1 July 2025', 9], ['1 August 2025', 8], ['1 October 2025', 6], ['1 December 2025', 4], ['1 February 2026', 2], ['31 March 2026', 0]] as const;

const products = figureTemplate({
  id: 'A42.interest-on-drawings-by-products',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a] = people(rng, 1) as [string];
    const rate = rng.pick([6, 8, 10, 12]);
    const dates = [DRAWN[rng.int(0, 1)], DRAWN[rng.int(2, 3)], DRAWN[rng.int(4, 5)], DRAWN[6]] as (typeof DRAWN)[number][];
    const xs = dates.map(() => rng.step(6000, 30_000, 1000));
    const product = sum(xs.map((x, i) => x * (dates[i]?.[1] ?? 0)));
    const right = (product * rate) / 1200;
    if (!whole(right)) return null;
    const drawn = sum(xs);
    const last = xs[3] ?? 0;
    return {
      text: `${a} made these drawings during the year. The deed charges interest on them at ${rate}% a year. Find the interest on drawings.`,
      tables: [money(dates.map(([d], i) => [d, xs[i] ?? 0]), ['Date', 'Amount drawn'])],
      conventions: [YEAR, 'Interest is counted by months from the date of each drawing to 31 March 2026.'],
      hints: ['Multiply each drawing by the months for which it was out of the firm.', 'Interest for one month on the total of the products gives the answer.'],
      working: [
        { title: 'Products', text: dates.map(([, m], i) => `${rupees(xs[i] ?? 0)} × ${m}`).join(' + ') + ` = ${rupees(product)}` },
        { title: 'Interest for one month', text: `${rupees(product)} × ${rate}% × 1/12 = ${rupees(right)}` },
      ],
      explanation: `The products add up to ${rupees(product)}, and one month’s interest on them is ${rupees(right)}. Money drawn on the last day bears none.`,
      answer: right,
      errors: [
        err((drawn * rate * 6) / 1200, 'Took 6 months on the total of the drawings.', 'That average holds only for equal drawings at equal gaps.', true),
        err(((product + last) * rate) / 1200, 'Counted a month for the drawing on the last day.', 'It was out of the firm for no time in this year.'),
        err((sum(xs.map((x, i) => x * (12 - (dates[i]?.[1] ?? 0)))) * rate) / 1200, 'Counted the months before each drawing.', 'Interest runs from the drawing to the end of the year.'),
        err((drawn * rate) / 100, 'Charged a full year on all the drawings.', 'None of them was made on the first day of the year.'),
        err(((product - drawn + last) * rate) / 1200, 'Left out the month in which each drawing was made.', 'Each was made at the beginning of its month, so that month counts.'),
        err(((product - (xs[0] ?? 0) * (dates[0]?.[1] ?? 0)) * rate) / 1200, 'Left out the first drawing.', 'It was out of the firm longest, so it bears the most interest.'),
        err(((product + drawn - last) * rate) / 1200, 'Counted one month too many for each drawing.', 'From 1 May to 31 March there are 11 months, for example.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return (sum(rows.map((r) => Number((r[1] ?? '').replace(/[^\d]/g, '')) * (DRAWN.find(([d]) => d === r[0])?.[1] ?? NaN))) * (percents(q)[0] ?? NaN)) / 1200;
  },
});

const short = figureTemplate({
  id: 'A42.interest-when-profit-is-short',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = people(rng, 2) as [string, string];
    const [x, y] = rng.pick([[3, 2], [2, 1], [5, 3], [3, 1], [4, 3]] as const);
    const unit = rng.step(60_000, 1_20_000, 10_000);
    const rate = rng.pick([8, 10, 12]);
    const [ia, ib] = [(unit * x * rate) / 100, (unit * y * rate) / 100];
    const profit = 100 * Math.round(((ia + ib) * (0.55 + 0.3 * rng.next())) / 100 / (x + y)) * (x + y);
    const right = (profit * x) / (x + y);
    const r = rng.pick(RATIOS2.filter((z) => z[0] * y !== z[1] * x)) as readonly [number, number];
    const lossShare = ((ia + ib - profit) * r[0]) / (r[0] + r[1]);
    return {
      text: `${a} and ${b} have capitals of ${rupees(unit * x)} and ${rupees(unit * y)} and share profits ${r[0]}:${r[1]}. The deed allows interest on capital at ${rate}% a year as an appropriation of profit. The profit of the year is only ${rupees(profit)}. What does ${a} receive as interest on capital?`,
      conventions: ['The deed does not make interest on capital a charge against profit.'],
      hints: ['Interest on capital is paid only out of profits. Is there enough?', 'A short profit is given out in the proportion of the claims.'],
      working: [
        { title: 'Interest due', text: `${a}: ${rupees(ia)}. ${b}: ${rupees(ib)}. Together ${rupees(ia + ib)}, more than the profit.` },
        { title: 'Proportion of the claims', text: `${rupees(ia)} : ${rupees(ib)} = ${x}:${y}` },
        { title: a, text: `${rupees(profit)} × ${x}/${x + y} = ${rupees(right)}` },
      ],
      explanation: `The profit does not cover the interest, so ${a} gets ${rupees(right)}. Nothing is left to share.`,
      answer: right,
      errors: [
        err(ia, 'Allowed the interest in full.', 'That would turn a profit into a loss. As an appropriation, interest cannot exceed the profit.', true),
        err((profit * r[0]) / (r[0] + r[1]), 'Gave out the profit in the profit-sharing ratio.', 'The partners are claiming interest, so the claims decide the proportion.'),
        err(ia - lossShare, 'Allowed the full interest and then shared a loss.', 'This would be right only if interest were a charge against profit.'),
        err(profit / 2, 'Gave each partner half of the profit.', 'The claims are not equal.'),
      ],
    };
  },
  check: (q) => {
    const [ca = NaN, cb = NaN, profit = NaN] = amounts(q);
    return (profit * ca) / (ca + cb);
  },
});

// ---------------------------------------------------------------- c2: the Appropriation Account

const AP = { ica: 'Interest on capital', sal: 'Salary', iod: 'Interest on drawings' } as const;

const share = figureTemplate({
  id: 'A42.share-after-appropriations',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = people(rng, 2) as [string, string];
    const ratio = rng.pick(RATIOS2) as readonly [number, number];
    const parts = ratio[0] + ratio[1];
    const ioc = [rng.step(12_000, 36_000, 1000), rng.step(8000, 24_000, 1000)] as const;
    const salary = rng.step(24_000, 60_000, 6000);
    const iod = [rng.step(1000, 4000, 200), rng.step(1000, 4000, 200)] as const;
    const left0 = parts * rng.step(8000, 24_000, 500);
    const profit = left0 + ioc[0] + ioc[1] + salary - iod[0] - iod[1];
    const y = appropriate({ profit, ratio, interestOnCapital: ioc, salaries: [0, salary], interestOnDrawings: iod });
    const right = y.shares[0] as number;
    const part = (n: number) => (n * ratio[0]) / parts;
    const net = ioc[0] + ioc[1] + salary;
    return {
      text: `${a} and ${b} share profits ${ratio[0]}:${ratio[1]}. The net profit is ${rupees(profit)}, before any of the items below, which the deed provides for. What is the share of profit of ${a}, after all appropriations?`,
      tables: [{ head: ['Item', a, b], rows: [[AP.ica, rupees(ioc[0]), rupees(ioc[1])], [AP.sal, 'None', rupees(salary)], [AP.iod, rupees(iod[0]), rupees(iod[1])]] }],
      conventions: ['All the items are appropriations of profit.'],
      hints: ['Which of the items raise the amount that can be shared?'],
      working: [
        { title: 'Profit and interest on drawings', text: `${rupees(profit)} + ${rupees(iod[0] + iod[1])} = ${rupees(profit + iod[0] + iod[1])}` },
        { title: 'Less interest on capital and salary', text: `${rupees(ioc[0] + ioc[1])} + ${rupees(salary)} = ${rupees(net)}` },
        { title: 'Left to share', text: `${rupees(profit + iod[0] + iod[1])} − ${rupees(net)} = ${rupees(left0)}` },
        { title: a, text: `${rupees(left0)} × ${ratio[0]}/${parts} = ${rupees(right)}` },
      ],
      explanation: `${rupees(left0)} is left to share, and ${a} takes ${rupees(right)} of it.`,
      answer: right,
      errors: [
        err(part(left0 - 2 * (iod[0] + iod[1])), 'Deducted the interest on drawings.', 'The partners pay it to the firm, so it adds to the profit that can be shared.', true),
        err(part(profit), 'Shared the net profit before the appropriations.', 'Interest on capital and salary come first.'),
        err(part(left0 + salary), 'Left out the salary.', 'The deed gives it to one partner before the rest is shared.'),
        err(part(left0) + ioc[0] - iod[0], 'Gave the whole amount credited for the year.', 'The question asks for the share of profit only.'),
        err(part(left0 - iod[0] - iod[1]), 'Left out the interest on drawings.', 'It is credited to the Appropriation Account.'),
        err(left0 / 2, 'Shared the rest equally.', `The deed gives the ratio ${ratio[0]}:${ratio[1]}.`),
        err((left0 * ratio[1]) / parts, `Gave the share of ${b}.`, `${a} has ${ratio[0]} parts of ${parts}.`),
        err(part(left0 + ioc[0] + ioc[1]), 'Left out the interest on capital.', 'It is given out before the rest is shared.'),
      ],
    };
  },
  check: (q) => {
    const profit = amounts(q)[0] ?? NaN;
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    return ((profit + val(q, AP.iod, 1) + val(q, AP.iod, 2) - val(q, AP.ica, 1) - val(q, AP.ica, 2) - val(q, AP.sal, 2)) * x) / (x + y);
  },
});

const commission = figureTemplate({
  id: 'A42.commission-after-charging-itself',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, m] = people(rng, 3) as [string, string, string];
    const [mp, pp] = [rng.pick([5, 10]), rng.pick([5, 10, 20])];
    const rest = rng.step(80_000, 2_40_000, 20_000);
    const afterManager = (rest * (100 + pp)) / 100;
    const profit = (afterManager * (100 + mp)) / 100;
    const right = commissionAfterItself(afterManager, pp);
    if (mp === pp || !whole(profit, right, afterManager)) return null;
    return {
      text: `The profit of ${a} and ${b} is ${rupees(profit)} before any commission. Their manager ${m} is entitled to ${mp}% of the profit left after charging the manager’s commission. ${a}, a partner, is entitled to ${pp}% of the profit left after the manager’s commission and after charging this commission of ${a} as well. What is the commission of ${a}?`,
      conventions: ['The commission of the manager is a charge against profit. No other appropriation comes before the commission of the partner.'],
      hints: ['If 5% is taken on the profit left afterwards, the profit before it is 105 parts.', 'Take the manager first.'],
      working: [
        { title: 'Manager', text: `${rupees(profit)} × ${mp}/${100 + mp} = ${rupees(profit - afterManager)}, which leaves ${rupees(afterManager)}` },
        { title: a, text: `${rupees(afterManager)} × ${pp}/${100 + pp} = ${rupees(right)}` },
        { title: 'Check', text: `${pp}% of ${rupees(rest)}, the profit left, is ${rupees(right)}` },
      ],
      explanation: `The commission of ${a} is ${rupees(right)}.`,
      answer: right,
      errors: [
        err((afterManager * pp) / 100, `Took ${pp}% of the profit before the partner’s commission.`, 'The commission is a percentage of what is left after it, so the base is smaller.', true),
        err(commissionAfterItself(profit, pp), 'Left out the commission of the manager.', 'It is charged first, and the partner’s commission is on what is left.'),
        err((profit * pp) / 100, `Took ${pp}% of the profit before any commission.`, 'Both commissions have to be charged first.'),
        err(profit - afterManager, 'Gave the commission of the manager.', 'The question asks for the partner’s commission.'),
        err((((profit * (100 - mp)) / 100) * pp) / (100 + pp), 'Took the manager’s percentage on the profit before that commission.', `The manager’s commission is ${mp}/${100 + mp} of the profit.`),
      ],
    };
  },
  check: (q) => {
    const [mp = NaN, pp = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) / (1 + mp / 100) / (1 + pp / 100)) * (pp / 100);
  },
});

// ---------------------------------------------------------------- c3: capital and current accounts

const CU = { open: 'Current account on 1 April 2025, credit balance', share: 'Share of profit', ioc: 'Interest on capital', sal: 'Salary allowed by the deed, not yet paid', drawn: 'Drawings', iod: 'Interest on drawings', cap: 'Further capital brought in' } as const;

const current = figureTemplate({
  id: 'A42.closing-current-account',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a] = people(rng, 1) as [string];
    const p = { open: rng.step(5000, 24_000, 500), share: rng.step(50_000, 1_20_000, 500), ioc: rng.step(12_000, 40_000, 500), sal: rng.step(12_000, 36_000, 1000), drawn: rng.step(60_000, 1_10_000, 1000), iod: rng.step(1000, 5000, 100), cap: rng.step(20_000, 60_000, 5000) };
    const right = p.open + p.share + p.ioc + p.sal - p.drawn - p.iod;
    if (right < 15_000) return null;
    return {
      text: `The capitals of a firm are fixed. Find the closing balance of the Current Account of ${a} from these figures of the year.`,
      tables: [money(rng.shuffle(Object.keys(CU) as (keyof typeof CU)[]).map((k) => [CU[k], p[k]]))],
      conventions: [YEAR, 'The drawings are not a withdrawal of capital.'],
      hints: ['With fixed capitals, which one of these items belongs to the Capital Account?'],
      working: [
        { title: 'Credits', text: `${rupees(p.open)} + ${rupees(p.share)} + ${rupees(p.ioc)} + ${rupees(p.sal)} = ${rupees(p.open + p.share + p.ioc + p.sal)}` },
        { title: 'Debits', text: `${rupees(p.drawn)} + ${rupees(p.iod)} = ${rupees(p.drawn + p.iod)}` },
        { title: 'Balance', text: `${rupees(p.open + p.share + p.ioc + p.sal)} − ${rupees(p.drawn + p.iod)} = ${rupees(right)}` },
      ],
      explanation: `The Current Account closes with a credit balance of ${rupees(right)}. Further capital is credited to the Capital Account.`,
      answer: right,
      errors: [
        err(right + p.cap, 'Credited the further capital.', 'With fixed capitals it goes to the Capital Account.', true),
        err(right + 2 * p.iod, 'Credited the interest on drawings.', 'The partner owes it to the firm.'),
        err(right - p.sal, 'Left out the salary.', 'It is due to the partner and not yet paid.'),
        err(right - p.ioc, 'Left out the interest on capital.', 'It is credited to the Current Account, though it is earned on the capital.'),
        err(right - p.open, 'Left out the opening balance.', 'It was due to the partner at the start of the year.'),
        err(right - 2 * p.open, 'Took the opening balance as a debit.', 'A credit balance is due to the partner.'),
      ],
    };
  },
  check: (q) => val(q, CU.open) + val(q, CU.share) + val(q, CU.ioc) + val(q, CU.sal) - val(q, CU.drawn) - val(q, CU.iod),
});

const back = figureTemplate({
  id: 'A42.interest-from-closing-capital',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b] = people(rng, 2) as [string, string];
    const ratio = rng.pick(RATIOS2) as readonly [number, number];
    const parts = ratio[0] + ratio[1];
    const open = rng.step(1_50_000, 4_00_000, 10_000);
    const profit = parts * rng.step(12_000, 30_000, 1000);
    const got = (profit * ratio[0]) / parts;
    const drawn = rng.step(20_000, 70_000, 5000);
    const rate = rng.pick([5, 6, 8, 10]);
    const close = open + got - drawn;
    if (Math.abs(got - drawn) < 8000) return null;
    const at = (n: number) => (n * rate) / 100;
    return {
      text: `${a} and ${b} share profits ${ratio[0]}:${ratio[1]}. Their capitals fluctuate. On 31 March 2026 the capital of ${a} stands at ${rupees(close)}, after the profit of the year of ${rupees(profit)} was shared and drawings of ${rupees(drawn)} were debited to ${a}. Interest on capital at ${rate}% a year was forgotten. What interest is due to ${a}?`,
      conventions: [YEAR, 'Interest is allowed on the capital at the beginning of the year. No capital was added in the year.'],
      hints: ['Work back from the closing capital to the opening capital.'],
      working: [
        { title: 'Share of profit', text: `${rupees(profit)} × ${ratio[0]}/${parts} = ${rupees(got)}` },
        { title: 'Opening capital', text: `${rupees(close)} − ${rupees(got)} + ${rupees(drawn)} = ${rupees(open)}` },
        { title: 'Interest', text: `${rupees(open)} × ${rate}% = ${rupees(at(open))}` },
      ],
      explanation: `The capital was ${rupees(open)} at the start of the year, so interest is ${rupees(at(open))}.`,
      answer: at(open),
      errors: [
        err(at(close), 'Took interest on the closing capital.', 'The closing figure already has the profit and the drawings of the year in it.', true),
        err(at(close + got - drawn), 'Added the profit and deducted the drawings once more.', 'Going back in time, take the profit out and put the drawings back.'),
        err(at(close - got), 'Did not put the drawings back.', 'They lowered the capital during the year.'),
        err(at(close + drawn), 'Did not take the profit out.', 'It was added at the end of the year.'),
        err(at(close - profit + drawn), 'Took out the whole profit of the firm.', `Only the share of ${a} was credited to this account.`),
      ],
    };
  },
  check: (q) => {
    const [close = NaN, profit = NaN, drawn = NaN] = amounts(q);
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    return ((close + drawn - (profit * x) / (x + y)) * (percents(q)[0] ?? NaN)) / 100;
  },
});

// ---------------------------------------------------------------- c5: guarantee

const promise = figureTemplate({
  id: 'A42.partner-who-bears-a-guarantee',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const r = rng.pick([[3, 2, 1], [5, 3, 2], [4, 3, 1], [5, 4, 1], [3, 1, 1], [4, 2, 1]] as const);
    const profit = sum(r) * rng.step(12_000, 30_000, 1000);
    const shares = shareOut(profit, r) as [number, number, number];
    const gap = (r[0] + r[1]) * rng.step(600, 2400, 200);
    const least = shares[2] + gap;
    const g = withGuarantee(shares, 2, least, r);
    const right = g.shares[0] as number;
    return {
      text: `${listed([a, b, c])} share profits ${r.join(':')}. ${a} and ${b} have promised ${c} a share of at least ${rupees(least)} a year. The profit to be shared is ${rupees(profit)}. What does ${a} receive?`,
      conventions: [`${a} and ${b} bear any shortfall in the ratio in which they share profits.`],
      hints: [`Share the profit first. Does ${c} reach the promised amount?`, `The shortfall is borne by ${a} and ${b} only.`],
      working: [
        { title: 'First shares', text: `${a} ${rupees(shares[0])}, ${b} ${rupees(shares[1])}, ${c} ${rupees(shares[2])}` },
        { title: 'Shortfall', text: `${rupees(least)} − ${rupees(shares[2])} = ${rupees(gap)}` },
        { title: a, text: `${rupees(shares[0])} − ${rupees(gap)} × ${r[0]}/${r[0] + r[1]} = ${rupees(right)}` },
      ],
      explanation: `${a} bears ${rupees(shares[0] - right)} of the shortfall and keeps ${rupees(right)}.`,
      answer: right,
      errors: [
        err(shares[0] - (gap * r[0]) / sum(r), 'Put a part of the shortfall on the partner with the guarantee.', `Only ${a} and ${b} gave the promise.`, true),
        err(shares[0] - gap / 2, 'Divided the shortfall equally.', `It is borne ${r[0]}:${r[1]}.`),
        err(shares[0], 'Left out the guarantee.', 'The share of the third partner is below the promised amount.'),
        err(shares[0] - gap, 'Put the whole shortfall on one partner.', `${a} and ${b} bear it together.`),
        err(shares[0] - (gap * r[1]) / (r[0] + r[1]), 'Used the part of the other partner.', `${a} bears ${r[0]} parts of ${r[0] + r[1]}.`),
      ],
    };
  },
  check: (q) => {
    const [least = NaN, profit = NaN] = amounts(q);
    const [x = NaN, y = NaN, z = NaN] = ratiosIn(q)[0] ?? [];
    // Once the third partner has the promised amount, the other two share the rest in their own ratio.
    return z > 0 ? ((profit - least) * x) / (x + y) : NaN;
  },
});

const manager = figureTemplate({
  id: 'A42.manager-made-a-partner',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const r = rng.pick([[3, 2], [2, 1], [5, 3], [3, 1], [1, 1]] as const);
    const n = rng.pick([4, 5]);
    const pct = rng.pick([5, 10]);
    const salary = rng.step(36_000, 72_000, 6000);
    const base = (100 + pct) * rng.step(1200, 3200, 80);
    const profit = salary + base;
    const old = salary + commissionAfterItself(base, pct);
    const now = profit / n;
    const extra = now - old;
    const rest = profit - old;
    const firsts = shareOut(rest, r) as [number, number];
    const right = firsts[1] - extra;
    if (extra < 4000 || !whole(right, now, firsts[0]) || right < 20_000) return null;
    return {
      text: `${c} was the manager of ${a} and ${b}, who share profits ${r[0]}:${r[1]}. The manager had a salary of ${rupees(salary)} a year and a commission of ${pct}% on the profit left after charging the salary and the commission. ${c} is now a partner with 1/${n} of the profits. ${b} alone bears any excess of this share over the former pay. The profit of the first year is ${rupees(profit)}, before any payment to ${c}. What does ${b} receive?`,
      conventions: [`${a} and ${b} share the remaining profit in their old ratio.`],
      hints: [`What would ${c} have earned as manager?`, 'Up to that amount both old partners bear the cost; the excess falls on one.'],
      working: [
        { title: 'Pay as manager', text: `${rupees(salary)} + ${rupees(base)} × ${pct}/${100 + pct} = ${rupees(old)}` },
        { title: 'Share as partner', text: `${rupees(profit)} ÷ ${n} = ${rupees(now)}, an excess of ${rupees(extra)}` },
        { title: 'Profit after the former pay', text: `${rupees(profit)} − ${rupees(old)} = ${rupees(rest)}; ${b}: ${r[1]}/${r[0] + r[1]} = ${rupees(firsts[1])}` },
        { title: b, text: `${rupees(firsts[1])} − ${rupees(extra)} = ${rupees(right)}` },
      ],
      explanation: `${b} receives ${rupees(right)}, and ${a} ${rupees(firsts[0])}.`,
      answer: right,
      errors: [
        err(((profit - now) * r[1]) / (r[0] + r[1]), 'Let both old partners bear the excess.', `It was agreed that ${b} alone bears it.`, true),
        err(firsts[1], 'Left out the excess.', `The share of ${c} is more than the former pay, and ${b} makes up the difference.`),
        err(((profit - now) * r[1]) / (r[0] + r[1]) - extra, 'Deducted the excess twice.', 'Take only the former pay off the profit before it is shared between the two.'),
        err(((profit - salary - (base * pct) / 100) * r[1]) / (r[0] + r[1]) - (now - salary - (base * pct) / 100), 'Took the commission on the profit before that commission.', `It is ${pct}/${100 + pct} of the profit after the salary.`),
        err(((profit - salary) * r[1]) / (r[0] + r[1]) - (now - salary), 'Left the commission out of the former pay.', 'As manager the new partner had both.'),
      ],
    };
  },
  check: (q) => {
    const [salary = NaN, profit = NaN] = amounts(q);
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    const pct = percents(q)[0] ?? NaN;
    const n = grab(q, /with 1\/(\d+)/);
    const old = salary + profit - salary - (profit - salary) / (1 + pct / 100);
    // The first partner is untouched by the excess, so the second has what the other two leave.
    return profit - profit / n - ((profit - old) * x) / (x + y);
  },
});

const both = figureTemplate({
  id: 'A42.guarantee-in-both-directions',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = people(rng, 3) as [string, string, string];
    const r = rng.pick([[3, 2, 1], [5, 3, 2], [2, 2, 1], [4, 3, 1], [3, 1, 1]] as const);
    const all = sum(r) * rng.step(14_000, 30_000, 1000);
    const lack = sum(r) * rng.step(1000, 4000, 500);
    const fees = rng.step(60_000, 1_20_000, 5000);
    const got = fees - lack;
    const profit = all - lack;
    const firsts = shareOut(all, r) as [number, number, number];
    const gap = rng.step(3000, 12_000, 1000);
    const least = firsts[2] + gap;
    const right = firsts[0] - gap;
    if (got < 20_000) return null;
    return {
      text: `${listed([a, b, c])} share the profits of their consulting firm ${r.join(':')}. ${b} has promised the firm to earn fees of at least ${rupees(fees)} a year for it, and pays any shortfall. ${a} alone has promised ${c} a share of at least ${rupees(least)}. This year the profit is ${rupees(profit)}, in which the fees earned by ${b} are ${rupees(got)}. What does ${a} receive?`,
      conventions: [`The shortfall in the fees is charged to ${b} and added to the profit before it is shared.`],
      hints: ['First bring the profit to what it would have been with the promised fees.', 'Then look at the second promise.'],
      working: [
        { title: 'Shortfall of fees', text: `${rupees(fees)} − ${rupees(got)} = ${rupees(lack)}` },
        { title: 'Profit to share', text: `${rupees(profit)} + ${rupees(lack)} = ${rupees(all)}` },
        { title: 'First shares', text: `${a} ${rupees(firsts[0])}, ${b} ${rupees(firsts[1])}, ${c} ${rupees(firsts[2])}` },
        { title: a, text: `${rupees(firsts[0])} − (${rupees(least)} − ${rupees(firsts[2])}) = ${rupees(right)}` },
      ],
      explanation: `${a} makes up ${rupees(gap)} for ${c} and keeps ${rupees(right)}.`,
      answer: right,
      errors: [
        err((profit * r[0]) / sum(r) - (least - (profit * r[2]) / sum(r)), 'Did not add the shortfall of the fees to the profit.', 'It is paid by one partner and belongs to all three.', true),
        err(firsts[0], 'Left out the promise to the third partner.', 'The share of the third partner is below the promised amount.'),
        err(firsts[0] - (gap * r[0]) / (r[0] + r[1]), 'Let two partners bear the second guarantee.', `${a} alone gave that promise.`),
        err(((profit - lack) * r[0]) / sum(r) - (least - ((profit - lack) * r[2]) / sum(r)), 'Deducted the shortfall of the fees.', 'The partner pays it in, so it raises the profit that is shared.'),
        err((profit * r[0]) / sum(r), 'Left out both promises.', 'Each of them changes what the partners receive.'),
      ],
    };
  },
  check: (q) => {
    const [fees = NaN, least = NaN, profit = NaN, got = NaN] = amounts(q);
    const [x = NaN, y = NaN, z = NaN] = ratiosIn(q)[0] ?? [];
    const all = profit + fees - got;
    return all - least - (all * y) / (x + y + z);
  },
});

// ---------------------------------------------------------------- c6: past adjustments

const omitted = figureTemplate({
  id: 'A42.interest-on-capital-omitted',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = people(rng, 2) as [string, string];
    const ratio = rng.pick([[1, 1], [2, 3], [1, 2], [3, 5], [3, 2], [2, 1]] as const);
    const parts = ratio[0] + ratio[1];
    const rate = rng.pick([5, 6, 8, 10]);
    const [ca, cb] = [rng.step(2_00_000, 6_00_000, 20_000), rng.step(1_00_000, 3_00_000, 20_000)];
    const [ia, ib] = [(ca * rate) / 100, (cb * rate) / 100];
    const taken = ((ia + ib) * ratio[0]) / parts;
    const right = ia - taken;
    const profit = rng.step(80_000, 2_00_000, 5000);
    if (!whole(taken) || right < 1000) return null;
    return {
      text: `${a} and ${b} have fixed capitals of ${rupees(ca)} and ${rupees(cb)} and share profits ${ratio[0]}:${ratio[1]}. The profit of last year, ${rupees(profit)}, was shared without allowing interest on capital, which the deed gives at ${rate}% a year. One entry between the two current accounts puts this right. What is its amount?`,
      conventions: ['The profit covers the interest in full.'],
      hints: ['What should each partner have had as interest?', 'The same total was given out as profit instead. How much of it did each partner get?'],
      working: [
        { title: 'Interest due', text: `${a} ${rupees(ia)}, ${b} ${rupees(ib)}, together ${rupees(ia + ib)}` },
        { title: `Taken by ${a} as profit`, text: `${rupees(ia + ib)} × ${ratio[0]}/${parts} = ${rupees(taken)}` },
        { title: 'Difference', text: `${rupees(ia)} − ${rupees(taken)} = ${rupees(right)}` },
      ],
      explanation: `The Current Account of ${b} is debited and that of ${a} credited with ${rupees(right)}.`,
      answer: right,
      errors: [
        err(ia, `Credited ${a} with the full interest.`, `${a} has already received a part of this money as profit.`, true),
        err(Math.abs(ia - ib), 'Took the difference between the two amounts of interest.', 'It must be compared with what each partner received as profit.'),
        err(taken, 'Took the profit to be given back.', 'This is only one side of the comparison.'),
        err((ia + ib) / 2, 'Took half of the total interest.', 'Compare the interest of each partner with the profit that partner received.'),
        err(Math.abs(ia - ib) / 2, 'Halved the difference between the two amounts of interest.', `The partners share profits ${ratio[0]}:${ratio[1]}, so the money did not reach them half and half.`),
        err(((ia - ib) * ratio[0]) / parts, 'Shared the difference between the two amounts of interest.', 'It is the total interest that went out as profit, and not the difference.'),
        err(ib, `Took the interest of ${b}.`, `${b} has received more than that as profit.`),
      ],
    };
  },
  check: (q) => {
    const [ca = NaN, cb = NaN] = amounts(q);
    const [x = NaN, y = NaN] = ratiosIn(q)[0] ?? [];
    // What the second partner took too much.
    return (((ca + cb) * y) / (x + y) - cb) * ((percents(q)[0] ?? NaN) / 100);
  },
});

const twoYears = computedTextTemplate({
  id: 'A42.entry-for-a-wrong-ratio',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const names = people(rng, 3) as [string, string, string];
    const r = rng.pick([[3, 2, 1], [5, 3, 2], [2, 2, 1], [4, 3, 2], [3, 1, 1]] as const);
    const unit = 3 * sum(r);
    const [p1, p2] = [unit * rng.step(2000, 6000, 200), unit * rng.step(2000, 6000, 200)];
    const salary = unit * rng.step(200, 800, 100);
    const all = p1 + p2;
    const given = shareOut(all, [1, 1, 1]);
    const due = shareOut(all - 2 * salary, r).map((x, i) => x + (i === 2 ? 2 * salary : 0));
    const net = pastAdjustment(due, given);
    const slips = {
      noSalary: pastAdjustment(shareOut(all, r), given),
      oneYear: pastAdjustment(shareOut(p2 - salary, r).map((x, i) => x + (i === 2 ? salary : 0)), shareOut(p2, [1, 1, 1])),
      oneSalary: pastAdjustment(shareOut(all - salary, r).map((x, i) => x + (i === 2 ? salary : 0)), given),
    };
    if ([net, ...Object.values(slips)].some((xs) => xs.some((x) => !whole(x) || x === 0)) || new Set([net, ...Object.values(slips)].map(String)).size < 4) return null;
    return {
      text: `${listed(names)} agreed to share profits ${r.join(':')}, after a salary of ${rupees(salary)} a year to ${names[2]}. By mistake the profits of two years, ${rupees(p1)} and ${rupees(p2)}, were shared equally and no salary was allowed. Which entry in the current accounts puts both years right?`,
      conventions: ['The capitals are fixed, and the accounts of the two years are not opened again.'],
      hints: ['Find what each partner should have had for both years, salary included.', 'Compare it with what each was given.'],
      working: [
        { title: 'Given', text: `${rupees(all)} ÷ 3 = ${rupees(given[0] ?? 0)} each` },
        { title: 'Due as profit', text: `${rupees(all)} − ${rupees(2 * salary)} = ${rupees(all - 2 * salary)}, shared ${r.join(':')}` },
        { title: 'Due in all', text: names.map((n, i) => `${n} ${rupees(due[i] ?? 0)}`).join(', ') },
        { title: 'Entry', text: entryText(names, net) },
      ],
      explanation: `${entryText(names, net)}. The debits and the credits are equal, as the total profit does not change.`,
      correct: entryText(names, net),
      errors: [
        err(entryText(names, net.map((x) => -x)), 'Turned the entry round.', 'A partner who received too little is credited.', true),
        err(entryText(names, slips.noSalary), 'Left out the salary.', `${names[2]} should have had it for both years.`),
        err(entryText(names, slips.oneYear), 'Corrected the second year only.', 'The mistake was made in both years.'),
        err(entryText(names, slips.oneSalary), 'Allowed the salary for one year only.', 'The deed allows it every year.'),
      ],
    };
  },
  check: (q) => {
    const names = /^(\w+), (\w+) and (\w+)/.exec(q.prompt.text)?.slice(1) ?? [];
    const r = ratiosIn(q)[0] ?? [];
    const [salary = NaN, p1 = NaN, p2 = NaN] = amounts(q);
    return entryText(names, r.map((x, i) => ((p1 + p2 - 2 * salary) * x) / sum(r) + (i === 2 ? 2 * salary : 0) - (p1 + p2) / 3));
  },
});

export const figureTemplates: Template[] = [equal, loan, onCapital, regular, products, short, share, commission, current, back, promise, manager, both, omitted, twoYears].map((t) => twoMarks(t));
