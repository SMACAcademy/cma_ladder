/** K29.d4: a cheap lot of material that slowed the line for which all work waits. What did it bring, and who answers? */
import { costOfAScarceUnit } from '@/engine/strategic/relevantVariance';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, grab, inr, num, nums, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K29');

const LOTS = [
  { goods: 'paper cups', packs: 'cartons', one: 'carton', material: 'board', line: 'forming line', fault: 'The board split at the edge, and the line had to be stopped and cleaned' },
  { goods: 'sewing thread', packs: 'cartons', one: 'carton', material: 'yarn', line: 'winding line', fault: 'The yarn broke often, and each time the ends had to be joined by hand' },
  { goods: 'candles', packs: 'crates', one: 'crate', material: 'wax', line: 'casting line', fault: 'The wax took longer to set, and some moulds had to be filled again' },
  { goods: 'floor tiles', packs: 'pallets', one: 'pallet', material: 'clay', line: 'pressing line', fault: 'The clay held stones, and the press had to be cleared by hand' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(LOTS);
  const [kg, hours] = [rng.int(10, 30), rng.int(2, 4)];
  const std = rng.step(30, 80, 5);
  const less = rng.int(3, 8);
  const wage = rng.step(100, 200, 10);
  const lost = rng.step(100, 500, 20);
  const contribution = lost * hours;
  const planned = rng.step(200, 600, 20);
  const [cut, slow] = [hours * rng.int(2, 6), hours * rng.int(8, 40)];
  const made = planned - (cut + slow) / hours;
  const used = made * kg + rng.step(60, 400, 20);
  const time = planned * hours;
  const hour = costOfAScarceUnit({ standardPrice: wage, contribution, perUnit: hours });
  const [cheap, waste] = [used * less, (made * kg - used) * std];
  const [slowUsual, slowTrue] = [-slow * wage, -slow * hour];
  const [usual, real] = [cheap + waste + slowUsual, cheap + waste + slowTrue];
  const outage = -cut * hour;
  if (made <= 0.7 * planned || !apart(cheap, waste, slowTrue, slowUsual, usual, real, outage) || Math.abs(usual) < 2000 || Math.abs(real) < 2000) return null;
  const good = real > 0;

  return {
    prompt: {
      text: `At ${pickFirm(rng)} the ${g.line} decides how many ${g.packs} of ${g.goods} can be sold. Its ${num(time)} hours in ${pickMonth(rng)} should have given ${num(planned)} ${g.packs}. Only ${num(made)} came out, although all the hours were paid.\n\nThe buyer had taken a cheap lot of ${g.material}, ${inr(less)} a kg below the standard price. ${g.fault}. In addition, the line stood still for ${num(cut)} hours through a power cut in the whole town. All other lost hours go back to the ${g.material}.\n\nThe buyer reports a large favourable price variance and asks for praise. The works manager is asked to explain the usage and the lost hours.\n\n(a) What did the cheap lot bring, by the usual variances?\n(b) What did it bring at relevant cost? Show what the power cut cost apart from it.\n(c) Who answers for what, and should the firm buy such a lot again?`,
      tables: [
        {
          head: ['Particulars', `Standard for a ${g.one}`, 'Actual for the month'],
          rows: [
            [g.material.charAt(0).toUpperCase() + g.material.slice(1), `${kg} kg at ${inr(std)}`, `${num(used)} kg at ${inr(std - less)}`],
            [`Hours of the ${g.line}`, `${hours} hours at ${inr(wage)}`, `${num(time)} hours at ${inr(wage)}`],
            ['Contribution, after all variable costs', inr(contribution), ''],
          ].map((r) => r.map((x) => x || 'not given')),
        },
      ],
    },
    conventions: [`Every ${g.one} that is made can be sold at the standard price. The ${g.material} itself is not scarce, and all the excess usage goes back to the lot. Other costs were as planned.`, AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('cheap', 'Material price variance, favourable', cheap, 'Kilograms bought × the difference in price.'),
      rupeeCheck('waste', 'Material usage variance, adverse', -waste, 'Kilograms above the standard for the output made × standard price.'),
      rupeeCheck('usual', towards('The cheap lot by the usual variances, in all', usual), Math.abs(usual), 'Price, usage and the hours lost through the lot at the wage.', (own) => Math.abs((own.cheap ?? 0) - (own.waste ?? 0) + slowUsual)),
      rupeeCheck('hour', 'What a lost hour of the line costs', hour, 'The wage, and the contribution that the hour would have earned.'),
      rupeeCheck('real', towards('The cheap lot at relevant cost, in all', real), Math.abs(real), 'Leave out the hours of the power cut.', (own) => Math.abs((own.cheap ?? 0) - (own.waste ?? 0) - slow * (own.hour ?? 0))),
    ],
    answer: [
      {
        text: `**Workings**\nHours for ${num(made)} ${g.packs}: ${num(made)} × ${hours} = ${num(made * hours)}. Lost: ${num(time)} − ${num(made * hours)} = ${num(cut + slow)} hours, of which ${num(cut)} through the power cut and ${num(slow)} through the lot.\nCost of a lost hour: ${inr(wage)} + ${inr(contribution)} ÷ ${hours} = ${inr(hour)}.`,
      },
      {
        text: '**(a) and (b) What the cheap lot brought**',
        tables: [
          statement('The cheap lot (₹)', ['Working', 'Usual', 'At relevant cost'], [
            ['Material price', `${num(used)} × ${inr(less)}`, tag(cheap), tag(cheap)],
            ['Material usage', `(${num(made * kg)} − ${num(used)}) × ${inr(std)}`, tag(waste), tag(waste)],
            ['Lost hours', `${num(slow)} × ${inr(wage)}, or × ${inr(hour)}`, tag(slowUsual), tag(slowTrue)],
            ['**In all**', null, tag(usual), tag(real)],
          ]),
        ],
      },
      { text: `**The power cut**\n${num(cut)} hours × ${inr(hour)} = ${way(outage)}. It hit the whole town, so nobody in the firm could have prevented it. It stands apart from the lot.` },
      {
        text: [
          '**(c) Who answers, and what to do**',
          `- **The buyer** answers for the lot as a whole, and not only for the price. The usage variance of ${way(waste)} and the ${num(slow)} slow hours stand in the books of the works, but the cause lies in the choice of the ${g.material}.`,
          `- **The works manager** should say when the trouble was reported, and why the lot was used to the end. The usage and the hours as such are not a fault of the works.`,
          good
            ? `- **The lot may be bought again.** Even with the lost sales it brought ${inr(real)}. But the works should try a small quantity first, and the gain ends if more than ${num(Math.floor((cheap + waste) / hour))} hours are lost.`
            : `- **Do not buy it again.** With the lost sales it cost ${inr(-real)}. ${usual > 0 ? `The usual variances show ${inr(usual)} favourable, and would lead the firm to buy more of it.` : 'The usual variances show a loss as well, but a much smaller one.'}`,
          `- **From now on** judge the buyer on price, usage and lost hours of a lot together, and let the ${g.line} try a sample before a large order.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Material price ${way(cheap)}`),
      step(0.5, `Material usage ${way(waste)}`),
      step(1, `${num(cut + slow)} hours lost, of which ${num(slow)} through the lot`),
      step(0.5, `The lot by the usual variances: ${way(usual)}`),
      step(1, `A lost hour costs ${inr(hour)}: wage and contribution`),
      step(1, `The lot at relevant cost: ${way(real)}`),
      step(0.5, `The power cut apart: ${way(outage)}`),
      step(1, 'The buyer answers for the whole effect, and the works for a prompt report'),
      step(1, 'A clear answer on buying the lot again, with a rule for the future'),
    ],
    watch: [
      'Take the hours of the power cut out before you judge the lot.',
      `The ${g.material} is not scarce, only the hours are. So usage stays at the standard price.`,
      'A variance may stand in the books of one department and have its cause in another.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [made, cut] = [grab(s, /Only ([\d,]+) came out/), grab(s, /still for ([\d,]+) hours/)];
  const [[k = NaN, p = NaN], [q = NaN, ap = NaN], [h = NaN, w = NaN], [t = NaN]] = [nums(s, 0, 0, 1), nums(s, 0, 0, 2), nums(s, 0, 1, 1), nums(s, 0, 1, 2)];
  const each = at(s, 0, 2, 1);
  const slow = t - cut - made * h;
  // Material together: standard cost of the output less what was paid. The slow hours: packs that are missing.
  const material = made * k * p - q * ap;
  return agrees(s, {
    cheap: q * p - q * ap, waste: q * p - made * k * p, usual: Math.abs(material - slow * w), hour: w + each / h,
    real: Math.abs(material - (slow / h) * (each + h * w)),
  });
}
export const lotUnit = unitOf(4, 'A cheap lot on the line that all wait for', 'What a cheap lot brought by the usual variances and at relevant cost, and who answers for it', { build, verify });
