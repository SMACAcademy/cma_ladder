/** A60.d3: a plant with a duty to dismantle: cost, the provision over two years, and a new estimate. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, money, pickCompany } from './A60.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

/** Present value of ₹ 1, by rate and years, to three places. */
const FACTORS = { 8: { 8: 0.54, 10: 0.463, 12: 0.397 }, 10: { 8: 0.467, 10: 0.386, 12: 0.319 } } as const;

function build(rng: Rng): DeskSheet | null {
  const rate = rng.pick([8, 10] as const);
  const life = rng.pick([8, 10, 12] as const);
  const f = FACTORS[rate][life];
  const sum = rng.step(6_00_000, 30_00_000, 1_00_000);
  const pv = Math.round(sum * f);
  const cost = life * rng.step(3_00_000, 9_00_000, 10_000);
  const price = cost - pv;
  const first = (pv * rate) / 100;
  const second = ((pv + first) * rate) / 100;
  const end = pv + first + second;
  const left = life - 2;
  const book = (cost * left) / life;
  const rise = left * rng.step(4000, 15_000, 1000);
  const dep = cost / life;
  const later = (book + rise) / left;
  if (!clean(first, second, end, book, later) || price < pv) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} built a treatment plant on leased land for ${inr(price)}. It was ready for use on 1 April 2024 and has a life of ${life} years. The lease requires the plant to be taken down at the end of its life, at a cost then of ${inr(sum)}. The discount rate is ${rate}%, and ₹ 1 due after ${life} years is worth ₹ ${f} now. On 1 April 2026 the present value of the duty is estimated afresh at ${inr(end + rise)}. Find the cost of the plant. Prepare the Provision for Dismantling Account for the years ended 31 March 2025 and 31 March 2026, and find the depreciation for 2026-27.`,
    },
    conventions: ['The company uses the cost model and the straight-line method, with no residual value. The discount rate has not changed.'],
    checkpoints: [
      money('pv', 'Provision on 1 April 2024', pv, 'The future sum, brought to its worth on the day the plant is ready.'),
      money('cost', 'Cost of the plant', cost, 'The price and the first estimate of the duty.', (o) => price + (o.pv ?? 0)),
      money('end', 'Provision on 31 March 2026, before the new estimate', end, 'Two years of unwinding have been added, the second on a larger amount.', (o) => (o.pv ?? 0) * (1 + rate / 100) ** 2),
      money('charge', 'Total charge to profit and loss for 2025-26', dep + second, 'Depreciation, and the unwinding of the second year.', (o) => (o.cost ?? 0) / life + (o.pv ?? 0) * (1 + rate / 100) * (rate / 100)),
      money('later', 'Depreciation for 2026-27', later, 'Add the rise in the provision to what is left of the plant, and spread it over the years left.', (o) => ((o.cost ?? 0) * (left / life) + end + rise - (o.end ?? 0)) / left),
    ],
    answer: [
      { text: `**1. Cost of the plant**\n${inr(sum)} × ${f} = ${inr(pv)} is the present value of the duty. Cost: ${inr(price)} + ${inr(pv)} = ${inr(cost)}.` },
      {
        text: '**2. Provision for dismantling**',
        tables: [
          account('Provision for Dismantling Account for the year ended 31 March 2025', ['₹'], [['31 March 2025: To Balance c/d', pv + first]], [['1 April 2024: By Plant A/c', pv], [`31 March 2025: By Finance Cost A/c, ${rate}% of ${inr(pv)}`, first]]),
          account('Provision for Dismantling Account for the year ended 31 March 2026', ['₹'], [['31 March 2026: To Balance c/d', end]], [['1 April 2025: By Balance b/d', pv + first], [`31 March 2026: By Finance Cost A/c, ${rate}% of ${inr(pv + first)}`, second]]),
        ],
      },
      {
        text: [
          '**3. Depreciation**',
          `Up to 31 March 2026: ${inr(cost)} ÷ ${life} = ${inr(dep)} a year. The charge to profit and loss for 2025-26 is ${inr(dep)} + ${inr(second)} = ${inr(dep + second)}.`,
          `Plant on 1 April 2026: ${inr(cost)} − 2 × ${inr(dep)} = ${inr(book)}.`,
          `Rise in the provision: ${inr(end + rise)} − ${inr(end)} = ${inr(rise)}. It is added to the plant: ${inr(book)} + ${inr(rise)} = ${inr(book + rise)}.`,
          `Depreciation for 2026-27: ${inr(book + rise)} ÷ ${left} = ${inr(later)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Present value of the duty of ${inr(pv)}`),
      step(1, `Cost of the plant of ${inr(cost)}`),
      step(1, 'Unwinding of the first year charged as finance cost, and not added to the plant'),
      step(1, `Unwinding of the second year of ${inr(second)}, worked on the increased provision`),
      step(0.5, 'Both accounts balanced, with the balance brought down'),
      step(1, `Charge for 2025-26 of ${inr(dep + second)}`),
      step(1, `Rise in the provision of ${inr(rise)} added to the plant`),
      step(0.5, `Depreciation for 2026-27 of ${inr(later)}`),
    ],
    watch: [
      'Compare the new estimate with the provision as it has grown, and not with the first figure.',
      'Nothing of the past two years is worked again. A new estimate acts only on the years to come.',
      `The new amount is spread over the ${left} years left, and not over ${life}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [price = NaN, sum = NaN, , f = NaN, fresh = NaN] = inText(s);
  const [r, life] = [grab(s, /rate is (\d+)%/) / 100, grab(s, /life of (\d+) years/)];
  const pv = Math.round(sum * f);
  const cost = price + pv;
  const end = Math.round(pv * (1 + r) * (1 + r));
  return agrees(s, { pv, cost, end, charge: Math.round(cost / life + pv * (1 + r) * r), later: Math.round((cost - (2 * cost) / life + fresh - end) / (life - 2)) });
}

export const dismantlingUnit = unitsFor('A60')(3, 'A plant that has to be taken down', 'Cost, the provision for two years, and depreciation after a new estimate', { build, verify });
