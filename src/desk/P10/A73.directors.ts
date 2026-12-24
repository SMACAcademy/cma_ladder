/** A73.d3: net profit under section 198, the limits of section 197, and remuneration paid above a limit. */
import { remunerationLimits } from '@/engine/accounting/scheduleThree';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const several = rng.bool();
  const before = rng.step(3_00_00_000, 6_00_00_000, 10_00_000);
  const others = rng.step(2_00_000, 3_00_000, 20_000);
  const voluntary = rng.step(4_00_000, 9_00_000, 50_000);
  const capital = rng.step(5_00_000, 12_00_000, 50_000);
  const cost = rng.step(40_00_000, 60_00_000, 1_00_000);
  const wdv = cost - rng.step(8_00_000, 15_00_000, 50_000);
  const above = rng.step(3_00_000, 9_00_000, 50_000);
  const sold = cost + above;
  const subsidy = rng.step(3_00_000, 6_00_000, 30_000);
  const interest = rng.step(8_00_000, 15_00_000, 60_000);
  const known = before + others + voluntary + capital - above;
  const rate = several ? 10 : 5;
  // The pay is chosen so that it ends above its limit: limit = rate × (known + pay).
  const over = rng.step(1_00_000, 6_00_000, 20_000);
  const pay = Math.ceil(((known * rate) / 100 + over) / ((100 - rate) / 100) / 10_000) * 10_000;
  const profit = known + pay;
  const limits = remunerationLimits(profit, several ? 2 : 1);
  const excess = pay - limits.managers;
  if (!clean(limits.managers, limits.others, limits.total, excess) || excess < 50_000 || excess > 8_00_000 || others >= limits.others || pay + others >= limits.total) return null;
  const who = pickCompany(rng);
  const top = several ? 'managing director and a whole-time director' : 'managing director';
  const paid = several ? 'Remuneration of the managing and whole-time directors' : 'Remuneration of the managing director';
  return {
    prompt: {
      text: `${who}, a public company, shows a profit before tax of ${inr(before)} for the year. It has a ${top}. Its other directors attend board meetings only. The items below were taken into that profit. Find the net profit for managerial remuneration, the limits that apply, and the remuneration paid above a limit.`,
      tables: [
        given([
          [paid, pay], ['Commission of the other directors', others], ['Debenture interest', interest], ['Payment to a former agent, made without any legal duty', voluntary],
          ['Loss on the sale of a branch undertaking', capital], ['Subsidy received from the State Government', subsidy],
        ], ['Charged or credited in the statement', '₹']),
        given([['Sold for', sold], ['Original cost', cost], ['Written down value on the day of sale', wdv]], ['Factory building, whose profit was credited in full', '₹']),
      ],
    },
    conventions: ['Depreciation in the books equals the amount that the Act allows. No special resolution has been passed, and sitting fees are ignored.'],
    checkpoints: [
      money('above', 'Profit on the building that does not count', above, 'Only the part of the price above original cost is left out.'),
      money('profit', 'Net profit for managerial remuneration', profit, 'Add back remuneration, voluntary payments and the capital loss. Interest and the subsidy stay as they are.', (o) => before + pay + others + voluntary + capital - (o.above ?? 0)),
      money('total', 'Overall limit for all directors', limits.total, 'Eleven per cent of the net profit.', (o) => (o.profit ?? 0) * 0.11),
      money('managers', several ? 'Limit for the managing and whole-time directors together' : 'Limit for the managing director', limits.managers, 'The rate depends on whether there is one such director or more.', (o) => ((o.profit ?? 0) * rate) / 100),
      money('others', 'Limit for the other directors together', limits.others, 'One per cent, as the company has a managing director.', (o) => (o.profit ?? 0) / 100),
      money('excess', 'Paid above the limit', excess, 'Compare each group with its own limit.', (o) => pay - (o.managers ?? 0)),
    ],
    answer: [
      {
        text: `**1. Net profit under section 198**\nProfit on the building: ${inr(sold)} − ${inr(wdv)} = ${inr(sold - wdv)}. Of this, ${inr(cost)} − ${inr(wdv)} = ${inr(cost - wdv)} only gives back past depreciation, and credit is given for it. The rest, ${inr(sold)} − ${inr(cost)} = ${inr(above)}, is a capital profit.`,
        tables: [
          statement('Net profit for managerial remuneration', [
            ['Profit before tax, as in the statement', before],
            [`Add: ${paid}`, pay],
            ['Add: Commission of the other directors', others],
            ['Add: Payment made without a legal duty', voluntary],
            ['Add: Capital loss on the sale of a branch undertaking', capital],
            ['Less: Capital profit on the building', -above],
            ['**Net profit under section 198**', profit],
          ]),
        ],
      },
      { text: 'Debenture interest is rightly deducted, and a subsidy from a government counts as income. Neither needs an adjustment.' },
      {
        text: '**2. Limits under section 197**',
        tables: [
          statement('Limits and payments', [
            [several ? 'Managing and whole-time directors together' : 'Managing director', `${rate}%`, limits.managers, pay],
            ['Other directors together', '1%', limits.others, others],
            ['All directors', '11%', limits.total, pay + others],
          ], ['Rate', 'Limit ₹', 'Paid ₹'], 'Group'),
        ],
      },
      { text: `**3. Result**\n${paid} is above its limit by ${inr(pay)} − ${inr(limits.managers)} = ${inr(excess)}, though the total is within 11%. Unless the members approve it by special resolution, the excess is held in trust for the company and has to be refunded.` },
    ],
    guide: [
      step(1, `Capital profit on the building of ${inr(above)} left out, and the rest kept`),
      step(1, 'Remuneration of all directors added back'),
      step(1, 'The voluntary payment and the capital loss added back'),
      step(0.5, 'No adjustment for debenture interest or the subsidy, with a reason'),
      step(0.5, `Net profit of ${inr(profit)}`),
      step(1, `Limit of ${inr(limits.managers)} at ${rate}% for the ${several ? 'managing and whole-time directors together' : 'managing director'}`),
      step(0.5, `Limit of ${inr(limits.others)} at 1% for the other directors`),
      step(0.5, `Overall limit of ${inr(limits.total)} at 11%`),
      step(1, `Excess of ${inr(excess)}, and what has to be done about it`),
    ],
    watch: [
      'The rates apply to the net profit under section 198, and not to the profit in the statement.',
      'Test each group against its own limit. A total within 11% is not enough.',
      several ? 'The limit of 10% is for both of them together, and not for each.' : 'One managing director has a limit of 5%. The limit of 10% needs more than one such director.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (l: string) => figure(s, l);
  const several = s.prompt.text.includes('and a whole-time director');
  const pay = v(several ? 'Remuneration of the managing and whole-time directors' : 'Remuneration of the managing director');
  const above = v('Sold for') - v('Original cost');
  const profit = grab(s, /before tax of ₹ ([\d,]+)/) + pay + v('Commission of the other directors') + v('Payment to a former agent, made without any legal duty') + v('Loss on the sale of a branch undertaking') - above;
  const managers = profit * (several ? 0.1 : 0.05);
  return agrees(s, { above, profit, total: Math.round(profit * 0.11), managers: Math.round(managers), others: profit / 100, excess: Math.round(pay - managers) });
}

export const directorsUnit = unitsFor('A73')(3, 'What the directors may be paid', 'Net profit under section 198, the limits of section 197, and an excess', { build, verify });
