/** K31.d1, a whole question: three months with the same activity ratio and three different causes, in ratios, in rupees and in overtime. */
import { fixedOverhead } from '@/engine/costing/overheadSales';
import { hourRatios } from '@/engine/strategic/hourRatios';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, at, clean, grab, inr, num, pickFirm, plainCheck, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K31');

/** Days worked in the month with holidays, then capacity and efficiency of the slack month and of the rush. Each month comes to the same activity ratio. */
const QUARTERS = [
  { days: 22, slack: [80, 110], rush: [110, 80] },
  { days: 24, slack: [80, 120], rush: [120, 80] },
  { days: 23, slack: [80, 115], rush: [115, 80] },
  { days: 21, slack: [80, 105], rush: [105, 80] },
  { days: 21, slack: [70, 120], rush: [112, 75] },
  { days: 24, slack: [75, 128], rush: [120, 80] },
  { days: 22, slack: [80, 110], rush: [125, 70.4] },
] as const;
/** Which cause belongs to April, May and June. The rush always comes after the slack month. */
const ORDERS = [['holidays', 'slack', 'rush'], ['slack', 'rush', 'holidays'], ['slack', 'holidays', 'rush']] as const;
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
  const facts = {
    holidays: { days: q.days, worked: (budgeted * q.days) / 25 },
    slack: { days: 25, worked: (budgeted * q.slack[0]) / 100 },
    rush: { days: 25, worked: (budgeted * q.rush[0]) / 100 },
  };
  const months = rng.pick(ORDERS).map((cause, i) => ({ cause, name: ['April', 'May', 'June'][i]!, ...facts[cause] })).map((m) => {
    const larges = Math.round((standard * rng.pick([0.4, 0.45, 0.5, 0.55, 0.6])) / hl / 10) * 10;
    const smalls = (standard - larges * hl) / hs;
    const possible = people * 8 * m.days;
    return {
      ...m, larges, smalls, possible,
      r: hourRatios({ budgeted, possible, worked: m.worked, standard }),
      v: fixedOverhead({ rate, budgetedHours: budgeted, possibleHours: possible, hoursWorked: m.worked, standardHours: standard, actual: budgeted * rate }),
    };
  });
  type Month = (typeof months)[0];
  const [holidays, slack, rush] = (['holidays', 'slack', 'rush'] as const).map((c) => months.find((m) => m.cause === c)!) as [Month, Month, Month];
  const over = rush.worked - budgeted;
  const overtime = over * wage * 1.5;
  if (!clean(standard, overtime, ...months.flatMap((m) => [m.worked, m.larges, m.smalls])) || new Set(months.map((m) => m.larges)).size < 3) return null;
  const missing = 100 - activity;
  const closed = 25 - q.days;
  const quarter = { cal: holidays.v.calendar, cap: slack.v.capacity + rush.v.capacity, eff: slack.v.efficiency + rush.v.efficiency };
  const nilOr = (x: number) => (Math.abs(x) < 1e-6 ? 'Nil' : tag(x));
  const names = months.map((m) => m.name);
  const p = (x: number) => `${Math.round(x * 100) / 100}%`;

  const happened = {
    holidays: `the works stayed closed on ${closed} ${closed === 1 ? 'day' : 'days'} because of public holidays that the budget did not hold.`,
    slack: 'orders were short. One line stood still, and only the most experienced operators worked on the others.',
    rush: 'the orders came back. By then many of the old operators had left, new ones stood in their places, and overtime was worked.',
  };
  const reading = {
    holidays: 'only days were missing. On the days worked, hours and pace were exactly as planned. Nobody in the works can answer for public holidays.',
    slack: `the pace was ${p(slack.r.efficiency)}, better than the standard. The hours were missing because orders were short. The sales office should explain this, and not the works manager.`,
    rush: `here the pace is the problem, at ${p(rush.r.efficiency)}. But many operators were new. They need training, and a bonus does not replace it.`,
  };

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${large} with a standard time of ${hl} hours each and ${small} with ${hs} hours. ${people} operators work 8 hours a day, and each month is budgeted with 25 days. Fixed overheads are budgeted at ${inr(budgeted * rate)} a month, and this sum was spent in each month.\n\nThis happened in the quarter:\n${months.map((m) => `- ${m.name}: ${happened[m.cause]}`).join('\n')}\n\nThe managing director writes: “Activity was the same in all three months, and each time below the budget. So the works manager has failed three times in the same way. I want a bonus for speed.”\n\n(a) Work out the standard hours of each month, and the calendar, capacity, efficiency and activity ratios. Show that they fit together.\n(b) Express each ratio in rupees, as a variance of fixed overheads.\n(c) Overtime is paid at one and a half times the usual ${inr(wage)} an hour. What did it cost in ${rush.name}? Would it have been needed at the standard pace?\n(d) Answer the managing director, and recommend what to do.`,
      tables: [
        {
          head: ['Month', 'Days worked', 'Hours worked', `${large.charAt(0).toUpperCase()}${large.slice(1)} made`, `${small.charAt(0).toUpperCase()}${small.slice(1)} made`],
          rows: months.map((m) => [m.name, num(m.days), num(m.worked), num(m.larges), num(m.smalls)]),
        },
      ],
    },
    conventions: ['Work the capacity ratio on the hours budgeted for the days really worked. In the month with overtime, all hours above the budgeted ones were overtime.', AMOUNT_ONLY],
    checkpoints: [
      plainCheck('standard', 'Standard hours of the output of each month, in hours', standard, 'Units of both products × their standard times.'),
      rupeeCheck('calendar', towards(`Calendar variance of ${holidays.name}`, holidays.v.calendar), -holidays.v.calendar, 'Days lost × hours of a day × fixed overheads an hour.'),
      rupeeCheck('capacity', towards(`Capacity variance of ${slack.name}`, slack.v.capacity), -slack.v.capacity, 'Hours worked less budgeted hours × fixed overheads an hour.'),
      rupeeCheck('slackPace', towards(`Efficiency variance of ${slack.name}`, slack.v.efficiency), slack.v.efficiency, 'Standard hours less hours worked × fixed overheads an hour.', (own) => Math.abs((own.standard ?? 0) - slack.worked) * rate),
      rupeeCheck('rushPace', towards(`Efficiency variance of ${rush.name}`, rush.v.efficiency), -rush.v.efficiency, 'Standard hours less hours worked × fixed overheads an hour.', (own) => Math.abs((own.standard ?? 0) - rush.worked) * rate),
      rupeeCheck('overtime', `Overtime pay of ${rush.name}`, overtime, 'Hours above the budget × one and a half times the wage.'),
    ],
    answer: [
      {
        text: `**(a) Hours and ratios**\nBudgeted hours: ${people} × 8 × 25 = ${num(budgeted)} a month. Hours of the days worked in ${holidays.name}: ${people} × 8 × ${q.days} = ${num(holidays.possible)}.\n${months.map((m) => `${m.name}: ${num(m.larges)} × ${hl} + ${num(m.smalls)} × ${hs} = ${num(standard)} standard hours.`).join('\n')}`,
        tables: [
          statement('Control ratios', names, [
            ['Calendar: hours of the days worked ÷ budgeted hours', ...months.map((m) => p(m.r.calendar))],
            ['Capacity: hours worked ÷ hours of the days worked', ...months.map((m) => p(m.r.capacity))],
            ['Efficiency: standard hours ÷ hours worked', ...months.map((m) => p(m.r.efficiency))],
            ['**Activity: standard hours ÷ budgeted hours**', ...months.map((m) => p(m.r.activity))],
          ]),
        ],
      },
      { text: `In each month the first three ratios multiply to the last one, for example ${rush.name}: ${p(rush.r.capacity)} × ${p(rush.r.efficiency)} = ${p(activity)}.` },
      {
        text: `**(b) In rupees**\nFixed overheads an hour: ${inr(budgeted * rate)} ÷ ${num(budgeted)} = ${inr(rate)}.`,
        tables: [
          statement('Fixed overhead variances (₹)', [...names, 'Quarter'], [
            ['Calendar', ...months.map((m) => nilOr(m.v.calendar)), tag(quarter.cal)],
            ['Capacity', ...months.map((m) => nilOr(m.v.capacity)), nilOr(quarter.cap)],
            ['Efficiency', ...months.map((m) => nilOr(m.v.efficiency)), nilOr(quarter.eff)],
            ['**Volume**', ...months.map((m) => tag(m.v.volume)), tag(3 * holidays.v.volume)],
          ]),
        ],
      },
      {
        text: `Check: ${inr(budgeted * rate)} × (${p(activity)} − 100%) = ${way(holidays.v.volume)} in each month. As the budgeted sum was spent, there is no expenditure variance.\n\n**(c) Overtime of ${rush.name}**\n${num(rush.worked)} − ${num(budgeted)} = ${num(over)} hours × ${inr(wage * 1.5)} = ${inr(overtime)}.\nAt the standard pace the output needed ${num(standard)} hours, less than the ${num(budgeted)} hours that were there without overtime. So **no overtime would have been needed**. The ${inr(overtime)} is a price of the slow start of the new operators. It comes on top of the variances in (b).`,
      },
      {
        text: [
          '**(d) Answer to the managing director**',
          `**The three months have the same activity ratio of ${p(activity)}, but three different causes. A bonus for speed would fit none of them well.**`,
          ...months.map((m) => `- **${m.name}:** ${reading[m.cause]}`),
          `- **What to do:** put known holidays into the budget. Let the sales office warn the works early when orders fall or come back, so that new operators can be trained before the rush. In a slack month like ${slack.name}, the hours of the line that stands still can be used for this training.`,
          '- **Report** the three ratios beside the activity ratio each month, with the cause in one line. The activity ratio alone hides all of this.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Standard hours of ${num(standard)} in each month`),
      step(1, `Calendar, capacity and efficiency ratios of all three months`),
      step(0.5, `The ratios multiply to an activity ratio of ${p(activity)}`),
      step(0.5, `${holidays.name}: calendar variance ${way(holidays.v.calendar)}`),
      step(1, `${slack.name}: capacity ${way(slack.v.capacity)} and efficiency ${way(slack.v.efficiency)}`),
      step(1, `${rush.name}: capacity ${way(rush.v.capacity)} and efficiency ${way(rush.v.efficiency)}`),
      step(0.5, `Overtime of ${inr(overtime)}, not needed at the standard pace`),
      step(0.5, `${holidays.name}: nobody in the works can answer for the holidays`),
      step(0.5, `${slack.name}: a good pace, and orders that the sales office must explain`),
      step(0.5, `${rush.name}: new operators need training, so a bonus for speed misses the cause`),
      step(0.5, 'Steps to take that name facts of the case'),
    ],
    watch: [
      `All three months are ${missing}% below the budget. If your ratios are the same in all of them, you have stopped at the activity ratio.`,
      `In ${holidays.name}, take the capacity ratio on the hours of the days worked. If not, the lost days count twice.`,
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
  const days = [0, 1, 2].map((i) => at(s, 0, i, 1));
  // The month with holidays has fewer days, the slack one fewer hours on all its days, and the rush more hours than the budget.
  const closed = days.findIndex((d) => d < 25);
  const rush = worked.findIndex((w) => w > hours);
  const slack = 3 - closed - rush;
  if (closed < 0 || rush < 0 || slack > rush || standard.some((x) => Math.abs(x - standard[0]!) > 1e-6) || worked[closed] !== people * 8 * days[closed]!) return false;
  return agrees(s, {
    standard: standard[0]!,
    calendar: (25 - days[closed]!) * people * 8 * rate,
    capacity: (hours - worked[slack]!) * rate,
    slackPace: (standard[slack]! - worked[slack]!) * rate,
    rushPace: (worked[rush]! - standard[rush]!) * rate,
    overtime: (worked[rush]! - hours) * 1.5 * grab(s, /the usual ₹ ([\d,]+) an hour/),
  });
}
export const quarterUnit = unitOf(1, 'Three months, one activity ratio', 'Four ratios for three months, the same in rupees, the price of overtime, and an answer to a director who wants a bonus for speed', { build, verify });
