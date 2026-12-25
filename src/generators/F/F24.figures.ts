/**
 * F24 figure templates: investment in debtors at total or variable cost, changes of credit policy, cash discounts and
 * collection effort, factoring, ageing, and the cost of a supplier's discount that is not taken.
 * Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { discountMissed, held } from '@/engine/finance/workingCapital';
import { roundTo } from '@/engine/math/money';
import type { Template } from '../api';
import { DAYS, PERCENT_1, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, note, percents, pickCompany, price, rupees, twoMarks, val, whole } from './F23.shared';

const Y360 = 'Take a year of 360 days.';
const L = 1_00_000;
const cellAt = (q: McqQuestion, row: number, col: number) => Number(/\d[\d,]*(\.\d+)?/.exec(q.prompt.tables?.[0]?.rows[row]?.[col] ?? '')?.[0].replace(/,/g, ''));
/** A percent of an amount. */
const of = (pct: number, x: number) => (x * pct) / 100;
/** A wrong figure that would not be positive is dropped. */
const pos = (x: number) => (x > 0 ? x : NaN);

// ---------------------------------------------------------------- c3: money tied up in debtors

const invested = figureTemplate({
  id: 'F24.money-tied-up-in-debtors',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const sales = rng.step(18, 90, 6) * L;
    const [vc, fc] = [rng.pick([60, 65, 70]), rng.pick([10, 15, 20])];
    const days = rng.pick([30, 45, 60, 75]);
    const basis = rng.pick(['variable', 'total'] as const);
    const pct = basis === 'variable' ? vc : vc + fc;
    const answer = held(of(pct, sales), days, 360);
    if (!whole(answer)) return null;
    return {
      text: `${f} sells goods worth ${rupees(sales)} a year, all on credit of ${days} days. Variable cost is ${vc}% of sales and fixed cost comes to ${fc}% of sales. How much of its money is invested in debtors?`,
      conventions: [Y360, `The investment in debtors is measured at ${basis} cost.`],
      hints: [`What did the goods in the unpaid bills cost, counting ${basis === 'variable' ? 'only the costs that move with sales' : 'all costs'}?`],
      working: [
        { title: 'Cost of the year’s sales', text: `${rupees(sales)} × ${basis === 'variable' ? `${vc}%` : `(${vc}% + ${fc}%)`} = ${rupees(of(pct, sales))}` },
        { title: 'Invested in debtors', text: `${rupees(of(pct, sales))} × ${days} ÷ 360 = ${rupees(answer)}` },
      ],
      explanation: `Customers owe ${rupees(held(sales, days, 360))}, but at ${basis} cost the company has put ${rupees(answer)} into those sales.`,
      answer,
      errors: [
        err(held(sales, days, 360), 'Took the debtors at the selling price.', 'The company has not spent its own profit. The question asks for the investment at cost.', true),
        err(held(of(basis === 'variable' ? vc + fc : vc, sales), days, 360), basis === 'variable' ? 'Used the total cost.' : 'Used the variable cost only.', `The question measures the investment at ${basis} cost.`),
        err(held(of(100 - pct, sales), days, 360), 'Took the profit part of the debts.', 'That is the part which needs no money.'),
        err(held(of(pct, sales), days, 300), 'Took a year of 300 days.', 'The question gives a year of 360 days.'),
      ],
    };
  },
  check: (q) => {
    const [v, f] = percents(q) as [number, number];
    return held(of(note(q, /at total cost/) ? v + f : v, amounts(q)[0]!), grab(q, /credit of (\d+)/), 360);
  },
});

const fundsCost = figureTemplate({
  id: 'F24.yearly-cost-of-funds-in-debtors',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const sales = rng.step(24, 96, 12) * L;
    const pct = rng.pick([70, 75, 80, 85]);
    const [d0, d1] = rng.pick([[30, 45], [30, 60], [45, 60], [60, 45], [60, 30], [45, 75]] as const);
    const k = rng.pick([12, 15, 18, 20]);
    const up = d1 > d0;
    const gap = Math.abs(d1 - d0);
    const answer = of(k, held(of(pct, sales), gap, 360));
    if (!whole(answer)) return null;
    return {
      text: `${f} sells ${rupees(sales)} a year on credit. Total cost is ${pct}% of sales. Customers now pay after ${d0} days, and a new policy would make that ${d1} days, with no change in sales. The company expects ${k}% a year before tax on its money. By how much would the yearly cost of funds in debtors ${up ? 'rise' : 'fall'}?`,
      conventions: [Y360, 'The investment in debtors is measured at total cost.'],
      hints: ['How much more or less money is tied up, and what does that sum have to earn in a year?'],
      working: [
        { title: 'Change in days', text: `${Math.max(d0, d1)} − ${Math.min(d0, d1)} = ${gap} days` },
        { title: 'Change in the investment', text: `${rupees(sales)} × ${pct}% × ${gap} ÷ 360 = ${rupees(held(of(pct, sales), gap, 360))}` },
        { title: 'Cost of funds for a year', text: `${rupees(held(of(pct, sales), gap, 360))} × ${k}% = ${rupees(answer)}` },
      ],
      explanation: `The investment is there all the year round, so it is charged at ${k}% for a full year.`,
      answer,
      errors: [
        err(of(k, held(sales, gap, 360)), 'Took the change in debtors at the selling price.', 'The investment is measured at total cost.', true),
        err(of(k, held(of(pct, sales), d1, 360)), 'Charged the whole investment under the new policy.', 'The question asks for the change only.'),
        err((of(k, held(of(pct, sales), gap, 360)) * gap) / 30, 'Charged the change for some months and not for a year.', 'As old bills are paid, new ones take their place, so the money stays out.'),
        err(held(of(pct, sales), gap, 360), 'Stopped at the change in the investment.', 'The question asks what that money costs in a year.'),
        err(of(k, held(of(100 - pct, sales), gap, 360)), 'Took the profit part of the debts.', 'The investment is the cost of the goods sold.'),
      ],
    };
  },
  check: (q) => {
    const [p, k] = percents(q) as [number, number];
    return (amounts(q)[0]! * p * k * Math.abs(grab(q, /pay after (\d+)/) - grab(q, /that (\d+) days/))) / 3_600_000;
  },
});

const extraInvestment = figureTemplate({
  id: 'F24.extra-investment-from-longer-credit',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const s0 = rng.step(24, 72, 12) * L;
    const s1 = s0 + rng.step(6, 18, 6) * L;
    const v = rng.pick([60, 65, 70, 75]);
    const fixed = rng.step(3, 9, 1.5) * L;
    const [d0, d1] = rng.pick([[30, 45], [30, 60], [45, 60], [20, 40]] as const);
    const [c0, c1] = [of(v, s0) + fixed, of(v, s1) + fixed];
    const [i0, i1] = [held(c0, d0, 360), held(c1, d1, 360)];
    const answer = i1 - i0;
    if (!whole(i0, i1)) return null;
    return {
      text: `${f} gives ${d0} days’ credit and sells ${rupees(s0)} a year. With ${d1} days for all customers, sales would be ${rupees(s1)}. Variable cost is ${v}% of sales, and fixed costs stay at ${rupees(fixed)} a year. How much more money would be invested in debtors?`,
      conventions: [Y360, 'All sales are on credit. The investment in debtors is measured at total cost, with fixed costs in it.'],
      hints: ['Work out total cost under each policy first.', 'Do old customers also take longer to pay?'],
      working: [
        { title: 'Total cost now', text: `${rupees(s0)} × ${v}% + ${rupees(fixed)} = ${rupees(c0)}` },
        { title: 'Total cost then', text: `${rupees(s1)} × ${v}% + ${rupees(fixed)} = ${rupees(c1)}` },
        { title: 'Invested now', text: `${rupees(c0)} × ${d0} ÷ 360 = ${rupees(i0)}` },
        { title: 'Invested then', text: `${rupees(c1)} × ${d1} ÷ 360 = ${rupees(i1)}` },
        { title: 'Increase', text: `${rupees(i1)} − ${rupees(i0)} = ${rupees(answer)}` },
      ],
      explanation: 'Longer credit ties up money twice: new customers owe money, and old customers take longer to pay.',
      answer,
      errors: [
        err(held(c1 - c0, d1, 360), 'Counted the new sales only.', `Old customers will take ${d1} days too, not ${d0}.`, true),
        err(held(s1, d1, 360) - held(s0, d0, 360), 'Took the debtors at the selling price.', 'The investment is measured at total cost.'),
        err(held(of(v, s1), d1, 360) - held(of(v, s0), d0, 360), 'Left out the fixed costs.', 'The question counts them in the investment.'),
        err(i1, 'Gave the whole investment under the new policy.', 'The question asks for the increase.'),
        err(held(c0, d1 - d0, 360), 'Counted the old sales only.', 'The new sales are on credit too.'),
      ],
    };
  },
  check: (q) => {
    const [s0, s1, f] = amounts(q) as [number, number, number];
    const v = percents(q)[0]! / 100;
    return ((s1 * v + f) * grab(q, /With (\d+) days/) - (s0 * v + f) * grab(q, /gives (\d+) days/)) / 360;
  },
});

// ---------------------------------------------------------------- c4: judging a change

const longerCredit = figureTemplate({
  id: 'F24.gain-from-longer-credit',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const s0 = rng.step(30, 90, 10) * L;
    const s1 = s0 + rng.step(6, 18, 2) * L;
    const v = rng.pick([60, 65, 70, 75]);
    const [d0, d1] = rng.pick([[30, 45], [30, 60], [45, 60]] as const);
    const [b0, b1] = rng.pick([[1, 2], [2, 3], [1, 1.5], [1, 3]] as const);
    const k = rng.pick([15, 18, 20]);
    const contribution = of(100 - v, s1 - s0);
    const bad = of(b1, s1) - of(b0, s0);
    const money = held(of(v, s1), d1, 360) - held(of(v, s0), d0, 360);
    const cost = of(k, money);
    const answer = contribution - bad - cost;
    if (!whole(contribution, bad, money, cost, answer) || answer < 30_000) return null;
    return {
      text: `${f} is thinking of giving more credit. The table shows both policies. Variable cost is ${v}% of sales, fixed costs do not change, and the company expects ${k}% a year before tax on money put into debtors. By how much would the change raise its yearly profit, after the cost of funds?`,
      tables: [table(['Policy', 'Sales a year', 'Credit period', 'Bad debts, share of sales'], [['Present', rupees(s0), `${d0} days`, `${b0}%`], ['Proposed', rupees(s1), `${d1} days`, `${b1}%`]])],
      conventions: [Y360, 'All sales are on credit. The investment in debtors is measured at variable cost.'],
      hints: ['Set the extra contribution against the extra bad debts and the extra cost of funds.', 'Compare whole policies: old customers change their behaviour too.'],
      working: [
        { title: 'Extra contribution', text: `${rupees(s1 - s0)} × ${100 - v}% = ${rupees(contribution)}` },
        { title: 'Extra bad debts', text: `${rupees(of(b1, s1))} − ${rupees(of(b0, s0))} = ${rupees(bad)}` },
        { title: 'Extra investment', text: `${rupees(held(of(v, s1), d1, 360))} − ${rupees(held(of(v, s0), d0, 360))} = ${rupees(money)}` },
        { title: 'Cost of funds', text: `${rupees(money)} × ${k}% = ${rupees(cost)}` },
        { title: 'Gain', text: `${rupees(contribution)} − ${rupees(bad)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: 'The new policy is worth having, as the extra contribution pays for the extra bad debts and for the money tied up, and something is left.',
      answer,
      errors: [
        err(contribution - of(b1, s1 - s0) - cost, 'Took extra bad debts on the new sales only.', 'The higher rate of loss falls on all sales under the new policy.', true),
        err(contribution - bad, 'Left out the cost of the money tied up.', 'More credit needs more funds, and they have a cost.'),
        err(contribution - bad - money, 'Took off the investment itself.', 'The investment comes back. Only its yearly cost counts.'),
        err(pos(contribution - bad - of(k, held(of(v, s1), d1, 360))), 'Charged funds on the whole new investment.', 'Part of it is there under the present policy already.'),
        err(pos(contribution - bad - of(k, held(s1, d1, 360) - held(s0, d0, 360))), 'Took the extra debtors at the selling price.', 'The investment is measured at variable cost.'),
        err(contribution - cost, 'Left out the bad debts.', 'Longer credit brings more of them here.'),
      ],
    };
  },
  check: (q) => {
    const [v, k] = percents(q) as [number, number];
    const cost = (i: number) => {
      const s = cellAt(q, i, 1);
      return of(100 - v, s) - of(cellAt(q, i, 3), s) - of(k, held(of(v, s), cellAt(q, i, 2), 360));
    };
    return cost(1) - cost(0);
  },
});

const extraReturn = figureTemplate({
  id: 'F24.return-on-extra-investment',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const s0 = rng.step(36, 90, 6) * L;
    const s1 = s0 + rng.step(6, 18, 3) * L;
    const v = rng.pick([70, 75, 80]);
    const [d0, d1] = rng.pick([[30, 45], [30, 60], [45, 60]] as const);
    const bad = rng.step(10, 80, 5) * 1000;
    const k = rng.pick([15, 18, 20]);
    const contribution = of(100 - v, s1 - s0);
    const extra = contribution - bad;
    const [now, then] = [held(of(v, s0), d0, 360), held(of(v, s1), d1, 360)];
    const answer = (extra / (then - now)) * 100;
    if (!whole(contribution, now, then) || extra <= 0 || answer < 8 || answer > 90 || Math.abs(answer - k) < 2) return null;
    return {
      text: `${f} now sells ${rupees(s0)} a year on credit of ${d0} days. With ${d1} days for all customers it expects sales of ${rupees(s1)} and extra bad debts of ${rupees(bad)} a year. Variable cost is ${v}% of sales, and fixed costs do not change. What yearly return, before tax, would the extra money in debtors earn?`,
      conventions: [Y360, 'The investment in debtors is measured at variable cost. The return is the extra profit, before any charge for funds, as a percentage of the extra investment.'],
      hints: ['Find the extra profit and the extra investment, and then divide.'],
      working: [
        { title: 'Extra profit', text: `${rupees(s1 - s0)} × ${100 - v}% − ${rupees(bad)} = ${rupees(extra)}` },
        { title: 'Extra investment', text: `${rupees(then)} − ${rupees(now)} = ${rupees(then - now)}` },
        { title: 'Return', text: `${rupees(extra)} ÷ ${rupees(then - now)} = ${PERCENT_1.text(answer)}` },
      ],
      explanation: `If the company wants ${k}% on its money, it should ${answer > k ? 'accept' : 'refuse'} the longer period, as the extra money would earn ${PERCENT_1.text(answer)}. This test and the net gain after the cost of funds lead to the same decision.`,
      answer,
      errors: [
        err((extra / held(of(v, s1 - s0), d1, 360)) * 100, 'Counted only the debts from the new sales.', `Old customers will take ${d1} days too.`, true),
        err((contribution / (then - now)) * 100, 'Left out the extra bad debts.', 'They cut the profit that the longer credit brings.'),
        err((extra / then) * 100, 'Divided by the whole investment under the new policy.', 'Part of it is there under the present policy already.'),
        err((extra / (held(s1, d1, 360) - held(s0, d0, 360))) * 100, 'Took the extra debtors at the selling price.', 'The investment is measured at variable cost.'),
      ],
    };
  },
  check: (q) => {
    const [s0, s1, bad] = amounts(q) as [number, number, number];
    const v = percents(q)[0]!;
    const money = (s1 * grab(q, /With (\d+)/) - s0 * grab(q, /credit of (\d+)/)) / 360;
    return ((of(100 - v, s1 - s0) - bad) / of(v, money)) * 100;
  },
});

const gainText = (x: number) => (x > 0 ? `Accept: a net gain of ${rupees(x)}` : `Refuse: a net loss of ${rupees(-x)}`);
const riskClass = computedTextTemplate({
  id: 'F24.new-class-of-customers',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const f = pickCompany(rng);
    const sales = rng.step(6, 30, 3) * L;
    const v = rng.pick([75, 80, 85]);
    const bad = rng.pick([4, 5, 6, 8, 10, 12]);
    const collect = rng.pick([1, 2, 3, 5, 6]);
    const days = rng.pick([60, 90, 120]);
    const k = rng.pick([18, 20, 24]);
    const [c, b, m, i] = [of(100 - v, sales), of(bad, sales), of(collect, sales), of(k, held(of(v, sales), days, 360))];
    const answer = c - b - m - i;
    if (!whole(c, b, m, i) || Math.abs(answer) < 0.01 * sales) return null;
    return {
      text: `${f} has refused credit to a class of small shops because of their risk. If it accepted them, they would buy goods worth ${rupees(sales)} a year. It expects to lose ${bad}% of these sales as bad debts and to spend ${collect}% on collection. The shops would pay after ${days} days. Variable cost is ${v}% of sales, and the company expects ${k}% a year before tax on its money. What should it do?`,
      conventions: [Y360, 'The investment in debtors is measured at variable cost. The company has idle capacity, and no fixed cost changes.'],
      hints: ['All figures are extra figures here, so no comparison with the present is needed.'],
      working: [
        { title: 'Contribution', text: `${rupees(sales)} × ${100 - v}% = ${rupees(c)}` },
        { title: 'Bad debts and collection', text: `${rupees(b)} + ${rupees(m)} = ${rupees(b + m)}` },
        { title: 'Cost of funds', text: `${rupees(sales)} × ${v}% × ${days} ÷ 360 × ${k}% = ${rupees(i)}` },
        { title: 'Result', text: `${rupees(c)} − ${rupees(b + m)} − ${rupees(i)} = ${answer > 0 ? '' : '−'}${rupees(Math.abs(answer))}` },
      ],
      explanation: answer > 0 ? 'Even a risky class is worth serving if its contribution pays for its losses, its collection and the money tied up.' : 'The contribution does not pay for the losses, the collection and the money tied up.',
      correct: gainText(answer),
      errors: [
        err(gainText(c - b - m), 'Left out the cost of funds.', `The company has money in these debts for ${days} days, and expects ${k}% on it.`, true),
        err(gainText(c - b - i), 'Left out the cost of collection.', 'It would not be spent without these customers.'),
        err(gainText(c - m - i), 'Left out the bad debts.', 'They are the main risk of this class.'),
        err(gainText(c - b - m - of(k, of(v, sales))), 'Charged the funds as if all the sales were unpaid for a year.', `Each bill is unpaid for ${days} days.`),
      ],
    };
  },
  check: (q) => {
    const [b, m, v, k] = percents(q) as [number, number, number, number];
    return gainText(Math.round(of(100 - v - b - m - (v * k * grab(q, /after (\d+) days/)) / 36_000, amounts(q)[0]!)));
  },
});

// ---------------------------------------------------------------- c5: discounts and collection

const discountGiven = figureTemplate({
  id: 'F24.yearly-cost-of-a-discount-given',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const credit = rng.step(20, 80, 5) * L;
    const cash = rng.step(5, 20, 5) * L;
    const [d, take, by] = [rng.pick([1, 1.5, 2, 2.5, 3]), rng.pick([30, 40, 50, 60, 70]), rng.pick([10, 15])];
    const answer = of(d, of(take, credit));
    return {
      text: `${f} sells ${rupees(credit + cash)} a year, of which ${rupees(cash)} is for cash. It now offers its credit customers ${d}% off if they pay within ${by} days, and ${take}% of them, by value, will do so. What will the discount cost in a year?`,
      conventions: ['The discount is given on the invoice price.'],
      hints: ['Which sales get the discount?'],
      working: [
        { title: 'Credit sales', text: `${rupees(credit + cash)} − ${rupees(cash)} = ${rupees(credit)}` },
        { title: 'Sales that take the discount', text: `${rupees(credit)} × ${take}% = ${rupees(of(take, credit))}` },
        { title: 'Discount', text: `${rupees(of(take, credit))} × ${d}% = ${rupees(answer)}` },
      ],
      explanation: 'Only those who pay early get the discount. Against this cost stand the money freed and any fall in bad debts.',
      answer,
      errors: [
        err(of(d, credit), 'Gave the discount to all credit customers.', `Only ${take}% of them pay early.`, true),
        err(of(d, of(take, credit + cash)), 'Counted the cash sales.', 'The offer is made to credit customers.'),
        err(of(d, of(100 - take, credit)), 'Took the customers who do not pay early.', 'They pay the full price.'),
        err((answer * by) / 30, 'Took the discount as a rate for a period.', 'It is a cut in the price, whatever the days.'),
      ],
    };
  },
  check: (q) => {
    const [t, c] = amounts(q) as [number, number];
    const [d, p] = percents(q) as [number, number];
    return ((t - c) * d * p) / 10_000;
  },
});

const newPeriod = figureTemplate({
  id: 'F24.collection-period-with-a-discount',
  conceptId: 'c5',
  difficulty: 'medium',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const [early, late] = [rng.pick([10, 15]), rng.pick([45, 50, 60, 70, 75])];
    const [a, b] = rng.pick([[50, 50], [40, 60], [60, 40], [30, 70], [70, 30]] as const);
    const third = rng.pick([0, 10, 20]);
    const slow = late + rng.pick([20, 30, 40]);
    const mid = b - third;
    const answer = (a * early + mid * late + third * slow) / 100;
    if (!whole(answer) || mid < 20) return null;
    return {
      text: `After ${f} offers a cash discount, ${a}% of its credit sales are paid on day ${early} and ${mid}% on day ${late}. ${third ? `The other ${third}% are paid on day ${slow}.` : 'There are no other credit sales.'} What will its average collection period be?`,
      hints: ['Weight each number of days by its share of sales.'],
      working: [
        { title: 'Weighted days', text: `${a}% × ${early} + ${mid}% × ${late}${third ? ` + ${third}% × ${slow}` : ''}` },
        { title: 'Average', text: `${[(a * early) / 100, (mid * late) / 100, ...(third ? [(third * slow) / 100] : [])].map((x) => String(roundTo(x, 2))).join(' + ')} = ${answer} days` },
      ],
      explanation: `On average a rupee of sales is out for ${answer} days, against ${late} days or more if nobody paid early.`,
      answer,
      errors: [
        err(third ? (early + late + slow) / 3 : (early + late) / 2, 'Took a plain average of the days.', 'The groups are not of equal size.', true),
        err((mid * early + a * late + third * slow) / 100, 'Exchanged the shares of the first two groups.', `It is ${a}% that pay on day ${early}.`),
        err((mid * late + third * slow) / 100, 'Left out those who pay early.', `Their money is out for ${early} days too.`),
        err(late - early, 'Gave the days gained on one early payment.', 'The question asks for the average over all sales.'),
      ],
    };
  },
  check: (q) => {
    const p = percents(q);
    const d = [...q.prompt.text.matchAll(/day (\d+)/g)].map((m) => Number(m[1]));
    return p.reduce((s, x, i) => s + (x * d[i]!) / 100, 0);
  },
});

const discountGain = figureTemplate({
  id: 'F24.gain-from-offering-a-discount',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const sales = rng.step(36, 120, 12) * L;
    const cost = rng.pick([70, 75, 80]);
    const [d, take] = [rng.pick([1, 1.5, 2]), rng.pick([40, 50, 60])];
    const [d0, d1] = rng.pick([[60, 30], [75, 45], [90, 45], [90, 60]] as const);
    const [b0, b1] = rng.pick([[2, 1], [2, 1.5], [3, 2]] as const);
    const k = rng.pick([15, 18, 20]);
    const freed = held(of(cost, sales), d0 - d1, 360);
    const [save, loss, disc] = [of(k, freed), of(b0 - b1, sales), of(d, of(take, sales))];
    const answer = save + loss - disc;
    if (!whole(freed, save, loss, disc) || answer < 15_000) return null;
    return {
      text: `${f} sells ${rupees(sales)} a year, all on credit. If it offers ${d}% off for payment within 10 days, ${take}% of its customers, by value, will take it. The average collection period will fall from ${d0} to ${d1} days, and bad debts from ${b0}% to ${b1}% of sales. Total cost is ${cost}% of sales, and money is worth ${k}% a year before tax. By how much will profit rise in a year?`,
      conventions: [Y360, 'Sales do not change. The investment in debtors is measured at total cost.'],
      hints: ['There are two gains and one cost.'],
      working: [
        { title: 'Money freed', text: `${rupees(sales)} × ${cost}% × ${d0 - d1} ÷ 360 = ${rupees(freed)}` },
        { title: 'Saving in cost of funds', text: `${rupees(freed)} × ${k}% = ${rupees(save)}` },
        { title: 'Fewer bad debts', text: `${rupees(sales)} × ${b0 - b1}% = ${rupees(loss)}` },
        { title: 'Discount', text: `${rupees(sales)} × ${take}% × ${d}% = ${rupees(disc)}` },
        { title: 'Gain', text: `${rupees(save)} + ${rupees(loss)} − ${rupees(disc)} = ${rupees(answer)}` },
      ],
      explanation: 'A cash discount pays when the money freed and the losses avoided are worth more than the price cut.',
      answer,
      errors: [
        err(save + loss, 'Left out the discount.', 'It cuts the money received from those who pay early.', true),
        err(of(k, held(sales, d0 - d1, 360)) + loss - disc, 'Took the money freed at the selling price.', 'The investment is measured at total cost.'),
        err(pos(save + loss - of(d, sales)), 'Gave the discount to everyone.', `Only ${take}% of customers take it.`),
        err(pos(of(k, held(of(cost, sales), d1, 360)) + loss - disc), 'Worked on the whole new collection period.', 'Only the days saved free any money.'),
        err(pos(save - disc), 'Left out the bad debts saved.', 'They are part of the gain.'),
      ],
    };
  },
  check: (q) => {
    const s = amounts(q)[0]!;
    const [d, t, b0, b1, c, k] = percents(q) as [number, number, number, number, number, number];
    const days = grab(q, /fall from (\d+)/) - grab(q, /to (\d+) days/);
    return (s * c * k * days) / 3_600_000 + of(b0 - b1, s) - (s * d * t) / 10_000;
  },
});

const effort = figureTemplate({
  id: 'F24.gain-from-firmer-collection',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const sales = rng.step(24, 96, 12) * L;
    const [d0, d1] = rng.pick([[60, 45], [75, 45], [60, 40], [50, 35], [90, 60]] as const);
    const [b0, b1] = rng.pick([[3, 2], [2, 1], [2.5, 1.5], [3, 1.5]] as const);
    const k = rng.pick([12, 15, 18, 20]);
    const spend = rng.step(20_000, 80_000, 5000);
    const [bad, freed] = [of(b0 - b1, sales), held(sales, d0 - d1, 360)];
    const save = of(k, freed);
    const answer = bad + save - spend;
    if (!whole(bad, freed, save) || answer < 10_000) return null;
    return {
      text: `${f} sells ${rupees(sales)} a year on credit. By spending ${rupees(spend)} more a year on reminders and visits, it can cut the collection period from ${d0} to ${d1} days and bad debts from ${b0}% to ${b1}% of sales. Money costs ${k}% a year. What is the net gain in a year?`,
      conventions: [Y360, 'Debtors are taken at the selling price here.'],
      hints: ['What is saved in bad debts, and what is saved on the money tied up?'],
      working: [
        { title: 'Bad debts saved', text: `${rupees(sales)} × ${roundTo(b0 - b1, 1)}% = ${rupees(bad)}` },
        { title: 'Debtors fall by', text: `${rupees(sales)} × ${d0 - d1} ÷ 360 = ${rupees(freed)}` },
        { title: 'Saving in cost of funds', text: `${rupees(freed)} × ${k}% = ${rupees(save)}` },
        { title: 'Net gain', text: `${rupees(bad)} + ${rupees(save)} − ${rupees(spend)} = ${rupees(answer)}` },
      ],
      explanation: 'Collection effort is worth its cost up to the point where one more rupee spent saves less than a rupee.',
      answer,
      errors: [
        err(bad + save, 'Left out the extra spending.', 'It has to be taken off the savings.', true),
        err(pos(bad - spend), 'Left out the money freed.', `Customers pay ${d0 - d1} days sooner, which saves cost of funds.`),
        err(bad + of(k, held(sales, d1, 360)) - spend, 'Worked on the whole new collection period.', 'Only the days saved count.'),
        err(bad + freed - spend, 'Took the money freed itself for the gain.', 'The gain is what that money saves in a year.'),
      ],
    };
  },
  check: (q) => {
    const [s, x] = amounts(q) as [number, number];
    const [b0, b1, k] = percents(q) as [number, number, number];
    return of(b0 - b1, s) + of(k, held(s, grab(q, /from (\d+) to/) - grab(q, /to (\d+) days/), 360)) - x;
  },
});

// ---------------------------------------------------------------- c6: factoring

const advance = figureTemplate({
  id: 'F24.cash-received-from-a-factor',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const bill = rng.step(4, 20, 2) * L;
    const [fee, reserve, i, months] = [rng.pick([1, 1.5, 2]), rng.pick([10, 15, 20]), rng.pick([12, 15, 18]), rng.pick([1, 2, 3])];
    const [a, b] = [of(fee, bill), of(reserve, bill)];
    const base = bill - a - b;
    const interest = (base * i * months) / 1200;
    const answer = base - interest;
    if (!whole(a, b, interest, answer)) return null;
    return {
      text: `${f} hands bills of ${rupees(bill)} to a factor. The factor charges a commission of ${fee}% of the bills and keeps ${reserve}% of them as a reserve until customers pay. It advances the balance and takes interest at ${i}% a year for ${months === 1 ? '1 month' : `${months} months`} in advance. How much cash does the company receive now?`,
      conventions: ['The commission and the reserve are both taken on the value of the bills. Interest is charged on the balance left after both.'],
      hints: ['Take off the commission and the reserve first.'],
      working: [
        { title: 'Commission and reserve', text: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}` },
        { title: 'Balance to be advanced', text: `${rupees(bill)} − ${rupees(a + b)} = ${rupees(base)}` },
        { title: 'Interest', text: `${rupees(base)} × ${i}% × ${months} ÷ 12 = ${rupees(interest)}` },
        { title: 'Cash now', text: `${rupees(base)} − ${rupees(interest)} = ${rupees(answer)}` },
      ],
      explanation: `The reserve of ${rupees(b)} is not a cost. It comes back when customers have paid.`,
      answer,
      errors: [
        err(base, 'Left out the interest.', 'The factor takes it in advance.', true),
        err(bill - a - interest, 'Left out the reserve.', 'The factor pays that part only when customers have paid.'),
        err(base - of(i, base), 'Took interest for a whole year.', `The advance runs for ${months === 1 ? '1 month' : `${months} months`}.`),
        err(base + a - interest, 'Left out the commission.', 'The factor takes it from the money it pays over.'),
      ],
    };
  },
  check: (q) => {
    const [c, r, i] = percents(q) as [number, number, number];
    const x = amounts(q)[0]!;
    return x * (1 - c / 100 - r / 100) * (1 - (i * grab(q, /for (\d+) month/)) / 1200);
  },
});

const factorCost = figureTemplate({
  id: 'F24.net-yearly-cost-of-factoring',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const sales = rng.step(36, 108, 12) * L;
    const days = rng.pick([45, 60, 90]);
    const [fee, share, i, bad] = [rng.pick([1.5, 2, 2.5]), rng.pick([75, 80]), rng.pick([14, 15, 16, 18]), rng.pick([0.5, 1])];
    const office = rng.step(20_000, 60_000, 5000);
    const debtors = held(sales, days, 360);
    const [commission, loan] = [of(fee, sales), of(share, debtors)];
    const interest = of(i, loan);
    const losses = of(bad, sales);
    const answer = commission + interest - losses - office;
    if (!whole(commission, loan, interest, losses) || answer < 30_000) return null;
    return {
      text: `${f} sells ${rupees(sales)} a year on credit of ${days} days. A factor offers to take over all its debts without recourse for a commission of ${fee}% of sales, and to advance ${share}% of the average debtors at ${i}% a year. The company would save ${rupees(office)} a year in office costs, and bad debts of ${bad}% of sales. What is the net cost of factoring in a year?`,
      conventions: [Y360, 'The advance stands at the same level all through the year.'],
      hints: ['The factor charges for two services: one on sales, the other on the money advanced.'],
      working: [
        { title: 'Commission', text: `${rupees(sales)} × ${fee}% = ${rupees(commission)}` },
        { title: 'Advance', text: `${rupees(sales)} × ${days} ÷ 360 × ${share}% = ${rupees(loan)}` },
        { title: 'Interest', text: `${rupees(loan)} × ${i}% = ${rupees(interest)}` },
        { title: 'Savings', text: `${rupees(office)} + ${rupees(losses)} = ${rupees(office + losses)}` },
        { title: 'Net cost', text: `${rupees(commission)} + ${rupees(interest)} − ${rupees(office + losses)} = ${rupees(answer)}` },
      ],
      explanation: `For ${rupees(answer)} a year the company gets the use of ${rupees(loan)}, and is free of the work and the risk of collection. That is ${toDecimals((answer / loan) * 100, 1)}% on the money, which can be compared with a bank loan.`,
      answer,
      errors: [
        err(commission + interest - office, 'Left out the bad debts saved.', 'Without recourse, the factor bears them.', true),
        err(commission + interest, 'Left out both savings.', 'Office costs and bad debts will no longer be paid by the company.'),
        err(commission + of(i, debtors) - losses - office, 'Took interest on all the debtors.', `The factor advances only ${share}% of them.`),
        err(commission + held(interest, days, 360) - losses - office, 'Took interest for one credit period only.', 'As bills are paid, new ones come in, so the advance lasts all year.'),
      ],
    };
  },
  check: (q) => {
    const [s, o] = amounts(q) as [number, number];
    const [c, a, i, b] = percents(q) as [number, number, number, number];
    return of(c - b, s) + (held(s, grab(q, /credit of (\d+)/), 360) * a * i) / 10_000 - o;
  },
});

const recourse = computedTextTemplate({
  id: 'F24.with-or-without-recourse',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const f = pickCompany(rng);
    const sales = rng.step(40, 120, 10) * L;
    const fee = rng.pick([1, 1.25, 1.5]);
    const more = rng.pick([0.75, 1, 1.25, 1.5]);
    const bad = rng.pick([0.5, 0.75, 1, 1.25, 1.5, 2]);
    const chase = rng.pick([10_000, 15_000, 20_000]);
    const a = of(fee + bad, sales) + chase;
    const b = of(fee + more, sales);
    if (!whole(a, b) || Math.abs(a - b) < 8000 || more === bad) return null;
    const say = (gap: number) => `${gap > 0 ? 'Without' : 'With'} recourse, by ${rupees(Math.abs(gap))} a year`;
    return {
      text: `A factor offers ${f} two contracts for its yearly credit sales of ${rupees(sales)}. With recourse, the commission is ${fee}%. Without recourse, it is ${fee + more}%. Bad debts are ${bad}% of sales, and following them up costs ${rupees(chase)} a year. Which contract is cheaper, and by how much?`,
      conventions: ['Under the contract without recourse, the factor bears the bad debts and the cost of following them up. All other terms are the same.'],
      hints: ['Who loses the money under each contract when a customer does not pay?'],
      working: [
        { title: 'With recourse', text: `Commission ${rupees(of(fee, sales))} + bad debts ${rupees(of(bad, sales))} + follow-up ${rupees(chase)} = ${rupees(a)}` },
        { title: 'Without recourse', text: `Commission ${rupees(b)}` },
        { title: 'Difference', text: `${rupees(Math.max(a, b))} − ${rupees(Math.min(a, b))} = ${rupees(Math.abs(a - b))}` },
      ],
      explanation: 'The higher commission without recourse is a price for shifting the risk. It pays when the losses and costs avoided are larger than the extra commission.',
      correct: say(a - b),
      errors: [
        err(say(of(fee, sales) - b), 'Compared the two commissions only.', 'With recourse, the company still bears the bad debts.', true),
        err(say(a - chase - b), 'Left out the cost of following up bad debts.', 'It stays with the company if there is recourse.'),
        err(say(b - a), 'Exchanged the two contracts.', 'With recourse, a debt that is not paid comes back to the company.'),
        err(say(a - (b + of(bad, sales))), 'Charged bad debts under both contracts.', 'Without recourse, the factor bears them.'),
      ],
    };
  },
  check: (q) => {
    const [s, c] = amounts(q) as [number, number];
    const [w, n, b] = percents(q) as [number, number, number];
    const gap = Math.round(of(w + b - n, s) + c);
    return `${gap > 0 ? 'Without' : 'With'} recourse, by ${rupees(Math.abs(gap))} a year`;
  },
});

// ---------------------------------------------------------------- c7: control

const period = figureTemplate({
  id: 'F24.average-collection-period',
  conceptId: 'c7',
  difficulty: 'easy',
  format: DAYS,
  build(rng) {
    const f = pickCompany(rng);
    const daily = rng.step(4000, 15_000, 1000);
    const cash = rng.step(5, 25, 5) * L;
    const days = rng.int(35, 70);
    const terms = rng.pick([30, 45]);
    if (Math.abs(days - terms) < 4) return null;
    const credit = daily * 360;
    return {
      text: `${f} sold goods worth ${rupees(credit + cash)} last year, ${rupees(cash)} of it for cash. Debtors stood at ${rupees(days * daily)} on average. Its terms are ${terms} days. How long do credit customers really take to pay?`,
      conventions: [Y360],
      hints: ['Cash customers leave no debt behind.'],
      working: [
        { title: 'Credit sales of a day', text: `(${rupees(credit + cash)} − ${rupees(cash)}) ÷ 360 = ${rupees(daily)}` },
        { title: 'Collection period', text: `${rupees(days * daily)} ÷ ${rupees(daily)} = ${days} days` },
      ],
      explanation: days > terms ? `Customers take ${days - terms} days more than the terms allow. That is a sign to look at the age of each debt.` : `On average customers pay ${terms - days} days before the end of the credit period.`,
      answer: days,
      errors: [
        err((days * daily * 360) / (credit + cash), 'Divided by all sales.', 'Cash sales leave no debt, so they do not belong here.', true),
        err(terms, 'Gave the terms.', 'The question asks what customers really do.'),
        err((days * daily * 360) / cash, 'Divided by the cash sales.', 'Debts come from credit sales.'),
        err((days * daily * 300) / credit, 'Took a year of 300 days.', 'The question gives a year of 360 days.'),
      ],
    };
  },
  check: (q) => {
    const [t, c, d] = amounts(q) as [number, number, number];
    return (d * 360) / (t - c);
  },
});

const AGES = ['Not yet due', 'Overdue up to 30 days', 'Overdue 31 to 60 days', 'Overdue more than 60 days'] as const;
const provision = figureTemplate({
  id: 'F24.expected-loss-from-an-ageing-table',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const sums = [rng.step(200, 600, 50), rng.step(80, 180, 20), rng.step(40, 90, 10), rng.step(10, 60, 10)].map((x) => x * 1000);
    const rates = [1, rng.pick([3, 4, 5]), rng.pick([10, 15]), rng.pick([30, 40, 50])];
    const parts = sums.map((x, i) => of(rates[i]!, x));
    const answer = parts.reduce((a, b) => a + b, 0);
    const total = sums.reduce((a, b) => a + b, 0);
    if (!whole(...parts)) return null;
    return {
      text: `${f} sorts its debts by age. Past experience gives the share of each group that is never paid. How large a loss should it expect?`,
      tables: [table(['Age of the debt', 'Amount', 'Expected loss'], AGES.map((a, i) => [a, rupees(sums[i]!), `${rates[i]}%`]))],
      hints: ['Work group by group.'],
      working: [
        { title: 'Loss in each group', text: parts.map((p) => rupees(p)).join(' + ') },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: `Of debts of ${rupees(total)}, about ${rupees(answer)} may never come in. The older a debt grows, the less likely it is to be paid.`,
      answer,
      errors: [
        err(of(rates.reduce((a, b) => a + b, 0) / 4, total), 'Used the plain average of the four rates.', 'The groups differ in size, so each rate goes with its own sum.', true),
        err(answer - parts[0]!, 'Left out the debts not yet due.', 'A few of them will not be paid either.'),
        err(parts[3]!, 'Counted only the oldest debts.', 'Each group has some loss.'),
        err(of(rates[3]!, total - sums[0]!), 'Used the highest rate for all overdue debts.', 'Each group has its own rate.'),
      ],
    };
  },
  check: (q) => [0, 1, 2, 3].reduce((s, i) => s + of(cellAt(q, i, 2), cellAt(q, i, 1)), 0),
});

const overdue = figureTemplate({
  id: 'F24.share-of-overdue-debts',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const sums = [rng.step(50, 120, 10), rng.step(60, 140, 10), rng.step(40, 100, 10), rng.step(30, 80, 10), rng.step(10, 40, 10)].map((x) => x * 1000);
    const terms = rng.pick([30, 45, 60]);
    const cut = terms === 30 ? 2 : terms === 45 ? 3 : 4;
    const labels = ['0 to 15 days', '16 to 30 days', '31 to 45 days', '46 to 60 days', 'More than 60 days'];
    const total = sums.reduce((a, b) => a + b, 0);
    const late = (from: number) => sums.slice(from).reduce((a, b) => a + b, 0);
    const pct = (x: number, y = total) => (x / y) * 100;
    return {
      text: `The debts of ${f} are sorted by the days since the sale. The company gives ${terms} days’ credit. What percentage of its debts is overdue?`,
      tables: [table(['Days since the sale', 'Amount owed'], labels.map((l, i) => [l, rupees(sums[i]!)]))],
      hints: ['From which group on is the credit period over?'],
      working: [
        { title: 'Total debts', text: rupees(total) },
        { title: 'Overdue', text: cut < 4 ? `${sums.slice(cut).map((x) => rupees(x)).join(' + ')} = ${rupees(late(cut))}` : `Only the last group: ${rupees(late(cut))}` },
        { title: 'Share', text: `${rupees(late(cut))} ÷ ${rupees(total)} = ${toDecimals(pct(late(cut)), 1)}%` },
      ],
      explanation: `Debts older than ${terms} days are overdue. An average collection period would not show how the debts are spread.`,
      answer: pct(late(cut)),
      errors: [
        err(pct(late(cut - 1)), 'Counted a group that is still within the credit period.', `Debts of up to ${terms} days are not overdue.`, true),
        err(pct(late(cut), late(0) - late(cut)), 'Divided by the debts that are not overdue.', 'The share is taken on all debts.'),
        err(cut < 4 ? pct(late(cut + 1)) : pct(sums[0]!), cut < 4 ? 'Left out the first overdue group.' : 'Took the newest debts.', cut < 4 ? `Its debts are older than ${terms} days.` : 'They are not yet due.'),
        err(pct(late(0) - late(cut)), 'Gave the share that is not overdue.', 'The question asks for the overdue part.'),
      ],
    };
  },
  check: (q) => {
    const v = [0, 1, 2, 3, 4].map((i) => cellAt(q, i, 1));
    const from = grab(q, /gives (\d+) days/) / 15;
    return (v.reduce((s, x, i) => s + (i >= from ? x : 0), 0) / v.reduce((a, b) => a + b, 0)) * 100;
  },
});

// ---------------------------------------------------------------- c8: suppliers

const missed = figureTemplate({
  id: 'F24.cost-of-a-discount-not-taken',
  conceptId: 'c8',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const [d, by, net] = [rng.pick([1, 1.5, 2, 2.5, 3]), rng.pick([7, 10, 15]), rng.pick([30, 45, 60])];
    const cost = (days: number) => (d / (100 - d)) * (360 / days) * 100;
    const answer = discountMissed(d, net - by, 360);
    return {
      text: `A supplier gives ${f} ${d}% off for payment within ${by} days. The full price is due on day ${net}. What does it cost, as a yearly rate of simple interest, not to take the discount and to pay on day ${net}?`,
      conventions: [Y360, 'Take the cost on the money really used, which is the price less the discount.'],
      hints: ['Think of an invoice of ₹ 100. How much more is paid, and for how many extra days?'],
      working: [
        { title: 'Cost for the extra days', text: `${price(d)} on ${price(100 - d)}, for ${net} − ${by} = ${net - by} days` },
        { title: 'For a year', text: `${d} ÷ ${100 - d} × 360 ÷ ${net - by} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `The company keeps ${price(100 - d)} for ${net - by} more days and pays ${price(d)} for it. If it can borrow for less than ${toDecimals(answer, 1)}% a year, it should take the discount.`,
      answer,
      errors: [
        err(cost(net), `Spread the discount over all ${net} days.`, `The first ${by} days are free in any case.`, true),
        err(d * (360 / (net - by)), 'Took the discount on the full price.', `The money used is ${price(100 - d)}, not ₹ 100.`),
        err(cost(by), 'Divided by the discount period.', `The extra time gained runs from day ${by} to day ${net}.`),
        err(cost(net + by), 'Added the two periods.', 'The extra days are the difference between them.'),
      ],
    };
  },
  check: (q) => discountMissed(percents(q)[0]!, grab(q, /due on day (\d+)/) - grab(q, /within (\d+) days/), 360),
});

const stretched = figureTemplate({
  id: 'F24.discount-not-taken-and-late-payment',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const [d, by, net, late] = [rng.pick([1, 1.5, 2, 2.5, 3]), rng.pick([10, 15]), rng.pick([30, 45]), rng.pick([10, 15, 20, 25, 30])];
    const cost = (days: number) => discountMissed(d, days, 360);
    const answer = cost(net + late - by);
    return {
      text: `${f} buys on terms of ${d}% off within ${by} days, or the full price in ${net} days. It never takes the discount, and it pays ${late} days after the due date. The supplier has said nothing so far. What yearly rate of simple interest does it really pay for this credit?`,
      conventions: [Y360, 'Take the cost on the price less the discount.'],
      hints: ['On which day does the company really pay?'],
      working: [
        { title: 'Extra days gained', text: `${net} + ${late} − ${by} = ${net + late - by} days` },
        { title: 'Yearly cost', text: `${d} ÷ ${100 - d} × 360 ÷ ${net + late - by} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Paying late lowers the rate from ${toDecimals(cost(net - by), 1)}% to ${toDecimals(answer, 1)}%. But a supplier who is paid late may raise prices, ask for cash or give others the first call on goods, and that cost is not in the figure.`,
      answer,
      errors: [
        err(cost(net - by), 'Took the due date as the day of payment.', `The company pays ${late} days after it.`, true),
        err(cost(net + late), 'Counted the days from the invoice.', `The first ${by} days are free in any case.`),
        err(cost(late), 'Took only the days after the due date.', `The discount is lost from day ${by} on.`),
        err(d * (360 / (net + late - by)), 'Took the discount on the full price.', 'The money used is the price less the discount.'),
      ],
    };
  },
  check: (q) => discountMissed(percents(q)[0]!, grab(q, /price in (\d+)/) + grab(q, /pays (\d+) days after/) - grab(q, /within (\d+)/), 360),
});

const compound = figureTemplate({
  id: 'F24.compound-cost-of-a-discount-not-taken',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const f = pickCompany(rng);
    const d = rng.pick([1, 1.5, 2, 2.5, 3]);
    const by = rng.pick([10, 15]);
    const extra = rng.pick([20, 30, 40, 45]);
    const n = 360 / extra;
    const base = 100 / (100 - d);
    const power = (k: number) => roundTo(base ** k, 4);
    const other = extra === 20 ? 9 : 18;
    const ks = [...new Set([8, 9, 12, 18])].sort((a, b) => a - b);
    const answer = (power(n) - 1) * 100;
    // Leave out a rate on the edge between two tenths.
    if (Math.abs(((answer * 10) % 1) - 0.5) < 0.01) return null;
    return {
      text: `${f} can take ${d}% off an invoice by paying within ${by} days. Otherwise the full price is due on day ${by + extra}. What is the yearly cost of not taking the discount, if the cost is compounded for each period of extra credit?`,
      tables: [table(['Power', `Value of 100 ÷ ${100 - d} to that power`], ks.map((k) => [String(k), toDecimals(power(k), 4)]))],
      conventions: [Y360, 'Use the table of powers.'],
      hints: ['How many periods of extra credit are there in a year?'],
      working: [
        { title: 'Periods in a year', text: `360 ÷ ${extra} = ${n}` },
        { title: 'Growth in a year', text: `The table gives ${toDecimals(power(n), 4)} for the power ${n}` },
        { title: 'Yearly cost', text: `${toDecimals(power(n), 4)} − 1 = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Simple interest gives ${toDecimals(discountMissed(d, extra, 360), 1)}%. The compound rate is higher, as the cost of each period is itself carried into the next.`,
      answer,
      errors: [
        err(discountMissed(d, extra, 360), 'Used simple interest.', 'The question asks for a cost that is compounded.', true),
        err((power(other) - 1) * 100, 'Took the wrong number of periods.', `The extra credit is ${extra} days, so there are ${n} periods in 360 days.`),
        err((power(8) - 1) * 100, 'Took 45 days as the period.', `The extra credit is ${extra} days.`),
        err((power(12) - 1) * 100, 'Took a month as the period.', `The extra credit is ${extra} days.`),
      ],
    };
  },
  check: (q) => {
    const n = 360 / (grab(q, /on day (\d+)/) - grab(q, /within (\d+)/));
    return (val(q, String(n)) - 1) * 100;
  },
});

const borrow = figureTemplate({
  id: 'F24.borrow-to-take-a-discount',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const bill = rng.pick([9, 18, 27, 36]) * L;
    const [d, by, net, i] = [rng.pick([1, 1.5, 2]), rng.pick([10, 15]), rng.pick([45, 60, 75]), rng.pick([10, 12, 14, 16])];
    const saved = of(d, bill);
    const loan = bill - saved;
    const interest = (loan * i * (net - by)) / 36_000;
    const answer = saved - interest;
    if (!whole(saved, interest) || answer < 2000) return null;
    return {
      text: `${f} has a supplier’s invoice for ${rupees(bill)}, on terms of ${d}% off within ${by} days or the full price in ${net} days. It has no spare cash, but it can borrow from its bank at ${i}% a year from day ${by} to day ${net}. How much does it gain by borrowing to take the discount?`,
      conventions: [Y360, 'The company borrows just what it has to pay the supplier on that day. Interest is simple.'],
      hints: ['How much must it borrow, and for how many days?'],
      working: [
        { title: 'Discount', text: `${rupees(bill)} × ${d}% = ${rupees(saved)}` },
        { title: 'Loan', text: `${rupees(bill)} − ${rupees(saved)} = ${rupees(loan)}` },
        { title: 'Interest', text: `${rupees(loan)} × ${i}% × ${net - by} ÷ 360 = ${rupees(interest)}` },
        { title: 'Gain', text: `${rupees(saved)} − ${rupees(interest)} = ${rupees(answer)}` },
      ],
      explanation: `Not taking the discount costs ${toDecimals(discountMissed(d, net - by, 360), 1)}% a year, and the bank charges ${i}%. So the bank’s money is the cheaper of the two.`,
      answer,
      errors: [
        err(pos(saved - of(i, loan) / 12), 'Took interest for one month.', `The loan runs from day ${by} to day ${net}.`, true),
        err(saved, 'Left out the interest.', 'The money for the early payment has to be borrowed.'),
        err(pos(saved - (bill * i * (net - by)) / 36_000), 'Borrowed the full price.', 'The supplier takes the price less the discount on that day.'),
        err(pos(saved - (loan * i * net) / 36_000), 'Took interest from the day of the invoice.', `Nothing is paid before day ${by}, so nothing is borrowed.`),
        err(saved - (loan * i * by) / 36_000, 'Took interest for the discount period.', `The loan starts on day ${by}, when that period ends.`),
      ],
    };
  },
  check: (q) => {
    const x = amounts(q)[0]!;
    const [d, i] = percents(q) as [number, number];
    return of(d, x) - (of(100 - d, x) * i * (grab(q, /price in (\d+)/) - grab(q, /within (\d+)/))) / 36_000;
  },
});

export const figureTemplates: Template[] = [
  invested, fundsCost, extraInvestment, longerCredit, extraReturn, riskClass, discountGiven, newPeriod, discountGain, effort, advance, factorCost, recourse, period, provision, overdue, missed, stretched, compound, borrow,
].map((t) => twoMarks(t));
