/** D05.d2: a dashboard of one firm: plan to date, attainment, pace needed, a weighted score, and what the page should say. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck, plainCheck, rupeeCheck, tidy } from './finance.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const FIRMS = ['Sindhu Appliances', 'Vagdevi Books', 'Himadri Travels', 'Panchami Foods', 'Arka Solar'] as const;
const LAKH = 1_00_000;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const months = rng.pick([6, 8, 9]);
  const year = rng.step(480, 1200, 120);
  const plan = (year * months) / 12;
  const s1 = rng.int(82, 97);
  const sold = (plan * s1) / 100;
  const pace = (year - sold) / (12 - months);
  const [callsPlan, custPlan] = [rng.step(400, 900, 100), rng.step(200, 500, 50)];
  const [s2, s3] = [rng.step(90, 108, 2), rng.step(110, 118, 2)];
  const [calls, cust] = [(callsPlan * s2) / 100, (custPlan * s3) / 100];
  const w = rng.pick([[50, 30, 20], [60, 20, 20], [40, 40, 20]] as const);
  const score = tidy((s1 * w[0] + s2 * w[1] + s3 * w[2]) / 100);
  if (!clean(plan, tidy(sold * LAKH), tidy(pace * LAKH), calls, cust, score) || !Number.isInteger(sold * 100)) return null;
  const now = sold / months;
  const cells = (x: number) => inr(tidy(x * LAKH));
  const front = score >= 100 ? 'looks as if all were well' : 'does not show where the trouble lies';
  return {
    prompt: {
      text: `The board of ${firm} gets a dashboard after ${months} months of the year. Sales for the whole year are planned at ${cells(year)}, spread evenly over twelve months. So far, sales of ${cells(sold)} have been made. The two other figures are given with their targets to date.\n\n(a) Find the sales planned to date and the percentage of them reached. Why would it be wrong to compare the sales so far with the plan of the year?\n(b) What must sales be in each remaining month, on average, to reach the plan of the year?\n(c) Work out the percentage reached for the two other figures, and the weighted score.\n(d) What does the score hide, and what should the dashboard show beside each figure? Give two points.`,
      tables: [{ head: ['Figure', 'Weight in the score', 'Target to date', 'Actual'], rows: [['Sales', `${w[0]}%`, 'To be found', cells(sold)], ['Service calls settled in a day', `${w[1]}%`, num(callsPlan), num(calls)], ['New customers', `${w[2]}%`, num(custPlan), num(cust)]] }],
    },
    conventions: ['Percentage reached is actual ÷ target to date × 100. The score is the sum of percentage reached × weight.'],
    checkpoints: [
      rupeeCheck('plan', 'Sales planned to date', plan * LAKH, `The part of the yearly plan that was due after ${months} months.`),
      percentCheck('sales', 'Percentage of planned sales reached', s1, 'Actual sales over sales planned to date.', (x) => tidy((sold * LAKH * 100) / (x.plan || 1))),
      rupeeCheck('pace', 'Sales needed in each remaining month', tidy(pace * LAKH), 'What is left of the yearly plan, over the months that are left.'),
      percentCheck('calls', 'Percentage reached, service calls', s2, 'Actual over target to date.'),
      percentCheck('cust', 'Percentage reached, new customers', s3, 'Actual over target to date.'),
      plainCheck('score', 'Weighted score, in per cent', score, 'Each percentage times its weight, added up.', (x) => tidy(((x.sales ?? 0) * w[0] + (x.calls ?? 0) * w[1] + (x.cust ?? 0) * w[2]) / 100)),
    ],
    answer: [
      { text: `**(a) Sales against the plan to date**\nPlanned to date: ${cells(year)} × ${months}/12 = ${cells(plan)}\nReached: ${cells(sold)} ÷ ${cells(plan)} = ${s1}%\nThe plan of the year also covers ${12 - months} months that have not begun. Set against it, the firm would seem to have reached only ${toDecimals((sold / year) * 100, 1)}%, which would be a false alarm.` },
      { text: `**(b) Pace needed**\nLeft to sell: ${cells(year)} − ${cells(sold)} = ${cells(year - sold)}\nEach month: ${cells(year - sold)} ÷ ${12 - months} = ${cells(pace)}\nSo far the average has been ${cells(Math.round(now * 100) / 100)} a month, so sales have to rise.` },
      {
        text: '**(c) Weighted score**',
        tables: [{ caption: 'Score to date', head: ['Figure', 'Reached', 'Weight', 'Reached × weight'], rows: [
          ['Sales', `${s1}%`, `${w[0]}%`, `${tidy((s1 * w[0]) / 100)}%`], ['Service calls settled in a day', `${s2}%`, `${w[1]}%`, `${tidy((s2 * w[1]) / 100)}%`], ['New customers', `${s3}%`, `${w[2]}%`, `${tidy((s3 * w[2]) / 100)}%`], ['**Score**', '', '**100%**', `**${score}%**`],
        ] }],
      },
      { text: `**(d) What the page should say**\nThe score of ${score}% ${front}: new customers at ${s3}% soften the gap in sales, which stand at ${s1}%. The parts have to stand beside it.\n1. Each figure needs a yardstick, such as the target to date and last year.\n2. Each figure needs the date up to which it runs, and its unit.\nA short word on the reason for the gap in sales, and on what is being done, would help the board more than another chart.` },
    ],
    guide: [
      step(1, `Sales planned to date: ${cells(plan)}`),
      step(0.5, `${s1}% of the planned sales reached`),
      step(0.5, 'The reason for not using the plan of the whole year'),
      step(1, `Sales of ${cells(pace)} needed in each remaining month`),
      step(1, `${s2}% and ${s3}% reached for service calls and new customers`),
      step(1, `Weighted score of ${score}%`),
      step(1, 'The score hides the gap in sales behind the good result in new customers'),
      step(1, 'Two things to show beside each figure, such as a yardstick and the date'),
    ],
    watch: ['Compare with the plan to date, and find the pace from the plan of the year. Do not mix the two.', 'The weights belong to the percentages reached. Rupees and numbers of customers cannot be added.', 'Other points in (d) earn the marks, such as a trend, a limit for red and amber, or the reason for a gap.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [months, year, sold] = [grab(s, /after (\d+) months/), grab(s, /planned at ₹ ([\d,]+)/), grab(s, /sales of ₹ ([\d,]+)/)];
  const plan = (year / 12) * months;
  const w = (l: string) => figure(s, l) / 100;
  const rate = (l: string) => (figure(s, l, 3) / figure(s, l, 2)) * 100;
  const [calls, cust, sales] = [rate('Service calls settled in a day'), rate('New customers'), (sold / plan) * 100];
  return agrees(s, { plan, sales, pace: (year - sold) / (12 - months), calls, cust, score: sales * w('Sales') + calls * w('Service calls settled in a day') + cust * w('New customers') });
}

export const boardUnit = unitsFor('D05')(2, 'Reading a dashboard: plan to date, pace and score', 'Percentages reached, the pace needed for the rest of the year, a weighted score, and its limits', { build, verify });
