/**
 * A86 figure templates: leave carried forward, profit sharing, contributions, projected unit credit, net liability and net interest,
 * remeasurement, the charge under both standards, past service cost, and wages for gratuity. Each `check` works from the printed question.
 */
import { chargeUnderAs15, pastServiceAs15, planAsset, planYear, wagesUnderCodes, type PlanYear } from '@/engine/accounting/employeeBenefits';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { IND_AS, ONLY_AS, nos, pickCompany, twoMarks, whole } from './A84.shared';

const BOTH = 'Ind AS 19 and AS 15 give the same answer here.';
const AT_END = 'Contributions and benefits are paid on the last day of the year.';

// ---------------------------------------------------------------- c2: short-term benefits

const leave = figureTemplate({
  id: 'A86.leave-carried-forward',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const staff = 20 * rng.int(5, 25);
    const unused = rng.int(4, 8);
    const share = rng.pick([10, 15, 20, 25, 30]);
    const use = rng.int(2, unused - 1);
    const pay = 100 * rng.int(8, 25);
    const users = (staff * share) / 100;
    if (!whole(users)) return null;
    return {
      text: `${pickCompany(rng)} has ${nos(staff)} employees. Each has ${unused} days of paid leave left on 31 March 2027. Leave that is not used can be carried forward for one year, but it is not paid out in cash. The company expects that ${share}% of the employees will use ${use} days each of the leave carried forward, and that the others will use none. A day’s pay is ${rupees(pay)}. What liability is recorded on 31 March 2027?`,
      conventions: [BOTH],
      hints: ['What does the company expect to pay in addition because leave was carried forward?'],
      working: [
        { title: 'Days expected to be used', text: `${nos(staff)} × ${share}% × ${use} = ${nos(users * use)}` },
        { title: 'Liability', text: `${nos(users * use)} × ${rupees(pay)} = ${rupees(users * use * pay)}` },
      ],
      explanation: 'Leave that is carried forward is a cost of the year in which it was earned. The liability is what the company expects to pay in addition because of it.',
      answer: users * use * pay,
      errors: [
        err(staff * unused * pay, 'Took all days that are left.', 'Most of them will lapse. The leave is not paid out in cash.', true),
        err(users * unused * pay, 'Took all days of those who will use some.', `They are expected to use ${use} each.`),
        err(staff * use * pay, 'Took all employees.', `Only ${share}% are expected to use leave carried forward.`),
        err(users * (unused - use) * pay, 'Took the days that will lapse.', 'They cost nothing. The days that will be used count.'),
        err(users * pay, 'Took one day for each of those who will use some.', `They are expected to use ${use} each.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const staff = Number(/has ([\d,]+) employees/.exec(t)![1]!.replace(/,/g, ''));
    return ((staff * percents(q)[0]!) / 100) * Number(/will use (\d+) days? each/.exec(t)![1]) * amounts(q)[0]!;
  },
});

const profitShare = figureTemplate({
  id: 'A86.share-of-profit-for-staff',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const profit = 100_000 * rng.int(40, 180);
    const [full, less] = rng.pick([[5, 4.5], [5, 4], [4, 3.5], [6, 5], [8, 7], [10, 9]] as const);
    const paid = 50_000 * rng.int(1, 3);
    const answer = (profit * less) / 100;
    return {
      text: `Under its contracts ${pickCompany(rng)} pays ${full}% of the profit of a year to employees who stay until the end of June after it. The profit of 2026-27, before this payment, is ${rupees(profit)}. As some employees will leave before the end of June 2027, the company expects to pay ${less}% of the profit. In April 2027 it paid ${rupees(paid)} of this. What expense is charged in 2026-27?`,
      conventions: ['The percentages are worked on the profit before this payment.', BOTH],
      hints: ['In which year did the employees earn this money?', 'Take what the company expects to pay.'],
      working: [{ title: 'Expense', text: `${rupees(profit)} × ${less}% = ${rupees(answer)}` }],
      explanation: 'Work in 2026-27 created the duty, so the whole expected payment is an expense of that year. The expected number of leavers lowers it. The payment in April only settles a part of the liability.',
      answer,
      errors: [
        err((profit * full) / 100, 'Left out the employees who will leave.', 'The company expects to pay less because of them.', true),
        err(answer + paid, 'Added the payment of April.', 'It is a part of what the company expects to pay.'),
        err((profit * (2 * full - less)) / 100, 'Added the part for leavers.', 'What leavers lose lowers the payment.'),
        err(answer - paid, 'Deducted the payment of April.', 'It settles a part of the liability, and does not change the expense.'),
        err(paid, 'Went by the date of payment.', 'The money was earned in 2026-27.'),
        err((profit * (full - less)) / 100, 'Took the part that will not be paid.', 'The expense is what the company expects to pay.'),
      ],
    };
  },
  check(q) {
    return (amounts(q)[0]! * percents(q)[1]!) / 100;
  },
});

// ---------------------------------------------------------------- c3: defined contribution

const contribution = figureTemplate({
  id: 'A86.contribution-to-a-fund',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const wages = 100_000 * rng.int(30, 150);
    const rate = rng.pick([8, 10, 12]);
    const due = (wages * rate) / 100;
    const paid = Math.round((due * rng.pick([0.7, 0.75, 0.8, 0.9])) / 1000) * 1000;
    const loss = 10_000 * rng.int(4, 20);
    const expense = rng.bool();
    if (!whole(due) || loss === due - paid) return null;
    return {
      text: `${pickCompany(rng)} pays ${rate}% of wages into a separate fund for the pensions of its staff. It owes the staff nothing more, whatever the fund earns. Wages of 2026-27 are ${rupees(wages)}. By 31 March 2027 the company has paid ${rupees(paid)} for the year. The fund lost ${rupees(loss)} on its investments. What ${expense ? 'expense for these pensions is charged in 2026-27' : 'liability to the fund stands in the balance sheet of 31 March 2027'}?`,
      conventions: ['The rest is paid in May 2027.', BOTH],
      hints: ['What is the company bound to pay for this year?', 'Who bears the loss of the fund?'],
      working: [
        { title: 'Contribution for the year', text: `${rupees(wages)} × ${rate}% = ${rupees(due)}` },
        ...(expense ? [] : [{ title: 'Not yet paid', text: `${rupees(due)} − ${rupees(paid)} = ${rupees(due - paid)}` }]),
      ],
      explanation: 'This is a defined contribution plan. The company owes the contribution of the year and nothing else. The loss of the fund falls on the staff.',
      answer: expense ? due : due - paid,
      errors: [
        expense ? err(paid, 'Took what was paid.', 'The expense is the contribution for the year, paid or not.', true) : err(due, 'Took the whole contribution.', 'A part of it has been paid.', true),
        expense ? err(due - paid, 'Took the part that is unpaid.', 'This is the liability. The question asks for the expense.') : err(paid, 'Took what was paid.', 'The liability is the part that has not been paid.'),
        err((expense ? due : due - paid) + loss, 'Added the loss of the fund.', 'The company does not have to make it good.'),
        ...(expense ? [err(due + (due - paid), 'Added the unpaid part to the contribution.', 'It is a part of the contribution already.')] : [err(loss, 'Took the loss of the fund.', 'It falls on the staff.')]),
      ],
    };
  },
  check(q) {
    const [wages, paid] = amounts(q) as [number, number];
    const due = (wages * percents(q)[0]!) / 100;
    return q.prompt.text.includes('What expense') ? due : due - paid;
  },
});

// ---------------------------------------------------------------- c4: projected unit credit

/** Present value of one rupee due in 1, 2, 3 and 4 years. */
const FACTORS: Record<number, readonly [number, number, number, number]> = { 8: [0.9259, 0.8573, 0.7938, 0.735], 10: [0.9091, 0.8264, 0.7513, 0.683], 12: [0.8929, 0.7972, 0.7118, 0.6355] };
const YEAR = ['first', 'second', 'third', 'fourth'] as const;

/** One employee who earns the same share of the final salary each year. */
function onePerson(rng: Rng) {
  const rate = rng.pick([8, 10, 12]);
  const n = rng.pick([4, 5]);
  const k = rng.int(1, n - 1);
  const final = 100_000 * rng.int(6, 20);
  const pct = rng.pick([10, 15, 20]);
  const each = (final * pct) / 100;
  const f = FACTORS[rate]![n - k - 1]!;
  return { rate, n, k, final, pct, each, f, left: n - k };
}
const story = (who: string, p: ReturnType<typeof onePerson>) =>
  `An employee of ${who} is expected to stay for ${p.n} years and to earn ${rupees(p.final)} in the last of them. On leaving, the plan pays ${p.pct}% of this last yearly salary for each year of service. The discount rate is ${p.rate}%. The present value of ₹ 1 due in ${p.left} ${p.left === 1 ? 'year' : 'years'} is ${p.f}.`;

const service = figureTemplate({
  id: 'A86.current-service-cost',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = onePerson(rng);
    const answer = p.each * p.f;
    if (!whole(answer)) return null;
    return {
      text: `${story(pickCompany(rng), p)} What is the current service cost of the ${YEAR[p.k - 1]} year?`,
      conventions: ['The projected unit credit method is used. Nobody leaves early.'],
      hints: ['What does one year of service add to the final payment?', `This sum is paid ${p.left} ${p.left === 1 ? 'year' : 'years'} after the end of that year.`],
      working: [
        { title: 'Earned in each year', text: `${rupees(p.final)} × ${p.pct}% = ${rupees(p.each)}` },
        { title: 'Current service cost', text: `${rupees(p.each)} × ${p.f} = ${rupees(answer)}` },
      ],
      explanation: 'The method gives each year of service its own unit of the final payment. The current service cost is the present value of the unit earned in the year.',
      answer,
      errors: [
        err(p.each, 'Did not discount the unit.', `It is paid only ${p.left} ${p.left === 1 ? 'year' : 'years'} later.`, true),
        err(p.each * p.f * p.k, 'Took the units of all years so far.', 'This would be the obligation at the end of the year. The question asks for the cost of one year.'),
        err(p.each * p.f * p.n, 'Took the units of all years of service.', 'Only one unit is earned in the year.'),
        ...(p.left < 4 ? [err(p.each * FACTORS[p.rate]![p.left]!, 'Discounted for one year too many.', `From the end of the ${YEAR[p.k - 1]} year to the payment it is ${p.left} ${p.left === 1 ? 'year' : 'years'}.`)] : []),
        err(p.each * (1 - (p.left * p.rate) / 100), 'Took off simple interest.', 'Present value is found by dividing for each year, as the factor does.'),
      ],
    };
  },
  check(q) {
    return amounts(q)[0]! * (percents(q)[0]! / 100) * Number(/ is (0\.\d+)\./.exec(q.prompt.text)![1]);
  },
});

const obligation = figureTemplate({
  id: 'A86.obligation-after-some-years',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = onePerson(rng);
    const answer = p.each * p.k * p.f;
    if (!whole(answer) || p.k < 2) return null;
    const now = p.final - 50_000 * rng.int(1, 4);
    return {
      text: `${story(pickCompany(rng), p)} At the end of the ${YEAR[p.k - 1]} year the employee earns ${rupees(now)} a year. What is the defined benefit obligation on that day?`,
      conventions: ['The projected unit credit method is used. Nobody leaves early.'],
      hints: ['How many units have been earned so far?', 'Which salary will the payment be based on?'],
      working: [
        { title: 'Earned so far', text: `${rupees(p.final)} × ${p.pct}% × ${p.k} = ${rupees(p.each * p.k)}` },
        { title: 'Present value', text: `${rupees(p.each * p.k)} × ${p.f} = ${rupees(answer)}` },
      ],
      explanation: 'The obligation is the present value of all units earned so far. They are worked on the salary that is expected at the end, as the plan pays on that salary.',
      answer,
      errors: [
        err(((now * p.pct) / 100) * p.k * p.f, 'Took the salary of today.', 'The plan pays on the last salary, so expected rises count.', true),
        err(p.each * p.k, 'Did not discount the units.', `They are paid only after ${p.left} more ${p.left === 1 ? 'year' : 'years'}.`),
        err(p.each * p.n * p.f, 'Took the units of all years of service.', 'Units of the years to come have not been earned.'),
        err(p.each * p.f, 'Took the unit of one year.', `Units of ${p.k} years have been earned.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const k = YEAR.findIndex((y) => t.includes(`end of the ${y} year`)) + 1;
    return Number(/ is (0\.\d+)\./.exec(t)![1]) * k * ((amounts(q)[0]! * percents(q)[0]!) / 100);
  },
});

// ---------------------------------------------------------------- c5: net liability and net interest

const net = figureTemplate({
  id: 'A86.surplus-or-deficit',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const short = rng.bool();
    const pv = 100_000 * rng.int(20, 90);
    const gap = 20_000 * rng.int(5, 30);
    const fv = short ? pv - gap : pv + gap;
    const ceiling = 10_000 * rng.int(4, 80);
    if (gap > pv / 2 || (!short && (Math.abs(ceiling - gap) < 20_000 || ceiling > gap * 2.5))) return null;
    const answer = short ? gap : planAsset(gap, ceiling);
    return {
      text: `On 31 March 2027 the defined benefit obligation of ${pickCompany(rng)} has a present value of ${rupees(pv)}. The fair value of the plan assets is ${rupees(fv)}. ${short ? '' : `Refunds and lower future contributions that the company can get from the plan are worth ${rupees(ceiling)} today. `}What ${short ? 'liability' : 'asset'} does the balance sheet show for this plan?`,
      conventions: [short ? 'There is no past service cost that has not been charged.' : IND_AS],
      hints: short ? ['The plan assets are there to pay these benefits.'] : ['How large is the surplus?', 'An asset is worth no more than what the company can get out of it.'],
      working: short
        ? [{ title: 'Deficit', text: `${rupees(pv)} − ${rupees(fv)} = ${rupees(gap)}` }]
        : [{ title: 'Surplus', text: `${rupees(fv)} − ${rupees(pv)} = ${rupees(gap)}` }, { title: 'Asset', text: `The lower of ${rupees(gap)} and ${rupees(ceiling)}: ${rupees(answer)}` }],
      explanation: short
        ? 'The balance sheet shows one net sum: the present value of the obligation less the fair value of the plan assets.'
        : 'A surplus is an asset only as far as the company can get refunds or lower contributions out of it. This limit is called the asset ceiling.',
      answer,
      errors: short
        ? [
            err(pv, 'Left out the plan assets.', 'They are deducted, as they can be used only for these benefits.', true),
            err(fv, 'Took the plan assets.', 'The liability is what they do not cover.'),
            err(pv + fv, 'Added the two sums.', 'The plan assets lower the liability.'),
            err(gap / 2, 'Took one half of the deficit.', 'The whole deficit is a liability of the company.'),
          ]
        : [
            err(answer === gap ? ceiling : gap, answer === gap ? 'Took the ceiling.' : 'Left out the ceiling.', 'The asset is the lower of the surplus and the ceiling.', true),
            err(fv, 'Took the plan assets.', 'The obligation is deducted from them.'),
            err(gap + ceiling, 'Added the ceiling to the surplus.', 'It is a limit, and no further asset.'),
            err(Math.abs(gap - ceiling), 'Took the difference between the surplus and the ceiling.', 'The asset is the lower of the two.'),
          ],
    };
  },
  check(q) {
    const [pv, fv, ceiling] = amounts(q) as [number, number, number | undefined];
    return ceiling === undefined ? pv - fv : Math.min(fv - pv, ceiling);
  },
});

const interest = figureTemplate({
  id: 'A86.net-interest',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pv = 100_000 * rng.int(30, 95);
    const fv = 100_000 * rng.int(20, 80);
    const rate = rng.pick([6, 7, 8, 9]);
    const earned = rate + rng.pick([-2, -1, 1, 2, 3]);
    const paid = 50_000 * rng.int(4, 12);
    if (pv - fv < 300_000 || fv < pv * 0.4) return null;
    const answer = ((pv - fv) * rate) / 100;
    return {
      text: `On 1 April 2026 ${pickCompany(rng)} has a defined benefit obligation of ${rupees(pv)} and plan assets of ${rupees(fv)}. The discount rate on that day is ${rate}%. In the year the plan assets earned ${earned}%, and on 31 March 2027 the company paid ${rupees(paid)} into the plan. What is the net interest in profit or loss for 2026-27?`,
      conventions: [IND_AS, 'The plan was not changed in the year.'],
      hints: ['One rate is used for the obligation and for the plan assets.', 'Work on the net liability at the start of the year.'],
      working: [
        { title: 'Net liability on 1 April 2026', text: `${rupees(pv)} − ${rupees(fv)} = ${rupees(pv - fv)}` },
        { title: 'Net interest', text: `${rupees(pv - fv)} × ${rate}% = ${rupees(answer)}` },
      ],
      explanation: 'Under Ind AS 19 net interest is the opening net liability multiplied by the discount rate of the start of the year. What the plan assets earned above or below this rate goes into other comprehensive income.',
      answer,
      errors: [
        err((pv * rate) / 100, 'Left out the interest on the plan assets.', 'Net interest is worked on the net liability.', true),
        err((pv * rate - fv * earned) / 100, 'Took what the plan assets earned.', 'Ind AS 19 uses the discount rate for the plan assets too.'),
        err(((pv - fv - paid) * rate) / 100, 'Took off the contribution of the last day.', 'It was in the plan for no part of the year.'),
        err(((pv - fv) * earned) / 100, 'Used the rate that the plan assets earned.', 'The discount rate counts.'),
        err((fv * rate) / 100, 'Took the interest on the plan assets.', 'Net interest is interest on the obligation less this sum.'),
      ],
    };
  },
  check(q) {
    const [pv, fv] = amounts(q) as [number, number];
    const r = percents(q)[0]! / 100;
    return pv * r - fv * r;
  },
});

// ---------------------------------------------------------------- c6: remeasurement

const A = { open: 'Plan assets on 1 April 2026', paid: 'Benefits paid out of the plan', in: 'Contributions of the company', close: 'Plan assets on 31 March 2027' } as const;
const O = { open: 'Defined benefit obligation on 1 April 2026', service: 'Current service cost', close: 'Defined benefit obligation on 31 March 2027' } as const;

/** A year of a plan with a remeasurement of both sides. */
function draw(rng: Rng): PlanYear {
  const rate = rng.pick([6, 7, 8, 9]);
  const open = 100_000 * rng.int(40, 100);
  const assets = 100_000 * Math.round((open * rng.pick([0.6, 0.7, 0.8])) / 100_000);
  const cost = 20_000 * rng.int(15, 45);
  const paid = 20_000 * rng.int(8, 25);
  const contributed = 20_000 * rng.int(15, 45);
  const loss = 10_000 * rng.int(5, 24) * (rng.int(1, 4) === 1 ? -1 : 1);
  const extra = 10_000 * rng.int(3, 18) * (rng.bool() ? 1 : -1);
  return {
    rate,
    obligation: { opening: open, service: cost, paid, closing: open + (open * rate) / 100 + cost - paid + loss },
    assets: { opening: assets, contributed, paid, closing: assets + (assets * rate) / 100 + contributed - paid + extra },
  };
}

const assetsGain = figureTemplate({
  id: 'A86.return-above-the-discount-rate',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = draw(rng);
    const r = planYear(p);
    const up = r.excessReturn > 0;
    const a = p.assets;
    if (r.actualReturn <= 0) return null;
    return {
      text: `The plan of ${pickCompany(rng)} has the figures below. The discount rate on 1 April 2026 is ${p.rate}%. What ${up ? 'gain' : 'loss'} on plan assets goes into other comprehensive income?`,
      tables: [money([[A.open, a.opening], [A.in, a.contributed], [A.paid, a.paid], [A.close, a.closing]])],
      conventions: [IND_AS, AT_END],
      hints: ['What did the plan assets really earn?', 'Interest at the discount rate is in profit or loss already.'],
      working: [
        { title: 'Actual return', text: `${rupees(a.closing)} − (${rupees(a.opening)} + ${rupees(a.contributed)} − ${rupees(a.paid)}) = ${rupees(r.actualReturn)}` },
        { title: 'Interest income', text: `${rupees(a.opening)} × ${p.rate}% = ${rupees(r.interestIncome)}` },
        { title: up ? 'Gain' : 'Loss', text: `The difference: ${rupees(Math.abs(r.excessReturn))}` },
      ],
      explanation: 'Interest on plan assets at the discount rate is a part of net interest in profit or loss. The rest of the return is a remeasurement and goes into other comprehensive income.',
      answer: Math.abs(r.excessReturn),
      errors: [
        err(r.actualReturn, 'Took the whole return.', 'The part at the discount rate is in profit or loss.', true),
        err(r.interestIncome, 'Took the interest income.', 'This part goes into profit or loss.'),
        err(Math.abs(a.closing - a.opening - r.interestIncome), 'Left out contributions and benefits.', 'They change the plan assets without being a return.'),
        err(Math.abs(r.actualReturn - ((a.opening + a.contributed - a.paid) * p.rate) / 100), 'Worked interest on the contributions and benefits as well.', 'They are paid on the last day, so they bear no interest in the year.'),
        err(Math.abs(r.actualReturn - ((a.opening + a.contributed) * p.rate) / 100), 'Worked interest on the contributions as well.', 'They were paid in on the last day.'),
      ],
    };
  },
  check(q) {
    return Math.abs(val(q, A.close) + val(q, A.paid) - val(q, A.in) - val(q, A.open) * (1 + percents(q)[0]! / 100));
  },
});

const actuarial = figureTemplate({
  id: 'A86.actuarial-gain-or-loss',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = draw(rng);
    const r = planYear(p);
    const o = p.obligation;
    const loss = r.actuarialLoss > 0;
    return {
      text: `The plan of ${pickCompany(rng)} has the figures below. The discount rate on 1 April 2026 is ${p.rate}%. What is the actuarial ${loss ? 'loss' : 'gain'} of 2026-27 on the obligation?`,
      tables: [money([[O.open, o.opening], [O.service, o.service], [A.paid, o.paid], [O.close, o.closing]])],
      conventions: ['Current service cost is measured on the last day of the year, and benefits are paid on that day.', 'The plan was not changed in the year.'],
      hints: ['Where would the obligation stand if all had gone as expected?', 'Interest for the year is added to the opening obligation.'],
      working: [
        { title: 'Interest cost', text: `${rupees(o.opening)} × ${p.rate}% = ${rupees(r.interestCost)}` },
        { title: 'Expected obligation', text: `${rupees(o.opening)} + ${rupees(r.interestCost)} + ${rupees(o.service)} − ${rupees(o.paid)} = ${rupees(o.closing - r.actuarialLoss)}` },
        { title: loss ? 'Actuarial loss' : 'Actuarial gain', text: `The difference from ${rupees(o.closing)}: ${rupees(Math.abs(r.actuarialLoss))}` },
      ],
      explanation: 'Interest and service raise the obligation, and payments lower it. What cannot be explained in this way comes from new assumptions or from events that differed from the old ones.',
      answer: Math.abs(r.actuarialLoss),
      errors: [
        err(Math.abs(r.actuarialLoss + r.interestCost), 'Left out the interest cost.', 'The obligation also grows through the passage of time.', true),
        err(Math.abs(o.closing - o.opening), 'Took the change in the obligation.', 'Interest, service and payments explain most of it.'),
        err(Math.abs(r.actuarialLoss + o.service), 'Left out the current service cost.', 'Work of the year adds to the obligation.'),
        err(Math.abs(r.actuarialLoss - (o.service * p.rate) / 100), 'Worked interest on the service cost as well.', 'The current service cost is measured at the end of the year, so it bears no interest in it.'),
        err(Math.abs(r.actuarialLoss - ((o.service - o.paid) * p.rate) / 100), 'Worked interest on the obligation after service and payments.', 'Interest runs on the opening obligation. Benefits were paid on the last day.'),
      ],
    };
  },
  check(q) {
    return Math.abs(val(q, O.close) + val(q, A.paid) - val(q, O.service) - val(q, O.open) * (1 + percents(q)[0]! / 100));
  },
});

const full = (p: PlanYear) => money([[O.open, p.obligation.opening], [A.open, p.assets.opening], [O.service, p.obligation.service], [A.in, p.assets.contributed], [A.paid, p.assets.paid], [O.close, p.obligation.closing], [A.close, p.assets.closing]]);

const charge = figureTemplate({
  id: 'A86.cost-in-profit-or-loss',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = draw(rng);
    const r = planYear(p);
    if (Math.abs(r.oci) < 20_000) return null;
    return {
      text: `The plan of ${pickCompany(rng)} has the figures below. The discount rate on 1 April 2026 is ${p.rate}%. What does this plan cost in profit or loss for 2026-27?`,
      tables: [full(p)],
      conventions: [IND_AS, AT_END],
      hints: ['Two parts of the cost go into profit or loss.', 'Remeasurements go elsewhere.'],
      working: [
        { title: 'Net interest', text: `(${rupees(p.obligation.opening)} − ${rupees(p.assets.opening)}) × ${p.rate}% = ${rupees(r.netInterest)}` },
        { title: 'Cost', text: `${rupees(p.obligation.service)} + ${rupees(r.netInterest)} = ${rupees(r.profitOrLoss)}` },
      ],
      explanation: 'Profit or loss takes the service cost and the net interest. Actuarial gains and losses, and the return on plan assets above or below the discount rate, go into other comprehensive income. The contribution moves money into the plan and is no cost.',
      answer: r.profitOrLoss,
      errors: [
        err(r.profitOrLoss + r.oci, 'Added the remeasurement.', 'It goes into other comprehensive income under Ind AS 19.', true),
        err(p.assets.contributed, 'Took the contribution.', 'It moves money into the plan and is no measure of the cost.'),
        err(p.obligation.service + r.interestCost, 'Left out the interest on the plan assets.', 'Interest is worked on the net liability.'),
        err(p.obligation.service, 'Left out the net interest.', 'The passage of time costs money as well.'),
        err(r.closingLiability - r.openingLiability, 'Took the change in the net liability.', 'Contributions have lowered it, and remeasurements are a part of it.'),
      ],
    };
  },
  check(q) {
    return val(q, O.service) + ((val(q, O.open) - val(q, A.open)) * percents(q)[0]!) / 100;
  },
});

const oci = figureTemplate({
  id: 'A86.remeasurement-of-the-year',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = draw(rng);
    const r = planYear(p);
    if (Math.abs(r.oci) < 20_000 || r.actuarialLoss < 0) return null;
    const loss = r.oci > 0;
    return {
      text: `The plan of ${pickCompany(rng)} has the figures below. The discount rate on 1 April 2026 is ${p.rate}%. What ${loss ? 'loss' : 'gain'} goes into other comprehensive income for 2026-27?`,
      tables: [full(p)],
      conventions: [IND_AS, AT_END, 'Leave out tax.'],
      hints: ['Find the closing figures that were to be expected, for the obligation and for the plan assets.', 'Compare them with the real ones.'],
      working: [
        { title: 'Obligation', text: `Expected ${rupees(p.obligation.closing - r.actuarialLoss)}, real ${rupees(p.obligation.closing)}: a loss of ${rupees(r.actuarialLoss)}` },
        { title: 'Plan assets', text: `Expected ${rupees(p.assets.closing - r.excessReturn)}, real ${rupees(p.assets.closing)}: a ${r.excessReturn > 0 ? 'gain' : 'loss'} of ${rupees(Math.abs(r.excessReturn))}` },
        { title: 'Together', text: `A ${loss ? 'loss' : 'gain'} of ${rupees(Math.abs(r.oci))}` },
      ],
      explanation: 'The expected closing figures hold interest at the discount rate, service, contributions and payments. Differences from them are remeasurements. They stay in equity and are not moved to profit or loss later.',
      answer: Math.abs(r.oci),
      errors: [
        err(Math.abs(r.actuarialLoss + r.excessReturn), 'Took the sign of the plan assets the wrong way round.', 'Plan assets above the expected figure are a gain, and below it a loss.', true),
        err(r.actuarialLoss, 'Left out the plan assets.', 'Their return differed from the discount rate as well.'),
        err(Math.abs(r.excessReturn), 'Left out the obligation.', 'The actuarial loss on it belongs here as well.'),
        err(Math.abs(r.oci + r.netInterest), 'Added the net interest.', 'It goes into profit or loss.'),
      ],
    };
  },
  check(q) {
    const r = 1 + percents(q)[0]! / 100;
    const want = (val(q, O.open) - val(q, A.open)) * r + val(q, O.service) - val(q, A.in);
    return Math.abs(val(q, O.close) - val(q, A.close) - want);
  },
});

// ---------------------------------------------------------------- c8: the charge under AS 15

const old = figureTemplate({
  id: 'A86.charge-under-as-15',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = draw(rng);
    const r = planYear(p);
    const rate = p.rate + rng.pick([1, 2]);
    const expected = (p.assets.opening * rate) / 100;
    const answer = chargeUnderAs15(p, expected);
    if (answer < 100_000 || Math.abs(r.oci) < 20_000 || r.actuarialLoss < 0 || r.actualReturn < 50_000 || !whole(answer, expected)) return null;
    const o = p.obligation;
    return {
      text: `${pickCompany(rng)} follows AS 15 and is not a small or medium-sized company. In 2026-27 its plan had a current service cost of ${rupees(o.service)}, an interest cost of ${rupees(r.interestCost)} and an actuarial loss on the obligation of ${rupees(r.actuarialLoss)}. The plan assets were expected to earn ${rupees(expected)}, and earned ${rupees(r.actualReturn)}. What is charged to the statement of profit and loss for this plan?`,
      conventions: [ONLY_AS, 'The plan was not changed in the year.'],
      hints: ['AS 15 has no other comprehensive income to send gains and losses to.', 'What is the difference between the expected and the real return called?'],
      working: [
        { title: 'Before gains and losses', text: `${rupees(o.service)} + ${rupees(r.interestCost)} − ${rupees(expected)} = ${rupees(o.service + r.interestCost - expected)}` },
        { title: 'Actuarial gains and losses', text: `Obligation: a loss of ${rupees(r.actuarialLoss)}. Plan assets: a ${r.actualReturn >= expected ? 'gain' : 'loss'} of ${rupees(Math.abs(r.actualReturn - expected))}` },
        { title: 'Charge', text: rupees(answer) },
      ],
      explanation: 'AS 15 charges actuarial gains and losses to profit and loss at once. The difference between the expected and the real return on plan assets is one of them. So in the end the real return counts.',
      answer,
      errors: [
        err(o.service + r.interestCost - expected, 'Left out actuarial gains and losses.', 'AS 15 takes them to profit and loss at once.', true),
        err(o.service + r.interestCost - expected + r.actuarialLoss, 'Left out the difference in the return on plan assets.', 'It is an actuarial gain or loss as well.'),
        err(o.service + r.interestCost - expected + r.actuarialLoss + (r.actualReturn - expected), 'Took the difference in the return the wrong way round.', 'A return above the expected one lowers the charge.'),
        err(o.service + r.interestCost + r.actuarialLoss, 'Left out the return on plan assets.', 'It lowers the cost of the plan.'),
      ],
    };
  },
  check(q) {
    const [s, i, l, , real] = amounts(q) as [number, number, number, number, number];
    return s + i + l - real;
  },
});

// ---------------------------------------------------------------- c7: past service cost and the Labour Codes

const past = figureTemplate({
  id: 'A86.better-plan-for-past-years',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const ind = rng.bool();
    const years = rng.pick([2, 3, 4, 5]);
    const vested = 20_000 * rng.int(15, 60);
    const open = 60_000 * rng.int(5, 25);
    const answer = ind ? vested + open : pastServiceAs15(vested, open, years);
    if (!whole(open / years) || open === vested) return null;
    return {
      text: `On 1 April 2026 ${pickCompany(rng)} improved its gratuity plan, for past years of service too. This raised the defined benefit obligation by ${rupees(vested + open)}. Of this, ${rupees(vested)} is for employees whose benefits have vested. The rest is for employees who need ${years} more years of service on average until their benefits vest. What past service cost is charged in 2026-27?`,
      conventions: [ind ? IND_AS : ONLY_AS],
      hints: ['Which set of standards applies?', ind ? 'Ind AS 19 does not ask whether benefits have vested.' : 'AS 15 treats vested benefits and the others in different ways.'],
      working: ind
        ? [{ title: 'Past service cost', text: `The whole rise: ${rupees(answer)}` }]
        : [{ title: 'Vested', text: `${rupees(vested)}, at once` }, { title: 'Not vested', text: `${rupees(open)} ÷ ${years} = ${rupees(open / years)}` }, { title: 'Charge', text: rupees(answer) }],
      explanation: ind
        ? 'Ind AS 19 charges past service cost in full when the plan is changed, whether or not benefits have vested.'
        : 'AS 15 charges the part for vested benefits at once. The rest is spread evenly over the average time until the benefits vest.',
      answer,
      errors: ind
        ? [
            err(pastServiceAs15(vested, open, years), 'Spread the part that has not vested.', 'This is the rule of AS 15. Ind AS 19 charges the whole at once.', true),
            err(vested, 'Took the vested part only.', 'Ind AS 19 makes no difference between the two parts.'),
            err((vested + open) / years, 'Spread the whole sum.', 'Nothing is spread under Ind AS 19.'),
            err(open, 'Took the part that has not vested.', 'Both parts are charged.'),
          ]
        : [
            err(vested + open, 'Charged the whole sum at once.', 'This is the rule of Ind AS 19. AS 15 spreads the part that has not vested.', true),
            err(vested, 'Left out the part that has not vested.', 'A share of it is charged each year.'),
            err((vested + open) / years, 'Spread the whole sum.', 'The vested part is charged at once.'),
            err(open / years, 'Left out the vested part.', 'It is charged at once.'),
          ],
    };
  },
  check(q) {
    const [all, vested] = amounts(q) as [number, number];
    const years = Number(/need (\d+) more/.exec(q.prompt.text)![1]);
    return q.conventions!.some((c) => c.includes('not Ind AS')) ? vested + (all - vested) / years : all;
  },
});

const W = { basic: 'Basic pay', da: 'Dearness allowance', hra: 'House rent allowance', conv: 'Conveyance allowance', over: 'Overtime allowance and commission' } as const;
const wages = figureTemplate({
  id: 'A86.wages-for-gratuity',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [basic, da, hra, conv, over] = [1000 * rng.int(15, 45), 500 * rng.int(4, 16), 1000 * rng.int(8, 30), 500 * rng.int(4, 20), 500 * rng.int(4, 24)];
    const core = basic + da;
    const others = hra + conv + over;
    const answer = wagesUnderCodes(core, others);
    const raised = others > core;
    if (!whole(answer) || Math.abs(others - core) < 4000) return null;
    return {
      text: `The monthly pay of an employee of ${pickCompany(rng)} in January 2027 is made up as below. What are the monthly wages on which gratuity is worked under the Code on Social Security, 2020?`,
      tables: [money([[W.basic, basic], [W.da, da], [W.hra, hra], [W.conv, conv], [W.over, over]])],
      conventions: ['There are no payments in kind. The limit for payments that are left out is one half of the total pay.'],
      hints: ['Which lines are wages by themselves?', 'Do the other lines come to more than one half of the total?'],
      working: [
        { title: 'Wages by themselves', text: `${rupees(basic)} + ${rupees(da)} = ${rupees(core)}` },
        { title: 'Other payments', text: `${rupees(others)}, against one half of the total: ${rupees((core + others) / 2)}` },
        { title: 'Wages', text: raised ? `${rupees(core)} + ${rupees(others - (core + others) / 2)} = ${rupees(answer)}` : `${rupees(core)}, as the other payments stay within the limit` },
      ],
      explanation: 'Basic pay, dearness allowance and retaining allowance are wages. Allowances such as house rent are left out, but only up to one half of the total. What goes beyond is added back.',
      answer,
      errors: [
        raised ? err(core, 'Left out the excess of the other payments.', 'What goes beyond one half of the total is added to the wages.', true) : err((core + others) / 2, 'Took one half of the total.', 'The half is a limit for the other payments. Wages may be higher.', true),
        err(core + others, 'Took the whole pay.', 'Allowances are left out up to one half of the total.'),
        err(basic, 'Took basic pay only.', 'Dearness allowance is a part of the wages.'),
        ...(raised ? [err(others, 'Took the other payments.', 'They are the part that is left out, up to the limit.')] : []),
        err(core + hra, 'Added house rent allowance.', 'It is one of the payments that are left out.'),
      ],
    };
  },
  check(q) {
    const core = val(q, W.basic) + val(q, W.da);
    const total = core + val(q, W.hra) + val(q, W.conv) + val(q, W.over);
    return Math.max(core, total / 2);
  },
});

export const figureTemplates: Template[] = [leave, profitShare, contribution, net, service, interest, assetsGain, actuarial, past, wages, obligation, charge, oci, old].map(twoMarks);
