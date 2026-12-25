/** R09.d3: a stock of Government bonds and futures on them. Conversion factor, cheapest bond to deliver, a hedge and its result, and a choice against selling the bonds for a while. */
import { conversionFactor, costOfDelivery } from '@/engine/markets/rateContracts';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { CRORE, bps, crores, f4, firm } from './R08.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const HOLDERS = ['Kaveri General Insurance', 'Malhar Life Insurance', 'Sarayu Cooperative Bank', 'Godavari Pension Fund', 'Tungabhadra Provident Trust'] as const;
const LOT = 20_00_000;
const NOTIONAL = 7;
const p2 = (x: number) => toDecimals(x, 2);

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(HOLDERS);
  const fut = roundTo(96 + rng.int(0, 120) / 20, 2);
  const coupons = rng.shuffle([575, 600, 625, 650, 675, 725, 750, 775, 800, 825]).slice(0, 3).sort((x, y) => x - y);
  const best = rng.int(0, 2);
  const asked = rng.int(0, 2);
  const years = rng.int(6, 12);
  const h = 2 * years;
  const v = roundTo((1 + NOTIONAL / 200) ** -h, 4);
  const ann = roundTo((1 - (1 + NOTIONAL / 200) ** -h) / (NOTIONAL / 200), 4);
  const askedRaw = ((coupons[asked] as number) / 20_000) * ann + v;
  if (!firm(askedRaw * 10_000)) return null;
  const low = rng.int(8, 30) / 100;
  const bonds = coupons.map((c, i) => {
    const cf = i === asked ? roundTo(askedRaw, 4) : roundTo(conversionFactor(c / 100, NOTIONAL, h + (i < asked ? -2 : 2)), 4);
    return { name: `Bond ${'KLM'.charAt(i)}`, c, cf, price: roundTo(fut * cf + (i === best ? low : low + rng.int(12, 60) / 100), 2) };
  });
  const costs = bonds.map((b) => costOfDelivery(b.price, fut, b.cf));
  const order = [...costs].sort((x, y) => x - y) as [number, number, number];
  if (order[0] !== costs[best] || order[1] - order[0] < 0.08 || costs.some((x) => !firm(x * 100))) return null;
  const held = bonds[best] as (typeof bonds)[number];
  const face = rng.int(3, 16) * 5 * CRORE;
  const raw = (face / LOT) * held.cf;
  const n = Math.round(raw);
  if (!firm(raw)) return null;
  const move = (rng.int(30, 80) / 20) * rng.pick([-1, -1, 1]);
  const after = roundTo(held.price + move * held.cf + rng.pick([-1, 1]) * (rng.int(5, 20) / 100), 2);
  const futAfter = roundTo(fut + move, 2);
  const onBonds = near((face * (after - held.price)) / 100);
  const onFutures = near((-n * LOT * (futAfter - fut)) / 100);
  const net = onBonds + onFutures;
  const fee = rng.int(4, 12) * 50;
  const basis = rng.int(3, 9) * 5;
  const deal = rng.pick([5, 8, 10, 12]);
  const less = rng.int(4, 20) * 5;
  const value = (face * held.price) / 100;
  const sale = near((2 * value * deal) / 10_000 + (face * less * 3) / 120_000);
  const hedge = near(n * fee + (face * basis) / 10_000);
  const gap = Math.abs(sale - hedge);
  if (Math.abs(net) < face / 20_000 || gap < face / 10_000 || value % 1 > 1e-6) return null;
  const useFutures = hedge < sale;
  const fell = move < 0;
  const paise = Math.round(order[0] * 100);
  const checkpoints: Checkpoint[] = [
    plainCheck('factor', `Conversion factor of ${bonds[asked]?.name}, times 10,000 (1.0250 is 10250)`, Math.round((bonds[asked]?.cf ?? 0) * 10_000), 'Treat ₹ 1 of face value as a small bond with half-yearly payments.', undefined, 1),
    plainCheck('low', 'Cost of delivery of the cheapest bond, in paise for ₹ 100 of face value', paise, 'Price of the bond, less what the buyer of the futures pays for it.'),
    plainCheck('n', 'Number of futures contracts for the hedge', n, 'The bond does not move by as much as the futures price.', undefined, n > 150 ? 1 : 0),
    amount('net', `Net ${net > 0 ? 'gain' : 'loss'} on bonds and futures`, Math.abs(net), 'Work out both results with their signs.', (own) => Math.abs(onBonds - ((own.n ?? 0) * LOT * (futAfter - fut)) / 100)),
    amount('sale', 'Cost of selling the bonds and buying them back', sale, 'There are two deals, and three months with less interest.', undefined, 0.001),
    amount('gap', 'Difference between the two ways', gap, 'Set the highest cost of the futures against it.', (own) => Math.abs((own.sale ?? 0) - hedge), 0.002),
  ];
  const lots = face / LOT;
  return {
    prompt: {
      text: `${who} holds Government bonds with a face value of ${crores(face)}, all of them ${held.name} of the table. It fears that yields will rise in the next three months, but wants to keep the bonds for later years. Futures on Government bonds stand at ${p2(fut)} for ₹ 100 of face value. One contract stands for ${inr(LOT)} of face value of a notional bond that yields ${NOTIONAL}%. The seller may deliver any bond of the table.\n\n(a) ${bonds[asked]?.name} has exactly ${years} years to run. Work out its conversion factor. At ${toDecimals(NOTIONAL / 2, 1)}% for each half-year, the annuity factor for ${h} half-years is ${f4(ann)}, and the discount factor of the last one is ${f4(v)}.\n(b) Which bond is the cheapest to deliver? Why does this bond matter for the futures price?\n(c) What should ${who} do with futures to protect its bonds? Give side and number.\n(d) Three months later, the futures stand at ${p2(futAfter)}, and ${held.name} costs ${p2(after)}. Find the result on the bonds, on the futures and in all. Why is it not nil?\n(e) Go back to today. ${who} could also sell all its bonds now and buy them back in three months. Each deal costs ${bps(deal)} of the market value of today, and until then the money would earn ${bps(less)} a year less than the bonds, reckoned on the face value. With futures, dealing costs ${inr(fee)} for a contract in all, and up to ₹ ${p2(basis / 100)} for ₹ 100 of face value may be lost because bond and futures do not move together. Which way has the lower cost at the worst? Advise ${who}.`,
      tables: [{ caption: 'Bonds that may be delivered', head: ['Bond', 'Coupon a year', 'Price for ₹ 100 (₹)', 'Conversion factor'], rows: bonds.map((b, i) => [b.name, bps(b.c), p2(b.price), i === asked ? 'see (a)' : f4(b.cf)]) }],
    },
    conventions: [
      'Coupons are paid half-yearly, and the last one has just been paid. All prices are without accrued interest.',
      'Round conversion factors to four decimal places, costs of delivery to paise, contracts to the nearest whole number and sums to the nearest rupee.',
      'The price of the cheapest bond moves by conversion factor × move of the futures price. Three months are a quarter of a year.',
    ],
    checkpoints,
    answer: [
      { text: `**(a) Conversion factor**\nHalf-yearly coupon on ₹ 1: ${bps(coupons[asked] as number)} ÷ 2 = ${toDecimals((coupons[asked] as number) / 20_000, 6)}.\n${toDecimals((coupons[asked] as number) / 20_000, 6)} × ${f4(ann)} + ${f4(v)} = **${f4(bonds[asked]?.cf ?? 0)}**, or ${num(Math.round((bonds[asked]?.cf ?? 0) * 10_000))} in ten-thousandths. It is ${(coupons[asked] as number) > NOTIONAL * 100 ? 'above 1, as the coupon is above' : 'below 1, as the coupon is below'} the notional yield of ${NOTIONAL}%.` },
      {
        text: '**(b) Cheapest bond to deliver**',
        tables: [{
          caption: 'For ₹ 100 of face value (₹)',
          head: ['Bond', 'Price', 'Futures price × factor', 'Cost of delivery'],
          rows: bonds.map((b, i) => [b.name, p2(b.price), `${p2(fut)} × ${f4(b.cf)} = ${p2(fut * b.cf)}`, i === best ? `**${p2(costs[i] as number)}**` : p2(costs[i] as number)]),
        }],
      },
      { text: `**${held.name}** costs the seller least, ${num(paise)} paise. Every seller would choose it. So buyers expect to get this bond, and the futures price follows its price.` },
      { text: `**(c) The hedge**\n${who} **sells** futures: if yields rise, their price falls, and the seller gains. By face value it would need ${inr(face)} ÷ ${inr(LOT)} = ${num(lots)} contracts. ${held.name} moves ${f4(held.cf)} times as much as the futures price: ${num(lots)} × ${f4(held.cf)} = ${p2(raw)}, so **${num(n)} contracts**.` },
      {
        text: [
          '**(d) Three months later**',
          `Bonds: ${p2(after)} − ${p2(held.price)} = ${after < held.price ? '−' : ''}${p2(Math.abs(after - held.price))} for ₹ 100. On ${inr(face)}, this is a ${onBonds < 0 ? 'loss' : 'gain'} of ${inr(Math.abs(onBonds))}.`,
          `Futures: sold at ${p2(fut)}, bought back at ${p2(futAfter)}. ${num(n)} × ${inr(LOT)} × ${p2(Math.abs(fut - futAfter))} ÷ 100 = ${inr(Math.abs(onFutures))}, a ${onFutures > 0 ? 'gain' : 'loss'}.`,
          `In all: a net ${net > 0 ? 'gain' : 'loss'} of **${inr(Math.abs(net))}**.`,
          `${fell ? (net > 0 ? 'The futures have made good the whole loss on the bonds, and a little more.' : 'The hedge has made good nearly all of the loss.') : `Yields have fallen, so the futures have taken back ${net > 0 ? 'nearly all of the gain on the bonds' : 'the whole gain on the bonds, and a little more'}. This is the price of the shelter.`} The result is not nil, as the bond did not move by exactly factor × futures price. This basis stays with the holder.`,
        ].join('\n'),
      },
      {
        text: '**(e) Futures or sale**',
        tables: [{
          caption: 'Highest cost (₹)',
          head: ['Sale and purchase', 'Amount', 'Futures', 'Amount '],
          rows: [
            [`Two deals: 2 × ${bps(deal)} of ${num(near(value))}`, num(near((2 * value * deal) / 10_000)), `Dealing: ${num(n)} × ${num(fee)}`, num(n * fee)],
            [`Interest given up: ${bps(less)} for three months`, num(near((face * less * 3) / 120_000)), `Basis: ${p2(basis / 100)} on each ₹ 100`, num(near((face * basis) / 10_000))],
            ['**In all**', `**${num(sale)}**`, '**In all**', `**${num(hedge)}**`],
          ],
        }],
      },
      { text: `**${who} should ${useFutures ? 'keep the bonds and sell futures' : 'sell the bonds and buy them back later'}.** At the worst, this is cheaper by **${inr(gap)}**. ${useFutures ? `It must hold cash ready, as losses on futures are due every day if yields fall. The gain on the bonds comes only on paper.` : `If the basis turned out well, futures would have been cheaper. But ${who} asked for the lower cost at the worst. It must also be sure that ${held.name} can be bought back in this amount.`}` },
    ],
    guide: [
      step(1, `Factor of ${f4(bonds[asked]?.cf ?? 0)}, with the coupon halved and the repayment included`),
      step(1, `Cost of delivery for all three bonds, and ${held.name} as the cheapest`),
      step(0.5, 'Futures price follows the bond that every seller would deliver'),
      step(1, `Futures sold, ${num(n)} contracts, with the factor`),
      step(1, `Both results, and a net ${net > 0 ? 'gain' : 'loss'} of ${inr(Math.abs(net))}`),
      step(0.5, 'Basis as the reason for what is left'),
      step(1, `Cost of selling and buying back: ${inr(sale)}`),
      step(1, `Futures at ${inr(hedge)} at the worst, and clear advice`),
    ],
    watch: [
      'Do not pick the bond with the lowest price. The futures seller also gets less for it.',
      'Multiply the number of contracts by the factor. Do not divide.',
      fell ? 'A hedge is judged by both results together, and not by the gain on the futures alone.' : 'A loss on the futures is no fault of the hedge if the bonds have gained as much.',
    ],
  };
}

function verify(x: DeskSheet): boolean {
  const rows = x.prompt.tables?.[0]?.rows ?? [];
  const at = (re: RegExp) => grab(x, re);
  const [F, F1, P1] = [at(/bonds stand at ([\d.]+\d) for/), at(/futures stand at ([\d.]+\d),/), at(/costs ([\d.]+\d)\. Find/)];
  const [ann, v] = [at(/half-years is ([\d.]+\d),/), at(/last one is ([\d.]+\d)\./)];
  const face = at(/value of ₹ (\d+) crore/) * CRORE;
  const list = rows.map((r) => {
    const c = Number(/[\d.]+/.exec(r[1] ?? '')?.[0]);
    const cf = r[3] === 'see (a)' ? Math.round(((c / 200) * ann + v) * 10_000) / 10_000 : Number(r[3]);
    return { name: r[0] ?? '', p: Number(r[2]), cf, asked: r[3] === 'see (a)', cost: Number(r[2]) - F * cf };
  });
  const best = list.reduce((a, b) => (b.cost < a.cost ? b : a));
  if (!x.prompt.text.includes(`all of them ${best.name} of`)) return false;
  const n = Math.round((face / LOT) * best.cf);
  const net = near((face * (P1 - best.p)) / 100) + near((n * LOT * (F - F1)) / 100);
  const [deal, less, fee, basis] = [at(/deal costs ([\d.]+)%/), at(/earn ([\d.]+)% a year less/), at(/dealing costs ₹ ([\d,]+) for/), at(/up to ₹ ([\d.]+\d) for/)];
  const sale = near((2 * face * best.p * deal) / 10_000 + (face * less) / 400);
  const hedge = near(n * fee + (face * basis) / 100);
  return (x.answer[6]?.text ?? '').includes(hedge < sale ? 'should keep the bonds' : 'should sell the bonds')
    && agrees(x, { factor: Math.round((list.find((b) => b.asked)?.cf ?? 0) * 10_000), low: Math.round(best.cost * 100), n, net: Math.abs(net), sale, gap: Math.abs(sale - hedge) });
}

export const bondsUnit = unitsFor('R09')(3, 'Bonds that shall stay, yields that may rise', 'Conversion factor, cheapest bond to deliver, a hedge with bond futures and its result, and a choice against selling the bonds for a while', { build: patient(build, 400), verify });
