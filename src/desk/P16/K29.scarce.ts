/** K29.d1, a whole question: a month with a scarce material, reported in the usual way and at relevant cost, and an offer that saves waste. */
import { relevantUsage } from '@/engine/strategic/relevantVariance';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, at, apart, eitherWay, grab, inr, num, nums, pickFirm, pickMonth, rupeeCheck, statement, step, tag, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K29');

const GOODS = [
  { goods: 'chair seats', one: 'seat', material: 'cane', cause: 'a harvest was poor', tool: 'a cutting table with a laser' },
  { goods: 'pump housings', one: 'housing', material: 'bronze', cause: 'a smelter closed', tool: 'a new set of moulds' },
  { goods: 'riding saddles', one: 'saddle', material: 'hide', cause: 'its export was limited', tool: 'a cutting plan by computer' },
  { goods: 'cable drums', one: 'drum', material: 'copper strip', cause: 'a mine abroad closed', tool: 'a new winding machine' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const per = rng.int(2, 5);
  const [std, lost] = [rng.step(60, 180, 10), rng.step(40, 200, 10)];
  const contribution = lost * per;
  const [hours, wage, other] = [rng.int(2, 4), rng.step(70, 130, 10), rng.step(30, 90, 10)];
  const price = contribution + per * std + hours * wage + other;
  const planned = rng.step(1000, 3000, 100);
  const short = rng.step(40, 160, 20);
  const made = planned - short;
  const kilos = planned * per;
  const paid = std + eitherWay(rng, [2, 3, 4, 5, 6]);
  const sold = price + eitherWay(rng, [5, 10, 15, 20]);
  const worked = made * hours + eitherWay(rng, [40, 60, 90, 120, 150]);
  const usage = relevantUsage({ standard: made * per, actual: kilos, standardPrice: std, contribution, perUnit: per });
  const budget = planned * contribution;
  const [volume, salesPrice, matPrice, pace] = [-short * contribution, made * (sold - price), kilos * (std - paid), (made * hours - worked) * wage];
  const actual = made * (sold - other) - kilos * paid - worked * wage;
  const share = rng.pick([40, 50, 60]);
  const cured = (short * per * share) / 100;
  const [bySaving, byRelevant] = [cured * std, cured * (std + lost)];
  const rent = Math.round((byRelevant * rng.pick([0.7, 0.75, 0.8, 0.85, 1.15, 1.2])) / 500) * 500;
  if (std === lost || bySaving > 0.95 * rent || actual <= 0 || Math.abs(byRelevant - rent) < 1000 || !apart(volume, salesPrice, matPrice, usage.usual, usage.relevant, pace)) return null;
  const pays = byRelevant > rent;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${g.goods}. The ${g.material} for them has been scarce since ${g.cause}: no more than ${num(kilos)} kg can be had in a month. This is enough for ${num(planned)} ${g.goods} at standard, and that was the plan for ${pickMonth(rng)}. More could be sold at any time. Workers are hired by the hour, as needed. In the month all the ${g.material} was used, and ${num(made)} ${g.goods} were made and sold.\n\nThe sales manager is asked to explain the adverse sales volume variance.\n\n(a) Lead from the budgeted to the actual contribution in the usual way.\n(b) Do the same with the usage variance at its relevant cost.\n(c) A supplier offers ${g.tool} for a rent of ${inr(rent)} a month. It would save ${share}% of the ${g.material} that is wasted in a month like this. Should the firm accept?\n(d) What do you say about the question to the sales manager, and when would your answers to (b) and (c) change?`,
      tables: [
        {
          head: ['Particulars', `Standard for a ${g.one}`, 'Actual for the month'],
          rows: [
            ['Selling price', inr(price), `${inr(sold)} each`],
            [g.material.charAt(0).toUpperCase() + g.material.slice(1), `${per} kg at ${inr(std)}`, `${num(kilos)} kg at ${inr(paid)}`],
            ['Labour', `${hours} hours at ${inr(wage)}`, `${num(worked)} hours at ${inr(wage)}`],
            ['Other variable cost', inr(other), 'as the standard'],
          ],
        },
      ],
    },
    conventions: ['Work the sales variances at contribution. There was no stock at either end. Take part (c) for one month.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('budget', 'Budgeted contribution of the month', budget, 'Contribution of one piece at standard × pieces planned.'),
      rupeeCheck('volume', 'Sales volume variance in the usual report, adverse', -volume, 'Pieces that are missing × standard contribution.', (own) => Math.round(((own.budget ?? 0) / planned) * short)),
      rupeeCheck('usual', 'Material usage variance in the usual report, adverse', -usage.usual, 'Kilograms wasted × standard price.'),
      rupeeCheck('relevant', 'Material usage variance at relevant cost, adverse', -usage.relevant, 'The usual variance and the contribution of the pieces that could not be made.', (own) => (own.usual ?? 0) + (own.volume ?? 0)),
      rupeeCheck('actual', 'Actual contribution of the month', actual, 'The same at the end of both reports. Prove it from the actual sales and costs.'),
      rupeeCheck('saving', 'What the offer would save in a month at relevant cost, before the rent', byRelevant, 'The share of the waste × its relevant cost.', (own) => Math.round(((own.relevant ?? 0) * share) / 100)),
    ],
    answer: [
      {
        text: `**Workings**\nContribution of a ${g.one}: ${inr(price)} − ${per} × ${inr(std)} − ${hours} × ${inr(wage)} − ${inr(other)} = ${inr(contribution)}.\nWaste: ${num(kilos)} − ${num(made)} × ${per} = ${num(short * per)} kg. This is the ${g.material} of ${num(short)} ${g.goods}.\nRelevant cost of a wasted kilogram: ${inr(std)} + ${inr(contribution)} ÷ ${per} = ${inr(std + lost)}.`,
      },
      {
        text: '**(a) and (b) The two reports**',
        tables: [
          statement('From budgeted to actual contribution (₹)', ['Working', 'Usual report', 'At relevant cost'], [
            ['Budgeted contribution', `${num(planned)} × ${inr(contribution)}`, budget, budget],
            ['Sales volume', `${num(short)} × ${inr(contribution)}`, tag(volume), 'Nil'],
            ['Sales price', `${num(made)} × (${num(sold)} − ${num(price)})`, tag(salesPrice), tag(salesPrice)],
            ['Material price', `${num(kilos)} × (${std} − ${paid})`, tag(matPrice), tag(matPrice)],
            ['Material usage', `${num(short * per)} × ${inr(std)}, or × ${inr(std + lost)}`, tag(usage.usual), tag(usage.relevant)],
            ['Labour efficiency', `(${num(made * hours)} − ${num(worked)}) × ${inr(wage)}`, tag(pace), tag(pace)],
            ['**Actual contribution**', null, actual, actual],
          ]),
        ],
      },
      { text: `**Proof**\nSales ${inr(made * sold)}, less material ${inr(kilos * paid)}, labour ${inr(worked * wage)} and other variable cost ${inr(made * other)}: ${inr(actual)}.` },
      {
        text: [
          '**(c) The offer**',
          `The offer saves ${share}% of ${num(short * per)} kg, that is ${num(cured)} kg a month.`,
          `- At the standard price this is worth ${inr(bySaving)}, less than the rent of ${inr(rent)}. The usual report would say no.`,
          `- But the ${num(cured)} kg can be made into more ${g.goods}, for which there are buyers. At relevant cost they are worth ${num(cured)} × ${inr(std + lost)} = ${inr(byRelevant)}.`,
          pays
            ? `**Accept it.** The firm gains ${inr(byRelevant - rent)} a month, as long as the ${g.material} stays scarce. Ask for a contract that can be ended at short notice.`
            : `**Do not accept it at this rent.** Even at relevant cost ${inr(rent - byRelevant)} a month is missing. Below ${inr(byRelevant)} a month it would pay.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) The sales manager, and what could change**',
          `- The sales manager had buyers for all ${num(planned)} ${g.goods}. The ${num(short)} missing ones were lost in the works, so the question belongs to the works manager. In the second report nothing is left under sales volume.`,
          `- The sales manager does answer for the selling price: ${way(salesPrice)}. The buyer answers for ${way(matPrice)}, as far as the market left a choice.`,
          `- If the ${g.material} can be had freely again, or if demand falls below what can be made, a wasted kilogram costs only ${inr(std)}. Then the usual report is right, and the offer brings ${inr(bySaving)} at most.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Standard contribution of ${inr(contribution)} for a ${g.one}`),
      step(0.5, `Budgeted contribution of ${inr(budget)}`),
      step(0.5, `Sales volume ${way(volume)} and sales price ${way(salesPrice)}`),
      step(0.5, `Material price ${way(matPrice)} and usual usage ${way(usage.usual)}`),
      step(0.5, `Labour efficiency ${way(pace)}`),
      step(0.5, `Actual contribution of ${inr(actual)}, with a proof`),
      step(1, `Relevant cost of a wasted kilogram: ${inr(std + lost)}`),
      step(0.5, `Usage at relevant cost ${way(usage.relevant)}, and no sales volume variance beside it`),
      step(0.5, 'The second report ends at the same actual contribution'),
      step(1, `The offer valued at ${inr(byRelevant)}, set against the rent, with a clear decision`),
      step(0.5, 'The missing pieces are a matter of the works, not of the sales office'),
      step(0.5, 'The answer changes when the material is no longer scarce, or when demand falls'),
    ],
    watch: [
      'If you put the lost contribution into usage, take it out of sales volume. Both reports must end at the same figure.',
      'The material price variance stays the same in both reports.',
      `Do not stop at the figures: parts (c) and (d) ask for a decision and for its limits. Name the person for each line.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const planned = grab(s, /enough for ([\d,]+) /);
  const made = grab(s, /was used, and ([\d,]+) /);
  const [price, sold, other] = [at(s, 0, 0, 1), at(s, 0, 0, 2), at(s, 0, 3, 1)];
  const [[k = NaN, p = NaN], [q = NaN, ap = NaN], [h = NaN, w = NaN], [t = NaN]] = [nums(s, 0, 1, 1), nums(s, 0, 1, 2), nums(s, 0, 2, 1), nums(s, 0, 2, 2)];
  const each = price - k * p - h * w - other;
  // Without waste, the same material would have given q ÷ k pieces.
  const relevant = (q / k - made) * (each + k * p);
  return agrees(s, {
    budget: planned * each, volume: (planned - made) * each, usual: (q - made * k) * p, relevant,
    actual: made * sold - q * ap - t * w - made * other, saving: (relevant * grab(s, /save (\d+)% of/)) / 100,
  });
}
export const scarceUnit = unitOf(1, 'Two reports on a scarce material', 'A month with a scarce material in the usual report and at relevant cost, and an offer that saves waste', { build, verify });
