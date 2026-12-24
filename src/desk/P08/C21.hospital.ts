/** C21.d4: profit of a care unit, contribution of a patient-day and the break-even point. */
import { breakEvenDays } from '@/engine/costing/service';
import type { Rng } from '@/generators/rng';
import { pickHospital } from '@/generators/C/C21.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { add, head, line, near, read, rows, unitOf } from './C21.shared';
import { agrees, clean, figure, inr, num, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const h = pickHospital(rng);
  const beds = 5 * rng.int(5, 9);
  const [busy, slack, part] = [10 * rng.int(12, 20), 10 * rng.int(6, 12), beds - 5 * rng.int(1, 3)];
  const extra = 10 * rng.int(20, 60);
  const days = beds * busy + part * slack + extra;
  const hire = 25 * rng.int(6, 14);
  const each = 10 * rng.int(90, 140);
  const variable = each * days;
  const [fees, food, linen] = [near(rng, 0.42 * variable, 0.04 * variable, 1000), near(rng, 0.17 * variable, 0.02 * variable, 1000), near(rng, 0.08 * variable, 0.01 * variable, 1000)];
  const medicine = variable - fees - food - linen - hire * extra;
  const gain = 50 * rng.int(18, 30);
  const charge = each + gain;
  const need = 10 * Math.round((days * (0.5 + 0.3 * rng.next())) / 10);
  const fixed = need * gain;
  const rent = 1000 * Math.round((fixed * 0.16) / 12_000);
  const [heads, nurses] = [rng.int(2, 3), rng.int(5, 8)];
  const [headPay, nursePay] = [1000 * Math.round((fixed * 0.14) / (heads * 12_000)), 1000 * Math.round((fixed * 0.4) / (nurses * 12_000))];
  const staff = [12 * rent, 12 * heads * headPay, 12 * nurses * nursePay] as const;
  const other = fixed - add(staff);
  const profit = gain * days - fixed;
  if (!clean(medicine, other, rent, headPay, nursePay, profit) || medicine < 0.1 * variable || other < 0.1 * fixed || headPay <= nursePay) return null;
  const wanted = 10 * Math.round((days * (1.05 + 0.15 * rng.next())) / 10);
  const target = gain * wanted - fixed;

  const checkpoints: Checkpoint[] = [
    { id: 'days', label: 'Patient-days of the year', unit: 'plain', value: days, tolerance: 1, look: 'Beds in use × days for each part of the year, and the hired beds.' },
    { id: 'variable', label: 'Variable costs of the year', unit: 'rupees', value: variable, tolerance: 1, look: 'Fees, food, medicines, laundry and the hire of extra beds.' },
    { id: 'gain', label: 'Contribution of one patient-day', unit: 'rupees', value: gain, tolerance: 0.5, look: 'Charge less variable cost of one patient-day.', fromOwn: (own) => charge - (own.variable ?? 0) / (own.days ?? 1) },
    { id: 'fixed', label: 'Fixed costs of the year', unit: 'rupees', value: fixed, tolerance: 1, look: 'Twelve months of rent and salaries, and the other fixed costs.' },
    { id: 'profit', label: 'Profit of the year', unit: 'rupees', value: profit, tolerance: 1, look: 'Contribution of all the patient-days less fixed costs.', fromOwn: (own) => (own.gain ?? 0) * (own.days ?? 0) - (own.fixed ?? 0) },
    { id: 'need', label: 'Break-even patient-days', unit: 'plain', value: need, tolerance: 1, look: 'Fixed costs ÷ contribution of one patient-day.', fromOwn: (own) => breakEvenDays(own.fixed ?? 0, own.gain ?? 1, 0) },
  ];
  return {
    prompt: {
      text: `${h} runs a care unit of ${beds} beds in a hired building. In the year all the beds were in use on ${busy} days, and ${part} beds on another ${slack} days. The unit was closed on the other days. On some of the busy days extra beds were hired at ${inr(hire)} a bed for a day, for ${extra} bed-days in all. The unit charged each patient ${inr(charge)} a day.\n\nRent is ${inr(rent)} a month. There are ${heads} supervisors at ${inr(headPay)} a month each and ${nurses} nurses at ${inr(nursePay)} a month each. Doctors are paid for each visit.\n\n(a) Prepare a statement of profit for the year that shows contribution.\n(b) Find the break-even point in patient-days.\n(c) Next year the unit aims at a profit of ${inr(target)}. How many patient-days does it need, if charges and costs stay as they are?`,
      tables: [{ head: ['Other costs of the year', 'Amount'], rows: rows([['Fees of doctors', fees], ['Food for patients', food], ['Medicines', medicine], ['Laundry', linen], ['Repairs and office, fixed', other]]) }],
    },
    conventions: ['Fees of doctors, food, medicines, laundry and the hire of extra beds vary with patient-days. All other costs are fixed.', 'Rent and salaries are paid for all twelve months.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement of profit for the year**',
        tables: [
          {
            head: ['Particulars', '₹'],
            rows: [
              line(`Income, ${num(days)} × ${num(charge)}`, charge * days, true),
              head('Less: variable costs'),
              line('Fees of doctors', fees),
              line('Food for patients', food),
              line('Medicines', medicine),
              line('Laundry', linen),
              line(`Hire of beds, ${extra} × ${num(hire)}`, hire * extra),
              line('Total variable costs', variable, true),
              line('Contribution', gain * days, true),
              head('Less: fixed costs'),
              line(`Rent, ${num(rent)} × 12`, staff[0]),
              line(`Supervisors, ${heads} × ${num(headPay)} × 12`, staff[1]),
              line(`Nurses, ${nurses} × ${num(nursePay)} × 12`, staff[2]),
              line('Repairs and office', other),
              line('Total fixed costs', fixed, true),
              line('Profit', profit, true),
            ],
          },
        ],
      },
      {
        text: [
          '**Workings**',
          `1. Patient-days: ${beds} × ${busy} + ${part} × ${slack} + ${extra} = ${num(days)}.`,
          `2. Variable cost of a patient-day: ${inr(variable)} ÷ ${num(days)} = ${inr(each)}. Contribution: ${inr(charge)} − ${inr(each)} = ${inr(gain)}.`,
          '',
          `**(b)** Break-even point: ${inr(fixed)} ÷ ${inr(gain)} = **${num(need)} patient-days**.`,
          '',
          `**(c)** Patient-days for the profit: (${inr(fixed)} + ${inr(target)}) ÷ ${inr(gain)} = **${num(wanted)}**.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${num(days)} patient-days, with the hired beds`),
      step(0.5, `Income of ${inr(charge * days)}`),
      step(1, `Variable costs of ${inr(variable)}, with the hire of beds`),
      step(1, `Fixed costs of ${inr(fixed)}, for twelve months`),
      step(1, `Statement that shows contribution and a profit of ${inr(profit)}`),
      step(0.5, `Contribution of ${inr(gain)} from one patient-day`),
      step(1, `Break-even point of ${num(need)} patient-days`),
      step(1, `${num(wanted)} patient-days for the profit asked in part (c)`),
    ],
    watch: [
      'Rent and salaries are given for a month. Take them for twelve months, although the unit was closed on some days.',
      'The hire of extra beds is a variable cost. It arises only when more patients come.',
      'For part (c) add the profit to the fixed costs, then divide by the contribution of one patient-day.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const f = (l: string) => figure(s, l);
  const extra = read(t, /for (\d+) bed-days/);
  const days = read(t, /unit of (\d+) beds/) * read(t, /use on (\d+) days/) + read(t, /and (\d+) beds on/) * read(t, /another (\d+) days/) + extra;
  const variable = f('Fees of doctors') + f('Food for patients') + f('Medicines') + f('Laundry') + extra * read(t, /hired at ₹ ([\d,]+)/);
  const fixed = 12 * (read(t, /Rent is ₹ ([\d,]+)/) + read(t, /are (\d+) supervisors/) * read(t, /supervisors at ₹ ([\d,]+)/) + read(t, /and (\d+) nurses/) * read(t, /nurses at ₹ ([\d,]+)/)) + f('Repairs and office, fixed');
  const income = days * read(t, /patient ₹ ([\d,]+) a day/);
  const gain = (income - variable) / days;
  const wanted = (fixed + read(t, /profit of ₹ ([\d,]+)\. How/)) / gain;
  return (s.answer.at(-1)?.text.includes(`**${num(wanted)}**`) ?? false) && agrees(s, { days, variable, gain, fixed, profit: income - variable - fixed, need: fixed / gain });
}

export const hospitalUnit = unitOf(4, 'A care unit: profit and break-even point', 'Patient-days, a statement with contribution, and two targets', { build, verify });
