/** K04.d2: stock against lost sales. The best level today, the best level if the supplier comes more often at a higher price, the decision, and the highest price that could be paid. */
import { bestLevel, levelCost } from '@/engine/strategic/flow';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, patient } from './K16.kit';
import { agrees, at, clean, grab, inr, num, pickFirm, step, unitsFor } from './K27.kit';

const GOODS = [
  { many: 'school shoes', one: 'pair', units: 'pairs', shop: 'shops in ten towns' }, { many: 'pressure cookers', one: 'cooker', units: 'cookers', shop: 'shops in ten towns' },
  { many: 'cycle tyres', one: 'tyre', units: 'tyres', shop: 'workshops along a main road' }, { many: 'reading glasses', one: 'pair', units: 'pairs', shop: 'shops in ten towns' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const demand = rng.step(20_000, 60_000, 5000);
  const base = rng.step(1200, 4000, 400);
  const stocks = [base, base * 1.5, base * 2, base * 2.5];
  const m = Math.round((demand * rng.pick([0.08, 0.1, 0.12])) / 100) * 100;
  // Each step up saves fewer sales than the one before.
  const missed = [m, Math.round((m * 0.5) / 50) * 50, Math.round((m * 0.25) / 50) * 50, Math.round((m * 0.1) / 50) * 50];
  const c = rng.step(160, 500, 20);
  const hold = rng.step(60, 240, 20);
  const lost = rng.pick([50, 60, 75, 80]);
  const falls = rng.pick([40, 50, 60]);
  const dearer = rng.int(1, 12);
  const real = missed.map((x) => (x * lost) / 100);
  const today = stocks.map((s, i) => ({ stock: s, missed: real[i]! }));
  const often = today.map((l) => ({ ...l, stock: (l.stock * (100 - falls)) / 100 }));
  const [b0, b1] = [bestLevel(today, hold, c), bestLevel(often, hold, c)];
  const [cost0, cost1] = [levelCost(today[b0]!, hold, c), levelCost(often[b1]!, hold, c)];
  const sold1 = demand - real[b1]!;
  const extra = sold1 * dearer;
  const net = cost0 - cost1 - extra;
  const all0 = today.map((l) => levelCost(l, hold, c));
  const all1 = often.map((l) => levelCost(l, hold, c));
  const unique = (xs: readonly number[]) => {
    const [p, q] = [...xs].sort((x, y) => x - y);
    return q! - p! > 3000;
  };
  if (hold > 0.6 * c || b0 === 0 || b0 === 3 || b1 <= b0 || !unique(all0) || !unique(all1) || Math.abs(net) < 15_000 || !clean(...all0, ...all1, ...real, Math.abs(net))) return null;
  if ([...real, ...stocks, ...often.map((l) => l.stock)].some((x) => !Number.isInteger(x)) || real.some((x, i) => i > 0 && x >= real[i - 1]!)) return null;
  const top = (cost0 - cost1) / sold1;
  // The higher price also makes each sale worth less. The level found without it must stay the best one, up to the highest price.
  if ([dearer, top].some((x) => x >= c || bestLevel(often, hold, c - x) !== b1)) return null;
  const paise = (x: number) => `₹ ${(Math.floor(x * 100 + 1e-6) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const go = net > 0;

  return {
    prompt: {
      text: `${pickFirm(rng)} sells ${g.many} in ${g.shop}. Buyers ask for ${num(demand)} ${g.units} a year. The supplier comes once a month. The table shows four levels of stock, and how often a buyer would find an empty shelf at each of them. Of these buyers, ${100 - lost}% come back later, and ${lost}% buy elsewhere. To hold a ${g.one} for a year costs ${inr(hold)}. The contribution is ${inr(c)} a ${g.one}.\n\nThe supplier offers to come each week, for ${inr(dearer)} more a ${g.one}. Then each of the four rows could be reached with ${falls}% less stock. The empty shelves in a row would stay as they are. The shelves have no room for more than level 4 needs today. The firm cannot raise its own price. No other supplier delivers to these places.\n\n(a) Which level of stock is the best one today, and what does it cost in a year?\n(b) Which level would be the best one if the supplier came each week, before its higher price?\n(c) Should the firm accept the offer? Up to which higher price would it pay?\n(d) The sales head says: “An empty shelf is a disgrace. We need stock until nobody is ever sent away.” Reply, and name one thing about empty shelves that the figures leave out.`,
      tables: [{
        caption: 'Four levels of stock, with a delivery each month',
        head: ['Level', 'Average stock', 'Buyers before an empty shelf, a year'],
        rows: stocks.map((x, i) => [String(i + 1), num(x), num(missed[i]!)]),
      }],
    },
    conventions: [`Each buyer wants one ${g.one}. Sales that are only late cost nothing.`, `The higher price is paid for each ${g.one} sold in the year.`],
    checkpoints: [
      amount('today', 'Lowest yearly cost today', cost0, 'For each level: stock × holding cost, plus the sales that are really lost × contribution.'),
      amount('often', 'Lowest yearly cost with a delivery each week, before the higher price', cost1, 'The same table with less stock. The best level may be another one.'),
      amount('sold', `${g.units.charAt(0).toUpperCase()}${g.units.slice(1)} sold in a year at the best level with weekly deliveries`, sold1, 'What buyers ask for, less those who are really lost at this level.'),
      amount('price', 'The higher price for a year', extra, `It is paid on all ${g.units} sold at the new level.`, (o) => (o.sold ?? 0) * dearer),
      amount('net', go ? 'Net gain from the offer' : 'Net loss from the offer', Math.abs(net), 'What falls, against the higher price.', (o) => Math.abs((o.today ?? 0) - (o.often ?? 0) - (o.price ?? 0))),
    ],
    answer: [
      {
        text: `**(a) and (b) Eight sums**\n\n${lost}% of the buyers before an empty shelf are lost: ${real.map((x) => num(x)).join(', ')}.`,
        tables: [{
          caption: 'Holding cost and lost contribution (₹)',
          head: ['Level', 'Lost contribution', 'Holding, monthly', 'Total, monthly', 'Holding, weekly', 'Total, weekly'],
          rows: stocks.map((x, i) => [String(i + 1), num(real[i]! * c), num(x * hold), `${i === b0 ? '**' : ''}${num(all0[i]!)}${i === b0 ? '**' : ''}`, num(often[i]!.stock * hold), `${i === b1 ? '**' : ''}${num(all1[i]!)}${i === b1 ? '**' : ''}`]),
        }],
      },
      { text: `**Today:** level ${b0 + 1}, with ${num(stocks[b0]!)} ${g.units} and **${inr(cost0)}** a year.\n**With a delivery each week:** level ${b1 + 1}, with ${num(often[b1]!.stock)} ${g.units} and **${inr(cost1)}** a year. As stock has become cheaper for the same service, it pays to serve more buyers.` },
      {
        text: [
          '**(c) The offer**',
          `Sold at level ${b1 + 1}: ${num(demand)} − ${num(real[b1]!)} = ${num(sold1)} ${g.units}. Higher price: ${num(sold1)} × ${inr(dearer)} = ${inr(extra)}.`,
          `${inr(cost0)} − ${inr(cost1)} − ${inr(extra)} = ${go ? '' : '−'}${inr(Math.abs(net))}: **${go ? `accept, for a gain of ${inr(net)} a year` : `do not accept, as it would lose ${inr(-net)} a year`}**.`,
          `The offer pays up to ${inr(cost0 - cost1)} ÷ ${num(sold1)} = about **${paise(top)}** a ${g.one}. ${go ? `The supplier asks ${inr(dearer)}, so ${top >= 2 * dearer ? 'the offer would pay even at twice this price.' : `only about ${paise(Math.floor(top * 100 + 1e-6) / 100 - dearer)} of room is left. A further rise could soon use it up.`}` : 'The firm should offer the supplier a price below this. Steady weekly orders may be worth something to the supplier as well.'}`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) To the sales head**',
          `The last step, from level 3 to level 4, saves ${num(real[2]! - real[3]!)} sales a year, or ${inr((real[2]! - real[3]!) * c)}. Today it costs ${inr((stocks[3]! - stocks[2]!) * hold)} of holding. So it does not pay.${b1 === 3 ? ' With a delivery each week the step would pay, so here too it depends on what the supplier asks.' : ''} Even level 4 leaves ${num(missed[3]!)} buyers before an empty shelf. To serve the very last of them, the firm would need stock that hardly ever moves. **The aim is the lowest sum of both costs, and not a full shelf at any price.**`,
          'What the figures leave out: a buyer who is sent away may not come back for other goods either, and tells others. If this happens often, a lost sale costs more than one contribution, and a higher level can be right.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Only ${lost}% of the buyers counted as lost, at all four levels`),
      step(1, `Best level today: level ${b0 + 1}, with ${inr(cost0)}`),
      step(1, `Best level with weekly deliveries: level ${b1 + 1}, with ${inr(cost1)}`),
      step(1, `Higher price of ${inr(extra)} on what is really sold`),
      step(1, go ? `Offer accepted, for a gain of ${inr(net)}` : `Offer declined, as it would lose ${inr(-net)}`),
      step(0.5, `Highest price that still pays: about ${paise(top)}`),
      step(1, 'Reply to the sales head with the cost of the last step'),
      step(0.5, 'The buyer who does not come back for other goods either'),
    ],
    watch: [
      'Buyers who come back later are not lost. Take them out first.',
      'The best level moves when stock becomes cheaper. Do not keep the old level in part (b).',
      `The higher price is paid on each ${g.one} sold, and not on the stock.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const rows = [0, 1, 2, 3].map((r) => [at(s, 0, r, 1), (at(s, 0, r, 2) * g(/and (\d+)% buy elsewhere/)) / 100] as const);
  const [hold, c] = [g(/for a year costs ₹ ([\d,]+)/), g(/contribution is ₹ ([\d,]+)/)];
  const less = 1 - g(/with (\d+)% less stock/) / 100;
  const cost = (k: number) => rows.map(([x, l]) => x * k * hold + l * c);
  const [t, o] = [cost(1), cost(less)];
  const [today, often] = [Math.min(...t), Math.min(...o)];
  const sold = g(/ask for ([\d,]+) /) - rows[o.indexOf(often)]![1];
  const price = sold * g(/for ₹ ([\d,]+) more/);
  const net = today - often - price;
  const text = s.answer.map((a) => a.text).join('\n');
  if (text.includes('**accept, for a gain') !== net > 0) return false;
  const r = (x: number) => Math.round(x * 1000) / 1000;
  return agrees(s, { today: r(today), often: r(often), sold: r(sold), price: r(price), net: r(Math.abs(net)) });
}
export const shelfUnit = unitsFor('K04')(2, 'How full should the shelf be?', 'Holding cost against lost sales at four levels, a supplier who would come more often for a higher price, and a reply to a head who wants no empty shelf at all', { build: patient(build, 1500), verify });
