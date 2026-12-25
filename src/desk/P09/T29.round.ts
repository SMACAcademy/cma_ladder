/** T29.d3: rotable units: how many are on their round, how many a firm needs, and what a shorter round saves. */
import { table } from '@/content/rich';
import type { Rng } from '@/generators/rng';
import { short, wholeNumber } from '@/generators/T/T28.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, step, unitsFor } from './kit';
import { grab, plainCheck, rowsOf, rupeeCheck } from './T16.kit';

const FLEETS = [
  { firm: 'Sahyog Buses', use: 'buses', one: 'gearbox', many: 'gearboxes' },
  { firm: 'Himsagar Drinks', use: 'filling machines', one: 'pump', many: 'pumps' },
  { firm: 'Khanij Stone', use: 'dump trucks', one: 'starter motor', many: 'starter motors' },
  { firm: 'Tarini Lines', use: 'boats', one: 'propeller shaft', many: 'propeller shafts' },
  { firm: 'Mayura Cloths', use: 'looms', one: 'drive motor', many: 'drive motors' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const x = rng.pick(FLEETS);
  const every = rng.pick([20, 25, 30, 40]);
  const out = rng.int(2, 8);
  const machines = every * out;
  const draw = () => ({ store: rng.int(2, 9), travel: rng.int(2, 6), wait: rng.int(10, 24), repair: rng.int(4, 10), quickStore: rng.int(0, 1), quickWait: rng.int(2, 6) });
  // Search for rounds of whole weeks.
  let d = draw();
  const days = (v: typeof d) => [v.store + v.travel + v.wait + v.repair, v.quickStore + v.travel + v.quickWait + v.repair] as const;
  for (let k = 0; k < 200 && days(d).some((n) => n % 7 !== 0); k++) d = draw();
  const { store, travel, wait, repair, quickStore, quickWait } = d;
  const [now, then] = days(d);
  if (now % 7 !== 0 || then % 7 !== 0 || now === then) return null;
  const away = (out * now) / 7;
  const extra = rng.shuffle([20, 25, 30, 40, 50]).find((e) => wholeNumber((away * e) / 100) && wholeNumber((out * then * e) / 700));
  if (extra === undefined) return null;
  const [pool, small] = [away * (1 + extra / 100), ((out * then) / 7) * (1 + extra / 100)];
  const price = rng.step(20_000, 90_000, 5_000);
  const rate = rng.pick([15, 18, 20, 24]);
  const held = ((pool - small) * price * rate) / 100;
  const cost = 1000 * Math.round((held * (0.2 + 0.5 * rng.next())) / 1000);
  const saving = held - cost;
  if (cost < 4000 || !wholeNumber(saving)) return null;
  return {
    prompt: {
      text: `${x.firm} runs ${machines} ${x.use}. On average, the ${x.one} of each is taken out every ${every} weeks and replaced at once by one from the shelf. The faulty one is repaired and put back on the shelf. The table shows the days that pass until then, now and after a change that is proposed.\n\nThe firm wants to own as many spare ${x.many} as are on this round on average, and ${extra}% more for uneven weeks. A ${x.one} costs ${inr(price)}. Holding stock costs ${rate}% of its value in a year. The change would cost ${inr(cost)} a year.\n\n(a) How many ${x.many} are on the round on average at present?\n(b) How many spare ones does the firm need now, and how many after the change?\n(c) How much would the change save in a year, once the firm holds fewer ${x.many}?\n(d) Name two more steps by which the firm could do with fewer spare ${x.many}.`,
      tables: [table(['Days on the round', 'Now', 'After the change'], [
        ['Waiting in the store', String(store), String(quickStore)],
        ['On the way there and back', String(travel), String(travel)],
        ['Waiting in the workshop', String(wait), String(quickWait)],
        ['Repair and test', String(repair), String(repair)],
      ])],
    },
    conventions: ['A week has 7 days, and all days in the table are calendar days.', `Each ${x.one} can be repaired.`],
    checkpoints: [
      plainCheck('out', `Number of ${x.many} taken out in a week`, out, `All ${x.use} ÷ weeks between two exchanges.`),
      plainCheck('away', 'Number on the round at present, on average', away, 'Taken out in a week × weeks on the round.', (o) => ((o.out ?? 0) * now) / 7),
      plainCheck('pool', 'Spare ones needed now', pool, `The number on the round and ${extra}% more.`, (o) => (o.away ?? 0) * (1 + extra / 100)),
      plainCheck('small', 'Spare ones needed after the change', small, 'Do the same with the new number of days.', (o) => (((o.out ?? 0) * then) / 7) * (1 + extra / 100)),
      rupeeCheck('saving', 'Saving in a year', Math.round(saving), 'Lower cost of holding less the cost of the change.', (o) => (((o.pool ?? 0) - (o.small ?? 0)) * price * rate) / 100 - cost, 1),
    ],
    answer: [
      { text: `**(a) On the round at present**\nTaken out in a week: ${machines} ÷ ${every} = ${out}.\nThe round takes ${store} + ${travel} + ${wait} + ${repair} = ${now} days, which are ${now / 7} weeks.\nOn the round: ${out} × ${now / 7} = **${away} ${x.many}**.` },
      { text: `**(b) Spare ones needed**\nNow: ${away} + ${extra}% = **${short(pool)}**.\nAfter the change: ${quickStore} + ${travel} + ${quickWait} + ${repair} = ${then} days, ${then / 7 === 1 ? 'which is 1 week' : `which are ${then / 7} weeks`}. ${out} × ${then / 7} = ${(out * then) / 7}, and with ${extra}% more **${short(small)}**.` },
      { text: `**(c) Saving**\nThe firm can do with ${short(pool)} − ${short(small)} = ${short(pool - small)} fewer. Holding them costs ${short(pool - small)} × ${inr(price)} × ${rate}% = ${inr(held)} a year.\nSaving: ${inr(held)} − ${inr(cost)} = **${inr(saving)} a year**. The money tied up also falls by ${inr((pool - small) * price)} once.` },
      { text: `**(d) Two more steps**\n- **Let each one last longer.** Better care or better seals mean fewer exchanges in a week.\n- **Repair faster.** Parts for the repair are kept ready, and common faults are dealt with first.\nOther good answers are an agreement with a neighbour to help out, or one type of ${x.one} for all ${x.use}.` },
    ],
    guide: [
      step(1, `${out} taken out in a week`),
      step(1, `${now} days on the round, so ${away} are away`),
      step(1, `${short(pool)} spare ones needed now`),
      step(1, `${short(small)} needed after the change`),
      step(1, `Lower cost of holding of ${inr(held)}`),
      step(1, `Saving of ${inr(saving)} after the cost of the change`),
      step(1, 'Two sensible steps, half a mark each'),
    ],
    watch: [
      'The whole round counts, not only the days of repair.',
      'Turn days into weeks before you multiply by the number taken out in a week.',
      'The yearly saving is the cost of holding the freed units, not their price.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const days = rowsOf(s).reduce((a, r) => [a[0] + (r.x[0] as number), a[1] + (r.x[1] as number)] as [number, number], [0, 0] as [number, number]);
  const perDay = grab(s, /runs (\d+) /) / (7 * grab(s, /every (\d+) weeks/));
  const more = 1 + grab(s, /and (\d+)% more/) / 100;
  const [pool, small] = days.map((d) => Math.round(1000 * perDay * d * more) / 1000) as [number, number];
  const yearly = grab(s, /costs ₹ ([\d,]+)\. Holding/) * (grab(s, /stock costs (\d+)%/) / 100);
  return agrees(s, {
    out: Math.round(7 * perDay), away: Math.round(1000 * perDay * days[0]) / 1000, pool, small, saving: Math.round((pool - small) * yearly - grab(s, /would cost ₹ ([\d,]+)/)),
  });
}

export const roundUnit = unitsFor('T29')(3, 'Rotable units on their round', 'How many are away at any time, how many spare ones a firm needs, and what a shorter round saves', { build, verify });
