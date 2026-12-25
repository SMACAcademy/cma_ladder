/** K10.d2: two departments short at the same time. Three plans to meet a promise, and a price that makes them equal. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, unitCheck } from './K09.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Pathik Bags', 'Safar Bags', 'Musafir Bags', 'Yatri Bags']);
  const [cut, sew] = [rng.step(200, 600, 100), rng.step(400, 1200, 100)];
  const [k1, k2] = [rng.int(1, 2), rng.int(2, 4)];
  const [s1, s2] = [rng.int(2, 4), 1];
  const [ke, se] = [rng.int(24, 90), rng.int(30, 90)];
  const [over, out] = [rng.int(10, 32), rng.int(12, 30)];
  const [kv, sv] = [10 * rng.int(8, 20), 10 * rng.int(6, 15)];
  const kUnits = Math.max(cut / k1, sew / k2);
  const sUnits = cut / s1;
  const rest = sew - sUnits * s2;
  const cost = [kUnits * ke, sUnits * se + rest * out, cut * over + sew * out] as const;
  const sorted = [...cost].sort((a, b) => a - b) as [number, number, number];
  const other = Math.min(cost[1], cost[2]);
  const turn = kv + other / kUnits;
  if (![kUnits, sUnits, turn].every(Number.isInteger) || rest <= 0 || cut / k1 === sew / k2 || sorted[1] - sorted[0] < 1000 || turn === kv + ke || sorted[2] > 2 * sorted[0]) return null;
  const best = cost.indexOf(sorted[0]);
  const names = ['Plan 1', 'Plan 2', 'Plan 3'] as const;
  const slack = cut / k1 > sew / k2 ? `${num(kUnits * k2)} sewing hours are freed, more than are missing` : `${num(kUnits * k1)} cutting hours are freed, more than are missing`;

  return {
    prompt: {
      text: [
        `${firm} has promised a lot of trunks and backpacks for the opening of schools. The month’s plan is short of ${num(cut)} cutting hours and ${num(sew)} sewing hours. Both must be found. The month starts tomorrow, so only three plans can still be arranged. Each has to be taken as it stands, and no two can be mixed:`,
        '',
        `- **Plan 1.** Buy straps, as many as are needed to end both shortages. A strap set takes ${k1} cutting ${k1 === 1 ? 'hour' : 'hours'} and ${k2} sewing hours. It costs ${inr(kv)} to make, in variable cost, and ${inr(kv + ke)} to buy.`,
        `- **Plan 2.** Buy just enough linings to end the shortage in cutting. A lining takes ${s1} cutting hours and ${s2} sewing hour, costs ${inr(sv)} to make and ${inr(sv + se)} to buy. Send the sewing work that is still too much to a tailoring unit.`,
        `- **Plan 3.** Work overtime in cutting, and send the sewing work to the tailoring unit.`,
        '',
        `Overtime in cutting costs ${inr(over)} an hour. The tailoring unit asks ${inr(out)} for work that takes the firm one sewing hour. All workers of the firm are permanent.`,
        '',
        '(a) Find the extra cost of each plan. Which one is best?',
        '(b) At what price for a strap set would Plan 1 cost the same as the better of the other two?',
        '(c) The production head says: “Straps free more hours for each unit than linings, so Plan 1 must be the best.” Comment.',
        '(d) Name one point besides cost that should be looked at before the choice is made.',
      ].join('\n'),
    },
    conventions: ['The variable cost to make holds no wages, as the workers are paid in any case.', 'More of each part is used in the month than any plan would buy.'],
    checkpoints: [
      unitCheck('sets', 'Strap sets to buy in Plan 1', kUnits, 'How many sets end each shortage? Take the larger number.'),
      rupeeCheck('one', 'Extra cost of Plan 1', cost[0], 'Only the difference between the price and the cost to make is extra.', (v) => (v.sets ?? 0) * ke),
      rupeeCheck('two', 'Extra cost of Plan 2', cost[1], 'Linings also free some sewing hours. Only the rest goes to the tailoring unit.'),
      rupeeCheck('three', 'Extra cost of Plan 3', cost[2], 'Overtime for one shortage, the tailoring unit for the other.'),
      rupeeCheck('turn', 'Price of a strap set that makes Plan 1 as good', turn, 'Divide the cost of the better of Plans 2 and 3 by the strap sets, and add the cost to make one.', (v) => kv + Math.min(v.two ?? 0, v.three ?? 0) / (v.sets ?? 1)),
    ],
    answer: [
      {
        text: [
          '**(a) The three plans**',
          `**Plan 1.** Cutting: ${num(cut)} ÷ ${k1} = ${num(cut / k1)} sets. Sewing: ${num(sew)} ÷ ${k2} = ${Number.isInteger(sew / k2) ? num(sew / k2) : toDecimals(sew / k2, 1)}. The larger number is needed: ${num(kUnits)} sets × ${inr(ke)} = **${inr(cost[0])}**. (${slack}.)`,
          `**Plan 2.** Linings: ${num(cut)} ÷ ${s1} = ${num(sUnits)}, at ${inr(se)} more each: ${inr(sUnits * se)}. They free ${num(sUnits * s2)} sewing hours, so ${num(rest)} are left for the tailoring unit: ${num(rest)} × ${inr(out)} = ${inr(rest * out)}. In all **${inr(cost[1])}**.`,
          `**Plan 3.** ${num(cut)} × ${inr(over)} + ${num(sew)} × ${inr(out)} = ${inr(cut * over)} + ${inr(sew * out)} = **${inr(cost[2])}**.`,
          `**${names[best]} is best.** It costs ${inr(sorted[1] - sorted[0])} less than the next plan.`,
        ].join('\n'),
      },
      { text: `**(b) Price that makes Plan 1 as good**\nThe better of the other two costs ${inr(other)}. For each strap set: ${inr(other)} ÷ ${num(kUnits)} = ${inr(other / kUnits)}. Price: ${inr(kv)} + ${inr(other / kUnits)} = **${inr(turn)}**, against ${inr(kv + ke)} now.` },
      { text: `**(c) The remark**\nHours freed by a unit do not decide. What counts is the extra cost of ending **both** shortages. A strap set frees more hours, but it also costs ${inr(ke)} more to buy, and the shortage that needs more sets fixes the number. ${best === 0 ? 'Plan 1 is indeed the best here, but because of its total cost and not for this reason.' : `Here Plan 1 costs ${inr(cost[0] - sorted[0])} more than ${names[best]}.`}` },
      { text: `**(d) A further point**\n${best === 2 ? 'Overtime for a whole month tires the cutters, and mistakes in cutting waste cloth. The firm should also see samples of the tailoring unit’s work.' : best === 1 ? 'Two outsiders have to deliver in time, for linings and for sewing. The firm should see samples and fix the dates, as the promise is to the schools.' : 'All the bought straps come from one supplier. The firm should see samples and fix the dates, as the promise is to the schools.'}` },
    ],
    guide: [
      step(1, `Plan 1: ${num(kUnits)} sets, set by the larger need, ${inr(cost[0])}`),
      step(1, `Plan 2: linings for ${inr(sUnits * se)}`),
      step(1, `Plan 2: ${num(rest)} sewing hours sent out, in all ${inr(cost[1])}`),
      step(1, `Plan 3: ${inr(cost[2])}, and the best plan named`),
      step(1, `Price of ${inr(turn)} for a strap set`),
      step(1, 'Comment: the cost of ending both shortages decides, not hours freed by a unit'),
      step(1, 'A further point that fits the plan chosen'),
    ],
    watch: [
      'In Plan 1 find the number of sets for each shortage. The larger one ends both.',
      'Linings free sewing hours too. Take these off before sending work out.',
      'Do not add wages. The workers are paid in every plan.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [cut, sew] = [g(/short of ([\d,]+) cutting/), g(/and ([\d,]+) sewing hours\. Both/)];
  const [k1, k2, kv, kp] = [g(/set takes (\d+) cutting/), g(/set takes \d+ cutting hours? and (\d+)/), g(/It costs ₹ ([\d,]+) to make/), g(/variable cost, and ₹ ([\d,]+) to buy/)];
  const [s1, s2, sv, sp] = [g(/lining takes (\d+)/), g(/lining takes \d+ cutting hours and (\d+)/), g(/hour, costs ₹ ([\d,]+) to make/), g(/to make and ₹ ([\d,]+) to buy/)];
  const [over, out] = [g(/cutting costs ₹ ([\d,]+) an hour/), g(/unit asks ₹ ([\d,]+)/)];
  let sets = 0;
  while (sets * k1 < cut || sets * k2 < sew) sets += 1;
  let linings = 0;
  while (linings * s1 < cut) linings += 1;
  const [one, two, three] = [sets * (kp - kv), linings * (sp - sv) + (sew - linings * s2) * out, cut * over + sew * out];
  return agrees(s, { sets, one, two, three, turn: kv + Math.min(two, three) / sets });
}

export const roomsUnit = unitsFor('K10')(2, 'Two departments short in the same month', 'Extra cost of three plans, the price that makes them equal, and a remark to judge', { build, verify });
