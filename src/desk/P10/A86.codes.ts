/** A86.d5: what the Labour Codes did to gratuity and leave: charges of 2025-26 and 2026-27 under Ind AS 19 and AS 15, and the accounts for 2024-25. */
import { pastServiceIndAs } from '@/engine/accounting/employeeBenefits';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

/** Months of 2025-26 from 1 December 2025. */
const FIRST = 4;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const m = rng.pick([24, 30, 36, 40]);
  const vested = 20_000 * rng.int(30, 120);
  const month = 1000 * rng.int(8, 40);
  const rest = month * m;
  const leave = 10_000 * rng.int(15, 60);
  const pay = 10_000 * rng.int(8, 40);
  const all = pastServiceIndAs(vested, rest);
  const ind25 = all + leave;
  const [spread25, spread26] = [month * FIRST, month * 12];
  const as25 = vested + spread25 + leave + pay;
  const left = month * (m - FIRST - 12);
  if (!clean(all, ind25, as25, left) || rest >= vested || new Set([vested, rest, leave, pay, spread25, spread26, left]).size < 7) return null;
  return {
    prompt: {
      text: `The four Labour Codes came into force on 21 November 2025. The accounts of ${who} end on 31 March. The Codes changed the wages on which gratuity and leave are worked out. For work of earlier years the gratuity obligation rose by ${inr(all)}, of which ${inr(vested)} is for vested benefits. The rest vests after ${m} months on average. The obligation for leave, which staff may keep for many years, rose by ${inr(leave)}. A part of this leave has not vested.\n\nIn March 2026 the company raised pay by more than its actuary had assumed. This raised the gratuity obligation by a further ${inr(pay)}.\n\n(a) Show what these matters cost in 2025-26 and in 2026-27 under Ind AS 19.\n(b) Do the same under AS 15. The company would not be a small or medium-sized one.\n(c) A group company had not yet approved its accounts for the year ended 31 March 2025 when the Codes came into force. How are the Codes treated in those accounts?`,
    },
    conventions: ['If a cost is spread, count from 1 December 2025.', 'Leave out interest and tax. Nothing else changes until 31 March 2027.'],
    checkpoints: [
      money('ind25', 'Profit or loss for 2025-26 under Ind AS 19', ind25, 'Two changes of the plans by law. Does it matter whether benefits have vested? Where does the pay rise go?'),
      money('spread25', 'Gratuity not vested: charge of 2025-26 under AS 15', spread25, 'Four months of 2025-26 are counted.'),
      money('as25', 'Statement of profit and loss for 2025-26 under AS 15', as25, 'Four items belong here. Only one of them is spread.', (o) => vested + leave + pay + (o.spread25 ?? 0)),
      money('spread26', 'Charge of 2026-27 under AS 15', spread26, 'A full year of the part that is spread.', (o) => (o.spread25 ?? 0) * 3),
      money('left', 'Past service cost not yet charged on 31 March 2027 under AS 15', left, 'Take off the charges of both years.', (o) => rest - (o.spread25 ?? 0) - (o.spread26 ?? 0)),
    ],
    answer: [
      {
        text: `**What each rise is**\n- The rise through the Codes comes from a change of the plans by law. It is **past service cost**: ${inr(all)} for gratuity and ${inr(leave)} for leave.\n- The rise of ${inr(pay)} comes from pay that differs from the estimate. It is an **actuarial loss**.\n- Gratuity is a post-employment benefit. Leave that can be kept for years is an other long-term benefit.`,
      },
      {
        text: '**(a) Ind AS 19**\nPast service cost is charged when the plan changes, vested or not. All of it falls in 2025-26.',
        tables: [
          statement('Cost under Ind AS 19', [
            ['Gratuity: past service cost', all, 0],
            ['Leave: past service cost', leave, 0],
            ['**Profit or loss**', ind25, 0],
            ['Other comprehensive income: actuarial loss on gratuity', pay, 0],
          ], ['2025-26 ₹', '2026-27 ₹']),
        ],
      },
      {
        text: `**(b) AS 15**\nGratuity that had not vested: ${num(all)} − ${num(vested)} = ${inr(rest)}, spread evenly over ${m} months, or ${inr(month)} a month. For 2025-26: ${num(month)} × ${FIRST} = ${inr(spread25)}. For 2026-27: ${num(month)} × 12 = ${inr(spread26)}. Past service cost on leave is not spread.`,
        tables: [
          statement('Charge to the statement of profit and loss under AS 15', [
            ['Gratuity: vested part', vested, 0],
            ['Gratuity: part that had not vested', spread25, spread26],
            ['Leave: past service cost', leave, 0],
            ['Actuarial loss on gratuity', pay, 0],
            ['**Charge**', as25, spread26],
          ], ['2025-26 ₹', '2026-27 ₹']),
        ],
      },
      {
        text: `On 31 March 2027 the part not yet charged is ${num(rest)} − ${num(spread25)} − ${num(spread26)} = **${inr(left)}**. It is charged over the ${m - FIRST - 12} months that follow. Until then AS 15 deducts it from the obligation in the balance sheet.`,
      },
      {
        text: '**(c) Accounts for the year ended 31 March 2025**\nOn that day the Codes were not in force. Their coming into force is a non-adjusting event, so the figures stay as they are. If the effect is material, it is disclosed with an estimate: in the notes under Ind AS 10, and in the report of the board under AS 4.',
      },
    ],
    guide: [
      step(1, 'Rise through the Codes named as past service cost, and the pay rise as an actuarial loss'),
      step(1, `Ind AS 19: ${inr(ind25)} in profit or loss for 2025-26, and nothing in 2026-27`),
      step(1, 'Ind AS 19: actuarial loss in other comprehensive income'),
      step(1, `AS 15: vested part at once, and ${inr(spread25)} of the rest for four months`),
      step(1, `AS 15: leave and actuarial loss charged at once, ${inr(as25)} in all`),
      step(1, `AS 15: ${inr(spread26)} in 2026-27, and ${inr(left)} still to be charged`),
      step(1, 'Accounts for 2024-25: non-adjusting event, disclosed if material'),
    ],
    watch: [
      'Do not spread the rise for leave under AS 15. Spreading is only for post-employment benefits such as gratuity.',
      'Do not call the whole rise an actuarial loss. A new law changes the promise, and a pay rise above the estimate does not.',
      'Accounts under AS 15 go on bearing the Codes after 2025-26. Accounts under Ind AS do not.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [all, vested, m, leave, pay] = [g(/obligation rose by ₹ ([\d,]+)/), g(/of which ₹ ([\d,]+)/), g(/after (\d+) months/), g(/many years, rose by ₹ ([\d,]+)/), g(/a further ₹ ([\d,]+)/)];
  const share = (months: number) => ((all - vested) * months) / m;
  // From the other end: what AS 15 has not charged yet by each year-end.
  return agrees(s, { ind25: all + leave, spread25: share(4), as25: all + leave + pay - share(m - 4), spread26: share(m - 4) - share(m - 16), left: share(m - 16) });
}

export const codesUnit = unitsFor('A86')(5, 'Gratuity and leave under the Labour Codes', 'Charges of two years under Ind AS 19 and AS 15, and the accounts of the year before', { build, verify });
