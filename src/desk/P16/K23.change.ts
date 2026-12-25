/** K23.d1: just in time for two groups of material. As a whole the plan may pay, and one half of it may still be a mistake. Four plans, the stops that end the gain, and the storekeepers. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const PAIRS = [['steel sheets', 'small parts'], ['wood boards', 'fittings'], ['cloth rolls', 'buttons'], ['glass panes', 'seals'], ['sacks of flour', 'spices'], ['paper rolls', 'inks']] as const;

function build(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick(PAIRS);
  const r = rng.pick([12, 14, 15, 16]);
  const big = { from: rng.step(3_000_000, 6_000_000, 100_000), to: rng.step(400_000, 900_000, 100_000), rent: rng.step(120_000, 300_000, 10_000), more: rng.step(150, 250, 10), each: rng.step(600, 1500, 100), stops: rng.int(3, 8) };
  const small = { from: rng.step(800_000, 1_800_000, 100_000), to: rng.step(100_000, 300_000, 50_000), rent: rng.step(30_000, 120_000, 10_000), more: rng.step(150, 250, 10), each: rng.step(500, 1200, 100), stops: rng.int(4, 12) };
  const lease = rng.step(120_000, 360_000, 20_000);
  const stop = rng.step(12_000, 30_000, 1000);
  const [pay, other] = [rng.step(200_000, 260_000, 10_000), rng.step(170_000, 195_000, 5000)];
  const now = rng.int(6, 9);
  const [fa, fb, fab] = [2, rng.pick([0, 1]), rng.pick([3, 4])];
  type Mat = typeof big;
  const hold = (x: Mat) => ((x.from - x.to) * r) / 100;
  const own = (x: Mat) => hold(x) + x.rent - x.more * x.each - x.stops * stop;
  const gain = { a: own(big) + fa * pay - lease, b: own(small) + fb * pay - lease, both: own(big) + own(small) + fab * pay - lease };
  const best = Math.max(gain.a, gain.b, gain.both);
  const second = Math.max(...Object.values(gain).filter((x) => x !== best));
  if (best !== gain.a && best !== gain.both) return null;
  // The whole plan pays in every case, so that the question of its halves is worth asking.
  if (gain.both < 80_000 || best - second < 40_000 || Math.abs(gain.b) < 10_000) return null;
  const onlyA = best === gain.a;
  // Plans for both groups are met more often. Some are passed over, so that each answer turns up.
  if (!onlyA && rng.next() > 0.15) return null;
  // The choice must stay right if those who move keep their pay.
  const lead = gain.both - fab * (pay - other) - (gain.a - fa * (pay - other));
  if (onlyA ? lead > -30_000 : lead < 30_000) return null;
  const stops = onlyA ? big.stops : big.stops + small.stops;
  const moreStops = Math.floor(best / stop);
  if (best % stop === 0 || moreStops > 60) return null;
  const moved = onlyA ? fa : fab;
  const cost = moved * (pay - other);
  if (best - cost < 50_000) return null;
  const [A, B] = [a.charAt(0).toUpperCase() + a.slice(1), b.charAt(0).toUpperCase() + b.slice(1)];
  const result = (x: number) => `${x >= 0 ? 'a gain' : 'a loss'} of ${inr(Math.abs(x))}`;
  const steps = gain.both - gain.a;

  return {
    prompt: {
      text: `${pickFirm(rng)} buys two groups of material, ${a} and ${b}, and keeps each in a rented shed of its own. The works head wants just in time deliveries for both. The finance head has worked out that this pays and is ready to sign.\n\nHolding stock costs ${r}% of its value a year, for capital, insurance and loss. The other facts are in the table. Each further delivery costs a fixed sum, and each time that a material is missing the line stops at a cost of ${inr(stop)}. No stops for want of material happen today. Whichever material changes, software and a new gate have to be leased for ${inr(lease)} a year, once for both.\n\nThe store now has ${now} people, each paid ${inr(pay)} a year. It would need ${now - fa} if only the ${a} change, ${now - fb} if only the ${b} change, and ${now - fab} if both change. People who are no longer needed would move to vacant posts in the packing hall. These are paid ${inr(other)} a year, and the firm would otherwise fill them from outside at the same pay.\n\n(a) Work out the yearly gain if both groups change to just in time.\n(b) Was the finance head right to sign? Test every plan that is open.\n(c) How many further stops a year could the best plan bear before it no longer pays?\n(d) Advise the firm. Say also what the plan means for the storekeepers who move, and what you would offer them.`,
      tables: [
        {
          head: ['Yearly figures', A, B],
          rows: [
            ['Average stock today', inr(big.from), inr(small.from)],
            ['Average stock with just in time', inr(big.to), inr(small.to)],
            ['Rent of the shed, which would end', inr(big.rent), inr(small.rent)],
            ['Further deliveries', num(big.more), num(small.more)],
            ['Cost of each further delivery', inr(big.each), inr(small.each)],
            ['Expected stops of the line', num(big.stops), num(small.stops)],
          ],
        },
      ],
    },
    conventions: ['Each group changes to the figures in the table or stays as it is. Nothing between the two is on offer. The sheds cannot be shared, and prices of the materials stay the same.'],
    checkpoints: [
      rupeeCheck('holdA', `${A}: holding cost saved in a year`, hold(big), 'The percentage on the fall in stock, not on the stock.'),
      rupeeCheck('both', 'Yearly gain if both groups change', gain.both, 'Savings of both groups and the pay, less deliveries, stops and one lease.'),
      rupeeCheck('onlyA', `Yearly gain if only the ${a} change`, gain.a, 'Take the store people of this plan, and the whole lease.'),
      rupeeCheck('onlyB', `Yearly ${gain.b > 0 ? 'gain' : 'loss'} if only the ${b} change`, Math.abs(gain.b), 'This plan has to carry the whole lease too.'),
      plainCheck('more', 'Further stops that the best plan can bear', moreStops, 'Set the gain of the best plan against the cost of a stop. Round down.', (own2) => Math.floor(Math.max(own2.both ?? 0, own2.onlyA ?? 0) / stop)),
      rupeeCheck('left', 'Gain left if those who move keep their pay', best - cost, 'Take off the difference between the two rates of pay, for each of them.', (own2) => Math.max(own2.both ?? 0, own2.onlyA ?? 0) - cost),
    ],
    answer: [
      {
        text: '**(a) and (b) The three plans against today**',
        tables: [
          statement('Yearly gain or (loss) against today (₹)', ['Both', `Only ${a}`, `Only ${b}`], [
            [`Holding cost of ${a}: ${r}% of ${inr(big.from - big.to)}`, hold(big), hold(big), 0],
            [`Holding cost of ${b}: ${r}% of ${inr(small.from - small.to)}`, hold(small), 0, hold(small)],
            ['Rent of sheds', big.rent + small.rent, big.rent, small.rent],
            [`Pay in the store: ${fab}, ${fa} and ${fb === 0 ? 'no' : fb} ${fb === 1 ? 'person' : 'people'}`, fab * pay, fa * pay, fb * pay],
            [`Deliveries of ${a}: ${num(big.more)} × ${inr(big.each)}`, -big.more * big.each, -big.more * big.each, 0],
            [`Deliveries of ${b}: ${num(small.more)} × ${inr(small.each)}`, -small.more * small.each, 0, -small.more * small.each],
            [`Stops: ${big.stops + small.stops}, ${big.stops} and ${small.stops} × ${inr(stop)}`, -(big.stops + small.stops) * stop, -big.stops * stop, -small.stops * stop],
            ['Lease', -lease, -lease, -lease],
            ['**Gain or (loss)**', gain.both, gain.a, gain.b],
          ]),
        ],
      },
      {
        text: onlyA
          ? `The plan for both groups brings ${inr(gain.both)}, so it does pay. But the ${a} alone bring ${inr(gain.a)}. To add the ${b} makes the result ${inr(-steps)} worse. The finance head tested the plan as a whole and did not see that one half of it loses money.`
          : `The plan for both groups brings ${inr(gain.both)}. The ${a} alone bring ${inr(gain.a)}, and to add the ${b} improves this by ${inr(steps)}. The finance head was right, though only the comparison of all plans shows it.${gain.b < 0 ? ` The ${b} alone would lose, since they would have to carry the whole lease.` : ''}`,
      },
      { text: `**(c) How safe is the gain?**\n${moreStops} stops cost ${inr(moreStops * stop)}, which the gain of ${inr(best)} can carry. One more would turn it into a loss. So the plan can bear **${moreStops} further stops** a year beside the ${stops} that are expected.` },
      {
        text: [
          '**(d) Advice**',
          onlyA
            ? `1. **Change the ${a} to just in time, and leave the ${b} as they are.** The gain is ${inr(gain.a)} a year. Stock of the ${b} costs little to hold, and it saves many deliveries and stops.`
            : `1. **Change both groups to just in time.** The gain is ${inr(gain.both)} a year, the best of all plans.`,
          `2. **Watch the stops.** Agree with each supplier on shares of deliveries on time and in full, and record by how much a delivery was missed. Begin with a small buffer until the supplier has shown that it can be relied on.`,
          `3. **The ${moved} storekeepers** keep a job, but each would lose ${inr(pay - other)} a year. Offer them their present pay in the new post. This costs ${inr(cost)} a year and leaves the firm a gain of ${inr(best - cost)}. People who do not lose by a change will help to make it work.`,
          `4. **To the works head:** just in time is a means. For each material it has to earn its deliveries and its stops.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Holding cost saved: ${inr(hold(big))} and ${inr(hold(small))}`),
      step(0.5, `Rent ${inr(big.rent + small.rent)} and pay ${inr(fab * pay)} saved with both groups`),
      step(0.5, `Deliveries of both groups: ${inr(big.more * big.each)} and ${inr(small.more * small.each)}`),
      step(0.5, `Stops with both groups: ${big.stops + small.stops} at ${inr(stop)}`),
      step(0.5, `Both groups change: gain of ${inr(gain.both)}`),
      step(1, `Only the ${a}: gain of ${inr(gain.a)}, with the whole lease`),
      step(1, `Only the ${b}: ${result(gain.b)}, with the whole lease`),
      step(0.5, 'Comment on the finance head, who tested one plan only'),
      step(0.5, `${moreStops} further stops until the gain is used up`),
      step(0.5, onlyA ? `Advice: only the ${a}` : 'Advice: both groups'),
      step(0.5, 'Agreed delivery levels and a small buffer at the start'),
      step(0.5, `Storekeepers: present pay kept for ${inr(cost)}, and ${inr(best - cost)} is left`),
    ],
    watch: [
      'Money set free from stock is not a yearly gain. Only the holding cost on it is.',
      'The lease is paid in full, whether one group changes or both.',
      'A plan that pays as a whole may hold a part that does not.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const col = (c: number) => ({ from: at(s, 0, 0, c), to: at(s, 0, 1, c), rent: at(s, 0, 2, c), more: at(s, 0, 3, c), each: at(s, 0, 4, c), stops: at(s, 0, 5, c) });
  const r = grab(s, /costs (\d+)% of its value/) / 100;
  const [stop, lease] = [grab(s, /stops at a cost of ₹ ([\d,]+)\./), grab(s, /leased for ₹ ([\d,]+) a year, once/)];
  const m = /The store now has (\d+) people, each paid ₹ ([\d,]+) a year\. It would need (\d+) if only .*? change, (\d+) if only .*? change, and (\d+) if both/.exec(s.prompt.text);
  if (!m) return false;
  const [now, pay, na, nb, nab] = m.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number, number, number, number];
  const other = grab(s, /These are paid ₹ ([\d,]+) a year/);
  // The whole yearly cost of each plan, and the difference from today.
  const total = (jit: readonly [boolean, boolean]) => {
    const people = jit[0] && jit[1] ? nab : jit[0] ? na : jit[1] ? nb : now;
    return [col(1), col(2)].reduce((t, x, i) => t + (jit[i] ? x.to * r + x.more * x.each + x.stops * stop : x.from * r + x.rent), people * pay + (jit[0] || jit[1] ? lease : 0));
  };
  const today = total([false, false]);
  const [both, onlyA, onlyB] = [today - total([true, true]), today - total([true, false]), today - total([false, true])];
  const best = Math.max(0, both, onlyA, onlyB);
  if (best === 0 || best === onlyB || /leave the .* as they are/.test(allText(s)) !== (best === onlyA)) return false;
  const moved = now - (best === onlyA ? na : nab);
  return agrees(s, { holdA: (col(1).from - col(1).to) * r, both, onlyA, onlyB: Math.abs(onlyB), more: Math.floor(best / stop + 1e-9), left: best - moved * (pay - other) });
}

export const changeUnit = unitsFor('K23')(1, 'Just in time for both?', 'Yearly gain of just in time for two groups of material, every plan that is open, the stops that end the gain, and the people in the store', { build: patient(build, 5000), verify });
