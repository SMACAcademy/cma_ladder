/** K24.d1: two products, three stations and one bottleneck. Ratios, the best plan of the week, and two offers that must be tested alone and together, as the bottleneck moves. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, rate, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const GOODS = [['trays', 'bowls'], ['hinges', 'locks'], ['mugs', 'jugs'], ['frames', 'mirrors'], ['belts', 'bags'], ['boxes', 'drums']] as const;
const SHOPS = [['Pressing', 'Coating', 'Packing'], ['Moulding', 'Baking', 'Testing'], ['Cutting', 'Painting', 'Finishing']] as const;
/** A plain number with two decimals where they are needed. */
const two = (x: number) => rate(Math.round(x * 100) / 100).replace('₹ ', '');

interface Product { t: number; m: readonly [number, number, number]; most: number }
/** The best week for given minutes. The first product earns more for a minute at both narrow stations, so it comes first. */
const week = (p: Product, q: Product, have: readonly number[]) => {
  const np = Math.min(p.most, ...p.m.map((m, i) => (have[i] as number) / m));
  const limits = q.m.map((m, i) => ((have[i] as number) - np * (p.m[i] as number)) / m);
  const nq = Math.min(q.most, ...limits);
  return { np, nq, sum: np * p.t + nq * q.t, limits };
};

function build(rng: Rng): DeskSheet | null {
  const [gp, gq] = rng.pick(GOODS);
  const [A, B, C] = rng.pick(SHOPS);
  const [matP, matQ] = [rng.step(60, 240, 10), rng.step(150, 500, 10)];
  const p: Product = { t: rng.step(120, 360, 20), m: [rng.pick([4, 5, 6]), rng.pick([3, 4, 5]), rng.pick([2, 3, 4])], most: rng.step(200, 500, 20) };
  const q: Product = { t: rng.step(240, 700, 20), m: [rng.pick([10, 12, 15]), rng.pick([8, 10, 12]), rng.pick([3, 4, 5])], most: rng.step(200, 400, 10) };
  if (q.t <= p.t * 1.2 || p.t / p.m[0] < (q.t / q.m[0]) * 1.15 || p.t / p.m[1] < (q.t / q.m[1]) * 1.1) return null;
  const have = [rng.step(3000, 4800, 120), rng.step(3000, 4800, 120), 4800] as const;
  const need = [0, 1, 2].map((i) => p.most * (p.m[i] as number) + q.most * (q.m[i] as number));
  const perMinute = rng.step(12, 30, 2);
  const cost = have[0] * perMinute;
  const [addA, addB] = [rng.step(720, 2160, 120), rng.step(720, 2160, 120)];
  const [costA, costB] = [rng.step(4000, 24_000, 1000), rng.step(3000, 20_000, 1000)];
  const now = week(p, q, have);
  const onlyA = week(p, q, [have[0] + addA, have[1], have[2]]);
  const onlyB = week(p, q, [have[0], have[1] + addB, have[2]]);
  const both = week(p, q, [have[0] + addA, have[1] + addB, have[2]]);
  if ([now, onlyA, both].some((w) => w.np !== p.most || !Number.isInteger(w.nq) || w.nq < 20)) return null;
  // The first shop is the bottleneck today, and the second one stops the output once the first is widened.
  if (onlyB.sum !== now.sum || (now.limits[1] as number) < now.nq * 1.1 || Math.abs((onlyA.limits[1] as number) - onlyA.nq) > 1e-9 || onlyA.nq >= q.most || (onlyA.limits[0] as number) < onlyA.nq * 1.08) return null;
  if ((need[0] as number) < have[0] * 1.1 || (need[1] as number) < have[1] * 1.02 || (need[2] as number) > have[2] || both.nq <= onlyA.nq) return null;
  const ret = [(p.t / p.m[0]) * 60, (q.t / q.m[0]) * 60] as const;
  if (ret.some((x) => !Number.isInteger(x))) return null;
  const hour = perMinute * 60;
  const profit = now.sum - cost;
  const [gA, gBoth] = [onlyA.sum - now.sum - costA, both.sum - now.sum - costA - costB];
  const best = Math.max(gA, gBoth);
  if (profit < 5000 || best < 4000 || Math.abs(gA - gBoth) < 2000 || Math.abs(gA) < 1000 || Math.abs(gBoth) < 1000) return null;
  const takeBoth = gBoth > gA;
  // Both offers win far more often. Most of these are passed over, so that each answer turns up.
  if (takeBoth && rng.next() > 0.12) return null;
  const adds = both.sum - onlyA.sum;
  const hoped = (addA * q.t) / q.m[0] - costA;
  if (hoped < best + 1000) return null;
  const say = (x: number) => `${x > 0 ? 'a gain' : 'a loss'} of ${inr(Math.abs(x))}`;
  const bottleneck = (w: typeof now, plus: readonly [number, number]) => {
    const caps = [have[0] + plus[0], have[1] + plus[1], have[2]];
    const i = [0, 1, 2].find((k) => Math.abs((week(p, q, caps).limits[k] as number) - w.nq) < 1e-9);
    return i === undefined ? 'the market' : ([A, B, C][i] as string);
  };

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${gp} and ${gq}. Each piece passes ${A.toLowerCase()}, ${B.toLowerCase()} and ${C.toLowerCase()} in turn. The factory costs ${inr(cost)} a week beside the material, whatever is made. All staff are paid by the month.\n\nTwo offers are open, alone or together:\n- **More time in ${A.toLowerCase()}:** ${num(addA)} more minutes a week, for ${inr(costA)} a week.\n- **More time in ${B.toLowerCase()}:** ${num(addB)} more minutes a week, for ${inr(costB)} a week.\n\nThe sales head says: “Let us push the ${gq}. They bring most for each piece.” The head of ${C.toLowerCase()} says: “My people have time. Send us more work, and they will be busy.”\n\n(a) Find the bottleneck, and work out the throughput accounting ratio of both products there.\n(b) Find the best plan for a week and its profit.\n(c) Test the two offers, alone and together.\n(d) Advise the firm, and answer the two heads.`,
      tables: [
        {
          caption: 'Products',
          head: ['For each piece', gp.charAt(0).toUpperCase() + gp.slice(1), gq.charAt(0).toUpperCase() + gq.slice(1)],
          rows: [
            ['Price', inr(p.t + matP), inr(q.t + matQ)],
            ['Material', inr(matP), inr(matQ)],
            [`Minutes in ${A.toLowerCase()}`, String(p.m[0]), String(q.m[0])],
            [`Minutes in ${B.toLowerCase()}`, String(p.m[1]), String(q.m[1])],
            [`Minutes in ${C.toLowerCase()}`, String(p.m[2]), String(q.m[2])],
            ['Most that can be sold in a week', num(p.most), num(q.most)],
          ],
        },
        { caption: 'Stations', head: ['Station', 'Minutes a week today'], rows: [[A, num(have[0])], [B, num(have[1])], [C, num(have[2])]] },
      ],
    },
    conventions: ['No stock is kept, and no order has been accepted yet. Each offer is taken as a whole or not at all, and nobody outside can do a part of the work. Use the hours of the bottleneck for the ratios.'],
    checkpoints: [
      rupeeCheck('ret', `Return for an hour of the bottleneck: ${gp}`, ret[0], 'Throughput of a piece ÷ its minutes there × 60.'),
      rupeeCheck('profit', 'Profit of the best week today', profit, 'Fill the minutes in the order of the ratios, then take off the factory cost.'),
      rupeeCheck('gainA', `Weekly ${gA > 0 ? 'gain' : 'loss'} with more time in ${A.toLowerCase()} alone`, Math.abs(gA), 'Which station stops the output now? Count only up to there.'),
      rupeeCheck('gainBoth', `Weekly ${gBoth > 0 ? 'gain' : 'loss'} with both offers`, Math.abs(gBoth), 'Go through all three stations and the demand again.'),
      rupeeCheck('adds', 'Throughput that the second offer adds to the first', adds, 'Compare both offers with the first alone, before the cost of the second.', (own) => (own.gainBoth ?? 0) * Math.sign(gBoth) + costB - (own.gainA ?? 0) * Math.sign(gA)),
      rupeeCheck('after', 'Weekly profit after the best choice', profit + best, 'Today’s profit and the best of the gains.', (own) => (own.profit ?? 0) + Math.max((own.gainA ?? 0) * Math.sign(gA), (own.gainBoth ?? 0) * Math.sign(gBoth))),
    ],
    answer: [
      {
        text: '**(a) The bottleneck and the ratios**',
        tables: [
          statement('Minutes that the whole demand would need', [A, B, C], [
            [`${num(p.most)} ${gp}`, ...p.m.map((m) => m * p.most)],
            [`${num(q.most)} ${gq}`, ...q.m.map((m) => m * q.most)],
            ['**Needed**', ...need],
            ['There are', ...have],
          ]),
        ],
      },
      { text: `${A} is short by most: it has ${num(have[0])} minutes, or ${two((100 * have[0]) / (need[0] as number))}% of what the demand needs. For ${B.toLowerCase()} this is ${two((100 * have[1]) / (need[1] as number))}%. **${A} is the bottleneck.**` },
      {
        text: `An hour of the factory costs ${inr(cost)} ÷ ${two(have[0] / 60)} hours = ${inr(hour)}.`,
        tables: [
          {
            caption: 'Ratios at the bottleneck',
            head: ['Product', 'Throughput', 'Minutes', 'Return for an hour', 'Ratio'],
            rows: [
              [gp.charAt(0).toUpperCase() + gp.slice(1), inr(p.t), String(p.m[0]), inr(ret[0]), two(ret[0] / hour)],
              [gq.charAt(0).toUpperCase() + gq.slice(1), inr(q.t), String(q.m[0]), inr(ret[1]), two(ret[1] / hour)],
            ],
          },
        ],
      },
      {
        text: `**(b) The best week today**\nThe ${gp} come first: ${num(p.most)} pieces take ${num(p.most * p.m[0])} minutes. The other ${num(have[0] - p.most * p.m[0])} minutes make ${num(now.nq)} ${gq}. In ${B.toLowerCase()} and ${C.toLowerCase()} there is time enough for this.\nThroughput: ${num(p.most)} × ${inr(p.t)} + ${num(now.nq)} × ${inr(q.t)} = ${inr(now.sum)}. Profit: ${inr(now.sum)} − ${inr(cost)} = **${inr(profit)}**.`,
      },
      {
        text: '**(c) The offers**\nIn each plan all the ' + gp + ' are made, as they earn more for a minute in both narrow stations.',
        tables: [
          statement(`Offers against today: number of ${gq}, then ₹ a week`, [`${A} only`, `${B} only`, 'Both'], [
            [`${gq.charAt(0).toUpperCase() + gq.slice(1)} that can be made`, onlyA.nq, now.nq, both.nq],
            ['More than today', onlyA.nq - now.nq, 0, both.nq - now.nq],
            [`More throughput, at ${inr(q.t)}`, onlyA.sum - now.sum, 0, both.sum - now.sum],
            ['Cost of the offers', -costA, -costB, -(costA + costB)],
            ['**Gain or (loss) a week**', gA, -costB, gBoth],
          ]),
        ],
      },
      { text: `With more time in ${A.toLowerCase()} alone, ${B.toLowerCase()} becomes the bottleneck after ${num(onlyA.nq - now.nq)} more ${gq}. The minutes that were bought would be enough for ${two(addA / q.m[0])}. With both offers the limit is ${bottleneck(both, [addA, addB]).replace(/^[A-Z]/, (c) => c.toLowerCase())}. The second offer adds throughput of ${inr(adds)} for ${inr(costB)}.` },
      {
        text: [
          '**(d) Advice**',
          takeBoth
            ? `1. **Take both offers.** The profit rises by ${inr(gBoth)} to ${inr(profit + best)} a week. The first alone brings ${say(gA)}, and the second alone nothing but its cost.`
            : `1. **Take only the time in ${A.toLowerCase()}.** The profit rises by ${inr(gA)} to ${inr(profit + best)} a week. The second offer adds ${inr(adds)} and costs ${inr(costB)}.`,
          `2. **Do not count on ${say(hoped)}.** This figure comes out if all bought minutes in ${A.toLowerCase()} are turned into ${gq}. ${B} stops the output before.`,
          `3. **To the sales head:** for each piece the ${gq} bring ${inr(q.t)} and the ${gp} ${inr(p.t)}. But in an hour of ${A.toLowerCase()} the ${gq} bring ${inr(ret[1])} and the ${gp} ${inr(ret[0])}. Sell all the ${gp} first. The ${gq} are welcome in the time that is left.`,
          `4. **To the head of ${C.toLowerCase()}:** free time there is no loss, as pay is the same. More pieces cannot arrive before the bottleneck lets them through. The staff could help in ${A.toLowerCase()}, inspect parts before they reach it, or keep it running during breaks.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Minutes needed at each station, and ${A.toLowerCase()} as the bottleneck`),
      step(0.5, `Cost of an hour ${inr(hour)}, and return for an hour ${inr(ret[0])} and ${inr(ret[1])}`),
      step(0.5, `Ratios ${two(ret[0] / hour)} and ${two(ret[1] / hour)}`),
      step(0.5, `Best week: all ${gp} and ${num(now.nq)} ${gq}`),
      step(0.5, `Profit of the week ${inr(profit)}`),
      step(1, `${A} only: ${B.toLowerCase()} stops the output, ${say(gA)}`),
      step(0.5, `${B} only: nothing gained, ${inr(costB)} lost`),
      step(1, `Both: ${num(both.nq)} ${gq}, ${say(gBoth)}`),
      step(0.5, takeBoth ? 'Advice: both offers' : `Advice: only the time in ${A.toLowerCase()}`),
      step(0.5, 'Why the gain is not found by valuing all bought minutes'),
      step(0.5, 'Answer to the sales head, with the return for an hour'),
      step(0.5, `Answer to the head of ${C.toLowerCase()}: free time is no loss, and a use for it`),
    ],
    watch: [
      'Compare minutes needed with minutes open at every station before you name the bottleneck.',
      'After each change look for the bottleneck again.',
      'Pay of the staff is part of the factory cost. Do not take it off the throughput.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const prod = (c: number) => ({ t: at(s, 0, 0, c) - at(s, 0, 1, c), m: [2, 3, 4].map((r) => at(s, 0, r, c)), most: at(s, 0, 5, c) });
  const [p, q] = [prod(1), prod(2)];
  const have = [0, 1, 2].map((r) => at(s, 1, r, 1));
  const cost = grab(s, /factory costs ₹ ([\d,]+) a week/);
  const offers = [...s.prompt.text.matchAll(/\*\* ([\d,]+) more minutes a week, for ₹ ([\d,]+) a week/g)].map((m) => [Number((m[1] ?? '').replace(/,/g, '')), Number((m[2] ?? '').replace(/,/g, ''))] as const);
  if (offers.length !== 2) return false;
  // Every number of the first product is tried, with as many of the second as fit.
  const best = (x: boolean, y: boolean) => {
    const caps = [(have[0] as number) + (x ? offers[0]![0] : 0), (have[1] as number) + (y ? offers[1]![0] : 0), have[2] as number];
    let top = 0;
    for (let n = 0; n <= p.most; n++) {
      const left = caps.map((c, i) => c - n * (p.m[i] as number));
      if (left.some((v) => v < 0)) break;
      const k = Math.min(q.most, ...left.map((v, i) => Math.floor(v / (q.m[i] as number) + 1e-9)));
      top = Math.max(top, n * p.t + k * q.t);
    }
    return top - cost - (x ? offers[0]![1] : 0) - (y ? offers[1]![1] : 0);
  };
  const [none, a, b, both] = [best(false, false), best(true, false), best(false, true), best(true, true)];
  const top = Math.max(none, a, b, both);
  if (top === none || top === b || /Take both offers/.test(allText(s)) !== (top === both)) return false;
  return agrees(s, { ret: (p.t / (p.m[0] as number)) * 60, profit: none, gainA: Math.abs(a - none), gainBoth: Math.abs(both - none), adds: both - a + offers[1]![1], after: top });
}

export const chainUnit = unitsFor('K24')(1, 'Two offers and a bottleneck that moves', 'Ratios at the bottleneck, the best week, two offers tested alone and together, and answers to two heads', { build: patient(build, 60_000), verify });
