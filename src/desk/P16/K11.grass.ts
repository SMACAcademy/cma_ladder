/** K11.d2: three joint products from lemon grass. Which to finish, short finishing hours, a wrong note, and an order for one of them. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, plainCheck, rupeeCheck, statement, unitCheck } from './K09.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const NAMES = ['Oil', 'Herbal water', 'Dry cake'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Gandhika Naturals', 'Vanaspati Vihar Naturals', 'Sugandha Van Naturals', 'Trinayan Naturals']);
  const batches = rng.int(8, 15);
  const each = rng.pick([20, 30, 40]);
  const kg = [each, each * rng.int(4, 6), each * rng.int(8, 11)] as const;
  const weight = kg[0] + kg[1] + kg[2];
  const share = rng.int(25, 60);
  const variable = weight * share;
  const more = rng.int(2, 4);
  const [low, dump] = [5 * rng.int(2, 7), rng.int(1, 4)];
  const floor = (variable - kg[1] * low + kg[2] * dump) / kg[0];
  const now = [10 * Math.round((floor * rng.int(55, 85)) / 1000), low + 5 * rng.int(4, 9), rng.int(6, 14)] as const;
  const hours = [rng.int(3, 5), 1, 1] as const;
  const rates = [rng.int(20, 60), rng.int(20, 60)] as const;
  const cost = [10 * rng.int(8, 25), rng.int(8, 25), rng.int(9, 16)] as const;
  const gain = [rates[0] * hours[0], rates[1] * hours[1], -rng.int(2, 6)] as const;
  const later = [0, 1, 2].map((i) => now[i as 0] + cost[i as 0] + gain[i as 0]) as [number, number, number];
  const total = kg.map((x) => x * batches) as [number, number, number];
  const fixed = 1000 * rng.int(30, 80);
  const first = rates[0] > rates[1] ? 0 : 1;
  const second = first === 0 ? 1 : 0;
  const part = 20 * rng.int(4, 40);
  const shop = total[first] * hours[first] + part * hours[second];
  const income = total.reduce((t, x, i) => t + x * now[i as 0], 0);
  const add = total[first] * gain[first] + part * gain[second];
  const profit = income + add - batches * variable - fixed;
  if (Math.abs(rates[0] - rates[1]) < 5 || part > 0.8 * total[second] || later[2] <= now[2] || profit < 15_000) return null;
  const l = (i: number) => (NAMES[i as 0]).toLowerCase();

  return {
    prompt: {
      text: [
        `${firm} steams lemon grass in batches. Each batch gives three products at once, and there is a market for all of them. The firm runs ${batches} batches a month. A batch costs ${inr(variable)} in grass, fuel and casual labour, and fixed cost is ${inr(fixed)} a month.`,
        '',
        `Each product can be sold as it leaves the steamer or be finished first. The finishing room has ${num(shop)} hours a month. Weight does not change in finishing.`,
        '',
        `The production head writes: “A batch costs ${inr(share)} for each of its ${num(weight)} kg. We sell dry cake at ${inr(now[2])}, so we lose on every kg. Let us stop selling it as it is. Finished cake brings ${inr(later[2])}.”`,
        '',
        '(a) Which products are worth finishing at all? Which should be finished with the hours there are, and how much?',
        `(b) What does finishing add to the month’s profit? Find the best profit from the ${batches} batches of the month.`,
        '(c) Comment on the production head’s note.',
        `(d) A soap maker wants ${num(more * kg[0])} kg more oil, unfinished, once. All the oil of the usual batches is promised to other buyers, so the order needs further batches, and there is time for them. Their herbal water could not be finished and could be sold only at ${inr(low)} a kg, and their cake would have to be carted away for ${inr(dump)} a kg. What is the lowest price a kg for this oil?`,
        '(e) What is one more hour in the finishing room worth? Advise the firm on what to do next, with one point beyond the figures.',
      ].join('\n'),
      tables: [{
        head: ['Product', 'Kg from a batch', 'Price as it is', 'Price finished', 'Further cost a kg', 'Hours a kg'],
        rows: NAMES.map((x, i) => [x, num(kg[i as 0]), inr(now[i as 0]), inr(later[i as 0]), inr(cost[i as 0]), String(hours[i as 0])]),
      }],
    },
    conventions: ['A part of a product may be finished and the rest sold as it is.', 'All of the usual output can be sold in both forms.'],
    checkpoints: [
      unitCheck('part', `Kg of ${l(second)} to finish`, part, 'Give the hours first to the product that gains most for an hour. What is left goes to the other.'),
      rupeeCheck('add', 'Added to the month’s profit by finishing', add, 'Kg finished of each product, times what finishing adds to a kg.', (v) => total[first] * gain[first] + (v.part ?? 0) * gain[second]),
      rupeeCheck('profit', 'Best profit for the month', profit, 'All products at their price as they are, plus the gain from finishing, less the batches and fixed cost.', (v) => income + (v.add ?? 0) - batches * variable - fixed),
      rupeeCheck('floor', 'Lowest price a kg for the further oil', floor, 'The oil must bear whole batches, less what the water brings, plus the carting.'),
      plainCheck('worth', 'Worth of one more finishing hour (₹)', rates[second], 'What would the next hour be used for?'),
    ],
    answer: [
      {
        text: '**(a) What to finish**',
        tables: [{
          caption: 'What finishing adds (₹)',
          head: ['Product', 'Rise in price', 'Further cost', 'Added to a kg', 'For an hour'],
          rows: NAMES.map((x, i) => [x, num(later[i as 0] - now[i as 0]), num(cost[i as 0]), gain[i as 0] < 0 ? `−${num(-gain[i as 0])}` : num(gain[i as 0]), i === 2 ? 'Not worth it' : num(rates[i as 0])]),
        }],
      },
      { text: `Oil and herbal water are worth finishing. Dry cake is not, as its price rises by less than the further cost.\n${NAMES[first]} comes first: ${num(total[first])} kg × ${hours[first]} = ${num(total[first] * hours[first])} hours. The other ${num(shop - total[first] * hours[first])} hours finish **${num(part)} kg of ${l(second)}**. The other ${num(total[second] - part)} kg are sold as they are.` },
      {
        text: `**(b) Gain and profit**\nFinishing adds ${num(total[first])} × ${inr(gain[first])} + ${num(part)} × ${inr(gain[second])} = **${inr(add)}**.`,
        tables: [statement('Best month (₹)', ['Amount'], [
          ...NAMES.map((x, i) => [`${x}, ${num(total[i as 0])} kg as it is`, total[i as 0] * now[i as 0]] as const),
          ['Added by finishing', add],
          [`Less: ${batches} batches`, batches * variable],
          ['Less: Fixed cost', fixed],
          ['**Profit**', profit],
        ])],
      },
      { text: `**(c) The note**\n1. The ${inr(share)} is a share of joint cost by weight. The batch costs the same with or without the cake, so the cake cannot be made to “lose” by such a share. Each kg sold adds ${inr(now[2])}.\n2. Finished cake brings ${inr(later[2] - now[2])} more and costs ${inr(cost[2])} more, so finishing loses ${inr(-gain[2])} a kg.\n3. It would also take hours from oil and herbal water.\nThe firm should go on selling the cake as it is.` },
      { text: `**(d) Lowest price for the further oil**\nThe order needs ${more} batches. For one batch: ${inr(variable)} − ${num(kg[1])} × ${inr(low)} + ${num(kg[2])} × ${inr(dump)} = ${inr(variable - kg[1] * low + kg[2] * dump)}. For a kg of oil: ${inr(variable - kg[1] * low + kg[2] * dump)} ÷ ${kg[0]} = **${inr(floor)}**.\nThis is far above the usual ${inr(now[0])}, because the oil must bear nearly the whole batch. If some of the usual oil could be spared, the firm would only need what that oil earns now.` },
      { text: `**(e) Worth of an hour, and advice**\nThe next hour would finish more ${l(second)}, so it is worth **${inr(rates[second])}**, until all of it is finished. The firm should look for more finishing hours at a lower cost than that, by overtime or a second worker. It should ask the soap maker for more than ${inr(floor)} a kg.\nBeyond the figures: finished goods stay longer in the store and depend on fewer buyers, so the firm should not lose the buyers who take ${l(second)} as it is.` },
    ],
    guide: [
      step(1, 'Oil and herbal water are worth finishing, and cake is not'),
      step(1, `Ranking by the gain for an hour, with ${num(part)} kg of ${l(second)} finished`),
      step(0.5, `Finishing adds ${inr(add)}`),
      step(1, `Profit of the month: ${inr(profit)}`),
      step(1, 'Note: a share of joint cost cannot decide, and finishing the cake loses money'),
      step(1, `Lowest price of ${inr(floor)} a kg, with water and carting`),
      step(0.5, `One more hour is worth ${inr(rates[second])}`),
      step(1, 'Advice that uses these figures, with one point beyond them'),
    ],
    watch: [
      'Compare the rise in price with the further cost. Leave the joint cost out.',
      'Hours are short, so rank by what an hour adds.',
      'The further batches bring water and cake as well. Use what these would really fetch, not their usual price.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const n = (x: string | undefined) => Number((x ?? '').replace(/[^\d]/g, ''));
  const p = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ kg: n(r[1]), now: n(r[2]), later: n(r[3]), cost: n(r[4]), h: n(r[5]) }));
  const [oil, water, cake] = p as [(typeof p)[number], (typeof p)[number], (typeof p)[number]];
  const [batches, variable, fixed, shop] = [g(/runs (\d+) batches/), g(/batch costs ₹ ([\d,]+) in grass/), g(/fixed cost is ₹ ([\d,]+)/), g(/room has ([\d,]+) hours/)];
  const add = (x: (typeof p)[number]) => x.later - x.now - x.cost;
  // Every number of kg of oil is tried, with the other hours going to water.
  const best = (room: number) => {
    let top = { add: -1, oil: 0, water: 0 };
    for (let k = 0; k <= Math.min(oil.kg * batches, room / oil.h); k++) {
      const w = Math.min(water.kg * batches, (room - k * oil.h) / water.h);
      if (k * add(oil) + w * add(water) > top.add + 1e-9) top = { add: k * add(oil) + w * add(water), oil: k, water: w };
    }
    return top;
  };
  const plan = best(shop);
  const part = plan.oil < oil.kg * batches ? plan.oil : plan.water;
  const income = batches * (oil.kg * oil.now + water.kg * water.now + cake.kg * cake.now);
  const floor = (variable - water.kg * g(/sold only at ₹ ([\d,]+)/) + cake.kg * g(/away for ₹ ([\d,]+)/)) / oil.kg;
  return add(cake) < 0 && agrees(s, { part, add: plan.add, profit: income + plan.add - batches * variable - fixed, floor, worth: (best(shop + oil.h).add - plan.add) / oil.h });
}

export const grassUnit = unitsFor('K11')(2, 'Three products from one steamer', 'What to finish in short hours, the best profit, a wrong note, an order for one product, and the worth of an hour', { build, verify });
