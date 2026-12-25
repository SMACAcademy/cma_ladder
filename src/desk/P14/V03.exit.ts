/** V03.d3: when to give a venture up. Stock set free, pay for the staff, a value for each last year, and an offer after one year. */
import { stillToCome, valueWithExit } from '@/engine/investment/lives';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, at, byYear, factorText, factorsOf, grab, near, patient, sign, signed, size, yearColumn } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Saptarang Toys', what: 'a toy shop in a mall', who: 'a shoe chain', soft: 'what customers of its other shops will think if this one closes' },
  { firm: 'Vasudha Organics', what: 'a vegetable market hall', who: 'a supermarket', soft: 'the farmers who have planted for this hall' },
  { firm: 'Chhaya Optics', what: 'an eye care centre', who: 'a hospital group', soft: 'the patients whose glasses are still under warranty' },
  { firm: 'Nupur Arts', what: 'a dance school', who: 'a chain of gyms', soft: 'the pupils who have paid for a full course' },
  { firm: 'Kalpavriksha Spices', what: 'a spice packing hall', who: 'a food group', soft: 'the workers, and whether they find a place elsewhere in the firm' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick([10, 12]);
  const g = 1 + k / 100;
  const f = factorsOf(k, 4);
  const outlay = rng.step(20, 60, 2) * 1_00_000;
  const part = (x: number) => Math.round((outlay * x) / 100 / 10_000) * 10_000;
  const stock = part(rng.pick([10, 12, 15]));
  const pay = part(rng.pick([4, 5, 6]));
  const flows = [36, 34, 26, 15].map((x) => part(x + rng.pick([-6, -4, -2, 0, 2, 4])));
  const sale = [...[62, 50, 34].map((x) => part(x + rng.pick([-10, -5, 0, 5, 8]))), 0];
  const exits = sale.map((x, i) => x + stock - (i < 3 ? pay : 0));
  const npv = [1, 2, 3, 4].map((y) => near(valueWithExit(outlay, flows, exits, f, y)));
  const best = npv.indexOf(Math.max(...npv)) + 1;
  const full = at(npv, 3);
  const order = [...npv].sort((a, b) => b - a);
  if (best === 4 || at(npv, best - 1) <= 0 || at(order, 0) - at(order, 1) < 0.012 * outlay || Math.abs(full) < 0.02 * outlay || at(sale, 0) <= at(sale, 1) || at(sale, 1) <= at(sale, 2)) return null;
  // At the end of year 1: what staying is worth if the firm then leaves in the best later year.
  const later = [2, 3, 4].map((y) => near(stillToCome([...flows.slice(1, y - 1), at(flows, y - 1) + at(exits, y - 1)], k, 0)));
  const stay = Math.max(...later);
  const goal = later.indexOf(stay) + 2;
  const spread = [...later].sort((a, b) => b - a);
  // The price of the buyer: it has to bring stay = price + stock − pay.
  const least = stay - stock + pay;
  const offer = Math.round((least * rng.pick([0.9, 0.94, 1.05, 1.1])) / 10_000) * 10_000;
  if (at(spread, 0) - at(spread, 1) < 0.01 * stay || Math.abs(offer - least) < 0.02 * least || offer <= at(sale, 0)) return null;
  const take = offer > least;
  const bestNpv = at(npv, best - 1);
  return {
    prompt: {
      text: `${c.firm} plans ${c.what}. It costs ${inr(outlay)} today, of which ${inr(stock)} is for stock. The plan can run for 4 years. At the end of each year the firm may also leave, after it has taken the cash flow of that year. The fittings then bring the sum in the table. The stock comes back in full whenever the firm leaves. But if it leaves **before** the end of year 4, it has to pay ${inr(pay)} to its staff. The cost of capital is ${k}%.\n\n(a) What does the firm receive in all if it leaves at the end of year 1, 2, 3 or 4?\n(b) Find the net present value for each year of leaving. Which plan is best? What is the right to leave early worth today?\n(c) The plan has been running for a year, and all has gone as expected. ${c.who.charAt(0).toUpperCase()}${c.who.slice(1)} now offers ${inr(offer)} for the fittings if it can move in at once. From which price on should the firm accept?\n(d) Advise the firm on the plan and on the offer.`,
      tables: [byYear([['Cash flow (₹)', flows], ['Fittings bring (₹)', sale], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
    },
    conventions: ['All flows of a year come at its end. Ignore tax.', 'The buyer of (c) takes over the fittings only. Stock and staff pay stay with the firm.', `For (c), divide by ${factorText(g, 2)} for each year instead of using the table. Work to the nearest rupee.`],
    checkpoints: [
      amount('npv', 'Highest net present value', bestNpv, 'Flows up to the last year, and all that is received on leaving, less the outlay.', undefined, 0.002),
      amount('full', 'Net present value for all four years, without its sign', Math.abs(full), 'In year 4 only the stock is left to turn into cash.', undefined, 0.002),
      amount('right', 'Worth of the right to leave early', bestNpv - full, 'Compare the best plan with the plan without this right.', (own) => (own.npv ?? 0) - Math.sign(full) * (own.full ?? 0), 0.002),
      amount('stay', 'Worth of staying, at the end of year 1', stay, 'What do the later years bring, with the best year of leaving, in money of that day?', undefined, 0.0002),
      amount('least', 'Lowest price for the fittings', least, 'With the price, the stock is set free and the staff has to be paid.', (own) => (own.stay ?? 0) - stock + pay),
    ],
    answer: [
      {
        text: '**(a) Received on leaving**',
        tables: [{
          head: ['Line (₹)', 'Year 1', 'Year 2', 'Year 3', 'Year 4'],
          rows: [
            ['Fittings', ...sale.map(num)],
            ['Add: Stock', ...sale.map(() => num(stock))],
            ['Less: Staff pay', ...sale.map((_, i) => (i < 3 ? num(pay) : '0'))],
            ['**Received**', ...exits.map((x) => `**${num(x)}**`)],
          ],
        }],
      },
      {
        text: '**(b) Net present value for each year of leaving**',
        tables: [{
          head: ['Line (₹)', 'Year 1', 'Year 2', 'Year 3', 'Year 4'],
          rows: [
            ['Flows up to then', ...[1, 2, 3, 4].map((y) => num(near(flows.slice(0, y).reduce((v, x, i) => v + x * at(f, i), 0))))],
            ['Add: Received on leaving', ...[1, 2, 3, 4].map((y) => num(near(at(exits, y - 1) * at(f, y - 1))))],
            ['Less: Outlay', ...[1, 2, 3, 4].map(() => num(outlay))],
            ['**Net present value**', ...npv.map((x) => `**${x < 0 ? `(${num(-x)})` : num(x)}**`)],
          ],
        }],
      },
      { text: `The best plan is to leave at the end of **year ${best}**, with **${inr(bestNpv)}**. All four years would give ${signed(full)}. So the right to leave early is worth ${num(bestNpv)} ${full < 0 ? '+' : '−'} ${num(Math.abs(full))} = **${inr(bestNpv - full)}** today.` },
      {
        text: `**(c) The offer at the end of year 1**\nStaying on, in money of that day:\n${later.map((x, i) => `- leave after year ${i + 2}: ${flows.slice(1, i + 2).map((y, j) => `${num(y + (j === i ? at(exits, i + 1) : 0))} ÷ ${j === 0 ? factorText(g, 2) : factorText(g ** (j + 1), 4)}`).join(' + ')} = ${inr(x)}`).join('\n')}\n\nThe last sum in each line holds the flow of the year and all that is received on leaving. Staying is worth **${inr(stay)}**, with an exit after year ${goal}. Leaving now sets the stock free and costs the staff pay. So the fittings must bring at least ${num(stay)} − ${num(stock)} + ${num(pay)} = **${inr(least)}**.`,
      },
      {
        text: [
          '**(d) Advice**',
          `**Carry the plan out**, and mean to leave at the end of year ${best}. ${full < 0 ? 'Whoever looks only at the full four years would turn it down, and that would be a mistake.' : 'It would pay over four years as well, but an exit in time adds to it.'}`,
          take
            ? `**Accept the offer.** It lies ${inr(offer - least)} above the lowest price. The money already spent does not matter, nor does the plan to stay until year ${goal}.`
            : `**Turn the offer down at this price.** It is ${inr(least - offer)} short of what staying is worth, though it is more than the fittings were expected to bring at that time. The firm can name ${inr(least)} as its lowest price.`,
          `The test has to be made again each year with new figures. Not in the sums: ${c.soft}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Received on leaving: fittings and stock, less staff pay in years 1 to 3 only'),
      step(1, 'Four net present values, each with the flows up to its own year'),
      step(1, `Best plan: leave after year ${best}, with ${inr(bestNpv)}`),
      step(1, `Net present value of ${size(full)}, ${sign(full)}, for four years, and the right to leave worth ${inr(bestNpv - full)}`),
      step(1, `Staying worth ${inr(stay)} at the end of year 1, the outlay left aside`),
      step(1, `Lowest price of ${inr(least)}, after stock and staff pay`),
      step(1, `Clear advice: carry out the plan, and ${take ? 'accept' : 'turn down'} the offer`),
    ],
    watch: [
      'The stock is no lost money. It comes back with every plan, but not at the same time.',
      'In (c) the outlay is spent and the flow of year 1 has been received. Leave both out.',
      'Compare the offer with the best way of staying, and not with staying to the end.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [outlay, stock, pay, k, offer] = [/It costs ₹ ([\d,]+) today/, /of which ₹ ([\d,]+) is/, /to pay ₹ ([\d,]+) to/, /capital is (\d+)%/, /now offers ₹ ([\d,]+)/].map((x) => grab(s, x)) as [number, number, number, number, number];
  const [x, z, f] = ['Cash flow (₹)', 'Fittings bring (₹)', s.prompt.tables?.[0]?.head[3] ?? ''].map((h) => yearColumn(s, h)) as [number[], number[], number[]];
  const got = (y: number) => at(z, y - 1) + stock - (y < 4 ? pay : 0);
  let run = -outlay;
  const npv = [1, 2, 3, 4].map((y) => { run += at(x, y - 1) * at(f, y - 1); return near(run + got(y) * at(f, y - 1)); });
  // Backwards from the last day to the end of year 1.
  const g = 1 + k / 100;
  let worth = at(x, 3) + got(4);
  for (let y = 3; y >= 2; y--) worth = at(x, y - 1) + Math.max(got(y), worth / g);
  const stay = near(worth / g);
  const top = Math.max(...npv);
  const least = stay - stock + pay;
  const t = s.answer[4]?.text ?? '';
  return t.includes(offer > least ? '**Accept the offer.**' : '**Turn the offer down') && t.includes(`end of year ${npv.indexOf(top) + 1}.`)
    && agrees(s, { npv: top, full: Math.abs(at(npv, 3)), right: top - at(npv, 3), stay, least });
}

export const exitUnit = unitsFor('V03')(3, 'When to leave, and at which price', 'Cash received on leaving, a net present value for each last year, the right to leave, the lowest price after one year, and advice', { build: patient(build, 500), verify });
