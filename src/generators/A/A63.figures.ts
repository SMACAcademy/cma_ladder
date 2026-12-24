/**
 * A63 figure templates: specific loans with income from idle money, the capitalisation rate, general loans and
 * the limit, a pause in the work, completion in parts, and the exchange loss treated as borrowing cost.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, rupees as r, val } from '../C/costing.shared';
import { pickCompany, rate, twoMarks, whole } from './A60.shared';

const LAKH = 1_00_000;
const pct = (q: McqQuestion, i: number) => (percents(q)[i] as number) / 100;

// ---------------------------------------------------------------- c2: specific loans

const specific = figureTemplate({
  id: 'A63.specific-loan-less-income',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const loan = LAKH * rng.int(20, 90);
    const i = rng.pick([9, 10, 11, 12]);
    const income = rng.step(20_000, 1_40_000, 5000);
    const interest = (loan * i) / 100;
    const answer = interest - income;
    if (income > 0.4 * interest) return null;
    return {
      text: `On 1 April 2026 ${pickCompany(rng)} borrowed ${r(loan)} at ${i}% a year to build a cold store. The building work began on that day and will take twenty months. Money not yet needed was put in a bank for a time and earned ${r(income)} in 2026-27. How much borrowing cost is capitalised in 2026-27?`,
      hints: ['Take the actual cost of this loan. What reduces it?'],
      working: [
        { title: 'Interest', text: `${r(loan)} × ${i}% = ${r(interest)}` },
        { title: 'Capitalised', text: `${r(interest)} - ${r(income)} = ${r(answer)}` },
      ],
      explanation: 'For a specific loan the actual borrowing cost of the period is capitalised, less income from investing the loan for a time.',
      answer,
      errors: [
        err(interest, 'Left out the income from idle money.', 'It is deducted from the borrowing cost.', true),
        err(interest + income, 'Added the income.', 'It reduces what the loan has cost.'),
        err(answer / 2, 'Took half a year.', 'Work went on from 1 April to 31 March.'),
        err(income, 'Took the income as the answer.', 'It is only the deduction.'),
        err(interest - 2 * income, 'Deducted the income twice.', 'It is deducted once.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) * pct(q, 0) - (amounts(q)[1] as number),
});

const readyEarly = figureTemplate({
  id: 'A63.expensed-after-the-asset-is-ready',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const loan = LAKH * 12 * rng.int(2, 9);
    const i = rng.pick([9, 10, 11, 12]);
    const { on, months } = rng.pick([{ on: '30 June 2026', months: 3 }, { on: '31 August 2026', months: 5 }, { on: '30 November 2026', months: 8 }, { on: '31 December 2026', months: 9 }] as const);
    const interest = (loan * i) / 100;
    const answer = (interest * (12 - months)) / 12;
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} is building a plant with a loan of ${r(loan)} at ${i}% a year, taken for this plant alone. The work was going on when the year began on 1 April 2026. The plant was ready for use on ${on}, but production began only on 1 April 2027. The loan was not repaid in the year. How much interest of 2026-27 is charged to profit and loss?`,
      hints: ['When does capitalising stop: when the plant is ready, or when it is used?'],
      working: [
        { title: 'Interest of the year', text: `${r(loan)} × ${i}% = ${r(interest)}` },
        { title: 'After the plant was ready', text: `${r(interest)} × ${12 - months}/12 = ${r(answer)}` },
      ],
      explanation: `Interest is capitalised for the ${months} months up to ${on}. After that the plant is ready for its intended use, and the interest is an expense.`,
      answer,
      errors: [
        err((interest * months) / 12, 'Gave the part that is capitalised.', 'The question asks for the part that is charged to profit and loss.', true),
        err(interest, 'Charged the interest of the whole year.', `Up to ${on} the plant was being built.`),
        err((interest * (11 - months)) / 12, 'Counted one month too few.', `From ${on} to 31 March 2027 there are ${12 - months} months.`),
        err((interest * (13 - months)) / 12, 'Counted one month too many.', `From ${on} to 31 March 2027 there are ${12 - months} months.`),
      ],
    };
  },
  check: (q) => {
    const month = /ready for use on \d+ (\w+)/.exec(q.prompt.text)?.[1] as string;
    return ((amounts(q)[0] as number) * pct(q, 0) * ({ June: 9, August: 7, November: 4, December: 3 }[month] ?? NaN)) / 12;
  },
});

// ---------------------------------------------------------------- c3: general loans

const capRate = figureTemplate({
  id: 'A63.capitalisation-rate',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
    const [i, j] = [rng.pick([8, 9, 10]), rng.pick([12, 13, 14, 15])];
    const [s, si] = [rng.int(3, 8), rng.pick([6, 7, 16])];
    const answer = (a * i + b * j) / (a + b);
    const all = (a * i + b * j + s * si) / (a + b + s);
    if (a === b || !Number.isInteger(answer * 10) || Math.abs(answer - (i + j) / 2) < 0.3 || Math.abs(all - answer) < 0.3) return null;
    const m = 10 * LAKH;
    return {
      text: `${pickCompany(rng)} had these loans throughout the year. It is putting up an office block over two years with money drawn from its general loans. What capitalisation rate does it use for the office block?`,
      tables: [table(['Loan', 'Amount', 'Rate of interest'], [['Debentures', r(a * m), `${i}%`], ['Bank loan for the business', r(b * m), `${j}%`], ['Loan taken only for a new dam', r(s * m), `${si}%`]])],
      conventions: ['The dam is still being built.'],
      hints: ['Which of the loans are general?', 'Weigh each rate by the size of the loan.'],
      working: [
        { title: 'Interest on general loans', text: `${r(a * m)} × ${i}% + ${r(b * m)} × ${j}% = ${r((a * i + b * j) * (m / 100))}` },
        { title: 'General loans', text: `${r(a * m)} + ${r(b * m)} = ${r((a + b) * m)}` },
        { title: 'Rate', text: `${r((a * i + b * j) * (m / 100))} ÷ ${r((a + b) * m)} = ${answer}%` },
      ],
      explanation: 'The rate is the weighted average cost of the loans outstanding in the period, other than those made for a particular qualifying asset.',
      answer,
      errors: [
        err(all, 'Included the loan for the dam.', 'A loan for a particular qualifying asset is left out.', true),
        err((i + j) / 2, 'Took the plain average of the two rates.', 'Each rate is weighted by the size of its loan.'),
        err((a * j + b * i) / (a + b), 'Exchanged the weights.', 'Each rate goes with its own loan.'),
        err((i + j + si) / 3, 'Took the plain average of all three rates.', 'The loan for the dam is left out, and the others are weighted.'),
        err(Math.max(i, j), 'Took the highest rate among the general loans.', 'The average cost of the general loans is used.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [val(q, 'Debentures'), val(q, 'Bank loan for the business')];
    const rateOf = (label: string) => val(q, label, 2);
    return (a * rateOf('Debentures') + b * rateOf('Bank loan for the business')) / (a + b);
  },
});

const DATES = [{ on: '1 July 2026', months: 9 }, { on: '1 October 2026', months: 6 }, { on: '1 January 2027', months: 3 }] as const;

const general = figureTemplate({
  id: 'A63.general-loans-by-dates',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const i = rng.pick([8, 10, 12]);
    const e = [4, 4, 4, 4].map((x) => x * LAKH * rng.int(1, 6)) as [number, number, number, number];
    const total = e.reduce((a, b) => a + b, 0);
    const weighted = e[0] + (e[1] * 9 + e[2] * 6 + e[3] * 3) / 12;
    const answer = (weighted * i) / 100;
    if (!whole(answer) || new Set(e).size < 3) return null;
    return {
      text: `${pickCompany(rng)} built a plant with money drawn from its general loans. The capitalisation rate is ${i}%. Work began on 1 April 2026 and is still going on at 31 March 2027. The payments are given below. How much borrowing cost is capitalised in 2026-27?`,
      tables: [table(['Paid on', 'Amount'], [['1 April 2026', r(e[0])], ...DATES.map((d, k) => [d.on, r(e[k + 1] as number)])])],
      conventions: ['The borrowing costs of the year on general loans are more than this amount.'],
      hints: ['For how long has each payment been in the plant?'],
      working: [
        { title: 'Average expenditure', text: `${r(e[0])} + ${r(e[1])} × 9/12 + ${r(e[2])} × 6/12 + ${r(e[3])} × 3/12 = ${r(weighted)}` },
        { title: 'Capitalised', text: `${r(weighted)} × ${i}% = ${r(answer)}` },
      ],
      explanation: 'The rate is applied to expenditure for the time during which it was financed.',
      answer,
      errors: [
        err((total * i) / 100, 'Took a full year of interest on all payments.', 'A payment bears interest only from the day it is made.', true),
        err((e[0] * i) / 100, 'Took interest on the first payment only.', 'The later payments bear interest too, for shorter times.'),
        err((total * i) / 200, 'Took half a year on all payments.', 'The dates are given, so each payment has its own time.'),
        err((((e[1] * 3 + e[2] * 6 + e[3] * 9) / 12) * i) / 100, 'Counted the months before each payment.', 'Interest runs from the payment to 31 March.'),
        err(((e[0] + (e[1] * 10 + e[2] * 7 + e[3] * 4) / 12) * i) / 100, 'Counted one month too many for each later payment.', 'From 1 July to 31 March there are nine months, not ten.'),
      ],
    };
  },
  check: (q) => ((val(q, '1 April 2026') * 12 + val(q, '1 July 2026') * 9 + val(q, '1 October 2026') * 6 + val(q, '1 January 2027') * 3) * pct(q, 0)) / 12,
});

const limited = figureTemplate({
  id: 'A63.specific-and-general-with-the-limit',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [i, g] = [rng.pick([9, 10, 11]), rng.pick([12, 14, 15])];
    const loan = 5 * LAKH * rng.int(4, 12);
    const extra = 5 * LAKH * rng.int(2, 8);
    const pool = 5 * LAKH * rng.int(2, 10);
    const own = (loan * i) / 100;
    const [wanted, there] = [(extra * g) / 100, (pool * g) / 100];
    const answer = own + Math.min(wanted, there);
    if (wanted === there || pool < 0.4 * extra) return null;
    return {
      text: `${pickCompany(rng)} spent ${r(loan + extra)} on a power station on 1 April 2026. It had borrowed ${r(loan)} at ${i}% a year for the station alone. The rest came from its general funds. Its only other loan in the year was ${r(pool)} at ${g}% a year, taken for the business as a whole. Work went on all through 2026-27. How much borrowing cost is capitalised in that year?`,
      hints: ['Deal with the loan for the station first, and then with the rest of the spending.', 'How much interest did the company really bear on its general loan?'],
      working: [
        { title: 'Specific loan', text: `${r(loan)} × ${i}% = ${r(own)}` },
        { title: 'Rest of the spending, at the rate', text: `${r(extra)} × ${g}% = ${r(wanted)}` },
        { title: 'Limit', text: `General interest incurred: ${r(pool)} × ${g}% = ${r(there)}. The lower amount is ${r(Math.min(wanted, there))}` },
        { title: 'Capitalised', text: `${r(own)} + ${r(Math.min(wanted, there))} = ${r(answer)}` },
      ],
      explanation: wanted > there ? 'Part of the money came from the owners. The asset cannot take in more interest than was incurred.' : 'The amount found by the rate is less than the interest incurred, so it is capitalised in full. The rest of the general interest is an expense.',
      answer,
      errors: [
        err(own + Math.max(wanted, there), wanted > there ? 'Forgot the limit.' : 'Capitalised all the general interest.', wanted > there ? 'No more can be capitalised than the borrowing cost incurred in the period.' : 'Only the spending on the station attracts interest.', true),
        err(own, 'Left out the general loan.', 'The spending above the specific loan came from general funds.'),
        err(((loan + extra) * g) / 100, 'Used the general rate for all the spending.', 'The specific loan goes by its own cost.'),
        err(((loan + extra) * i) / 100, 'Used the specific rate for all the spending.', 'The rest goes by the rate of the general loan.'),
        err(Math.min(wanted, there), 'Left out the specific loan.', 'Its actual cost is capitalised first.'),
      ],
    };
  },
  check: (q) => {
    const [spent = NaN, loan = NaN, pool = NaN] = amounts(q);
    return loan * pct(q, 0) + Math.min(spent - loan, pool) * pct(q, 1);
  },
});

const carrying = figureTemplate({
  id: 'A63.second-year-with-a-progress-payment',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const spent = LAKH * rng.int(30, 90);
    const before = 20_000 * rng.int(8, 30);
    const more = LAKH * rng.int(10, 40);
    const paid = LAKH * rng.int(8, 40);
    const g = rng.pick([8, 9, 10, 11, 12]);
    const base = spent + before + more - paid;
    const answer = (base * g) / 100;
    if (!whole(answer) || more === paid || base < 15 * LAKH) return null;
    return {
      text: `${pickCompany(rng)} is building a ship for a customer over three years with money drawn from its general loans. By 31 March 2026 it had spent ${r(spent)} and had capitalised interest of ${r(before)} besides. On 1 April 2026 it spent another ${r(more)} and received a progress payment of ${r(paid)} from the customer. Nothing more was paid or received in 2026-27, though work went on all through the year. The capitalisation rate is ${g}%. How much borrowing cost is capitalised in 2026-27?`,
      conventions: ['The borrowing costs of the year on general loans are more than this amount.'],
      hints: ['How much money does the company have tied up in the ship during the year?', 'Which sum adds to it, and which one takes from it?'],
      working: [
        { title: 'Cost on 31 March 2026, with interest', text: `${r(spent)} + ${r(before)} = ${r(spent + before)}` },
        { title: 'Amount financed in 2026-27', text: `${r(spent + before)} + ${r(more)} - ${r(paid)} = ${r(base)}` },
        { title: 'Capitalised', text: `${r(base)} × ${g}% = ${r(answer)}` },
      ],
      explanation: 'Interest capitalised earlier is part of the cost that has to be financed. A progress payment is money that the company need not borrow, so it is taken off.',
      answer,
      errors: [
        err(((base - before) * g) / 100, 'Left out the interest capitalised earlier.', 'It is a part of the carrying amount of the ship.', true),
        err(((base + paid) * g) / 100, 'Left out the progress payment.', 'The customer has financed that part of the cost.'),
        err(((base + 2 * paid) * g) / 100, 'Added the progress payment.', 'It is money received, so it lowers the amount financed.'),
        err(((base - more) * g) / 100, 'Left out the spending of 1 April 2026.', 'It is tied up in the ship for the whole year.'),
        err(((more) * g) / 100, 'Took the new spending alone.', 'What was spent earlier still has to be financed.'),
      ],
    };
  },
  check: (q) => {
    const [spent = NaN, before = NaN, more = NaN, paid = NaN] = amounts(q);
    return (spent + before + more - paid) * pct(q, 0);
  },
});

// ---------------------------------------------------------------- c4: pause, parts

const paused = figureTemplate({
  id: 'A63.a-pause-in-the-work',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const loan = 12 * LAKH * rng.int(2, 9);
    const i = rng.pick([9, 10, 11, 12]);
    const late = rng.int(1, 3);
    const stop = rng.int(3, 5);
    const rain = rng.pick([1, 2]);
    const month = (loan * i) / 1200;
    const answer = month * (12 - late - stop);
    const start = { 1: '1 May 2026', 2: '1 June 2026', 3: '1 July 2026' }[late] as string;
    if (rain === late) return null;
    return {
      text: `On 1 April 2026 ${pickCompany(rng)} took a loan of ${r(loan)} at ${i}% a year to build a hospital. Work on plans, and spending on them, began on ${start}. During the year work stood still for ${rain} month${rain === 1 ? '' : 's'} because of heavy rain that is usual there, and for ${stop} other months because of a dispute with the builder. The hospital is not ready on 31 March 2027. How much interest is capitalised in 2026-27?`,
      hints: ['Count the months in which the hospital was being made ready.', 'Which of the two breaks is a normal part of building there?'],
      working: [
        { title: 'Months capitalised', text: `12 - ${late} before the start - ${stop} of dispute = ${12 - late - stop}` },
        { title: 'Interest', text: `${r(loan)} × ${i}% × ${12 - late - stop}/12 = ${r(answer)}` },
      ],
      explanation: `The dispute is an extended interruption, so capitalising is suspended. The rain is a necessary delay, and capitalising goes on. The other ${late + stop} months are an expense.`,
      answer,
      errors: [
        err(month * (12 - late - stop - rain), 'Left out the months of rain as well.', 'A temporary delay that is usual in the region does not stop capitalising.', true),
        err(month * (12 - late), 'Capitalised through the dispute.', 'Active work was interrupted for an extended period.'),
        err(month * (12 - stop), 'Counted from the day of the loan.', `Nothing was being done before ${start}.`),
        err(month * (11 - late - stop), 'Counted one month too few.', `From ${start} to 31 March 2027 there are ${12 - late} months, before the dispute is taken off.`),
        err(month * (late + stop), 'Gave the part that is an expense.', 'The question asks for the part that is capitalised.'),
      ],
    };
  },
  check: (q) => {
    const start = /began on 1 (\w+)/.exec(q.prompt.text)?.[1] as string;
    const months = 12 - ({ May: 1, June: 2, July: 3 }[start] ?? NaN) - grab(q, /for (\d) other months/);
    return ((amounts(q)[0] as number) * pct(q, 0) * months) / 12;
  },
});

const inParts = figureTemplate({
  id: 'A63.a-park-completed-in-parts',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = [12 * LAKH * rng.int(1, 5), 12 * LAKH * rng.int(1, 6)];
    const i = rng.pick([9, 10, 12]);
    const { on, months } = rng.pick([{ on: '30 June 2026', months: 3 }, { on: '30 September 2026', months: 6 }, { on: '31 December 2026', months: 9 }] as const);
    const answer = ((a * months) / 12 + b) * (i / 100);
    if (a === b || !whole(answer)) return null;
    return {
      text: `A business park of ${pickCompany(rng)} has two buildings, and each can be used without the other. A loan at ${i}% a year was taken for the park: ${r(a)} of it was spent on the first building and ${r(b)} on the second, all before 1 April 2026. The first building was ready for use on ${on}. The second was still being built on 31 March 2027. How much interest is capitalised in 2026-27?`,
      hints: ['Judge each building by itself.'],
      working: [
        { title: 'First building', text: `${r(a)} × ${i}% × ${months}/12 = ${r((a * i * months) / 1200)}` },
        { title: 'Second building', text: `${r(b)} × ${i}% = ${r((b * i) / 100)}` },
        { title: 'Capitalised', text: `${r((a * i * months) / 1200)} + ${r((b * i) / 100)} = ${r(answer)}` },
      ],
      explanation: 'A part that can be used while work goes on elsewhere stops attracting interest when it is ready.',
      answer,
      errors: [
        err(((a + b) * i) / 100, 'Went on for both buildings to the end of the year.', `The first was ready on ${on}.`, true),
        err((((a + b) * i) / 100) * (months / 12), 'Stopped for both buildings when the first was ready.', 'The second was still being built.'),
        err((b * i) / 100, 'Left out the first building.', `Its interest is capitalised up to ${on}.`),
        err(((a * (12 - months)) / 12 + b) * (i / 100), 'Counted the months after the first building was ready.', `Only the ${months} months before that count.`),
        err((a + (b * months) / 12) * (i / 100), 'Exchanged the two buildings.', 'It is the first building that was ready early.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN] = amounts(q);
    const on = /ready for use on \d+ (\w+)/.exec(q.prompt.text)?.[1] as string;
    return ((a * ({ June: 3, September: 6, December: 9 }[on] ?? NaN)) / 12 + b) * pct(q, 0);
  },
});

// ---------------------------------------------------------------- c5: exchange loss on a foreign loan

const usd = (n: number) => `US$ ${count(n)}`;
const dollars = (q: McqQuestion) => grab(q, /US\$ ([\d,]+)/);

/** A dollar loan for a year, with the exchange loss on principal and the interest saved. */
const foreign = (rng: Rng) => {
  const x = rng.step(20_000, 95_000, 5000);
  const [f, l] = [rng.pick([3, 4, 5]), rng.pick([9, 10, 11, 12])];
  const open = rng.step(84, 92, 1);
  const close = open + rng.step(2, 9, 1);
  const interest = (x * f * close) / 100;
  const loss = x * (close - open);
  const local = (x * open * l) / 100;
  const saved = local - interest;
  return { x, f, l, open, close, interest, loss, local, saved, taken: Math.min(loss, saved) };
};
const story = (who: string, d: ReturnType<typeof foreign>) =>
  `On 1 April 2026 ${who} borrowed ${usd(d.x)} at ${d.f}% a year to build a plant. It could have borrowed the same sum in India at ${d.l}% a year. The rate for a dollar was ${rate(d.open)} on that day and ${rate(d.close)} on 31 March 2027, when the interest of the year was paid.`;
const NO_OPTION = 'Building went on all through the year. The company has not taken the option of AS 11 for long-term items.';
const read = (q: McqQuestion) => {
  const [x, f, l] = [dollars(q), pct(q, 0), pct(q, 1)];
  const [open = NaN, close = NaN] = amounts(q);
  const interest = x * f * close;
  return { interest, loss: x * (close - open), saved: x * open * l - interest };
};

const borrowingCost = figureTemplate({
  id: 'A63.borrowing-cost-of-a-dollar-loan',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = foreign(rng);
    const answer = d.interest + d.taken;
    if (!whole(d.interest, d.local, d.saved) || d.loss === d.saved || d.saved < 0.1 * d.local) return null;
    const over = d.loss > d.saved;
    return {
      text: `${story(pickCompany(rng), d)} What is the total borrowing cost of 2026-27 under AS 16?`,
      conventions: [NO_OPTION],
      hints: ['How much interest did the company save by borrowing abroad?', 'The exchange loss counts only up to that sum.'],
      working: [
        { title: 'Interest paid', text: `${usd(d.x)} × ${d.f}% × ${rate(d.close)} = ${r(d.interest)}` },
        { title: 'Exchange loss on principal', text: `${usd(d.x)} × (${rate(d.close)} - ${rate(d.open)}) = ${r(d.loss)}` },
        { title: 'Interest saved', text: `${usd(d.x)} × ${rate(d.open)} × ${d.l}% - ${r(d.interest)} = ${r(d.saved)}` },
        { title: 'Borrowing cost', text: `${r(d.interest)} + ${r(d.taken)} = ${r(answer)}` },
      ],
      explanation: over ? `The exchange loss is above the interest saved. Only ${r(d.saved)} of it is borrowing cost, and the other ${r(d.loss - d.saved)} goes by AS 11.` : 'The exchange loss is less than the interest saved, so all of it is borrowing cost.',
      answer,
      errors: [
        over ? err(d.interest + d.loss, 'Took the whole exchange loss.', 'It counts only up to the interest saved by borrowing abroad.', true) : err(d.local, 'Took the interest on a local loan.', 'That is the upper limit. The exchange loss did not reach it.', true),
        err(d.interest, 'Took the interest alone.', 'Part of the exchange loss is an adjustment to interest.'),
        err(d.taken, 'Took the exchange loss alone.', 'The interest paid is a borrowing cost as well.'),
        err((d.x * d.f * d.open) / 100 + d.taken, 'Translated the interest at the opening rate.', `It was paid at ${rate(d.close)}.`),
        err(d.interest + d.loss + d.saved, 'Added the interest saved to the exchange loss.', 'It is a limit, and not a cost.'),
        err(Math.abs(d.interest - d.taken), 'Deducted the exchange loss.', 'More rupees are owed, so it is a further cost.'),
      ],
    };
  },
  check: (q) => {
    const d = read(q);
    return d.interest + Math.min(d.loss, d.saved);
  },
});

const restOfLoss = figureTemplate({
  id: 'A63.exchange-loss-left-for-as-11',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = foreign(rng);
    const answer = d.loss - d.saved;
    if (!whole(d.interest, d.local, d.saved) || answer < 0.1 * d.loss || d.saved < 0.1 * d.local) return null;
    return {
      text: `${story(pickCompany(rng), d)} How much of the exchange loss on the principal is **not** a borrowing cost, and is dealt with under AS 11?`,
      conventions: [NO_OPTION],
      hints: ['Find the exchange loss, and the interest that was saved. What is left over?'],
      working: [
        { title: 'Exchange loss on principal', text: `${usd(d.x)} × (${rate(d.close)} - ${rate(d.open)}) = ${r(d.loss)}` },
        { title: 'Interest saved', text: `${r(d.local)} - ${r(d.interest)} = ${r(d.saved)}` },
        { title: 'Left for AS 11', text: `${r(d.loss)} - ${r(d.saved)} = ${r(answer)}` },
      ],
      explanation: `Of the loss, ${r(d.saved)} is regarded as an adjustment to interest and is a borrowing cost. The rest goes to profit and loss under AS 11.`,
      answer,
      errors: [
        err(d.saved, 'Gave the part that is a borrowing cost.', 'The question asks for the rest.', true),
        err(d.loss, 'Took the whole exchange loss to AS 11.', 'It is a borrowing cost up to the interest saved.'),
        err(Math.abs(d.loss - d.local), 'Compared the loss with the whole local interest.', 'The interest already paid abroad comes off first.'),
        err(Math.abs(d.loss - d.interest), 'Compared the loss with the interest paid.', 'The limit is local interest less foreign interest.'),
        err(Math.abs(d.loss - (d.local - (d.x * d.f * d.open) / 100)), 'Translated the interest at the opening rate.', `It was paid at ${rate(d.close)}.`),
      ],
    };
  },
  check: (q) => {
    const d = read(q);
    return d.loss - d.saved;
  },
});

// ---------------------------------------------------------------- c2: two assets, one loan

const shared = figureTemplate({
  id: 'A63.one-loan-for-several-uses',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const i = rng.pick([9, 10, 11, 12]);
    const [shed, machine, work, idle] = [LAKH * rng.int(20, 60), LAKH * rng.int(5, 25), LAKH * rng.int(4, 20), LAKH * rng.int(2, 10)];
    const total = shed + machine + work + idle;
    const answer = (shed * i) / 100;
    if (new Set([shed, machine, work, idle]).size < 4) return null;
    return {
      text: `${pickCompany(rng)} borrowed ${r(total)} at ${i}% a year on 1 April 2026 and used it at once as shown below. Under AS 16, how much of the interest of 2026-27 is added to the cost of assets?`,
      tables: [table(['Use of the loan', 'Amount'], [['Building of a factory shed, to take eighteen months', r(shed)], ['Purchase of a machine, ready for use', r(machine)], ['Working capital', r(work)], ['Advance for office cars, delivered within a week', r(idle)]])],
      hints: ['Which of these uses is a qualifying asset?'],
      working: [
        { title: 'Qualifying asset', text: `The factory shed alone: ${r(shed)}` },
        { title: 'Capitalised', text: `${r(shed)} × ${i}% = ${r(answer)}` },
      ],
      explanation: `The machine and the cars were ready when acquired, and working capital is not an asset under construction. Interest of ${r(((total - shed) * i) / 100)} is an expense.`,
      answer,
      errors: [
        err(((shed + machine) * i) / 100, 'Added interest on the machine.', 'It was ready for use when it was acquired.', true),
        err((total * i) / 100, 'Capitalised all the interest.', 'Only a qualifying asset takes in borrowing costs.'),
        err(((total - shed) * i) / 100, 'Gave the part that is an expense.', 'The question asks for the part added to assets.'),
        err(((shed + idle) * i) / 100, 'Added interest on the advance for cars.', 'Cars delivered within a week do not take a substantial period.'),
        err((shed * i) / 200, 'Took half a year.', 'The money was used on 1 April, and work went on all the year.'),
        err(((shed - machine) * i) / 100, 'Deducted interest on the machine.', 'It has no bearing on the shed.'),
      ],
    };
  },
  check: (q) => val(q, 'Building of a factory shed, to take eighteen months') * pct(q, 0),
});

export const figureTemplates: Template[] = [specific, readyEarly, shared, capRate, general, limited, carrying, paused, inParts, borrowingCost, restOfLoss].map((t) => twoMarks(t as Template));
