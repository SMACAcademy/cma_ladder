/** A86.d3: projected unit credit for one employee over three years, and a new estimate of the last salary. */
import { toDecimals } from '@/engine/math/round';
import { projectedUnitCredit } from '@/engine/accounting/employeeBenefits';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const rate = rng.pick([5, 8, 10, 12]);
  const pct = rng.pick([10, 20, 25]);
  const first = 10_000 * rng.int(8, 24);
  const f = 1 + rate / 100;
  const unit = Math.round(first * f * f * 100) / 100;
  const salary = Math.round((unit * 10_000) / pct) / 100;
  const years = projectedUnitCredit(unit, rate, 3).map((y) => ({ opening: Math.round(y.opening * 100) / 100, interest: Math.round(y.interest * 100) / 100, service: Math.round(y.service * 100) / 100, closing: Math.round(y.closing * 100) / 100 }));
  const more = rng.pick([5, 10]);
  const at2 = years[1]!.closing;
  const loss = (at2 * more) / 100;
  if (!clean(unit, salary, loss, ...years.flatMap((y) => [y.service, y.closing]), years[1]!.interest, years[2]!.interest) || salary < 400_000) return null;
  const q = toDecimals(f, 2);
  return {
    prompt: {
      text: `An employee joined ${who} on 1 April 2024 and will leave on 31 March 2027. On that day the plan pays ${pct}% of the salary of the last year for each year of service. At the start this last yearly salary was expected to be ${inr(salary)}. The discount rate is ${rate}% throughout. The company uses the projected unit credit method and follows Ind AS.\n\n(a) Show the current service cost, the interest and the obligation for each of the three years, if all goes as expected at the start.\n(b) Suppose that on 31 March 2026 the company expected a last salary that is ${more}% higher. What changes on that day, and where is it shown?`,
    },
    conventions: ['The plan has no assets. The employee is certain to stay for all three years.', `Find a present value by dividing by ${q} for each year.`],
    checkpoints: [
      money('unit', 'Benefit earned in each year', unit, 'The plan pays a share of the last salary for each year.'),
      money('s1', 'Current service cost of 2024-25', first, 'The unit of the first year is paid two years after its end.', (o) => (o.unit ?? 0) / f / f),
      money('s2', 'Current service cost of 2025-26', years[1]!.service, 'One year less of discounting.', (o) => (o.unit ?? 0) / f),
      money('d2', 'Obligation on 31 March 2026', at2, 'Two units have been earned, and one year is left.', (o) => (2 * (o.unit ?? 0)) / f),
      money('loss', 'Actuarial loss on 31 March 2026 in part (b)', loss, 'All units earned so far grow with the last salary.', (o) => ((o.d2 ?? 0) * more) / 100),
    ],
    answer: [
      {
        text: `**(a) Three years**\nBenefit earned in each year: ${num(salary)} × ${pct}% = **${inr(unit)}**. Its present value at the end of each year is the current service cost:\n- 2024-25: ${num(unit)} ÷ ${q} ÷ ${q} = ${inr(first)}\n- 2025-26: ${num(unit)} ÷ ${q} = ${inr(years[1]!.service)}\n- 2026-27: ${inr(unit)}, as it is paid on the last day`,
        tables: [
          statement('Obligation by year', years.map((y, i): [string, number, number, number, number] => [['2024-25', '2025-26', '2026-27'][i]!, y.opening, y.interest, y.service, y.closing]), ['Opening ₹', 'Interest ₹', 'Service cost ₹', 'Closing ₹'], 'Year'),
        ],
      },
      { text: `At the end the obligation is 3 × ${num(unit)} = ${inr(3 * unit)}. This is what the plan pays on 31 March 2027.` },
      {
        text: `**(b) A higher last salary**\nThe two units earned so far depend on the last salary, so the obligation of ${inr(at2)} rises by ${more}%. This is an actuarial loss of **${inr(loss)}**, as an assumption has changed and not the plan. It goes into other comprehensive income. The obligation becomes ${inr(at2 + loss)}.`,
      },
      { text: `From 2026-27 the interest and the current service cost are worked on the new figures, so both are ${more}% higher.` },
    ],
    guide: [
      step(1, `Benefit for each year of service: ${inr(unit)}`),
      step(1, 'Current service cost of each year at present value'),
      step(1, `Interest at ${rate}% on the opening obligation`),
      step(1, `Obligation of ${inr(at2)} after two years`),
      step(1, `Obligation of ${inr(3 * unit)} at the end, equal to the payment`),
      step(1, `Actuarial loss of ${inr(loss)} on the units earned so far`),
      step(1, 'Shown in other comprehensive income, as an assumption has changed'),
    ],
    watch: [
      'Work on the last salary that is expected, and not on the salary of today.',
      'Interest is kept apart from current service cost. The first is a cost of time, and the second of work.',
      'A new estimate of salaries brings an actuarial gain or loss. Past service cost arises only if the plan itself is changed.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const unit = (g(/expected to be ₹ ([\d,]+)/) * g(/pays (\d+)% of the salary/)) / 100;
  const v = 1 / (1 + g(/discount rate is (\d+)%/) / 100);
  const d2 = 2 * unit * v;
  return agrees(s, { unit, s1: unit * v * v, s2: d2 / 2, d2, loss: d2 * (1 + g(/that is (\d+)% higher/) / 100) - d2 });
}

export const creditUnit = unitsFor('A86')(3, 'One employee, three years of service', 'Projected unit credit by year, and a new estimate of the last salary', { build, verify });
