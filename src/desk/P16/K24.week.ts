/** K24.d4: a week of the bottleneck: throughput cost and efficiency, then two ways to win minutes that share one limited demand. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, percentCheck, pickFirm, plainCheck, rate, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const PLACES = [['kiln', 'vases', 'tiles'], ['lathe', 'shafts', 'rings'], ['oven', 'cakes', 'rusks'], ['dye bath', 'saris', 'towels'], ['drilling machine', 'pumps', 'valves'], ['glue press', 'doors', 'panels']] as const;

function build(rng: Rng): DeskSheet | null {
  const [place, gx, gy] = rng.pick(PLACES);
  const have = rng.step(4000, 9000, 200);
  const perMinute = rng.pick([10, 12, 15, 20, 25]);
  const actual = have * perMinute;
  const [mx, my] = [rng.pick([5, 6, 8]), rng.pick([10, 12, 15])];
  const [tx, ty] = [rng.step(150, 480, 10), rng.step(200, 700, 10)];
  const nx = rng.step(300, 900, 10);
  const stops = rng.step(200, 600, 20);
  const bad = rng.step(12, 40, 1);
  const lostBad = bad * my;
  const ny = (have - stops - lostBad - nx * mx) / my;
  const made = nx * mx + ny * my;
  const eff = (100 * made) / have;
  const [win, setter, check] = [rng.pick([0.5, 0.6, 0.75, 0.8]) * stops, rng.step(1500, 9000, 250), rng.step(800, 6000, 250)];
  const room = rng.step(10, 60, 1);
  if (![ny, eff, win].every(Number.isInteger) || ny < 60 || eff < 78 || eff > 95 || tx / mx < (ty / my) * 1.15) return null;
  // More of the second product can be sold, but only so many.
  const more = (minutes: number) => Math.min(room, Math.floor(minutes / my + 1e-9));
  const [nA, nB, nBoth] = [more(win), bad <= room ? bad : room, more(win + lostBad)];
  const [gA, gB, gBoth] = [nA * ty - setter, nB * ty - check, nBoth * ty - setter - check];
  const best = Math.max(gA, gB, gBoth);
  const ranked = [gA, gB, gBoth].sort((a, b) => b - a) as [number, number, number];
  if (best < 2000 || ranked[0] - ranked[1] < 1000 || [gA, gB, gBoth].some((g) => Math.abs(g) < 500) || win % my !== 0 || nA + nB === nBoth || (win + lostBad) / my <= room) return null;
  if (nA === room || nB === room) return null;
  const say = (g: number) => `${g > 0 ? 'a gain' : 'a loss'} of ${inr(Math.abs(g))}`;
  const names = ['the second fitter alone', 'the earlier inspection alone', 'both proposals'] as const;
  const which = [gA, gB, gBoth].indexOf(best);
  const minuteWorth = ty / my;

  return {
    prompt: {
      text: `The ${place} is the bottleneck of ${pickFirm(rng)}. Last week it was open for ${num(have)} minutes, and the factory cost ${inr(actual)} beside the material, as planned. The sound output of the week is in the table. All ${gx} that customers wanted were made.\n\nTwo things cost time at the ${place}:\n- It stood still for ${num(stops)} minutes, since a single fitter had to do all repairs.\n- ${num(bad)} ${gy} went through it and were then found to have faults from the first step. They were thrown away.\n\nTwo proposals can be carried out alone or together:\n- **A second fitter** from outside, for ${inr(setter)} a week. ${num(win)} minutes of the stops would end.\n- **An inspection before the ${place}**, for ${inr(check)} a week. Pieces with faults would be found there, and sound ones would take their place.\n\nThe weeks to come will be like this one. Customers would take up to ${num(room)} more ${gy} a week.\n\n(a) Work out the throughput cost and the throughput efficiency of the week.\n(b) What would each proposal bring in a week, and what both together?\n(c) Advise the firm. The foreman says: “A lost minute costs us ${inr(perMinute)}, the cost of a factory minute.” What do you reply?`,
      tables: [
        {
          head: ['Product', 'Sound pieces', 'Standard minutes for each', 'Throughput for each'],
          rows: [
            [gx.charAt(0).toUpperCase() + gx.slice(1), num(nx), String(mx), inr(tx)],
            [gy.charAt(0).toUpperCase() + gy.slice(1), num(ny), String(my), inr(ty)],
          ],
        },
      ],
    },
    conventions: ['Throughput efficiency is throughput cost ÷ actual factory cost. The other stations have time to spare. The material of a piece with faults is lost in any case, whenever the fault is found. Pieces made in the won minutes are sound. Each proposal is carried out as a whole or not at all, and only whole pieces count.'],
    checkpoints: [
      plainCheck('minutes', 'Standard minutes of the sound output', made, 'Pieces of each kind × their standard minutes.'),
      percentCheck('eff', 'Throughput efficiency of the week (%)', eff, 'Value the standard minutes at the cost of a minute, and compare with the actual cost.', (own) => (100 * (own.minutes ?? 0) * perMinute) / actual),
      rupeeCheck('gA', `Weekly ${gA > 0 ? 'gain' : 'loss'} with the second fitter alone`, Math.abs(gA), `How many more ${gy} do the won minutes make?`),
      rupeeCheck('gB', `Weekly ${gB > 0 ? 'gain' : 'loss'} with the earlier inspection alone`, Math.abs(gB), 'Sound pieces take the place of those with faults.'),
      rupeeCheck('gBoth', `Weekly ${gBoth > 0 ? 'gain' : 'loss'} with both`, Math.abs(gBoth), 'Compare the won minutes with what customers would still take.'),
      rupeeCheck('less', 'By how much both together bring less than the two results added up', gA + gB - gBoth, 'Add the two single results, and compare.', (own) => (own.gA ?? 0) * Math.sign(gA) + (own.gB ?? 0) * Math.sign(gB) - (own.gBoth ?? 0) * Math.sign(gBoth)),
    ],
    answer: [
      {
        text: `**(a) The week**\nStandard minutes: ${num(nx)} × ${mx} + ${num(ny)} × ${my} = ${num(made)}. A minute costs ${inr(actual)} ÷ ${num(have)} = ${inr(perMinute)}.\nThroughput cost: ${num(made)} × ${inr(perMinute)} = **${inr(made * perMinute)}**.\nThroughput efficiency: ${inr(made * perMinute)} ÷ ${inr(actual)} = **${eff}%**. The missing ${num(have - made)} minutes are ${num(stops)} of stops and ${num(bad)} × ${my} = ${num(lostBad)} spent on pieces with faults.`,
      },
      {
        text: '**(b) The proposals**',
        tables: [
          statement('Weekly result: minutes, pieces, then ₹', ['Fitter', 'Inspection', 'Both'], [
            ['Won minutes', win, lostBad, win + lostBad],
            [`${gy.charAt(0).toUpperCase() + gy.slice(1)} that fit into them`, win / my, bad, (win + lostBad) / my],
            [`More ${gy} that can be sold`, nA, nB, nBoth],
            [`Throughput at ${inr(ty)}`, nA * ty, nB * ty, nBoth * ty],
            ['Cost of the proposal', -setter, -check, -(setter + check)],
            ['**Gain or (loss)**', gA, gB, gBoth],
          ]),
        ],
      },
      { text: `Together the proposals bring ${inr(gA + gB - gBoth)} less than the two results added up. The won minutes would make ${num((win + lostBad) / my)} ${gy}, but only ${num(room)} more can be sold. From then on the **market** is the bottleneck.` },
      {
        text: [
          '**(c) Advice**',
          `1. **Choose ${names[which]}.** This brings ${inr(best)} a week. The next best choice brings ${ranked[1] > 0 ? '' : 'a loss of '}${inr(Math.abs(ranked[1]))}.`,
          `2. **To the foreman:** the cost of a factory minute is paid whether the ${place} runs or not. What is lost is the throughput of the next piece: ${inr(ty)} ÷ ${my} = ${rate(Math.round(minuteWorth * 100) / 100)} a minute. This holds until the ${num(room)} ${gy} are sold. After that, one more minute is worth nothing.`,
          `3. The ${gx} earn more for a minute, but all that customers want are made already. So they do not set the worth of a won minute.`,
          which === 2
            ? '4. Both cure a cause and not a sign. The firm should follow the stops and the faults each week, to see that the minutes are really won.'
            : `4. ${which === 0 ? 'The faults of the first step should still be cured where they arise.' : 'The present fitter could still do some of the repairs in advance, when the week is over.'} If more ${gy} can be sold later, test both proposals again.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Standard minutes ${num(made)}, throughput cost ${inr(made * perMinute)}`),
      step(1, `Efficiency ${eff}%`),
      step(1, `Second fitter: ${num(nA)} more ${gy}, ${say(gA)}`),
      step(1, `Earlier inspection: ${num(nB)} more ${gy}, ${say(gB)}`),
      step(1, `Both: only ${num(nBoth)} more can be sold, ${say(gBoth)}`),
      step(1, `Advice: ${names[which]}`),
      step(1, 'Reply to the foreman: a won minute is worth throughput, as long as there is demand'),
    ],
    watch: [
      'Pieces that were thrown away earn no standard minutes.',
      'Two proposals for the same bottleneck can share one limit.',
      'Value won minutes at what is made in them, not at the cost of the factory.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const row = (r: number) => ({ n: at(s, 0, r, 1), m: at(s, 0, r, 2), t: at(s, 0, r, 3) });
  const [x, y] = [row(0), row(1)];
  const [have, actual, stops, bad] = [grab(s, /open for ([\d,]+) minutes/), grab(s, /factory cost ₹ ([\d,]+) beside/), grab(s, /stood still for ([\d,]+) minutes/), grab(s, /- ([\d,]+) \w+ went through it/)];
  const [setter, win, check, room] = [grab(s, /outside, for ₹ ([\d,]+) a week/), grab(s, /a week\. ([\d,]+) minutes of the stops/), grab(s, /\*\*, for ₹ ([\d,]+) a week/), grab(s, /up to ([\d,]+) more/)];
  const minutes = x.n * x.m + y.n * y.m;
  if (minutes + stops + bad * y.m !== have) return false;
  // Pieces are added one by one, as long as there are minutes and buyers.
  const plan = (a: boolean, b: boolean) => {
    let [left, sold] = [(a ? win : 0) + (b ? bad * y.m : 0), 0];
    while (left >= y.m && sold < room) { left -= y.m; sold += 1; }
    return sold * y.t - (a ? setter : 0) - (b ? check : 0);
  };
  const [gA, gB, gBoth] = [plan(true, false), plan(false, true), plan(true, true)];
  const chosen = /Choose the second fitter/.test(allText(s)) ? gA : /Choose the earlier/.test(allText(s)) ? gB : gBoth;
  if (chosen !== Math.max(gA, gB, gBoth) || chosen <= 0) return false;
  return agrees(s, { minutes, eff: (100 * minutes * (actual / have)) / actual, gA: Math.abs(gA), gB: Math.abs(gB), gBoth: Math.abs(gBoth), less: gA + gB - gBoth });
}

export const weekUnit = unitsFor('K24')(4, 'A week at the bottleneck', 'Throughput cost and efficiency of a week, two proposals to win minutes that share one demand, and a reply to the foreman', { build: patient(build, 60_000), verify });
