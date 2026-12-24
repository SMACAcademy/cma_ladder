/** A63.d3: two buildings from one loan, with a late start, a strike, a rainy spell, and one building ready before the other. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, money, pickCompany, statement } from './A60.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const STARTS = [{ on: '1 May 2025', gone: 1 }, { on: '1 June 2025', gone: 2 }, { on: '1 July 2025', gone: 3 }] as const;
const STRIKES = [{ from: '1 October 2025', to: '31 December 2025', months: 3 }, { from: '1 November 2025', to: '28 February 2026', months: 4 }, { from: '1 September 2025', to: '31 January 2026', months: 5 }] as const;
const FIRST = [{ on: '30 June 2026', months: 3 }, { on: '31 July 2026', months: 4 }, { on: '31 August 2026', months: 5 }] as const;
const SECOND = [{ on: '31 December 2026', months: 9 }, { on: '30 November 2026', months: 8 }, { on: '31 January 2027', months: 10 }] as const;

function build(rng: Rng): DeskSheet | null {
  const i = rng.pick([8, 9, 10, 12]);
  const [a, b] = [6 * LAKH * rng.int(5, 12), 6 * LAKH * rng.int(6, 15)];
  const [start, strike, first, second] = [rng.pick(STARTS), rng.pick(STRIKES), rng.pick(FIRST), rng.pick(SECOND)];
  const month = (x: number) => (x * i) / 1200;
  const on = 12 - start.gone - strike.months;
  const year = ((a + b) * i) / 100;
  const y1 = month(a + b) * on;
  const [a2, b2] = [month(a) * first.months, month(b) * second.months];
  if (a === b || !clean(month(a), month(b), y1)) return null;
  const [a1, b1] = [month(a) * on, month(b) * on];
  const who = pickCompany(rng);
  const park = 'Business Park under Construction';
  return {
    prompt: {
      text: `On 1 April 2025 ${who} took a loan of ${inr(a + b)} at ${i}% a year for a business park of two buildings. It paid the whole sum to a builder on that day: ${inr(a)} for the North building and ${inr(b)} for the South building. Each building can be used without the other. Work on plans and permits began on ${start.on}. From ${strike.from} to ${strike.to} all work stopped because of a strike. In July 2026 rain, which is usual there in that month, held up the work on site. The North building was ready for use on ${first.on}, though its first tenant came only in December 2026. The South building was ready on ${second.on}, except for the colour of some walls, which the tenant chose in March 2027. State how the interest of each stretch of time is treated under AS 16. Prepare the Interest Account for the years ended 31 March 2026 and 31 March 2027, and a statement of the cost of each building.`,
    },
    conventions: ['Interest is paid on 31 March of each year. The loan is not repaid in these two years.'],
    checkpoints: [
      money('y1', 'Interest capitalised in 2025-26', y1, 'Leave out the months before any activity and the months of the strike.'),
      money('e1', 'Interest charged to profit and loss in 2025-26', year - y1, 'The rest of the interest of the year.', (o) => year - (o.y1 ?? 0)),
      money('a2', 'Interest capitalised on the North building in 2026-27', a2, 'Up to the day on which it was ready for use, whoever moved in later.'),
      money('b2', 'Interest capitalised on the South building in 2026-27', b2, 'Up to the day on which substantially all the work was complete. The usual rain does not count as a stop.'),
      money('e2', 'Interest charged to profit and loss in 2026-27', year - a2 - b2, 'The interest of the year, less the two amounts capitalised.', (o) => year - (o.a2 ?? 0) - (o.b2 ?? 0)),
    ],
    answer: [
      {
        text: [
          '**1. Treatment under AS 16**',
          `- **1 April 2025 to the start on ${start.on}:** money was spent and interest ran, but no activity was in progress. The interest is an expense.`,
          '- **Plans and permits:** technical and administrative work is activity, so capitalising begins.',
          `- **Strike, ${strike.months} months:** active development was interrupted for an extended period. Capitalising is suspended, and the interest is an expense.`,
          '- **Rain in July 2026:** it is a usual delay and a necessary part of building there. Capitalising goes on for any building not yet ready.',
          `- **North building after ${first.on}:** it can be used without the other, and it was ready. Capitalising ceases for it, whether or not a tenant has come.`,
          `- **South building after ${second.on}:** substantially all the work was complete. Painting to the wish of a tenant is a minor matter.`,
        ].join('\n'),
      },
      {
        text: '**2. Interest Account**',
        tables: [
          account('Interest Account for the year ended 31 March 2026', ['₹'], [['31 March 2026: To Bank A/c', year]], [[`31 March 2026: By ${park} A/c`, y1], ['31 March 2026: By Profit and Loss A/c', year - y1]]),
          account('Interest Account for the year ended 31 March 2027', ['₹'], [['31 March 2027: To Bank A/c', year]], [[`31 March 2027: By ${park} A/c, North`, a2], [`31 March 2027: By ${park} A/c, South`, b2], ['31 March 2027: By Profit and Loss A/c', year - a2 - b2]]),
        ],
      },
      {
        text: '**3. Cost of the buildings**',
        tables: [
          statement('Cost when ready for use', [
            ['Paid to the builder', a, b],
            [`Interest of 2025-26, ${on} months`, a1, b1],
            [`Interest of 2026-27, ${first.months} and ${second.months} months`, a2, b2],
            ['**Cost**', a + a1 + a2, b + b1 + b2],
          ], ['North ₹', 'South ₹']),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Interest of a month: ${inr(a)} × ${i}% ÷ 12 = ${inr(month(a))} for North, and ${inr(b)} × ${i}% ÷ 12 = ${inr(month(b))} for South.`,
          `2. Months capitalised in 2025-26: 12 − ${start.gone} before the start − ${strike.months} of strike = ${on}.`,
          `3. Interest of a full year: ${inr(a + b)} × ${i}% = ${inr(year)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Capitalising begins on ${start.on}, with work on plans and permits`),
      step(1, 'Interest of the strike treated as an expense, with the reason'),
      step(0.5, 'The usual rain does not suspend capitalising'),
      step(1, 'Each building judged by itself, from the day it was ready for use'),
      step(1, `Interest of ${inr(y1)} capitalised in 2025-26`),
      step(0.5, `Interest of ${inr(a2)} on the North building in 2026-27`),
      step(0.5, `Interest of ${inr(b2)} on the South building in 2026-27`),
      step(1, 'Interest Account balanced for both years'),
      step(0.5, 'Statement of the cost of each building'),
    ],
    watch: [
      'Being ready for use ends the period. The day on which a tenant comes does not matter.',
      'A strike is not a necessary part of building. Rain that is usual at the place is.',
      'The plans count as activity, even though nothing can be seen on the site.',
    ],
  };
}

const at = (s: string) => new Date(`${s} UTC`);
/** Whole months from the first of one month to the last day of another. */
const span = (from: string, to: string) => (at(to).getUTCFullYear() - at(from).getUTCFullYear()) * 12 + at(to).getUTCMonth() - at(from).getUTCMonth() + 1;
const day = (s: DeskSheet, re: RegExp) => re.exec(s.prompt.text)?.[1] ?? '';

function verify(s: DeskSheet): boolean {
  const [loan = NaN, a = NaN, b = NaN] = inText(s);
  const i = grab(s, /at (\d+)% a year/) / 1200;
  const strike = span(day(s, /From (\d+ \w+ \d+) to/), day(s, /From \d+ \w+ \d+ to (\d+ \w+ \d+)/));
  const y1 = loan * i * (span(day(s, /permits began on (\d+ \w+ \d+)/), '31 March 2026') - strike);
  const a2 = a * i * span('1 April 2026', day(s, /North building was ready for use on (\d+ \w+ \d+)/));
  const b2 = b * i * span('1 April 2026', day(s, /South building was ready on (\d+ \w+ \d+)/));
  return a + b === loan && agrees(s, { y1, e1: loan * i * 12 - y1, a2, b2, e2: loan * i * 12 - a2 - b2 });
}

export const parkUnit = unitsFor('A63')(3, 'Two buildings, a strike and a rainy month', 'When capitalising starts, pauses and stops, with the Interest Account for two years', { build, verify });
