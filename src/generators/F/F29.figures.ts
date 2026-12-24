/**
 * F29 figure templates: the value of a company and its costs of capital by the net income, net operating income and
 * traditional views, by Modigliani and Miller with and without tax, arbitrage, the trade-off and the pecking order.
 */
import { toDecimals } from '@/engine/math/round';
import { averageCost, leveredEquityCost, valueWithDebt } from '@/engine/finance/capital';
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import type { Template } from '../api';
import {
  RUPEES, TWO_PLACES, computedTextTemplate, err, figureTemplate, grab, pct, percents, pickCompany, readNumber, rupees, twoMarks, type OptionFormat,
} from './F16.shared';

const PERCENT_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Percentages in the options are rounded to two decimal places.' };
const L = 100_000;
const at = (xs: readonly number[], i: number) => xs[i] as number;
const two = (rng: Rng): [string, string] | null => {
  const [a, b] = [pickCompany(rng), pickCompany(rng)];
  return a === b ? null : [a, b];
};
const FOREVER = 'Profit stays the same every year, and all of it is paid out.';
const NO_TAX = 'There is no tax.';

interface Firm {
  ebit: number;
  debt: number;
  kd: number;
  interest: number;
  equity: number;
  ke: number;
}
/** A company whose equity is worth a whole number of lakhs at a whole rate. */
function firm(rng: Rng): Firm {
  const [ke, kd] = [rng.int(12, 18), rng.int(7, 10)];
  const equity = rng.step(20, 120, 5) * L;
  const debt = rng.step(10, 80, 5) * L;
  const interest = (debt * kd) / 100;
  return { ke, kd, equity, debt, interest, ebit: (equity * ke) / 100 + interest };
}

// ---------------------------------------------------------------- c2: net income approach

const byNetIncome = figureTemplate({
  id: 'F29.value-by-the-net-income-approach',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = firm(rng);
    const income = f.ebit - f.interest;
    return {
      text: `${pickCompany(rng)} has a profit before interest and tax of ${rupees(f.ebit)}. It has ${f.kd}% debentures of ${rupees(f.debt)}, which sell at face value, and its cost of equity is ${f.ke}%. What is the value of the company by the net income approach?`,
      conventions: [NO_TAX, FOREVER],
      hints: ['First find what is left for the shareholders, and what that is worth at their rate.'],
      working: [
        { title: 'Net income', text: `${rupees(f.ebit)} − ${rupees(f.interest)} = ${rupees(income)}` },
        { title: 'Value of equity', text: `${rupees(income)} ÷ ${f.ke}% = ${rupees(f.equity)}` },
        { title: 'Value of the company', text: `${rupees(f.equity)} + ${rupees(f.debt)} = ${rupees(f.equity + f.debt)}` },
      ],
      explanation: `Equity is worth ${rupees(f.equity)} and debt ${rupees(f.debt)}, so the company is worth ${rupees(f.equity + f.debt)}. In this approach the cost of equity does not react to debt.`,
      answer: f.equity + f.debt,
      errors: [
        err(f.equity, 'Gave the value of equity only.', 'The company belongs to shareholders and lenders together. Add the debt.', true),
        err((f.ebit * 100) / f.ke, 'Put a value on the whole profit at the cost of equity.', 'Only what is left after interest belongs to the shareholders.'),
        err((f.ebit * 100) / f.ke + f.debt, 'Left out the interest before valuing the equity.', 'Interest goes to the lenders, and their part is counted in the debt.'),
        err((income * 100) / f.kd, 'Used the rate of the lenders for the shareholders.', 'Net income is valued at the cost of equity.'),
      ],
    };
  },
  check: (q) => {
    const [d, e] = [grab(q, /debentures of ₹ ([\d,]+)/), grab(q, /tax of ₹ ([\d,]+)/)];
    const [kd, ke] = percents(q) as [number, number];
    return ((e - (d * kd) / 100) * 100) / ke + d;
  },
});

const overallByNetIncome = figureTemplate({
  id: 'F29.overall-cost-by-the-net-income-approach',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const f = firm(rng);
    const v = f.equity + f.debt;
    const answer = (f.ebit * 100) / v;
    if (Math.abs(answer - (f.ke + f.kd) / 2) < 0.2) return null;
    const flip = averageCost([{ amount: f.equity, cost: f.kd }, { amount: f.debt, cost: f.ke }]);
    return {
      text: `By the net income approach, what is the overall cost of capital of ${pickCompany(rng)}? Its profit before interest and tax is ${rupees(f.ebit)}. It has a loan of ${rupees(f.debt)} at ${f.kd}%, and its cost of equity is ${f.ke}%.`,
      conventions: [NO_TAX, FOREVER, TWO_PLACES],
      hints: ['Find the value of the company first. The overall cost is its yearly profit as a part of that value.'],
      working: [
        { title: 'Value of equity', text: `(${rupees(f.ebit)} − ${rupees(f.interest)}) ÷ ${f.ke}% = ${rupees(f.equity)}` },
        { title: 'Value of the company', text: `${rupees(f.equity)} + ${rupees(f.debt)} = ${rupees(v)}` },
        { title: 'Overall cost', text: `${rupees(f.ebit)} ÷ ${rupees(v)} = ${pct(answer)}` },
      ],
      explanation: `The overall cost is ${pct(answer)}. It is the average of ${f.ke}% and ${f.kd}% at market values, and it would go down further with more debt.`,
      answer,
      errors: [
        err((f.ke + f.kd) / 2, 'Took the plain average of the two costs.', 'Equity and debt differ in size.', true),
        err((f.ebit * 100) / f.equity, 'Set the profit against the value of equity only.', 'The profit pays lenders and shareholders, so set it against the value of both.'),
        err(((f.ebit - f.interest) * 100) / v, 'Left out the interest.', 'The interest is a part of what the company pays for its funds.'),
        err(flip, 'Exchanged the two weights.', 'The cost of equity goes with the value of equity.'),
      ],
    };
  },
  check: (q) => {
    const [e, d] = [grab(q, /tax is ₹ ([\d,]+)/), grab(q, /loan of ₹ ([\d,]+)/)];
    const [kd, ke] = percents(q) as [number, number];
    return (100 * e) / (((e - (d * kd) / 100) / ke) * 100 + d);
  },
});

// ---------------------------------------------------------------- c3: net operating income approach

const byOperatingIncome = figureTemplate({
  id: 'F29.value-of-equity-by-the-operating-income-approach',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [k0, kd] = [rng.int(10, 15), rng.int(7, 9)];
    const v = rng.step(40, 200, 10) * L;
    const debt = rng.step(10, 100, 5) * L;
    if (debt > 0.7 * v || debt < 0.15 * v) return null;
    const ebit = (v * k0) / 100;
    const interest = (debt * kd) / 100;
    return {
      text: `${pickCompany(rng)} has a profit before interest and tax of ${rupees(ebit)} and a loan of ${rupees(debt)} at ${kd}%. Its overall cost of capital is ${k0}%. What are its equity shares worth in all, by the net operating income approach?`,
      conventions: [NO_TAX, FOREVER],
      hints: ['In this approach the company is valued as a whole first.'],
      working: [
        { title: 'Value of the company', text: `${rupees(ebit)} ÷ ${k0}% = ${rupees(v)}` },
        { title: 'Value of equity', text: `${rupees(v)} − ${rupees(debt)} = ${rupees(v - debt)}` },
      ],
      explanation: `The company is worth ${rupees(v)}, whatever its mix of funds. Lenders hold ${rupees(debt)} of it, and the shareholders hold the rest, ${rupees(v - debt)}.`,
      answer: v - debt,
      errors: [
        err(((ebit - interest) * 100) / k0, 'Put a value on the profit after interest at the overall rate.', 'The overall rate is for the profit of lenders and shareholders together. Value the whole, and then take off the debt.', true),
        err(v, 'Gave the value of the whole company.', 'A part of it belongs to the lenders.'),
        err(v - interest, 'Took off the interest for a year.', 'Take off the whole debt from the value, and not one year’s interest.'),
        err(v - (debt * k0) / kd, 'Valued the interest at the overall rate.', 'The loan is worth its amount, as it pays the going rate.'),
      ],
    };
  },
  check: (q) => (grab(q, /tax of ₹ ([\d,]+)/) * 100) / (percents(q)[1] as number) - grab(q, /loan of ₹ ([\d,]+)/),
});

const equityCostByNoi = figureTemplate({
  id: 'F29.cost-of-equity-by-the-operating-income-approach',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const [k0, kd] = [rng.int(10, 15), rng.int(7, 9)];
    const v = rng.step(40, 200, 10) * L;
    const debt = rng.step(10, 100, 5) * L;
    if (debt > 0.65 * v || debt < 0.15 * v || k0 - kd < 2) return null;
    const ebit = (v * k0) / 100;
    const interest = (debt * kd) / 100;
    const equity = v - debt;
    const answer = ((ebit - interest) * 100) / equity;
    return {
      text: `By the net operating income approach, what is the cost of equity of ${pickCompany(rng)}? Its profit before interest and tax is ${rupees(ebit)}, its loan is ${rupees(debt)} at ${kd}%, and its overall cost of capital is ${k0}%.`,
      conventions: [NO_TAX, FOREVER, TWO_PLACES],
      hints: ['What do the shareholders get in a year, and what are their shares worth?'],
      working: [
        { title: 'Value of the company', text: `${rupees(ebit)} ÷ ${k0}% = ${rupees(v)}` },
        { title: 'Value of equity', text: `${rupees(v)} − ${rupees(debt)} = ${rupees(equity)}` },
        { title: 'Cost of equity', text: `(${rupees(ebit)} − ${rupees(interest)}) ÷ ${rupees(equity)} = ${pct(answer)}` },
      ],
      explanation: `Shareholders get ${rupees(ebit - interest)} on shares worth ${rupees(equity)}, which is ${pct(answer)}. This is more than the overall ${k0}%, because they bear the added risk of the loan.`,
      answer,
      errors: [
        err((ebit * 100) / equity, 'Left out the interest.', 'Lenders are paid before the shareholders.', true),
        err(((ebit - interest) * 100) / v, 'Set the net income against the whole company.', 'The shareholders own only what is left after the debt.'),
        err(k0 + (k0 - kd), 'Added the gap between the two rates once.', 'The gap must be multiplied by debt ÷ equity.'),
        err(k0 + ((k0 - kd) * debt) / v, 'Used debt ÷ value of the company.', 'The gap is multiplied by debt ÷ equity.'),
      ],
    };
  },
  check: (q) => {
    const [e, d] = [grab(q, /tax is ₹ ([\d,]+)/), grab(q, /loan is ₹ ([\d,]+)/)];
    const [kd, k0] = percents(q) as [number, number];
    return (100 * (e - (d * kd) / 100)) / ((e * 100) / k0 - d);
  },
});

// ---------------------------------------------------------------- c4: traditional view

const rowsOf = (q: Pick<McqQuestion, 'prompt'>) => q.prompt.tables?.[0]?.rows ?? [];
const SHARES = [0, 20, 40, 60] as const;
const traditional = computedTextTemplate({
  id: 'F29.best-mix-by-the-traditional-view',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [ke, kd] = [rng.int(13, 16), rng.pick([7, 7.5, 8, 8.5])];
    const equity = [ke, ke + rng.pick([0, 0.5, 1]), 0, 0];
    equity[2] = at(equity, 1) + rng.pick([1, 2, 3, 4, 5]);
    equity[3] = at(equity, 2) + rng.pick([2, 4, 6, 8]);
    const debt = [kd, kd, kd + rng.pick([0, 0.5, 1]), 0];
    debt[3] = at(debt, 2) + rng.pick([1, 2, 3]);
    const overall = SHARES.map((d, i) => (d * at(debt, i) + (100 - d) * at(equity, i)) / 100);
    const best = overall.indexOf(Math.min(...overall));
    const sorted = [...overall].sort((a, b) => a - b);
    if (at(sorted, 1) - at(sorted, 0) < 0.15) return null;
    // The view speaks of a saucer: some debt helps, and once the overall cost has begun to rise it does not fall again.
    if (best === 0 || overall.some((k, i) => i > 0 && (i <= best ? k >= at(overall, i - 1) : k <= at(overall, i - 1)))) return null;
    const name = (d: number) => (d === 0 ? 'No debt at all' : `${d}% debt`);
    const why = (i: number) => `The overall cost there is ${pct(at(overall, i))}, against ${pct(at(overall, best))} at the best mix.`;
    const nearest = [0, 1, 2, 3].filter((i) => i !== best).sort((a, b) => at(overall, a) - at(overall, b))[0] as number;
    return {
      text: `${pickCompany(rng)} has worked out what its lenders and shareholders would ask for at four mixes of funds. By the traditional view, which of these mixes gives the highest value?`,
      tables: [{ head: ['Debt as a part of all funds', 'Cost of debt', 'Cost of equity'], rows: SHARES.map((d, i) => [`${d}%`, d === 0 ? '—' : pct(at(debt, i)), pct(at(equity, i))]) }],
      conventions: [NO_TAX, 'The shares of debt are at market values, and the yearly profit is the same at every mix.'],
      hints: ['With the same profit, value is highest where the overall cost is lowest.'],
      working: SHARES.map((d, i) => ({ title: `${d}% debt`, text: d === 0 ? `${pct(at(equity, i))}, the cost of equity` : `${d}% × ${pct(at(debt, i))} + ${100 - d}% × ${pct(at(equity, i))} = ${pct(at(overall, i))}` })),
      explanation: `The overall cost is lowest at ${best === 0 ? 'no debt' : `${at(SHARES, best)}% debt`}, at ${pct(at(overall, best))}. The same profit is worth most there.`,
      correct: name(at(SHARES, best)),
      errors: [0, 1, 2, 3]
        .filter((i) => i !== best)
        .map((i) => err(name(at(SHARES, i)), i === 3 ? 'Took the most of the cheaper source.' : i === 0 ? 'Looked at the cost of equity only.' : 'Did not weigh the two costs.', why(i), i === nearest ? true : undefined)),
    };
  },
  check: (q) => {
    const list = rowsOf(q).map(([d, kd, ke]) => {
      const x = readNumber(d) / 100;
      return { d, k: (x === 0 ? 0 : x * readNumber(kd)) + (1 - x) * readNumber(ke) };
    });
    const best = list.reduce((a, b) => (b.k < a.k ? b : a));
    return best.d === '0%' ? 'No debt at all' : `${best.d} debt`;
  },
});

// ---------------------------------------------------------------- c5: Modigliani and Miller without tax

const MIXES = [[20, 80], [25, 75], [30, 70], [40, 60], [50, 50], [60, 40]] as const;
const equityCostMm = figureTemplate({
  id: 'F29.cost-of-equity-by-modigliani-and-miller',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const [k0, kd] = [rng.int(11, 16), rng.int(7, 9)];
    const [d, e] = rng.pick(MIXES);
    if (k0 - kd < 3) return null;
    const answer = leveredEquityCost(k0, kd, d, e);
    return {
      text: `A company without debt has a cost of equity of ${k0}%. ${pickCompany(rng)} is in the same trade and has the same business risk, but ${d}% of its value is debt, at ${kd}%. By Modigliani and Miller, what is its cost of equity?`,
      conventions: [NO_TAX, 'Both sources are measured at market values.', TWO_PLACES],
      hints: ['The overall cost is the same for both companies. What must equity cost to make up for the cheap debt?'],
      working: [
        { title: 'Overall cost', text: `${k0}%, as for the company without debt` },
        { title: 'Extra for the risk of debt', text: `(${k0}% − ${kd}%) × ${d} ÷ ${e} = ${pct(((k0 - kd) * d) / e)}` },
        { title: 'Cost of equity', text: `${k0}% + ${pct(((k0 - kd) * d) / e)} = ${pct(answer)}` },
      ],
      explanation: `It is ${pct(answer)}. Check: ${d}% × ${kd}% + ${e}% × ${pct(answer)} = ${k0}%.`,
      answer,
      errors: [
        err(k0 + ((k0 - kd) * d) / 100, 'Used debt ÷ total value.', `The premium is worked on debt ÷ equity, which is ${d} ÷ ${e}.`, true),
        err(k0 + (k0 * d) / e, 'Left the cost of debt out of the gap.', 'The premium rests on overall cost less cost of debt.'),
        err(k0, 'Took the overall cost for the cost of equity.', 'Shareholders of a company with debt bear more risk, so they ask for more.'),
        err(((100 - d) * k0 + d * kd) / 100, 'Averaged the two rates.', 'That treats equity as if it did not react to debt.'),
      ],
    };
  },
  check: (q) => {
    const [k0, d, kd] = percents(q) as [number, number, number];
    return (k0 - (d / 100) * kd) / (1 - d / 100);
  },
});

// ---------------------------------------------------------------- c6: arbitrage

interface Pair {
  ebit: number;
  debt: number;
  kd: number;
  equity: number;
  plain: number;
  part: number;
}
/** Two companies with the same profit: one with debt and one without, which are not worth the same. */
function pair(rng: Rng, dearer: 'debt' | 'plain'): Pair | null {
  const [kd, k] = [rng.int(7, 9), rng.int(11, 16)];
  const plain = rng.step(60, 200, 5) * L;
  const debt = rng.step(20, 80, 10) * L;
  const ebit = (plain * k) / 100;
  const gap = Math.round((plain * rng.pick([0.05, 0.08, 0.1, 0.12, 0.15])) / L) * L;
  const equity = plain - debt + (dearer === 'debt' ? gap : -gap);
  const ke = ((ebit - (debt * kd) / 100) * 100) / equity;
  if (debt > 0.6 * plain || ke < kd + 1 || ke > 30) return null;
  return { ebit, debt, kd, equity, plain, part: rng.pick([1, 2, 5, 10]) };
}
const table = (p: Pair, a: string, b: string) => [
  {
    head: ['Particulars', a, b],
    rows: [
      ['Profit before interest', rupees(p.ebit), rupees(p.ebit)],
      [`Debt at ${p.kd}%`, rupees(p.debt), 'Nil'],
      ['Market value of all the shares', rupees(p.equity), rupees(p.plain)],
    ],
  },
];
const HOME = 'The investor can borrow and lend at the same rate as the company. There are no taxes and no dealing costs, and all profit is paid out.';
const readPair = (q: Pick<McqQuestion, 'prompt'>) => {
  const r = rowsOf(q);
  const c = (i: number, j: number) => readNumber(r[i]?.[j]);
  return { ebit: c(0, 1), debt: c(1, 1), kd: Number(/at (\d+)%/.exec(r[1]?.[0] ?? '')?.[1]) / 100, equity: c(2, 1), plain: c(2, 2) };
};

const cashFreed = figureTemplate({
  id: 'F29.cash-freed-by-arbitrage',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pair(rng, 'debt');
    const names = two(rng);
    if (p === null || names === null) return null;
    const [a, b] = names;
    const x = p.part / 100;
    const [sale, loan, cost] = [x * p.equity, x * p.debt, x * p.plain];
    const answer = sale + loan - cost;
    return {
      text: `${a} and ${b} have the same business risk and the same profit, but only ${a} has debt. An investor owns ${p.part}% of the shares of ${a}. The investor sells them, borrows ${p.part}% of the debt of ${a} in person, and buys ${p.part}% of the shares of ${b}. The yearly income stays the same. How much cash is left over?`,
      tables: table(p, a, b),
      conventions: [HOME],
      hints: ['Money in: the sale and the loan. Money out: the new shares.'],
      working: [
        { title: 'Money in', text: `Sale ${rupees(sale)} + loan ${rupees(loan)} = ${rupees(sale + loan)}` },
        { title: 'Money out', text: `${p.part}% × ${rupees(p.plain)} = ${rupees(cost)}` },
        { title: 'Income before', text: `${p.part}% × (${rupees(p.ebit)} − ${rupees((p.debt * p.kd) / 100)}) = ${rupees(x * (p.ebit - (p.debt * p.kd) / 100))}` },
        { title: 'Income after', text: `${p.part}% × ${rupees(p.ebit)} − ${rupees((loan * p.kd) / 100)} of interest = the same` },
        { title: 'Cash left', text: `${rupees(sale + loan)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The investor has the same income and the same risk, and ${rupees(answer)} in hand. Others will do the same, so shares of ${a} fall and those of ${b} rise until the two companies are worth the same.`,
      answer,
      errors: [
        err(p.equity + p.debt - p.plain, 'Gave the gap between the two companies.', `The investor deals in ${p.part}% of it only.`, true),
        err(Math.abs(sale - cost), 'Left out the personal loan.', 'Without the loan, the investor would not carry the same risk as before.'),
        err((loan * p.kd) / 100, 'Gave the interest on the personal loan.', 'It is paid out of the higher income from the new shares.'),
        err(x * p.ebit - (x * (p.ebit - (p.debt * p.kd) / 100)) + answer, 'Added a year’s interest to the cash.', 'The interest is paid to the lender each year.'),
      ],
    };
  },
  check: (q) => {
    const p = readPair(q);
    return ((percents(q)[0] as number) / 100) * (p.equity + p.debt - p.plain);
  },
});

const moreIncome = figureTemplate({
  id: 'F29.added-income-from-arbitrage',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pair(rng, 'debt');
    const names = two(rng);
    if (p === null || names === null) return null;
    const [a, b] = names;
    const x = p.part / 100;
    const [sale, loan] = [x * p.equity, x * p.debt];
    const [before, own] = [x * (p.ebit - (p.debt * p.kd) / 100), (loan * p.kd) / 100];
    const earned = ((sale + loan) * p.ebit) / p.plain;
    const answer = earned - own - before;
    if (Math.abs(answer - Math.round(answer)) > 1e-6 || answer < 100) return null;
    const whole = Math.round(answer);
    return {
      text: `${a} and ${b} have the same business risk and the same profit, but only ${a} has debt. An investor owns ${p.part}% of the shares of ${a}. The investor sells them, borrows ${p.part}% of the debt of ${a} in person, and puts all this money into shares of ${b}. By how much does the yearly income go up?`,
      tables: table(p, a, b),
      conventions: [HOME],
      hints: [`What part of ${b} can the investor buy with the sale money and the loan?`],
      working: [
        { title: 'Income before', text: `${p.part}% × (${rupees(p.ebit)} − ${rupees((p.debt * p.kd) / 100)}) = ${rupees(before)}` },
        { title: 'Money put into the new shares', text: `${rupees(sale)} + ${rupees(loan)} = ${rupees(sale + loan)}` },
        { title: 'Income from them', text: `${rupees(sale + loan)} ÷ ${rupees(p.plain)} × ${rupees(p.ebit)} = ${rupees(earned)}` },
        { title: 'After interest on the personal loan', text: `${rupees(earned)} − ${rupees(own)} = ${rupees(earned - own)}` },
        { title: 'Rise', text: `${rupees(earned - own)} − ${rupees(before)} = ${rupees(whole)}` },
      ],
      explanation: `The income goes from ${rupees(before)} to ${rupees(earned - own)}, with the same share of debt behind it. As long as this pays, investors move from ${a} to ${b}.`,
      answer: whole,
      errors: [
        err(earned - before, 'Left out the interest on the personal loan.', 'The investor has taken the place of the company as a borrower, and pays the interest.', true),
        err((sale * p.ebit) / p.plain - before, 'Put only the sale money into the new shares.', 'The loan is invested as well, to keep the same risk.'),
        err(earned - own, 'Gave the new income.', 'The question asks for the rise over the old income.'),
        err(earned - own - x * p.ebit, 'Took the old income before interest.', `Shareholders of ${a} get only what is left after its interest.`),
        err(sale + loan - x * p.plain, 'Gave the cash freed, and not the income.', 'Here all the money is invested, so the gain comes every year as income.'),
      ],
    };
  },
  check: (q) => {
    const p = readPair(q);
    const x = (percents(q)[0] as number) / 100;
    return ((x * (p.equity + p.debt)) / p.plain) * p.ebit - x * p.debt * p.kd - x * (p.ebit - p.debt * p.kd);
  },
});

const reverse = figureTemplate({
  id: 'F29.arbitrage-in-the-other-direction',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pair(rng, 'plain');
    const names = two(rng);
    if (p === null || names === null) return null;
    const [a, b] = names;
    const x = p.part / 100;
    const [sale, shares, lent] = [x * p.plain, x * p.equity, x * p.debt];
    return {
      text: `${a} and ${b} have the same business risk and the same profit, but only ${a} has debt. An investor owns ${p.part}% of the shares of ${b}. The investor sells them, and buys ${p.part}% of the shares and ${p.part}% of the debt of ${a}. The yearly income stays the same. How much cash is left over?`,
      tables: table(p, a, b),
      conventions: [HOME],
      hints: ['What does it cost to own the same slice of everything that the company with debt has issued?'],
      working: [
        { title: 'Money in', text: `${p.part}% × ${rupees(p.plain)} = ${rupees(sale)}` },
        { title: 'Money out', text: `Shares ${rupees(shares)} + debt ${rupees(lent)} = ${rupees(shares + lent)}` },
        { title: 'Income before and after', text: `${p.part}% × ${rupees(p.ebit)} in both cases: after the change, a part comes as interest and the rest as dividend` },
        { title: 'Cash left', text: `${rupees(sale)} − ${rupees(shares + lent)} = ${rupees(sale - shares - lent)}` },
      ],
      explanation: `The same income now costs ${rupees(sale - shares - lent)} less. Here the company without debt is the dearer one, so investors move the other way, and the values come together again.`,
      answer: sale - shares - lent,
      errors: [
        err(sale - shares, 'Left out the debt that has to be bought.', 'Shares alone would carry more risk and give less income than before.', true),
        err(p.plain - p.equity - p.debt, 'Gave the gap between the two companies.', `The investor deals in ${p.part}% of it only.`),
        err(Math.abs(sale - shares - lent - (lent * p.kd) / 100), 'Took a year’s interest off the cash.', 'The investor now receives interest. It is a part of the yearly income, which stays the same.'),
        err((lent * p.kd) / 100, 'Gave the interest on the debt bought.', 'It comes in every year. The cash is what remains of the sale.'),
        err(lent, 'Gave the sum put into debt.', 'It is money paid out. The cash left is what remains of the sale.'),
      ],
    };
  },
  check: (q) => {
    const p = readPair(q);
    return ((percents(q)[0] as number) / 100) * (p.plain - p.equity - p.debt);
  },
});

// ---------------------------------------------------------------- c7: Modigliani and Miller with tax

const withTax = figureTemplate({
  id: 'F29.value-with-debt-and-tax',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [k, kd] = [rng.int(10, 16), rng.int(7, 9)];
    const tax = rng.pick([20, 25, 30, 40]);
    const plain = rng.step(40, 200, 10) * L;
    const debt = rng.step(10, 100, 5) * L;
    const ebit = (plain * k) / (100 - tax);
    if (debt > 0.6 * plain || !Number.isInteger(ebit)) return null;
    const after = (plain * k) / 100;
    const answer = valueWithDebt(plain, debt, tax);
    return {
      text: `${pickCompany(rng)} has a yearly profit before interest and tax of ${rupees(ebit)}, and a loan of ${rupees(debt)} at ${kd}% that it will keep for ever. The company pays tax at ${tax}%. A company without debt and of the same business risk has a cost of equity of ${k}%. By Modigliani and Miller, what is the value of the company?`,
      conventions: ['Allow for tax on the company, and not for that of its investors.', FOREVER],
      hints: ['What would it be worth without debt? What does the saving of tax add?'],
      working: [
        { title: 'Value without debt', text: `${rupees(ebit)} × ${100 - tax}% ÷ ${k}% = ${rupees(after)} ÷ ${k}% = ${rupees(plain)}` },
        { title: 'Value of the tax saved', text: `${rupees(debt)} × ${tax}% = ${rupees((debt * tax) / 100)}` },
        { title: 'Value with debt', text: `${rupees(plain)} + ${rupees((debt * tax) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `Interest saves tax of ${rupees((debt * kd * tax) / 10_000)} a year for ever. At ${kd}% this is worth ${rupees((debt * tax) / 100)}, which is tax rate × debt. The company is worth ${rupees(answer)}.`,
      answer,
      errors: [
        err(plain + debt, 'Added the whole debt.', 'Only the tax that interest saves adds to value. The debt itself is a share of the value.', true),
        err(plain, 'Left out the tax saved.', 'With tax, interest is allowed and dividends are not, so debt adds value.'),
        err((ebit * 100) / k + (debt * tax) / 100, 'Valued the profit before tax.', 'Without debt, the shareholders get the profit after tax.'),
        err(plain + (debt * kd * tax) / 10_000, 'Added the tax saved in one year.', 'It is saved every year, for ever.'),
      ],
    };
  },
  check: (q) => {
    const [, tax, k] = percents(q) as [number, number, number];
    return ((grab(q, /tax of ₹ ([\d,]+)/) * (100 - tax)) / 100 / k) * 100 + (grab(q, /loan of ₹ ([\d,]+)/) * tax) / 100;
  },
});

const equityCostTaxed = figureTemplate({
  id: 'F29.cost-of-equity-with-debt-and-tax',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT_2,
  build(rng) {
    const [k, kd] = [rng.int(12, 17), rng.int(7, 9)];
    const [d, e] = rng.pick(MIXES);
    const tax = rng.pick([20, 25, 30, 40]);
    if (k - kd < 4) return null;
    const answer = leveredEquityCost(k, kd, d, e, tax);
    return {
      text: `A company without debt has a cost of equity of ${k}%. ${pickCompany(rng)} has the same business risk, but it is financed ${d}% by debt at ${kd}%, and the rest by equity. Tax is ${tax}%. By Modigliani and Miller, what is its cost of equity?`,
      conventions: ['The mix is at market values. Allow for tax on the company, and not for that of its investors.', TWO_PLACES],
      hints: ['The premium for debt is smaller here than without tax. Why?'],
      working: [
        { title: 'Premium without tax', text: `(${k}% − ${kd}%) × ${d} ÷ ${e} = ${pct(((k - kd) * d) / e)}` },
        { title: 'With tax', text: `× ${100 - tax}% = ${pct(answer - k)}` },
        { title: 'Cost of equity', text: `${k}% + ${pct(answer - k)} = ${pct(answer)}` },
      ],
      explanation: `It is ${pct(answer)}. The tax authority bears a part of the interest, so the shareholders bear less of the added risk than they would without tax.`,
      answer,
      errors: [
        err(leveredEquityCost(k, kd, d, e), 'Left out the tax.', 'Interest saves tax, and this lowers the premium for the risk of debt.', true),
        err(k + (((k - kd) * d) / 100) * (1 - tax / 100), 'Used debt ÷ all funds.', `The premium is worked on debt ÷ equity, which is ${d} ÷ ${e}.`),
        err(k + ((k - (kd * (100 - tax)) / 100) * d) / e, 'Took tax off the cost of debt inside the gap.', 'The gap is the all-equity cost less the interest rate. The tax factor goes on the whole premium.'),
        err(((k + ((k - kd) * d) / e) * (100 - tax)) / 100, 'Took tax off the whole cost of equity.', 'Dividends save no tax.'),
        err(k, 'Took the cost of equity of the company without debt.', 'Debt adds to the risk that shareholders bear.'),
      ],
    };
  },
  check: (q) => {
    const [k, d, kd, tax] = percents(q) as [number, number, number, number];
    return k + (k - kd) * (d / (100 - d)) * (1 - tax / 100);
  },
});

const overallTaxed = figureTemplate({
  id: 'F29.overall-cost-with-debt-and-tax',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT_2,
  build(rng) {
    const [k, kd] = [rng.int(12, 17), rng.int(7, 9)];
    const [d, e] = rng.pick(MIXES);
    const tax = rng.pick([20, 25, 30, 40]);
    const ke = leveredEquityCost(k, kd, d, e, tax);
    const answer = averageCost([{ amount: d, cost: (kd * (100 - tax)) / 100 }, { amount: e, cost: ke }]);
    return {
      text: `${pickCompany(rng)} would have a cost of capital of ${k}% if it had no debt. It plans to be financed ${d}% by debt at ${kd}%, and the rest by equity. Tax is ${tax}%. By Modigliani and Miller, what will be its weighted average cost of capital after tax?`,
      conventions: ['The mix is at market values. Allow for tax on the company, and not for that of its investors.', TWO_PLACES],
      hints: ['Find the cost of equity with this debt first, or go straight to the average: it falls by the part of value that is tax saved.'],
      working: [
        { title: 'Cost of equity', text: `${k}% + (${k}% − ${kd}%) × ${d} ÷ ${e} × ${100 - tax}% = ${pct(ke)}` },
        { title: 'Cost of debt after tax', text: `${kd}% × ${100 - tax}% = ${pct((kd * (100 - tax)) / 100)}` },
        { title: 'Average', text: `${d}% × ${pct((kd * (100 - tax)) / 100)} + ${e}% × ${pct(ke)} = ${pct(answer)}` },
        { title: 'Check', text: `${k}% × (1 − ${tax}% × ${d}%) = ${pct(answer)}` },
      ],
      explanation: `It falls from ${k}% to ${pct(answer)}. All of the fall comes from the tax that interest saves. Without tax the average would stay at ${k}%.`,
      answer,
      errors: [
        err((d * kd * (100 - tax)) / 10_000 + (e * k) / 100, 'Kept the cost of equity as it was without debt.', 'Shareholders ask for more when the company takes on debt.', true),
        err((d * kd + e * ke) / 100, 'Used the interest rate before tax.', 'The average is after tax, so the cost of debt must be too.'),
        err((k * (100 - tax)) / 100, 'Took tax off the whole cost of capital.', 'Only the interest saves tax.'),
        err((d * kd * (100 - tax)) / 10_000 + (e * leveredEquityCost(k, kd, d, e)) / 100, 'Worked out the cost of equity without tax.', 'With tax, the premium for debt is multiplied by (1 − tax rate).'),
      ],
    };
  },
  check: (q) => {
    const [k, d, , tax] = percents(q) as [number, number, number, number];
    return k * (1 - (tax / 100) * (d / 100));
  },
});

// ---------------------------------------------------------------- c8: trade-off and pecking order

const tradeOff = computedTextTemplate({
  id: 'F29.best-debt-by-the-trade-off',
  conceptId: 'c8',
  difficulty: 'medium',
  build(rng) {
    const step = rng.pick([10, 20, 25]);
    const levels = [1, 2, 3, 4].map((i) => i * step);
    const tax = rng.pick([20, 25, 30, 40]);
    const saved = levels.map((d) => (d * tax) / 100);
    const gain = (step * tax) / 100;
    const cost = [rng.pick([0, 0.2]), 0, 0, 0];
    const best = rng.int(0, 3);
    // Below the best level a step of debt costs less than the tax it saves; beyond it, more.
    for (let i = 1; i < 4; i += 1) cost[i] = Math.round((at(cost, i - 1) + gain * (i <= best ? at([0.2, 0.45, 0.7], i - 1) : at([1.4, 1.9, 2.5], i - best - 1))) * 10) / 10;
    const net = levels.map((_, i) => at(saved, i) - at(cost, i));
    if ([0, 1, 2, 3].some((i) => i !== best && at(net, best) - at(net, i) < 0.15)) return null;
    const near = [0, 1, 2, 3].filter((i) => i !== best).sort((a, b) => at(net, b) - at(net, a))[0] as number;
    const crore = (n: number) => `₹ ${Math.round(n * 100) / 100} crore`;
    return {
      text: `${pickCompany(rng)} pays tax at ${tax}%. It has estimated the present value of the costs of financial distress at four levels of permanent debt. By the trade-off theory, which of these four levels is best?`,
      tables: [{ head: ['Debt', 'Present value of distress costs'], rows: levels.map((d, i) => [crore(d), at(cost, i) === 0 ? 'Nil' : crore(at(cost, i))]) }],
      conventions: ['The present value of the tax saved is tax rate × debt.'],
      hints: ['For each level, set what is gained against what is risked.'],
      working: levels.map((d, i) => ({ title: `Debt of ${crore(d)}`, text: `Tax saved ${crore(at(saved, i))} − distress costs ${at(cost, i) === 0 ? 'nil' : crore(at(cost, i))} = ${at(net, i) < 0 ? '−' : ''}${crore(Math.abs(at(net, i)))}` })),
      explanation: `The gain over having no debt is greatest at ${crore(at(levels, best))}. ${best === 0 ? 'Every further step of debt adds more in distress costs than it saves in tax.' : best === 3 ? 'At each step up to this level, more debt saves more tax than it adds in distress costs.' : 'Up to this level more debt saves more tax than it adds in distress costs, and beyond it the reverse is true.'}`,
      correct: crore(at(levels, best)),
      errors: [0, 1, 2, 3]
        .filter((i) => i !== best)
        .map((i) => err(crore(at(levels, i)), i === 3 ? 'Went for the largest saving of tax.' : i === 0 ? 'Went for the smallest cost of distress.' : i > best ? 'Went one step too far.' : 'Stopped too early.', `The net gain there is ${at(net, i) < 0 ? '−' : ''}${crore(Math.abs(at(net, i)))}, against ${crore(at(net, best))} at the best level.`, i === near ? true : undefined)),
    };
  },
  check: (q) => {
    const t = (percents(q)[0] as number) / 100;
    const list = rowsOf(q).map(([d, c]) => ({ d: d as string, net: readNumber(d) * t - (c === 'Nil' ? 0 : readNumber(c)) }));
    return list.reduce((a, b) => (b.net > a.net ? b : a)).d;
  },
});

const pecking = figureTemplate({
  id: 'F29.new-shares-by-the-pecking-order',
  conceptId: 'c8',
  difficulty: 'easy',
  format: { dp: 0, text: (n) => `₹ ${n} crore`, roundingNote: '' },
  build(rng) {
    const profit = rng.int(20, 60);
    const payout = Math.round(profit * rng.pick([0.2, 0.3, 0.4, 0.5]));
    const safe = rng.int(15, 60);
    const answer = rng.int(8, 45);
    const need = profit - payout + safe + answer;
    if (answer === profit - payout + safe) return null;
    const c = (n: number) => `₹ ${n} crore`;
    return {
      text: `${pickCompany(rng)} needs ${c(need)} for new projects. Its profit after tax is ${c(profit)}, and it will pay a dividend of ${c(payout)}. It can borrow up to ${c(safe)} without strain. If it follows the pecking order, what sum will it raise by new shares?`,
      conventions: ['It has no spare cash other than the profit it keeps.'],
      hints: ['Which source is used first, which second, and which last?'],
      working: [
        { title: 'Kept profit first', text: `${c(profit)} − ${c(payout)} = ${c(profit - payout)}` },
        { title: 'Then debt', text: c(safe) },
        { title: 'New shares last', text: `${c(need)} − ${c(profit - payout)} − ${c(safe)} = ${c(answer)}` },
      ],
      explanation: `Kept profit and debt give ${c(profit - payout + safe)}. The remaining ${c(answer)} has to come from new shares, which investors tend to see as a sign that the shares are dear.`,
      answer,
      errors: [
        err(need - (profit - payout), 'Left out the debt.', 'By the pecking order, debt comes before new shares.', true),
        err(need - safe, 'Left out the profit that is kept.', 'Kept profit is used before anything is raised outside.'),
        err(need - profit - safe, 'Used the dividend for the projects as well.', `The company has decided to pay ${c(payout)} to its shareholders.`),
        err(safe, 'Gave the sum borrowed.', 'The question asks for what is still missing after the loan.'),
      ],
    };
  },
  check: (q) => {
    const c = (re: RegExp) => grab(q, re);
    return c(/needs ₹ (\d+)/) - (c(/tax is ₹ (\d+)/) - c(/dividend of ₹ (\d+)/)) - c(/up to ₹ (\d+)/);
  },
});

export const figureTemplates: Template[] = [
  byNetIncome, byOperatingIncome, pecking, overallByNetIncome, equityCostByNoi, equityCostMm, reverse, withTax, tradeOff, traditional, cashFreed, moreIncome, equityCostTaxed, overallTaxed,
].map((t) => twoMarks(t));
