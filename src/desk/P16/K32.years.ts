/** K32.d1, a whole question: two years compared without standards, and two decisions of the year judged from the statement. */
import { yearOnYear } from '@/engine/strategic/yearOnYear';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, clean, eitherWay, grab, inr, num, nums, pickFirm, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K32');

const TRADES = [['cotton towels', 'yarn'], ['plastic chairs', 'plastic granules'], ['candles', 'wax'], ['soap', 'oil'], ['notebooks', 'paper']] as const;

function build(rng: Rng): DeskSheet | null {
  const [goods, material] = rng.pick(TRADES);
  // The price and the volume always go opposite ways: the sales office changed the price, and buyers answered.
  const [p, v] = rng.pick([[10, 90], [8, 95], [5, 90], [10, 85], [12, 90], [-4, 120], [-4, 125], [-5, 130], [-8, 120], [-10, 125]] as const);
  const [kg, kgRate, hours, wage] = [rng.step(20_000, 40_000, 2000), rng.step(40, 80, 5), rng.step(10_000, 24_000, 1000), rng.step(60, 110, 5)];
  const [kgRate1, wage1] = [kgRate + eitherWay(rng, [2, 3, 4]), wage + rng.pick([3, 4, 5, 6])];
  const [kgAllowed, hoursAllowed] = [(kg * v) / 100, (hours * v) / 100];
  const kgUsed = kgAllowed - rng.step(400, 2200, 100);
  const worked = hoursAllowed - eitherWay(rng, [200, 300, 400, 600, 800, 1000]);
  const [m0, w0] = [kg * kgRate, hours * wage];
  const other0 = rng.step(2_00_000, 6_00_000, 20_000);
  const other1 = (other0 * v) / 100 + eitherWay(rng, [4000, 6000, 9000, 12_000]);
  const fixed0 = rng.step(5_00_000, 10_00_000, 50_000);
  const hire = rng.step(40_000, 2_00_000, 10_000);
  const drift = eitherWay(rng, [5000, 10_000, 15_000, 20_000]);
  const fixed1 = fixed0 + hire + drift;
  const s0 = Math.ceil((m0 + w0 + other0 + fixed0 + rng.step(3_00_000, 9_00_000, 50_000)) / 1_00_000) * 1_00_000;
  const s1 = (s0 * v * (100 + p)) / 10_000;
  const [m1, w1] = [kgUsed * kgRate1, worked * wage1];
  const line = (last: number, now: number, change = 0) => ({ last, now, change });
  const y = yearOnYear({ sales: line(s0, s1, p), variable: [line(other0, other1)], fixed: [line(fixed0, fixed1)] });
  const old = (s0 * v) / 100;
  const price = s1 - old;
  const contribution = s0 - m0 - w0 - other0;
  const volume = (contribution * (v - 100)) / 100;
  const mat = { price: (kgRate - kgRate1) * kgUsed, usage: (kgAllowed - kgUsed) * kgRate };
  const lab = { rate: (wage - wage1) * worked, efficiency: (hoursAllowed - worked) * wage };
  const otherUse = Math.round(y.variable[0]!.usage);
  const [last, now] = [s0 - m0 - w0 - other0 - fixed0, s1 - m1 - w1 - other1 - fixed1];
  const saved = mat.usage + lab.efficiency;
  const gain = saved - hire;
  const deal = price + volume;
  if (!clean(kgAllowed, hoursAllowed, other1, s1, old, Math.abs(price), Math.abs(volume)) || !apart(price, volume, mat.usage, lab.efficiency) || now < 1_00_000 || Math.abs(gain) < 15_000 || Math.abs(deal) < 20_000 || saved <= 0 || Math.abs(now - last) < 10_000) return null;
  const raised = p > 0;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${goods}. It has no standards. The board compares two years. At the start of this year:\n- the sales office ${raised ? 'raised' : 'cut'} all selling prices by ${Math.abs(p)}%,\n- the works hired a new machine for ${inr(hire)} a year, which is a part of this year’s fixed costs. It should save ${material} and hours.\n\nPrices of variable overheads and of fixed services did not change. The mix of products stayed the same, and no stock was kept.\n\n(a) Find the volume of this year in per cent of last year.\n(b) Taking last year as the standard, work out the sales price variance, the price and usage variances of ${material}, the labour variances and the overhead variances, and the effect of the volume on the profit.\n(c) Lead from last year’s to this year’s profit.\n(d) Did the new machine pay in this year? Did the change in selling prices? Advise the board on both, and name one weak point of the comparison.`,
      tables: [
        {
          head: ['Item', 'Last year', 'This year'],
          rows: [
            ['Sales', inr(s0), inr(s1)],
            [`${material.charAt(0).toUpperCase()}${material.slice(1)}`, `${num(kg)} kg, ${inr(m0)}`, `${num(kgUsed)} kg, ${inr(m1)}`],
            ['Wages', `${num(hours)} hours, ${inr(w0)}`, `${num(worked)} hours, ${inr(w1)}`],
            ['Variable overheads', inr(other0), inr(other1)],
            ['Fixed costs', inr(fixed0), inr(fixed1)],
          ],
        },
      ],
    },
    conventions: ['Material, hours and variable overheads should follow the volume. Fixed costs should not.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('old', 'This year’s sales at last year’s prices', old, 'Divide by one plus or minus the change in prices.'),
      rupeeCheck('price', towards('Sales price variance', price), Math.abs(price), 'This year’s sales against the same sales at last year’s prices.', (own) => Math.abs(s1 - (own.old ?? 0))),
      rupeeCheck('volume', towards('Effect of the volume on the profit', volume), Math.abs(volume), 'Change in volume × last year’s contribution.', (own) => Math.abs((contribution * ((own.old ?? 0) - s0)) / s0)),
      rupeeCheck('usage', towards(`Usage variance of ${material}`, mat.usage), Math.abs(mat.usage), 'Kilograms allowed for this year’s volume, less those used, at last year’s price.', (own) => Math.abs(((kg * (own.old ?? 0)) / s0 - kgUsed) * kgRate)),
      rupeeCheck('pace', towards('Labour efficiency variance', lab.efficiency), Math.abs(lab.efficiency), 'Hours allowed for this year’s volume, less those worked, at last year’s rate.', (own) => Math.abs(((hours * (own.old ?? 0)) / s0 - worked) * wage)),
      rupeeCheck('profit', 'Profit of this year', now, 'Sales less all costs. Your statement must end here as well.'),
    ],
    answer: [
      {
        text: `**(a) Volume**\nThis year’s sales at last year’s prices: ${inr(s1)} × 100 ÷ ${100 + p} = ${inr(old)}.\nVolume: ${inr(old)} ÷ ${inr(s0)} = ${v}% of last year.\n\n**(b) Variances against last year**\nSales price: ${inr(s1)} − ${inr(old)} = ${way(price)}.\nContribution of last year: ${inr(s0)} − ${inr(m0)} − ${inr(w0)} − ${inr(other0)} = ${inr(contribution)}. Volume: ${Math.abs(v - 100)}% of it = ${way(volume)}.`,
      },
      {
        text: `Rates of the two years: ${material} ${inr(kgRate)} and ${inr(kgRate1)} a kg, wages ${inr(wage)} and ${inr(wage1)} an hour. Allowed for ${v}%: ${num(kgAllowed)} kg, ${num(hoursAllowed)} hours, and ${inr((other0 * v) / 100)} of variable overheads.`,
        tables: [
          statement('Cost variances (₹)', ['Working', 'Amount'], [
            [`Price of ${material}`, `${num(kgUsed)} × (${kgRate} − ${kgRate1})`, tag(mat.price)],
            [`Usage of ${material}`, `(${num(kgAllowed)} − ${num(kgUsed)}) × ${kgRate}`, tag(mat.usage)],
            ['Labour rate', `${num(worked)} × (${wage} − ${wage1})`, tag(lab.rate)],
            ['Labour efficiency', `(${num(hoursAllowed)} − ${num(worked)}) × ${wage}`, tag(lab.efficiency)],
            ['Variable overheads', `${num((other0 * v) / 100)} − ${num(other1)}`, tag(otherUse)],
            ['Fixed costs', `${num(fixed0)} − ${num(fixed1)}`, tag(fixed0 - fixed1)],
          ]),
        ],
      },
      {
        text: '**(c) From last year to this year**',
        tables: [
          statement('Profit of two years (₹)', ['Amount'], [
            ['Profit of last year', last],
            ['Selling prices', tag(price)],
            ['Volume', tag(volume)],
            [`Price of ${material}`, tag(mat.price)],
            [`Usage of ${material}`, tag(mat.usage)],
            ['Labour rate', tag(lab.rate)],
            ['Labour efficiency', tag(lab.efficiency)],
            ['Variable overheads', tag(otherUse)],
            ['Fixed costs', tag(fixed0 - fixed1)],
            ['**Profit of this year**', now],
          ]),
        ],
      },
      { text: `Check: ${inr(s1)} − ${inr(m1)} − ${inr(w1)} − ${inr(other1)} − ${inr(fixed1)} = ${inr(now)}.` },
      {
        text: [
          '**(d) Two decisions**',
          `**The machine ${gain > 0 ? 'paid' : 'did not pay'} in this year.** ${lab.efficiency > 0 ? `It came with savings of ${inr(mat.usage)} on ${material} and ${inr(lab.efficiency)} on hours, ${inr(saved)} together.` : `It came with a saving of ${inr(mat.usage)} on ${material}. But ${inr(-lab.efficiency)} more went into hours than last year’s pace needed, so ${inr(saved)} is left.`} Against the hire of ${inr(hire)} this is a net ${gain > 0 ? 'gain' : 'loss'} of ${inr(Math.abs(gain))}. Fixed costs rose by ${inr(hire + drift)} in all, but only the hire belongs to this decision.`,
          gain > 0
            ? `- Keep it, and watch the volume. The savings follow the units, and the hire does not.${lab.efficiency < 0 ? ' Ask the works why the hours went up, as here more can be won.' : ''}`
            : `- Before it is given back, ask whether this year was one of learning.${lab.efficiency < 0 ? ' The hours went up, so the operators may not be used to it yet.' : ''} If the savings cannot reach ${inr(hire)}, end the hire.`,
          `**The ${raised ? 'price rise' : 'price cut'} ${deal > 0 ? 'paid' : 'did not pay'}.** Prices ${raised ? 'brought' : 'cost'} ${inr(Math.abs(price))}, and the ${raised ? 'smaller' : 'larger'} volume ${raised ? 'cost' : 'brought'} ${inr(Math.abs(volume))}: ${way(deal)} in all.`,
          deal > 0
            ? `- Keep the new prices, and watch ${raised ? 'whether more buyers leave' : 'what rivals do. If they cut their prices too, the further volume may go again'}.`
            : `- ${raised ? 'Look for the products and buyers on which the rise cost most units, and take it back there' : 'Do not cut prices further. Each unit now brings less, and the further units did not make up for it'}.`,
          '- **Weak point:** last year is no standard. If material was wasted last year, this year’s use looks better than it is. Also, the volume may have moved for other reasons than the price. Standards for next year would help.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Sales at last year’s prices of ${inr(old)}, and a volume of ${v}%`),
      step(0.5, `Sales price: ${way(price)}`),
      step(1, `Effect of the volume: ${way(volume)}, on the contribution`),
      step(1, `Price ${way(mat.price)} and usage ${way(mat.usage)} of ${material}`),
      step(1, `Labour rate ${way(lab.rate)} and efficiency ${way(lab.efficiency)}`),
      step(0.5, `Variable overheads ${way(otherUse)} and fixed costs ${way(fixed0 - fixed1)}`),
      step(1, `Statement from ${inr(last)} to ${inr(now)}`),
      step(0.5, `The machine: savings of ${inr(saved)} against the hire of ${inr(hire)}`),
      step(0.5, `Selling prices and volume read together: ${way(deal)}`),
      step(0.5, 'Weak point of last year as a measure'),
    ],
    watch: [
      `Bring this year’s sales to last year’s prices by dividing by ${100 + p}%. Do not just take ${Math.abs(p)}% of this year’s sales.`,
      'Allow more or fewer kilograms and hours for the volume, but leave the fixed costs as they were.',
      'If you show the volume in one line at contribution, do not show it again in the lines of the costs.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [s0, s1] = [at(s, 0, 0, 1), at(s, 0, 0, 2)];
  const [k0 = NaN, m0 = NaN] = nums(s, 0, 1, 1);
  const [k1 = NaN, m1 = NaN] = nums(s, 0, 1, 2);
  const [h0 = NaN, w0 = NaN] = nums(s, 0, 2, 1);
  const [h1 = NaN, w1 = NaN] = nums(s, 0, 2, 2);
  const [o0, o1, f0, f1] = [at(s, 0, 3, 1), at(s, 0, 3, 2), at(s, 0, 4, 1), at(s, 0, 4, 2)];
  const change = (s.prompt.text.includes('raised all') ? 1 : -1) * grab(s, /selling prices by (\d+)%/);
  const old = s1 / (1 + change / 100);
  const share = old / s0;
  const r = Math.round;
  // Every line of the way from one profit to the other.
  const lines = [s1 - old, (share - 1) * (s0 - m0 - w0 - o0), (m0 / k0) * k1 - m1, m0 * share - (m0 / k0) * k1, (w0 / h0) * h1 - w1, w0 * share - (w0 / h0) * h1, o0 * share - o1, f0 - f1];
  const now = s1 - m1 - w1 - o1 - f1;
  if (Math.abs(s0 - m0 - w0 - o0 - f0 + lines.reduce((a, b) => a + b, 0) - now) > 0.01) return false;
  return agrees(s, { old: r(old), price: r(Math.abs(lines[0]!)), volume: r(Math.abs(lines[1]!)), usage: r(Math.abs(lines[3]!)), pace: r(Math.abs(lines[5]!)), profit: now });
}
export const yearsUnit = unitOf(1, 'Two years without standards', 'Volume, eight variances against last year, the statement, and a new machine and a price change judged from it', { build, verify });
