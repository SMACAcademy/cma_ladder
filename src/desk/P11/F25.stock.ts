/** F25.d1: a bulk offer against economic lots, with the cost of funds. F25.d2: a new policy by value of use. F25.d3: just in time. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, grab, inr, noted, num, pickCompany, rupeeCheck, statement, step, unitCheck, unitsFor } from './F23.kit';

const unitOf = unitsFor('F25');
const L = 1_00_000;

// ---------------------------------------------------------------- d1: a bulk offer

function buildOffer(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const [one, many] = rng.pick([['tyre', 'tyres'], ['motor', 'motors'], ['valve', 'valves'], ['pump', 'pumps']] as const);
  const price = rng.step(200, 800, 100);
  const [k, store] = [rng.pick([10, 12, 14, 15]), rng.step(5, 40, 5)];
  const keep = (price * k) / 100 + store;
  const [lot, orders] = [rng.step(200, 800, 100), rng.pick([6, 8, 9, 10, 12, 15, 16, 18, 20, 24])];
  const need = lot * orders;
  // The cost of an order that makes this the economic lot.
  const order = (lot * keep) / (2 * orders);
  if (!clean(keep, order / 50) || order < 200 || order > 2500) return null;
  const big = lot * rng.pick([2, 3, 4, 5].filter((m) => orders % m === 0));
  const d = rng.pick([1, 1.5, 2, 2.5, 3]);
  const rent = rng.step(6000, 30_000, 2000);
  const cheap = (price * (100 - d)) / 100;
  const keepBig = (cheap * k) / 100 + store;
  if ((need / big) % 1 !== 0 || (need / lot) % 1 !== 0) return null;
  const [o0, c0, o1, c1] = [(need / lot) * order, (lot / 2) * keep, (need / big) * order, (big / 2) * keepBig];
  const off = (need * price * d) / 100;
  const more = o1 + c1 + rent - o0 - c0;
  const diff = Math.abs(off - more);
  const money = (big / 2) * cheap - (lot / 2) * price;
  if (!clean(o0, o1, c0, c1, off, money) || more <= 0 || diff < 3000 || diff > 1.5 * more) return null;
  const take = off > more;
  const p2 = (x: number) => `₹ ${toDecimals(x, 2)}`;

  return {
    prompt: {
      text: `${firm} needs ${num(need)} ${many} a year at ${inr(price)} each. An order costs ${inr(order)}. Storing a ${one} for a year costs ₹ ${store}, and money costs ${k}% a year. The company buys in economic lots.\n\nIts supplier now offers ${d}% off the price for lots of ${num(big)}. The larger stock would need a shed at a rent of ${inr(rent)} a year.\n\n(a) Find the economic order quantity, and what ordering and keeping stock cost in a year at present.\n(b) What would ordering, keeping stock and the shed cost with the offer, and what is the discount worth in a year?\n(c) Should the company accept? How much more money would it have to find for its stock?`,
    },
    conventions: ['Stock is used evenly, and no safety stock is kept. Money costs the same percentage on the price paid.'],
    checkpoints: [
      unitCheck('lot', `Economic order quantity (${many})`, lot, 'The cost of funds belongs to the carrying cost.'),
      rupeeCheck('now', 'Ordering and carrying cost at present', o0 + c0, 'The two parts should come out equal.', (x) => (need * order) / (x.lot || NaN) + ((x.lot ?? 0) * keep) / 2),
      rupeeCheck('offer', 'Ordering, carrying and shed with the offer', o1 + c1 + rent, 'The cost of funds is taken on the lower price.'),
      rupeeCheck('off', 'Value of the discount in a year', off, 'It is earned on the whole need of the year.'),
      rupeeCheck('diff', 'Yearly difference between the two ways', diff, 'The discount against the rise in the other costs.', (x) => Math.abs((x.off ?? 0) - ((x.offer ?? 0) - (x.now ?? 0)))),
    ],
    answer: [
      { text: `**(a) Economic lot**\nKeeping one ${one}: ${inr(price)} × ${k}% + ₹ ${store} = ${inr(keep)} a year.\n√(2 × ${num(need)} × ${num(order)} ÷ ${num(keep)}) = √${num(lot * lot)} = **${num(lot)} ${many}**.` },
      {
        text: `**(b) The two ways**\nWith the offer, a ${one} costs ${p2(cheap)}, and keeping one costs ${p2(cheap)} × ${k}% + ₹ ${store} = ${p2(keepBig)}${Math.abs(keepBig * 100 - Math.round(keepBig * 100)) > 1e-6 ? ', rounded here but not in the table' : ''}.`,
        tables: [
          statement('Yearly costs that change (₹)', [`Lots of ${num(lot)}`, `Lots of ${num(big)}`], [
            ['Orders in a year', String(need / lot), String(need / big)], ['Ordering cost', o0, o1], ['Keeping half a lot', c0, c1], ['Rent of the shed', null, rent], ['**Total**', o0 + c0, o1 + c1 + rent],
          ]),
        ],
      },
      { text: `Discount: ${num(need)} × ${inr(price)} × ${d}% = **${inr(off)}** a year.` },
      { text: `**(c) Decision**\nThe other costs rise by ${inr(o1 + c1 + rent)} − ${inr(o0 + c0)} = ${inr(more)}. The discount brings ${inr(off)}. The company should **${take ? 'accept' : 'refuse'}**: it would ${take ? 'gain' : 'lose'} **${inr(diff)}** a year.\nMoney in stock: half of ${num(big)} at ${p2(cheap)} is ${inr((big / 2) * cheap)}, against ${inr((lot / 2) * price)} now. That is ${inr(money)} more${take ? ', which has to be found before the offer can be taken. If the bank limit is used up, the company must arrange the money first.' : '. So the offer would lose money and strain the bank limit as well.'}` },
    ],
    guide: [
      step(1, `Carrying cost of ${inr(keep)} a unit, with the cost of funds in it`),
      step(1, `Economic order quantity of ${num(lot)}`),
      step(1, `Present ordering and carrying cost of ${inr(o0 + c0)}`),
      step(1, `Ordering and carrying with the offer: ${inr(o1)} and ${inr(c1)}`),
      step(1, `Rent added, and the discount worth ${inr(off)}`),
      step(1, `${take ? 'Accept' : 'Refuse'}, with ${inr(diff)} a year ${take ? 'gained' : 'lost'}`),
      step(1, `${inr(money)} more money in stock, and a word on where it comes from`),
    ],
    watch: ['The formula takes the price as fixed, so it cannot judge the offer. Compare all costs that change.', 'Only half a lot is in store on average.', 'The rent of the shed counts only for the offer.'],
  };
}

function verifyOffer(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [need, price, order, store, k, d, big, rent] = [g(/needs ([\d,]+)/), g(/a year at ₹ ([\d,]+) each/), g(/An order costs ₹ ([\d,]+)/), g(/for a year costs ₹ ([\d,]+)/), g(/money costs (\d+)% a year/), g(/offers ([\d.]+)% off/), g(/for lots of ([\d,]+)/), g(/rent of ₹ ([\d,]+)/)];
  const cost = (q: number, p: number) => (need / q) * order + (q / 2) * (store + (p * k) / 100);
  const lot = Math.sqrt((2 * need * order) / (store + (price * k) / 100));
  const [now, offer, off] = [cost(lot, price), cost(big, price * (1 - d / 100)) + rent, (need * price * d) / 100];
  return agrees(s, { lot, now, offer, off, diff: Math.abs(off + now - offer) });
}

// ---------------------------------------------------------------- d2: a policy by value

const ITEMS = ['Alloy bars', 'Gear blanks', 'Lubricant', 'Rubber rings', 'Copper coils', 'Packing paper', 'Steel plates', 'Timer switches'] as const;

function buildClass(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const names = rng.shuffle([...ITEMS]).slice(0, 6).sort();
  const targets = rng.shuffle([rng.step(48, 72, 6), rng.step(30, 42, 6), rng.step(12, 18, 3), rng.step(6, 9, 1.5), rng.step(2.4, 3.6, 0.6), rng.step(0.6, 1.8, 0.6)]).map((x) => Math.round(x * 10) * 10_000);
  const prices = targets.map((v) => rng.pick([5, 8, 10, 12, 20, 25, 40, 50, 60, 80, 100, 150, 200, 240, 300, 400, 500].filter((p) => v / p >= 60 && v / p <= 60_000 && Number.isInteger(v / p))));
  if (prices.some((p) => p === undefined)) return null;
  const rows = names.map((name, i) => ({ name, units: targets[i]! / prices[i]!, price: prices[i]!, value: targets[i]! }));
  const rank = [...rows].sort((a, b) => b.value - a.value);
  const total = targets.reduce((a, b) => a + b, 0);
  const cls = [rank.slice(0, 2), rank.slice(2, 4), rank.slice(4, 6)] as const;
  const value = cls.map((c) => c.reduce((s, r) => s + r.value, 0)) as [number, number, number];
  const now = 3;
  const hold = [1, 2, rng.pick([4, 6])] as const;
  const k = rng.pick([15, 18, 20, 24]);
  const s0 = (total * now) / 12;
  const parts = value.map((v, i) => (v * hold[i]!) / 12) as [number, number, number];
  const s1 = parts.reduce((a, b) => a + b, 0);
  const saved = ((s0 - s1) * k) / 100;
  // The dearest unit should not simply be class A.
  if (!clean(s0, ...parts, saved) || rank[0]!.price === Math.max(...prices)) return null;
  const vital = cls[2].find((x) => !/paper|bars/.test(x.name));
  if (!vital) return null;
  const pct = (x: number) => toDecimals((x / total) * 100, 1);
  const list = (c: readonly { name: string }[]) => c.map((r) => r.name.toLowerCase()).join(' and ');

  return {
    prompt: {
      text: `${firm} holds ${now} months’ need of every material. The table shows a year’s use. The company now wants to sort the six materials by the value used in a year: the first two form class A, the next two class B, and the last two class C. It would then hold ${hold[0]} month of class A, ${hold[1]} months of class B and ${hold[2]} months of class C.\n\n(a) Sort the materials, and show the share of each class in the value used.\n(b) How much money would the new policy free, and what would the company save each year?\n(c) The plant stops at once if ${vital.name.toLowerCase()} run${/s$/.test(vital.name) ? '' : 's'} out, and a new supply takes five weeks. What does this change?`,
      tables: [{ head: ['Material', 'Units a year', 'Price of a unit'], rows: rows.map((r) => [r.name, num(r.units), inr(r.price)]) }],
    },
    conventions: [`Keeping stock costs ${k}% of its value a year. Stock is valued at the price paid, and use is even.`],
    checkpoints: [
      rupeeCheck('total', 'Value of all six materials used in a year', total, 'Units × price for each material.'),
      rupeeCheck('a', 'Value of class A used in a year', value[0], 'The two highest yearly values, not the two highest prices.'),
      rupeeCheck('s0', 'Stock at present', s0, 'Three months of the yearly value.', (x) => ((x.total ?? 0) * now) / 12),
      rupeeCheck('s1', 'Stock under the new policy', s1, 'Each class has its own number of months.', (x) => ((x.a ?? 0) * hold[0]) / 12 + parts[1] + parts[2]),
      rupeeCheck('saved', 'Yearly saving', saved, 'The carrying cost of the money freed.', (x) => (((x.s0 ?? 0) - (x.s1 ?? 0)) * k) / 100),
    ],
    answer: [
      {
        text: '**(a) Sorting by value**',
        tables: [
          { caption: 'Materials in order of the value used (₹)', head: ['Material', 'Units × price', 'Value a year', 'Share', 'Class'], rows: [...rank.map((r, i) => [r.name, `${num(r.units)} × ${num(r.price)}`, num(r.value), `${pct(r.value)}%`, i < 2 ? 'A' : i < 4 ? 'B' : 'C']), ['**Total**', '', `**${num(total)}**`, '**100%**', '']] },
        ],
      },
      { text: `Class A, ${list(cls[0])}, makes up ${pct(value[0])}% of the value. Class B, ${list(cls[1])}, makes up ${pct(value[1])}%, and class C, ${list(cls[2])}, only ${pct(value[2])}%. The price of a unit alone would have led to another order.` },
      {
        text: '**(b) Money freed**',
        tables: [
          statement('Stock now and under the new policy (₹)', ['Used in a year', 'Now', 'New policy'], [
            ...(['A', 'B', 'C'] as const).map((c, i) => [`Class ${c}: ${now} and ${hold[i]} month${hold[i] === 1 ? '' : 's'}`, value[i]!, (value[i]! * now) / 12, parts[i]!] as [string, number, number, number]),
            ['**Total**', total, s0, s1],
          ]),
        ],
      },
      { text: `Freed, once: ${inr(s0)} − ${inr(s1)} = **${inr(s0 - s1)}**.\nSaved, each year: ${inr(s0 - s1)} × ${k}% = **${inr(saved)}**.` },
      { text: `**(c) A cheap but vital item**\nBy value, ${vital.name.toLowerCase()} belong${/s$/.test(vital.name) ? '' : 's'} to class C. By need, this is a vital item. The money in it is small: a year’s use costs ${inr(vital.value)}. So it should have a firm safety stock for well over five weeks, and somebody should watch it. The ${hold[2]} months planned for class C cover the five weeks if the order is placed in good time. A second supplier would help as well.` },
    ],
    guide: [
      step(1, `Yearly value of each material, and a total of ${inr(total)}`),
      step(1, `Class A: ${list(cls[0])}`),
      step(1, `Shares of ${pct(value[0])}%, ${pct(value[1])}% and ${pct(value[2])}%`),
      step(1, `Present stock of ${inr(s0)}`),
      step(1, `New stock of ${inr(s1)}, class by class`),
      step(1, `${inr(s0 - s1)} freed once, and ${inr(saved)} saved each year`),
      step(1, `${vital.name} seen as cheap but vital, with a safety stock`),
    ],
    watch: ['Rank by yearly value, not by the price of a unit.', 'Stock of class C goes up. Do not count it as freed.', 'Money is freed once. Only its carrying cost is saved every year.'],
  };
}

function verifyClass(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const v = (s.prompt.tables?.[0]?.rows ?? []).map((r) => figure(s, r[0]!, 1) * figure(s, r[0]!, 2)).sort((a, b) => b - a);
  const total = v.reduce((a, b) => a + b, 0);
  const months = [g(/hold (\d+) months? of class A/), g(/, (\d+) months of class B/), g(/and (\d+) months of class C/)];
  const s1 = v.reduce((sum, x, i) => sum + (x * months[Math.floor(i / 2)]!) / 12, 0);
  const s0 = (total * g(/holds (\d+) months/)) / 12;
  return agrees(s, { total, a: v[0]! + v[1]!, s0, s1, saved: ((s0 - s1) * noted(s, /costs (\d+)% of its value/)) / 100 });
}

// ---------------------------------------------------------------- d3: just in time

function buildJit(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const buys = rng.step(240, 720, 60) * L;
  const [m0, days] = [rng.pick([1.5, 2, 2.5, 3]), rng.pick([3, 6, 9])];
  const k = rng.pick([16, 18, 20, 24]);
  const up = rng.pick([0.5, 0.75, 1, 1.25]);
  const freight = rng.step(60_000, 2_40_000, 20_000);
  const [stops, each] = [rng.pick([2, 3, 4]), rng.step(80_000, 3_00_000, 10_000)];
  const [s0, s1] = [(buys * m0) / 12, (buys * days) / 360];
  const saved = ((s0 - s1) * k) / 100;
  const dearer = (buys * up) / 100;
  const extra = dearer + freight;
  const lost = stops * each;
  const diff = Math.abs(saved - extra - lost);
  if (!clean(s0, s1, saved, dearer) || diff < 40_000 || diff > 0.6 * saved || saved <= extra || (saved - extra) / each > 9) return null;
  const go = saved > extra + lost;
  const span = m0 === 1.5 ? '1½' : m0 === 2.5 ? '2½' : String(m0);
  const cap = Math.floor((saved - extra) / each);

  return {
    prompt: {
      text: `${firm} buys material worth ${inr(buys)} a year and holds ${span} months of it in stock on average. It is thinking about just in time. A supplier would then deliver every morning, and the average stock would fall to ${days} days of use. The supplier would raise the price by ${up}%, and unloading and checking many small lots would cost ${inr(freight)} a year more. Late or faulty deliveries are expected to stop the plant ${stops} times a year, and each stop would cost ${inr(each)} in lost contribution.\n\n(a) How much money would be freed, and what carrying cost would be saved in a year?\n(b) Should the company go ahead on these figures?\n(c) How many stops a year could the plan bear at most?\n(d) What must be in place before a company takes up just in time? Name three points.`,
    },
    conventions: [`Take a year of 12 months or 360 days. Keeping stock costs ${k}% of its value a year.`, 'Value the lower stock at the present price. The present system has no stops.'],
    checkpoints: [
      rupeeCheck('freed', 'Money freed from stock', s0 - s1, 'Stock now less the stock that is still held.'),
      rupeeCheck('saved', 'Carrying cost saved in a year', saved, 'A percentage of the money freed.', (x) => ((x.freed ?? 0) * k) / 100),
      rupeeCheck('extra', 'Higher price and extra handling in a year', extra, 'The price goes up on everything that is bought.'),
      rupeeCheck('diff', 'Yearly difference that the plan makes', diff, 'Take off the cost of the stops as well.', (x) => Math.abs((x.saved ?? 0) - (x.extra ?? 0) - lost)),
    ],
    answer: [
      { text: `**(a) Money freed**\nStock now: ${inr(buys)} × ${m0} ÷ 12 = ${inr(s0)}.\nStock with daily deliveries: ${inr(buys)} × ${days} ÷ 360 = ${inr(s1)}.\nFreed, once: **${inr(s0 - s1)}**.\nCarrying cost saved: ${inr(s0 - s1)} × ${k}% = **${inr(saved)}** a year.\n\n**(b) The plan in figures**\nHigher price and extra handling: ${inr(dearer)} + ${inr(freight)} = ${inr(extra)} a year. Stops: ${stops} × ${inr(each)} = ${inr(lost)}.` },
      {
        text: '',
        tables: [
          statement('Just in time: effect in a year (₹)', ['Amount'], [
            ['Carrying cost saved', saved], [`Less: Higher price, ${up}% of purchases`, dearer], ['Less: Extra handling', freight], ['Left before stops', saved - extra], [`Less: ${stops} stops at ${inr(each)}`, lost], [go ? '**Gain in a year**' : '**Loss in a year**', diff],
          ]),
        ],
      },
      { text: go ? `The company should go ahead: the plan brings ${inr(diff)} a year, and ${inr(s0 - s1)} of cash comes in once.` : `On these figures the company should not go ahead: the plan costs ${inr(diff)} a year more than it saves. Fewer stops, or a small safety stock, might turn the result.` },
      { text: `**(c) Stops that the plan can bear**\n${inr(saved - extra)} is left before stops. ${inr(saved - extra)} ÷ ${inr(each)} = ${toDecimals((saved - extra) / each, 2)}. So the plan bears ${cap === 0 ? 'no stop at all' : cap === 1 ? 'one stop a year' : `${cap} stops a year`} at most.` },
      { text: '**(d) What must be in place**\n1. Few, dependable suppliers, close enough to deliver every day, with long contracts.\n2. Material that is right the first time, as there is no spare stock to replace a faulty lot.\n3. A steady production plan that the supplier knows in advance.\nOther sound points: quick change of tools between products, workers who can stop and solve a problem at once, safe roads, and a second source for vital items.' },
    ],
    guide: [
      step(1, `Stock now of ${inr(s0)}, and of ${inr(s1)} with daily deliveries`),
      step(1, `${inr(s0 - s1)} freed, and ${inr(saved)} of carrying cost saved a year`),
      step(1, `Higher price on all purchases: ${inr(dearer)}`),
      step(1, `Extra handling and stops: ${inr(freight)} and ${inr(lost)}`),
      step(1, `${go ? 'Go ahead' : 'Do not go ahead'}, with ${inr(diff)} a year ${go ? 'gained' : 'lost'}`),
      step(0.5, `Most stops that the plan can bear: ${cap}`),
      step(1, 'Three sound conditions for just in time'),
      step(0.5, 'Cash that is freed once kept apart from what is saved each year'),
    ],
    watch: ['The higher price is paid on all purchases of the year, not on the stock.', 'The money freed is not a yearly gain.', 'A plan that looks good before stops may fail after them.'],
  };
}

function verifyJit(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const buys = g(/worth ₹ ([\d,]+) a year/);
  const span = /holds (.+?) months of it/.exec(s.prompt.text)![1]!;
  const months = Number(span[0]) + (span.includes('½') ? 0.5 : 0);
  const freed = buys * (months / 12 - g(/fall to (\d+) days/) / 360);
  const saved = (freed * noted(s, /costs (\d+)% of its value/)) / 100;
  const extra = (buys * g(/price by ([\d.]+)%/)) / 100 + g(/lots would cost ₹ ([\d,]+)/);
  return agrees(s, { freed, saved, extra, diff: Math.abs(saved - extra - g(/plant (\d+) times/) * g(/stop would cost ₹ ([\d,]+)/)) });
}

export const bulk = unitOf(1, 'A bulk offer and the money behind it', 'The economic lot with the cost of funds, against a discount for larger lots', { build: buildOffer, verify: verifyOffer });
export const classes = unitOf(2, 'Stock policy by value of use', 'Classes A, B and C, the money freed by a new policy, and a cheap item that is vital', { build: buildClass, verify: verifyClass });
export const jit = unitOf(3, 'Should the plant go just in time?', 'Money freed, higher price, stops of the plant, and what must be in place', { build: buildJit, verify: verifyJit });
