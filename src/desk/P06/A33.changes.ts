/** A33.d3: AS 10: one machine changes its method and another its life, from now on; the older backward way for comparison. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, listed, money, signed, statement } from './A29.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const rate = rng.pick([10, 20]);
  const f = rate / 100;
  const costA = rng.step(2_00_000, 6_00_000, 50_000);
  const bookA = costA * (1 - f) ** 2;
  const lifeA = rng.pick([4, 5, 6, 8]);
  const scrapA = rng.step(2000, 20_000, 1000);
  const chargeA = (bookA - scrapA) / lifeA;
  const lifeB = 10;
  const goneB = rng.pick([4, 5, 6]);
  const yearlyB = rng.step(16_000, 40_000, 2000);
  const costB = yearlyB * lifeB;
  const bookB = costB - yearlyB * goneB;
  const overhaul = rng.step(40_000, 90_000, 5000);
  const leftB = rng.pick([7, 8, 9].filter((x) => x > lifeB - goneB));
  const chargeB = (bookB + overhaul) / leftB;
  const [oldA, oldB] = [bookA * f, yearlyB];
  const total = chargeA + chargeB;
  const effect = total - oldA - oldB;
  if (!clean(bookA, chargeA, chargeB, oldA) || Math.abs(effect) < 1000 || Math.abs(chargeA - oldA) < 500) return null;
  const direction = effect > 0 ? 'higher' : 'lower';
  // The older way: straight line from the day of purchase, over the whole life now expected.
  const back = costA - (2 * (costA - scrapA)) / (lifeA + 2);
  const gap = back - bookA;
  if (!Number.isInteger(back)) return null;
  return {
    prompt: {
      text: `A company that follows AS 10 reviews two machines on 1 April 2025.\n\n(i) Find the depreciation of each machine for the year ended 31 March 2026. (ii) Compare the total with the charge that the old estimates would have given without the overhaul. (iii) Explain why the depreciation of earlier years is not worked out again.`,
      tables: [
        listed(['Machine', 'Facts'], [
          ['A', `Bought on 1 April 2023 for ${inr(costA)}. Depreciation so far: ${rate}% a year on the written down value. From now on the straight-line method shows its use better. It will last ${lifeA} more years and then fetch ${inr(scrapA)}.`],
          ['B', `Bought on 1 April ${2025 - goneB} for ${inr(costB)}. Depreciation so far: straight line over ${lifeB} years, with no residual value. An overhaul on 1 April 2025 cost ${inr(overhaul)} and may be added to the cost. The machine will now last ${leftB} more years.`],
        ]),
      ],
    },
    conventions: ['No other asset is depreciated. All amounts are material.'],
    checkpoints: [
      money('bookA', 'Carrying amount of machine A on 1 April 2025', bookA, 'Two years on the written down value.'),
      money('chargeA', 'Depreciation of machine A', chargeA, 'Spread what is left, less the residual value, over the years to come.', (o) => ((o.bookA ?? 0) - scrapA) / lifeA),
      money('bookB', 'Carrying amount of machine B before the overhaul', bookB, `${goneB} equal charges have been made.`),
      money('chargeB', 'Depreciation of machine B', chargeB, 'The overhaul belongs to the amount that is spread.', (o) => ((o.bookB ?? 0) + overhaul) / leftB),
      money('effect', `Total depreciation is ${direction} by`, Math.abs(effect), `Under the old estimates the charge would be ${rate}% of the written down value for A, and one tenth of the cost for B.`, (o) => Math.abs((o.chargeA ?? 0) + (o.chargeB ?? 0) - (o.bookA ?? 0) * f - oldB)),
    ],
    answer: [
      {
        text: '**(i) and (ii) Depreciation of the year ended 31 March 2026**',
        tables: [
          statement('New and old estimates', [
            ['Cost', costA, costB],
            ['Less: depreciation up to 31 March 2025', -(costA - bookA), -(costB - bookB)],
            ['**Carrying amount on 1 April 2025**', bookA, bookB],
            ['Add: overhaul', null, overhaul],
            ['Less: residual value', -scrapA, null],
            ['**Amount to be spread**', bookA - scrapA, bookB + overhaul],
            ['Years that remain', String(lifeA), String(leftB)],
            ['**Depreciation of the year**', chargeA, chargeB],
            ['Charge under the old estimates', oldA, oldB],
            ['**Difference**', signed(chargeA - oldA).replace('₹ ', ''), signed(chargeB - oldB).replace('₹ ', '')],
          ], ['Machine A (₹)', 'Machine B (₹)']),
        ],
      },
      { text: `Total depreciation is ${inr(chargeA)} + ${inr(chargeB)} = ${inr(total)}. Under the old estimates it would be ${inr(oldA)} + ${inr(oldB)} = ${inr(oldA + oldB)}. The charge is ${inr(Math.abs(effect))} ${direction}, and so the profit is ${effect > 0 ? 'lower' : 'higher'} by this amount.` },
      {
        text: [
          '**(iii) Why the past is not touched**',
          '- AS 10 treats the method, the useful life and the residual value as **estimates** of how an asset is used up. All three are reviewed at least at each financial year end.',
          '- A change of an estimate under AS 5 works from the year of the change onwards. The earlier charges were right with what was known then.',
          '- The nature and the amount of a material change are disclosed.',
          `- An older rule treated a new method as a change of policy and worked the charges out again from the day of purchase. For machine A the carrying amount would then have become ${inr(back)}, and the difference of ${inr(Math.abs(gap))} would have gone to the profit of this year. This is no longer done.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Carrying amount of machine A of ${inr(bookA)}`),
      step(1, `Depreciation of machine A of ${inr(chargeA)}, after the residual value`),
      step(1, `Carrying amount of machine B of ${inr(bookB)}`),
      step(1, `Overhaul added, and depreciation of machine B of ${inr(chargeB)}`),
      step(1, `Comparison with the old estimates: ${inr(Math.abs(effect))} ${direction}`),
      step(1, 'Method, life and residual value named as estimates, reviewed at each year end'),
      step(0.5, 'The change applied from now on, without a new calculation of earlier years'),
      step(0.5, 'Disclosure of the nature and the amount of the change'),
    ],
    watch: [
      'Divide by the years that remain, and not by the whole life from the purchase.',
      'Do not pass an entry for the depreciation of earlier years. Older books still show such an entry.',
      'Regular repairs would be an expense. The overhaul is added only because the question allows it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const costA = grab(s, /1 April 2023 for ₹ ([\d,]+)/);
  const f = grab(s, /so far: (\d+)% a year/) / 100;
  const bookA = costA - costA * f - (costA - costA * f) * f;
  const chargeA = (bookA - grab(s, /then fetch ₹ ([\d,]+)/)) / grab(s, /last (\d) more years and/);
  const costB = grab(s, /1 April 20(?:19|20|21) for ₹ ([\d,]+)/);
  const age = 2025 - grab(s, /1 April (20(?:19|20|21)) for/);
  const bookB = costB - (costB / 10) * age;
  const chargeB = (bookB + grab(s, /cost ₹ ([\d,]+) and may/)) / grab(s, /now last (\d) more/);
  return agrees(s, { bookA, chargeA, bookB, chargeB, effect: Math.abs(chargeA + chargeB - bookA * f - costB / 10) });
}

export const changesUnit = unitsFor('A33')(3, 'A new method and a new life', 'Depreciation after a review under AS 10, with its effect and the reason', { build, verify });
