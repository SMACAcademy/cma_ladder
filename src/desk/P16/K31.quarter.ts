/** K31.d1, a whole question: three months with the same activity ratio and three different causes, in ratios, in rupees and in overtime. */
import { fixedOverhead } from '@/engine/costing/overheadSales';
import { hourRatios } from '@/engine/strategic/hourRatios';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, at, clean, grab, inr, num, pickFirm, plainCheck, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K31');

/** Days worked of 25, then capacity and efficiency of May and of June. Each month comes to the same activity ratio. */
const QUARTERS = [
  { days: 22, may: [80, 110], june: [110, 80] },
  { days: 24, may: [80, 120], june: [120, 80] },
  { days: 23, may: [80, 115], june: [115, 80] },
  { days: 21, may: [80, 105], june: [105, 80] },
  { days: 21, may: [70, 120], june: [112, 75] },
  { days: 24, may: [75, 128], june: [120, 80] },
  { days: 22, may: [80, 110], june: [125, 70.4] },
] as const;
const GOODS = [['door locks', 'padlocks'], ['bed frames', 'cots'], ['cooking stoves', 'lamps'], ['tool boxes', 'trays'], ['garden gates', 'grilles']] as const;

function build(rng: Rng): DeskSheet | null {
  const q = rng.pick(QUARTERS);
  const [large, small] = rng.pick(GOODS);
  const people = rng.step(20, 90, 5);
  const budgeted = people * 8 * 25;
  const activity = q.days * 4;
  const standard = (budgeted * activity) / 100;
  const [hl, hs] = rng.pick([[4, 2], [5, 2], [4, 3], [5, 3], [3, 2], [6, 2.5]] as const);
  const rate = rng.step(40, 120, 10);
  const wage = rng.step(60, 120, 10);
  const months = [
    { name: 'April', days: q.days, worked: (budgeted * q.days) / 25 },
    { name: 'May', days: 25, worked: (budgeted * q.may[0]) / 100 },
    { name: 'June', days: 25, worked: (budgeted * q.june[0]) / 100 },
  ].map((m) => {
    const larges = Math.round((standard * rng.pick([0.4, 0.45, 0.5, 0.55, 0.6])) / hl / 10) * 10;
    const smalls = (standard - larges * hl) / hs;
    const possible = people * 8 * m.days;
    return {
      ...m, larges, smalls, possible,
      r: hourRatios({ budgeted, possible, worked: m.worked, standard }),
      v: fixedOverhead({ rate, budgetedHours: budgeted, possibleHours: possible, hoursWorked: m.worked, standardHours: standard, actual: budgeted * rate }),
    };
  });
  const [april, may, june] = months as [(typeof months)[0], (typeof months)[0], (typeof months)[0]];
  const over = june.worked - budgeted;
  const overtime = over * wage * 1.5;
  if (!clean(standard, overtime, ...months.flatMap((m) => [m.worked, m.larges, m.smalls])) || new Set(months.map((m) => m.larges)).size < 3) return null;
  const missing = 100 - activity;
  const closed = 25 - q.days;
  const quarter = { cal: april.v.calendar, cap: may.v.capacity + june.v.capacity, eff: may.v.efficiency + june.v.efficiency };
  const p = (x: number) => `${Math.round(x * 100) / 100}%`;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${large} with a standard time of ${hl} hours each and ${small} with ${hs} hours. ${people} operators work 8 hours a day, and each month is budgeted with 25 days. Fixed overheads are budgeted at ${inr(budgeted * rate)} a month, and this sum was spent in each month.\n\nThis happened in the quarter:\n- April: the works stayed closed on ${closed} ${closed === 1 ? 'day' : 'days'} because of public holidays that the budget did not hold.\n- May: orders were short. One line stood still, and only the most experienced operators worked on the others.\n- June: the orders came back. Many new operators were taken on in a hurry, and overtime was worked.\n\nThe managing director writes: “Activity was the same in all three months, and each time below the budget. So the works manager has failed three times in the same way. I want a bonus for speed.”\n\n(a) Work out the standard hours of each month, and the calendar, capacity, efficiency and activity ratios. Show that they fit together.\n(b) Express each ratio in rupees, as a variance of fixed overheads.\n(c) Overtime is paid at one and a half times the usual ${inr(wage)} an hour. What did it cost in June? Would it have been needed at the standard pace?\n(d) Answer the managing director, and recommend what to do.`,
      tables: [
        {
          head: ['Month', 'Days worked', 'Hours worked', `${large.charAt(0).toUpperCase()}${large.slice(1)} made`, `${small.charAt(0).toUpperCase()}${small.slice(1)} made`],
          rows: months.map((m) => [m.name, num(m.days), num(m.worked), num(m.larges), num(m.smalls)]),
        },
      ],
    },
    conventions: ['Work the capacity ratio on the hours budgeted for the days really worked. In June all hours above the budgeted ones were overtime.', AMOUNT_ONLY],
    checkpoints: [
      plainCheck('standard', 'Standard hours of the output of each month, in hours', standard, 'Units of both products × their standard times.'),
      rupeeCheck('calendar', towards('Calendar variance of April', april.v.calendar), -april.v.calendar, 'Days lost × hours of a day × fixed overheads an hour.'),
      rupeeCheck('capacity', towards('Capacity variance of May', may.v.capacity), -may.v.capacity, 'Hours worked less budgeted hours × fixed overheads an hour.'),
      rupeeCheck('mayPace', towards('Efficiency variance of May', may.v.efficiency), may.v.efficiency, 'Standard hours less hours worked × fixed overheads an hour.', (own) => Math.abs((own.standard ?? 0) - may.worked) * rate),
      rupeeCheck('junePace', towards('Efficiency variance of June', june.v.efficiency), -june.v.efficiency, 'Standard hours less hours worked × fixed overheads an hour.', (own) => Math.abs((own.standard ?? 0) - june.worked) * rate),
      rupeeCheck('overtime', 'Overtime pay of June', overtime, 'Hours above the budget × one and a half times the wage.'),
    ],
    answer: [
      {
        text: `**(a) Hours and ratios**\nBudgeted hours: ${people} × 8 × 25 = ${num(budgeted)} a month. Hours of the days worked in April: ${people} × 8 × ${q.days} = ${num(april.possible)}.\n${months.map((m) => `${m.name}: ${num(m.larges)} × ${hl} + ${num(m.smalls)} × ${hs} = ${num(standard)} standard hours.`).join('\n')}`,
        tables: [
          statement('Control ratios', ['April', 'May', 'June'], [
            ['Calendar: hours of the days worked ÷ budgeted hours', p(april.r.calendar), p(may.r.calendar), p(june.r.calendar)],
            ['Capacity: hours worked ÷ hours of the days worked', p(april.r.capacity), p(may.r.capacity), p(june.r.capacity)],
            ['Efficiency: standard hours ÷ hours worked', p(april.r.efficiency), p(may.r.efficiency), p(june.r.efficiency)],
            ['**Activity: standard hours ÷ budgeted hours**', p(april.r.activity), p(may.r.activity), p(june.r.activity)],
          ]),
        ],
      },
      { text: `In each month the first three ratios multiply to the last one, for example June: ${p(june.r.capacity)} × ${p(june.r.efficiency)} = ${p(activity)}.` },
      {
        text: `**(b) In rupees**\nFixed overheads an hour: ${inr(budgeted * rate)} ÷ ${num(budgeted)} = ${inr(rate)}.`,
        tables: [
          statement('Fixed overhead variances (₹)', ['April', 'May', 'June', 'Quarter'], [
            ['Calendar', tag(april.v.calendar), 'Nil', 'Nil', tag(quarter.cal)],
            ['Capacity', 'Nil', tag(may.v.capacity), tag(june.v.capacity), tag(quarter.cap)],
            ['Efficiency', 'Nil', tag(may.v.efficiency), tag(june.v.efficiency), tag(quarter.eff)],
            ['**Volume**', tag(april.v.volume), tag(may.v.volume), tag(june.v.volume), tag(3 * april.v.volume)],
          ]),
        ],
      },
      {
        text: `Check: ${inr(budgeted * rate)} × (${p(activity)} − 100%) = ${way(april.v.volume)} in each month. As the budgeted sum was spent, there is no expenditure variance.\n\n**(c) Overtime of June**\n${num(june.worked)} − ${num(budgeted)} = ${num(over)} hours × ${inr(wage * 1.5)} = ${inr(overtime)}.\nAt the standard pace the output needed ${num(standard)} hours, less than the ${num(budgeted)} hours that were there without overtime. So **no overtime would have been needed**. The ${inr(overtime)} is a price of the slow start of the new operators. It comes on top of the variances in (b).`,
      },
      {
        text: [
          '**(d) Answer to the managing director**',
          `**The three months have the same activity ratio of ${p(activity)}, but three different causes. A bonus for speed would fit none of them well.**`,
          `- **April:** only days were missing. On the days worked, hours and pace were exactly as planned. Nobody in the works can answer for public holidays.`,
          `- **May:** the pace was ${p(may.r.efficiency)}, better than the standard. The hours were missing because orders were short. The sales office should explain this, and not the works manager.`,
          `- **June:** here the pace is the problem, at ${p(june.r.efficiency)}. But the operators were new. They need training, and a bonus does not replace it.`,
          `- **What to do:** put known holidays into the budget. Let the sales office warn the works early when orders fall or come back, so that new operators can be trained before the rush. In a slack month like May, the hours of the line that stands still can be used for this training.`,
          '- **Report** the three ratios beside the activity ratio each month, with the cause in one line. The activity ratio alone hides all of this.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Standard hours of ${num(standard)} in each month`),
      step(1, `Calendar, capacity and efficiency ratios of all three months`),
      step(0.5, `The ratios multiply to an activity ratio of ${p(activity)}`),
      step(0.5, `April: calendar variance ${way(april.v.calendar)}`),
      step(1, `May: capacity ${way(may.v.capacity)} and efficiency ${way(may.v.efficiency)}`),
      step(1, `June: capacity ${way(june.v.capacity)} and efficiency ${way(june.v.efficiency)}`),
      step(0.5, `Overtime of ${inr(overtime)}, not needed at the standard pace`),
      step(0.5, 'April: nobody in the works can answer for the holidays'),
      step(0.5, 'May: a good pace, and orders that the sales office must explain'),
      step(0.5, 'June: new operators need training, so a bonus for speed misses the cause'),
      step(0.5, 'Steps to take that name facts of the case'),
    ],
    watch: [
      `All three months are ${missing}% below the budget. If your ratios are the same in all of them, you have stopped at the activity ratio.`,
      'In April, take the capacity ratio on the hours of the days worked. If not, the lost days count twice.',
      'Overtime is extra pay. It is not a part of the fixed overhead variances.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const people = grab(s, /(\d+) operators work/);
  const [hl, hs] = [grab(s, /standard time of ([\d.]+) hours each/), grab(s, / with ([\d.]+) hours\. /)];
  const hours = people * 200;
  const rate = grab(s, /budgeted at ₹ ([\d,]+) a month/) / hours;
  const standard = [0, 1, 2].map((i) => at(s, 0, i, 3) * hl + at(s, 0, i, 4) * hs);
  const worked = [0, 1, 2].map((i) => at(s, 0, i, 2));
  if (standard.some((x) => Math.abs(x - standard[0]!) > 1e-6) || worked[0] !== people * 8 * at(s, 0, 0, 1)) return false;
  return agrees(s, {
    standard: standard[0]!,
    calendar: (25 - at(s, 0, 0, 1)) * people * 8 * rate,
    capacity: (hours - worked[1]!) * rate,
    mayPace: (standard[1]! - worked[1]!) * rate,
    junePace: (worked[2]! - standard[2]!) * rate,
    overtime: (worked[2]! - hours) * 1.5 * grab(s, /the usual ₹ ([\d,]+) an hour/),
  });
}
export const quarterUnit = unitOf(1, 'Three months, one activity ratio', 'Four ratios for three months, the same in rupees, the price of overtime, and an answer to a director who wants a bonus for speed', { build, verify });
