/** V04 figure templates on rates and flows: the link of the two rates (c2), one flow in money of its year (c1), lines with rises of their own (c3), changing inflation (c7). */
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { inTodaysPrices, inflationBetween, moneyRate, risen, risingFlows, worthToday } from '@/engine/investment/inflation';
import type { Template } from '../api';
import {
  END, FROM_NOW, NO_TAX, ROUND, RUPEES, amounts, at, computedTextTemplate, drawRates, err, f3, factorSheet, factorsAt, figureTemplate, grab, near, npvVerdict, pct, percents, pickVenture, readNumber, rupees, signedErrors, raised, sum, tidy,
  times, twoMarks,
} from './V04.shared';
import { PERCENT } from '../shared/objective';
import { keyed } from '../K/K16.shared';

type Q = Pick<McqQuestion, 'prompt'>;
const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
/** A column of figures of a printed table. */
const column = (q: Q, t: number, col: number): number[] => rowsOf(q, t).map((r) => readNumber(r[col]));
const RATE = (x: number): string => PERCENT.text(x);
const RATE_NOTE = 'Rates in the options are rounded to two decimal places.';

// ---------------------------------------------------------------- c2: the link of the two rates

const rateInMoney = figureTemplate({
  id: 'V04.money-rate-for-a-wanted-gain',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const real = rng.step(6, 14, 0.5);
    const inflation = rng.step(3, 9, 0.5);
    const answer = moneyRate(real, inflation);
    return {
      text: `The owners of ${v.firm} want a gain of ${pct(real)} a year in buying power. Prices are expected to rise by ${pct(inflation)} a year. The cash flows of a new ${v.one} are stated in the money of each year. At which rate should they be discounted?`,
      conventions: ['Give the exact rate, and not the rough one found by adding.', RATE_NOTE],
      hints: ['How many rupees must ₹ 1 become in a year, so that it buys as much as before, and the gain on top?'],
      working: [
        { title: 'Growth in a year', text: `${times(real)} × ${times(inflation)} = ${tidy((1 + real / 100) * (1 + inflation / 100))}` },
        { title: 'Money rate', text: `${tidy((1 + real / 100) * (1 + inflation / 100))} − 1 = ${pct(answer)}` },
      ],
      explanation: `The rate is ${RATE(answer)}. The sum of the two rates, ${pct(real + inflation)}, is a little too low, because the gain itself is paid in rupees that have lost value.`,
      answer,
      errors: keyed(rng, [
        err(real + inflation, 'Added the two rates.', 'That is close, but the gain too must be made up for the rise in prices. Multiply the growth factors.'),
        err(real, 'Used the real rate for flows in money terms.', 'The flows hold the rise in prices, so the rate must hold it too.'),
        err(moneyRate(answer, inflation), 'Counted inflation twice.', 'It enters the rate once.'),
        err(((1 + real / 100) / (1 + inflation / 100) - 1) * 100, 'Divided the growth factors.', 'Dividing turns a money rate into a real one. Here the real rate is given.'),
        err(answer + (real * inflation) / 100, 'Added the product of the two rates twice.', 'It comes once: real rate + inflation + their product.'),
      ], 2),
    };
  },
  check: (q) => {
    const [real = NaN, inflation = NaN] = percents(q);
    return tidy(((100 + real) * (100 + inflation)) / 100 - 100);
  },
});
const inflationInTheRate = figureTemplate({
  id: 'V04.inflation-between-two-rates',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const real = rng.step(5, 11, 0.5);
    const money = real + rng.step(3, 9, 0.5);
    const answer = inflationBetween(money, real);
    if (Math.abs(answer - Math.round(answer * 2) / 2) < 0.03) return null;
    return {
      text: `${v.firm} discounts flows at today’s prices at ${pct(real)}, and flows in the money of each year at ${pct(money)}. Both ways give the same net present values. Which yearly rate of inflation does the firm expect?`,
      conventions: ['Give the exact rate, and not the plain difference.', RATE_NOTE],
      hints: ['Growth in money = growth in buying power × growth of prices.'],
      working: [{ title: 'Growth of prices', text: `${times(money)} ÷ ${times(real)} − 1 = ${RATE(answer)}` }],
      explanation: `Prices are expected to rise by ${RATE(answer)} a year. Check: ${times(real)} × ${toDecimals(1 + answer / 100, 4)} is ${times(money)} again, apart from rounding.`,
      answer,
      errors: keyed(rng, [
        err(money - real, 'Took the plain difference.', 'It leaves out that the real gain is also paid in dearer rupees.'),
        err(((money - real) / (100 + money)) * 100, 'Divided the difference by the growth in money.', 'Divide by the growth in buying power, 1 plus the real rate.'),
        err((money - real) + (real * (money - real)) / 100, 'Multiplied the difference by the real growth.', 'Money growth is a product already, so it is divided.'),
        err(money / real, 'Divided one rate by the other.', 'Divide the growth factors: 1 plus each rate.'),
      ], 2),
    };
  },
  check: (q) => {
    const [real = NaN, money = NaN] = percents(q);
    return tidy(((100 + money) / (100 + real)) * 100 - 100);
  },
});

const bothRoutes = computedTextTemplate({
  id: 'V04.npv-of-flows-at-todays-prices',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const v = pickVenture(rng);
    const { real, inflation, money } = drawRates(rng);
    const years = 3;
    const flows = Array.from({ length: years }, () => rng.step(200, 700, 20) * 1000);
    const [fr, fm] = [factorsAt(real, years), factorsAt(money, years)];
    const worth = worthToday(flows, fr);
    const outlay = Math.round((worth * rng.pick([0.9, 0.93, 0.95, 0.97, 1.03, 1.05])) / 10_000) * 10_000;
    const answer = near(worth - outlay);
    const wrong = near(worthToday(flows, fm) - outlay);
    const inflated = flows.map((x, i) => risen(x, inflation, i + 1));
    if (Math.abs(answer) < 8000 || Math.abs(wrong) < 3000) return null;
    const errors = signedErrors(rng, answer, [
      err(wrong, 'Discounted flows at today’s prices at the money rate.', 'The money rate makes up for a rise in prices that these flows do not hold. The project looks worse than it is.', true),
      err(near(worthToday(inflated, fr) - outlay), 'Raised the flows with prices, but discounted them at the real rate.', 'Flows in money terms need the money rate.'),
      err(near(sum(flows) - outlay), 'Did not discount.', 'Even with stable prices, later money is worth less.'),
      err(near(worthToday(flows.map((x, i) => x / (1 + inflation / 100) ** (i + 1)), fr) - outlay), 'Took the rise in prices out of flows that do not hold it.', 'They are at today’s prices already.'),
    ], npvVerdict, { mistake: 'Took the outlay and the inflows the wrong way round.', why: 'NPV is the present value of the inflows less the outlay.' });
    if (errors === null) return null;
    return {
      text: `${v.firm} can buy ${v.thing} for ${rupees(outlay)}. The first table shows its yearly cash flows **at today’s prices**. All of them rise with general prices, by ${pct(inflation)} a year. The cost of capital is ${pct(money)} **in money terms**. What should the firm do?`,
      tables: [table(['Year', 'Cash flow at today’s prices'], flows.map((x, i) => [`Year ${i + 1}`, rupees(x)])), factorSheet([real, money], years)],
      conventions: [END, 'Work at today’s prices, with the factors given, to the nearest rupee.', NO_TAX],
      hints: ['Which rate fits flows at today’s prices?', `${times(money)} ÷ ${times(inflation)} = ?`],
      working: [
        { title: 'Real rate', text: `${times(money)} ÷ ${times(inflation)} − 1 = ${pct(real)}` },
        { title: 'Present value', text: `${flows.map((x, i) => `${rupees(x)} × ${f3(at(fr, i))}`).join(' + ')} = ${rupees(near(worth))}` },
        { title: 'Net present value', text: `${rupees(near(worth))} − ${rupees(outlay)}: ${npvVerdict(answer)}` },
      ],
      explanation: `Flows at today’s prices belong to the real rate of ${pct(real)}. The other route gives the same, apart from rounding: raise each flow by ${pct(inflation)} a year and discount at ${pct(money)}.`,
      correct: npvVerdict(answer),
      errors,
    };
  },
  check(q) {
    const outlay = at(amounts(q), 0);
    const [infl = NaN, money = NaN] = percents(q);
    const real = tidy(((100 + money) / (100 + infl) - 1) * 100);
    const col = (q.prompt.tables?.[1]?.head ?? []).indexOf(`Factor at ${real}%`);
    return npvVerdict(near(worthToday(column(q, 0, 1), rowsOf(q, 1).map((r) => Number(r[col]))) - outlay));
  },
});

// ---------------------------------------------------------------- c1: one flow

const SERVICES = [
  { firm: 'Setubandh Tolls Ltd', what: 'a toll bridge', count: 'traffic', price: 'the toll' },
  { firm: 'Netra Clinics Ltd', what: 'an eye clinic', count: 'the number of patients', price: 'the fee' },
  { firm: 'Himkosh Stores Ltd', what: 'a cold store', count: 'the quantity stored', price: 'the rent for a crate' },
  { firm: 'Pathshala Buses Ltd', what: 'a school bus service', count: 'the number of pupils', price: 'the fare' },
  { firm: 'Jalpari Pools Ltd', what: 'a swimming pool', count: 'the number of visitors', price: 'the ticket price' },
  { firm: 'Dhobi Express Ltd', what: 'a laundry', count: 'the weight washed', price: 'the charge for a kg' },
] as const;
const laterFlow = figureTemplate({
  id: 'V04.receipts-of-a-later-year',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(SERVICES);
    const today = rng.step(20, 90, 5) * 1_00_000;
    const [g, p] = [rng.int(2, 8), rng.int(3, 9)];
    const n = rng.pick([2, 3]);
    if (g === p) return null;
    const answer = near(risen(risen(today, g, n), p, n));
    return {
      text: `At today’s prices and today’s volume, ${s.what} of ${s.firm} takes in ${rupees(today)} a year. From now on, ${s.count} will grow by ${g}% a year, and ${s.price} will rise by ${p}% a year. What will its receipts be **in year ${n}, in money terms**?`,
      conventions: ['Both begin to rise in year 1. Round to the nearest rupee.'],
      hints: ['Volume and price multiply each other.'],
      working: [
        { title: 'Volume', text: `${times(g)}${raised(n)} = ${tidy((1 + g / 100) ** n)}` },
        { title: 'Price', text: `${times(p)}${raised(n)} = ${tidy((1 + p / 100) ** n)}` },
        { title: `Receipts of year ${n}`, text: `${rupees(today)} × ${tidy((1 + g / 100) ** n)} × ${tidy((1 + p / 100) ** n)} = ${rupees(answer)}` },
      ],
      explanation: `The receipts will be ${rupees(answer)} in the money of year ${n}. At today’s prices they are only ${rupees(near(risen(today, g, n)))}: growth of volume is real, the rise in price is not.`,
      answer,
      errors: keyed(rng, [
        err(near(risen(today, g, n)), 'Left out the rise in price.', 'This is the flow at today’s prices. The question asks for money terms.'),
        err(near(risen(today, p, n)), 'Left out the growth in volume.', 'More is sold, and at a higher price.'),
        err(near(risen(risen(today, g, n - 1), p, n - 1)), 'Stopped a year early.', 'Both begin to rise in year 1.'),
        err(near(risen(risen(today, g, n + 1), p, n + 1)), 'Went on a year too long.', `Year ${n} has ${n} rises.`),
        err(near(today * (1 + (n * (g + p)) / 100)), 'Added up the rates of all years.', 'Each rise is worked on a figure that has risen before.'),
      ], 2),
    };
  },
  check: (q) => {
    const [g = NaN, p = NaN] = percents(q);
    return near(at(amounts(q), 0) * ((1 + g / 100) * (1 + p / 100)) ** grab(q, /in year (\d)/));
  },
});

// ---------------------------------------------------------------- c3: lines with rises of their own

const cashOfYear = figureTemplate({
  id: 'V04.cash-of-a-year-with-a-rise-for-each-line',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const n = rng.pick([2, 3]);
    const sales = rng.step(60, 160, 5) * 1_00_000;
    const part = (lo: number, hi: number) => Math.round((sales * rng.step(lo, hi, 0.01)) / 50_000) * 50_000;
    const [mat, pay, power] = [part(0.28, 0.38), part(0.15, 0.24), part(0.06, 0.12)];
    const general = rng.int(4, 7);
    const [rs, rm, rw, rp] = [rng.int(2, 7), rng.int(4, 10), rng.int(6, 12), rng.int(5, 14)];
    if (new Set([rs, rm, rw]).size < 3 || rs === general) return null;
    const lines = [[sales, rs], [-mat, rm], [-pay, rw], [-power, rp]] as const;
    const inYear = (k: number) => sum(lines.map(([x, r]) => risen(x, r, k)));
    const now = sum(lines.map(([x]) => x));
    const risenLine = (x: number, r: number) => near(risen(x, r, n));
    const answer = risenLine(sales, rs) - risenLine(mat, rm) - risenLine(pay, rw) - risenLine(power, rp);
    if (answer < 0.1 * sales) return null;
    return {
      text: `${v.firm} plans ${v.thing}. The table shows a year’s receipts and payments at today’s prices, and how fast each of them rises. General inflation is ${general}% a year. What is the cash profit before tax **of year ${n}, in money terms**?`,
      tables: [table(['Line', 'A year, at today’s prices', 'Yearly rise'], [['Sales', rupees(sales), `${rs}%`], ['Material', rupees(mat), `${rm}%`], ['Wages', rupees(pay), `${rw}%`], ['Power', rupees(power), `${rp}%`]])],
      conventions: [FROM_NOW, 'The quantity sold stays the same. Round each line to the nearest rupee.'],
      hints: ['Take each line forward at its own rate, and subtract only then.'],
      working: [
        { title: 'Sales', text: `${rupees(sales)} × ${times(rs)}${raised(n)} = ${rupees(risenLine(sales, rs))}` },
        { title: 'Material', text: `${rupees(mat)} × ${times(rm)}${raised(n)} = ${rupees(risenLine(mat, rm))}` },
        { title: 'Wages', text: `${rupees(pay)} × ${times(rw)}${raised(n)} = ${rupees(risenLine(pay, rw))}` },
        { title: 'Power', text: `${rupees(power)} × ${times(rp)}${raised(n)} = ${rupees(risenLine(power, rp))}` },
        { title: 'Cash profit', text: rupees(answer) },
      ],
      explanation: `At today’s prices the margin is ${rupees(now)}. In year ${n} it is ${rupees(answer)}. General inflation of ${general}% is not used for any line here, since each has a rate of its own. It serves to turn money into today’s prices.`,
      answer,
      errors: keyed(rng, [
        err(near(risen(now, general, n)), 'Raised the margin by general inflation.', 'Sales and costs do not rise at the same rate, so the margin does not follow general prices.'),
        err(near(risen(now, rs, n)), 'Raised the margin at the rate of the sales price.', 'The costs have rates of their own.'),
        err(now, 'Kept today’s prices.', 'The question asks for money terms.'),
        err(near(inYear(n - 1)), 'Stopped a year early.', 'The first rise falls in year 1.'),
        err(near(inYear(n + 1)), 'Went on a year too long.', `Year ${n} has ${n} rises.`),
        err(near(risen(sales, rs, n) - (mat + pay + power)), 'Raised the sales only.', 'Costs rise too.'),
      ], 2),
    };
  },
  check(q) {
    const n = grab(q, /of year (\d)/);
    const v = rowsOf(q).map((r) => near(readNumber(r[1]) * (1 + readNumber(r[2]) / 100) ** n));
    return at(v, 0) - at(v, 1) - at(v, 2) - at(v, 3);
  },
});

const COST_LINES = [['guards', 'The wage of its guards'], ['cleaning', 'Cleaning'], ['software', 'The licence for its software'], ['repairs', 'A repair contract'], ['cooling', 'Power for cooling'], ['gas', 'Gas for the burners']] as const;
const risingLine = figureTemplate({
  id: 'V04.value-today-of-a-cost-that-rises',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const [, name] = rng.pick(COST_LINES);
    const { real, inflation, money } = drawRates(rng);
    const g = rng.int(5, 12);
    if (g === inflation) return null;
    const n = 3;
    const today = rng.step(40, 180, 5) * 10_000;
    const flows = risingFlows(today, g, n).map(near);
    const f = factorsAt(money, n);
    const answer = near(worthToday(flows, f));
    return {
      text: `${name} would cost ${v.firm} ${rupees(today)} a year at today’s prices if it buys ${v.thing}. This cost rises by ${g}% a year, while general inflation is ${pct(inflation)}. The cost of capital is ${pct(money)} in money terms. What is this cost worth today over ${n} years?`,
      tables: [factorSheet([real, money], n)],
      conventions: [FROM_NOW, 'The cost is paid at the end of each year.', ROUND, NO_TAX],
      hints: ['State the payment of each year in money terms first.', 'Then use the rate that fits money terms.'],
      working: [
        { title: 'Payments', text: flows.map((x, i) => `Year ${i + 1}: ${rupees(x)}`).join('; ') },
        { title: 'Value today', text: `${flows.map((x, i) => `${rupees(x)} × ${f3(at(f, i))}`).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `The cost is worth ${rupees(answer)} today. As it rises at ${g}% and not at ${pct(inflation)}, the short cut (today’s amount at the real rate of ${pct(real)}) would be wrong.`,
      answer,
      errors: keyed(rng, [
        err(near(worthToday(flows.map(() => today), factorsAt(real, n))), 'Used today’s amount and the real rate.', `That short cut holds only for a cost that rises with general prices. This one rises by ${g}%.`),
        err(near(worthToday(flows.map(() => today), f)), 'Discounted today’s amount at the money rate.', 'The rise of the cost is missing.'),
        err(near(worthToday([today, ...flows.slice(0, n - 1)], f)), 'Let the rise begin a year late.', 'The first payment, a year from now, has risen already.'),
        err(near(worthToday(flows, factorsAt(real, n))), 'Discounted money amounts at the real rate.', 'Amounts in money terms need the money rate.'),
        err(sum(flows), 'Did not discount.', 'The payments come later.'),
      ], 2),
    };
  },
  check(q) {
    const today = at(amounts(q), 0);
    const [g = NaN, , money = NaN] = percents(q);
    const col = (q.prompt.tables?.[0]?.head ?? []).indexOf(`Factor at ${money}%`);
    return near(sum(rowsOf(q).map((r, i) => near(today * (1 + g / 100) ** (i + 1)) * Number(r[col]))));
  },
});

// ---------------------------------------------------------------- c7: inflation that changes

const buyingPower = figureTemplate({
  id: 'V04.buying-power-when-inflation-changes',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const rates = rng.shuffle([3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3);
    const flow = rng.step(30, 95, 5) * 1_00_000;
    const answer = near(at(inTodaysPrices([0, 0, flow], rates), 2));
    const [a, b, c] = rates as [number, number, number];
    if (Math.abs(b - c) < 2) return null;
    return {
      text: `${v.firm} has sold a year’s output of year 3 in advance, for ${rupees(flow)} to be paid at the end of that year. Prices are expected to rise by ${a}% in year 1, ${b}% in year 2 and ${c}% in year 3. What is this sum worth **at today’s prices**, before any discounting for time?`,
      conventions: ['Round to the nearest rupee.'],
      hints: ['How high will prices be at the end of year 3 if they stand at 1 today?'],
      working: [
        { title: 'Price level', text: `${times(a)} × ${times(b)} × ${times(c)} = ${tidy((1 + a / 100) * (1 + b / 100) * (1 + c / 100))}` },
        { title: 'At today’s prices', text: `${rupees(flow)} ÷ ${tidy((1 + a / 100) * (1 + b / 100) * (1 + c / 100))} = ${rupees(answer)}` },
      ],
      explanation: `The sum buys as much as ${rupees(answer)} buys today. It still has to be discounted at the real rate to find its present value.`,
      answer,
      errors: keyed(rng, [
        err(near(flow / (1 + c / 100) ** 3), 'Used the rate of the last year for all three years.', 'Each year has a rate of its own. Multiply the three growth factors.'),
        err(near(flow / (1 + (a + b + c) / 100)), 'Added up the three rates.', 'Prices of the second year rise from a level that has risen already.'),
        err(near(flow / (1 + a / 100) ** 3), 'Used the rate of the first year for all three years.', 'Each year has a rate of its own.'),
        err(near(flow / (1 + c / 100)), 'Took off the rise of year 3 only.', 'Prices rise in years 1 and 2 as well.'),
        err(near(flow * (1 - (a + b + c) / 100)), 'Took the three rates off the sum.', 'Going back to today’s prices means dividing.'),
      ], 2),
    };
  },
  check: (q) => near(percents(q).reduce((x, r) => x / (1 + r / 100), at(amounts(q), 0))),
});

export const flowTemplates: Template[] = [rateInMoney, inflationInTheRate, bothRoutes, laterFlow, cashOfYear, risingLine, buyingPower].map((t) => twoMarks(t as Template));
