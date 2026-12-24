/** K10.d1: demand is up and the machines are full. A supplier takes over whole parts only, hours left over can be let, and jigs go back. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, plainCheck, rupeeCheck, statement } from './K09.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Triveni Sprayers', 'Hariyali Sprayers', 'Annapurna Sprayers', 'Khetsathi Sprayers']);
  const now = rng.step(300, 500, 50);
  const want = now + rng.step(100, 200, 50);
  const hours = rng.shuffle([rng.int(4, 6), rng.int(3, 5)]).concat(rng.int(1, 2)) as [number, number, number];
  const per = hours[0] + hours[1] + hours[2];
  const [rent, rate] = [rng.int(4, 9), rng.int(14, 28)];
  const make = [10 * rng.int(18, 34), 10 * rng.int(18, 34), 10 * rng.int(8, 20)] as const;
  const jig = [rng.int(10, 30), rng.int(10, 30), rng.int(4, 12)].map((x) => x * want) as [number, number, number];
  const extra = [rng.int(50, 130), rng.int(50, 130), rng.int(8, 30)] as const;
  const missing = (want - now) * per;
  const earn = 10 * rng.int(40, 80);
  // Extra cost of buying, less the hire of the jig, less rent for the hours that are not needed.
  const cost = [0, 1, 2].map((i) => want * extra[i as 0] - jig[i as 0] - rent * (hours[i as 0] * want - missing)) as [number, number, number];
  const full = [0, 1, 2].map((i) => make[i as 0] + rate * hours[i as 0]) as [number, number, number];
  const price = [0, 1, 2].map((i) => make[i as 0] + extra[i as 0]) as [number, number, number];
  const looks = [0, 1, 2].map((i) => full[i as 0] - price[i as 0]) as [number, number, number];
  const best = cost[0] < cost[1] ? 0 : 1;
  const next = best === 0 ? 1 : 0;
  // No part may pay for its own purchase, or buying two parts could be better still.
  if ([0, 1, 2].some((i) => want * extra[i as 0] - jig[i as 0] - rent * hours[i as 0] * want <= 0)) return null;
  if (hours[0] * want < missing || hours[1] * want < missing || hours[2] * want >= missing) return null;
  if (looks[2] <= Math.max(looks[0], looks[1]) + 2 || looks[2] <= 0) return null;
  const gap = cost[next] - cost[best];
  const rise = (want - now) * earn - cost[best];
  if (gap < 2500 || gap > 20_000 || rise < 10_000 || hours[0] === hours[1] || cost[best] < 4000) return null;
  const turn = price[best] + gap / want;
  if (!Number.isInteger(turn)) return null;
  const names = ['Tank', 'Pump', 'Nozzle'] as const;
  const [b, o] = [names[best], names[next]];
  const l = (s: string) => s.toLowerCase();

  return {
    prompt: {
      text: [
        `${firm} makes a sprayer from three parts, one of each. All three are made on the same machines, which are full at ${num(now)} sprayers a month. A chain of farm shops now offers to take ${num(want - now)} more a month, but only if it gets all of them. A sprayer earns a contribution of ${inr(earn)} when all its parts are made in the works.`,
        '',
        `To find the hours, one or more of the parts could be bought. The supplier will take on a part only for the whole need of ${num(want)} a month. Each part has its own jig, hired by the month, which goes back if the part is no longer made. Machine hours that are not needed can be let to a neighbour at ${inr(rent)} an hour.`,
        '',
        `The full cost in the table holds fixed overhead of ${inr(rate)} for each machine hour. The manager writes: “The nozzle is the only part to buy. It costs ${inr(looks[2])} less than our own, which is more than we save on any other part.”`,
        '',
        '(a) How many machine hours are missing? Which part, bought alone, would free enough of them?',
        '(b) For each of these parts, find what buying it would cost the firm in a month, over making it. Which one should be bought, and by how much would profit rise?',
        '(c) What is wrong with the manager’s note?',
        `(d) At what price for the ${l(b)} would the ${l(o)} be just as good to buy?`,
        '(e) Write a short recommendation. Name two points that the figures do not show.',
      ].join('\n'),
      tables: [{
        head: ['Part', 'Hours a unit', 'Variable cost', 'Full cost', 'Price to buy', 'Hire of jig a month'],
        rows: names.map((x, i) => [x, String(hours[i as 0]), inr(make[i as 0]), inr(full[i as 0]), inr(price[i as 0]), inr(jig[i as 0])]),
      }],
    },
    conventions: ['Fixed overhead does not change. The hire of the jigs is not in the full cost.', 'The contribution of a sprayer is stated before the hire of jigs.', 'The neighbour takes any number of hours.'],
    checkpoints: [
      plainCheck('missing', 'Machine hours missing', missing, 'Hours for one sprayer, times the further sprayers.'),
      rupeeCheck('first', 'Tank: cost of buying in a month, net', cost[0], 'Extra price for the whole need, less the jig, less rent for hours to spare.', (v) => want * extra[0] - jig[0] - rent * (hours[0] * want - (v.missing ?? 0))),
      rupeeCheck('second', 'Pump: cost of buying in a month, net', cost[1], 'Extra price for the whole need, less the jig, less rent for hours to spare.', (v) => want * extra[1] - jig[1] - rent * (hours[1] * want - (v.missing ?? 0))),
      rupeeCheck('rise', 'Rise in profit with the better part', rise, 'Contribution of the further sprayers, less the lower of the two costs.', (v) => (want - now) * earn - Math.min(v.first ?? 0, v.second ?? 0)),
      rupeeCheck('turn', `Price of the ${l(b)} that makes the two equal`, turn, 'Spread the difference between the two over the units bought.', (v) => price[best] + Math.abs((v.first ?? 0) - (v.second ?? 0)) / want),
    ],
    answer: [
      { text: `**(a) Hours**\nA sprayer takes ${hours.join(' + ')} = ${per} hours. Missing: ${num(want - now)} × ${per} = **${num(missing)} hours**.` },
      {
        text: 'Hours freed if a part is bought for the whole need:',
        tables: [{ head: ['Part', 'Hours freed', 'Enough?'], rows: names.map((x, i) => [x, `${num(want)} × ${hours[i as 0]} = ${num(want * hours[i as 0])}`, want * hours[i as 0] >= missing ? 'Yes' : 'No']) }],
      },
      {
        text: '**(b) Cost of buying**',
        tables: [statement('Cost of buying, over making, for a month (₹)', ['Tank', 'Pump'], [
          [`Extra price for ${num(want)} units`, want * extra[0], want * extra[1]],
          ['Less: Hire of the jig', jig[0], jig[1]],
          ['Less: Rent for hours not needed', rent * (hours[0] * want - missing), rent * (hours[1] * want - missing)],
          ['**Net cost**', cost[0], cost[1]],
        ])],
      },
      { text: `Extra price of a unit: tank ${inr(price[0])} − ${inr(make[0])} = ${inr(extra[0])}; pump ${inr(price[1])} − ${inr(make[1])} = ${inr(extra[1])}.\n**Buy the ${l(b)}.** Further contribution: ${num(want - now)} × ${inr(earn)} = ${inr((want - now) * earn)}. Rise in profit: ${inr((want - now) * earn)} − ${inr(cost[best])} = **${inr(rise)}** a month.\nTo buy a second part as well would not help. No part saves enough in jig and rent to pay for its own extra price.` },
      { text: `**(c) The manager’s note**\n1. The full cost holds ${inr(rate)} an hour of fixed overhead, which goes on. Against its variable cost of ${inr(make[2])}, a bought nozzle costs ${inr(extra[2])} more, not ${inr(looks[2])} less.\n2. The nozzle frees only ${num(want * hours[2])} of the ${num(missing)} hours, so the shops could not be supplied.\n3. The note leaves out the jigs and the rent for spare hours.` },
      { text: `**(d) Price that makes the two equal**\nThe ${l(b)} is ahead by ${inr(cost[next])} − ${inr(cost[best])} = ${inr(gap)}, or ${inr(gap)} ÷ ${num(want)} = ${inr(gap / want)} a unit. At a price of ${inr(price[best])} + ${inr(gap / want)} = **${inr(turn)}** both are as good.` },
      {
        text: [
          '**(e) Recommendation**',
          `Accept the offer of the farm shops and buy the ${l(b)}. Profit rises by ${inr(rise)} a month. The choice holds as long as the ${l(b)} costs less than ${inr(turn)}, so the firm should agree on a fixed price for a year.`,
          'Points that the figures do not show:',
          `1. One supplier will hold up every sprayer, old and new, if it delivers late. A stock for some weeks, or the ${l(o)} supplier as a second source, would help.`,
          `2. If the shops stop buying, the firm has given up its jig and has to go back to making the ${l(b)}. The two contracts should run for the same time.`,
          'The firm should also test the bought parts, as a leaking sprayer harms its name.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `${num(missing)} machine hours are missing`),
      step(0.5, 'Tank and pump free enough hours, and the nozzle does not'),
      step(1, `Tank: net cost of ${inr(cost[0])}, with jig and rent for spare hours`),
      step(1, `Pump: net cost of ${inr(cost[1])}, worked in the same way`),
      step(0.5, `${b} chosen, with a rise in profit of ${inr(rise)}`),
      step(1, 'Manager’s note: fixed overhead goes on, and the nozzle frees too few hours'),
      step(1, `Price of ${inr(turn)} at which the two parts are equal`),
      step(0.5, 'Recommendation that names the part, the gain and the price limit'),
      step(1, 'Two points beyond the figures, tied to this firm'),
    ],
    watch: [
      `The supplier wants the whole need, so count ${num(want)} units and not only the further ones.`,
      'The hire of a jig is fixed, but it stops if the part is bought.',
      'Hours freed beyond the need are worth their rent here. Without a taker they would be worth nothing.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const n = (x: string | undefined) => Number((x ?? '').replace(/[^\d]/g, ''));
  const [now, want, rent, earn] = [g(/full at ([\d,]+)/), g(/whole need of ([\d,]+)/), g(/neighbour at ₹ ([\d,]+)/), g(/contribution of ₹ ([\d,]+)/)];
  const parts = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ h: n(r[1]), v: n(r[2]), p: n(r[4]), jig: n(r[5]) }));
  const per = parts.reduce((t, p) => t + p.h, 0);
  // The firm's month under every set of bought parts: hours used, price paid, jigs kept, hours let.
  const month = (bought: readonly boolean[]): number => {
    const used = want * parts.reduce((t, p, i) => t + (bought[i] ? 0 : p.h), 0);
    if (used > now * per) return -Infinity;
    return want * earn - parts.reduce((t, p, i) => t + (bought[i] ? want * (p.p - p.v) : p.jig), 0) + (now * per - used) * rent;
  };
  const today = now * earn - parts.reduce((t, p) => t + p.jig, 0);
  const all = Array.from({ length: 8 }, (_, k) => [k & 1, k & 2, k & 4].map(Boolean));
  const best = Math.max(...all.map(month));
  const [first, second] = [month([true, false, false]), month([false, true, false])];
  const net = (m: number) => (want - now) * earn - (m - today);
  const lead = first > second ? 0 : 1;
  return best === Math.max(first, second) && month([false, false, true]) === -Infinity
    && agrees(s, { missing: (want - now) * per, first: net(first), second: net(second), rise: best - today, turn: (parts[lead]?.p ?? 0) + Math.abs(first - second) / want });
}

export const partsUnit = unitsFor('K10')(1, 'A larger order, full machines and three parts', 'Hours missing, net cost of buying whole parts, a wrong note, a turning price and a recommendation', { build, verify });
