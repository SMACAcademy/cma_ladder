/** K10.d3: own delivery vans or a carrier, for three years. A manager's sum put right, a statement by year, and the highest charge to accept. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement, total } from './K09.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

const K = 1000;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Amrai Pickles', 'Swadika Foods', 'Rasoi Rang Spices', 'Mithila Papads']);
  const trips = K * rng.int(4, 8);
  const [staff, care, diesel] = [10 * K * rng.int(60, 95), 10 * K * rng.int(12, 25), trips * rng.int(28, 45)];
  const [rent, dep, share] = [12 * K * rng.int(6, 12), 10 * K * rng.int(12, 24), 10 * K * rng.int(6, 14)];
  const sheet = staff + care + diesel + rent + dep + share;
  if (sheet % trips !== 0) return null;
  const own = sheet / trips;
  const [up, rise] = [10 * K * rng.int(2, 5), rng.int(8, 20)];
  const [overhaul, end] = [10 * K * rng.int(8, 20), 10 * K * rng.int(3, 8)];
  const [leave, watcher] = [10 * K * rng.int(8, 22), 12 * K * rng.int(8, 14)];
  const fee = own - rng.int(12, 45);
  const kept = [staff + care + diesel, staff + care + diesel + up + rent + overhaul, staff + care + diesel + 2 * up + rent - end] as const;
  const ask = rng.int(4, 25) * rng.pick([-1, 1]);
  const limit = fee + ask;
  const fees = [trips * fee, trips * (fee + rise), trips * (fee + 2 * rise)] as const;
  // The sale of the vans now makes the figures meet at a whole charge for a trip.
  const sale = total(fees) + 3 * watcher + leave - total(kept) + 3 * trips * ask;
  if (sale < end + 80 * K || sale > 500 * K || sale % K !== 0) return null;
  const hand = [fees[0] + watcher + leave - sale, fees[1] + watcher, fees[2] + watcher] as const;
  const gain = total(kept) - total(hand);
  const [stop, pay] = [total(kept), total(hand)];
  if (gain !== 3 * trips * ask) return null;
  const good = gain > 0;
  const m = (n: number) => (n < 0 ? `−${num(-n)}` : num(n));

  return {
    prompt: {
      text: [
        `${firm} takes its goods to shops in its own vans, ${num(trips)} trips a year. A carrier offers a contract for 3 years: ${inr(fee)} a trip in the first year, ${inr(rise)} more in the second, and ${inr(rise)} more again in the third.`,
        '',
        `The transport manager has written: “Last year’s costs are below. They come to ${inr(own)} a trip. The carrier asks ${inr(own - fee)} less, so we save ${inr((own - fee) * trips)} a year, or ${inr(3 * (own - fee) * trips)} over the contract.”`,
        '',
        'You find out more:',
        `1. In the first year, costs would be the same as last year. Pay, insurance and repairs together would then go up by ${inr(up)} each year. Diesel and rent would not change.`,
        '2. The garage lease has one more year to run and cannot be ended early. After that it is renewed only if the vans are kept.',
        `3. If the vans are kept, they need an overhaul for ${inr(overhaul)} in the second year. At the end of the third year they could be sold for ${inr(end)}.`,
        `4. If the carrier is taken, the vans are sold at once for ${inr(sale)}. The drivers leave with a single payment of ${inr(leave)} in all.`,
        `5. A clerk would have to be engaged at ${inr(watcher)} a year to check the carrier’s bills and deal with late goods.`,
        '6. Head office will cost the same in any case.',
        '',
        '(a) Show, year by year, what the firm pays if it keeps the vans and what it pays under the contract. Leave out what is the same in both. Which way is better, and by how much?',
        '(b) Point out what is wrong with the manager’s sum.',
        '(c) What is the highest charge for a trip in the first year that the firm could accept, if the yearly rises stay as they are?',
        '(d) Advise the firm. Name three terms that the contract should contain, or three points to settle first.',
      ].join('\n'),
      tables: [{
        head: ['Cost of own vans last year', 'Amount'],
        rows: [['Drivers’ pay', inr(staff)], ['Insurance and repairs', inr(care)], ['Diesel', inr(diesel)], ['Rent of the garage', inr(rent)], ['Depreciation', inr(dep)], ['Share of head office cost', inr(share)], ['Total', inr(sheet)]],
      }],
    },
    conventions: ['The number of trips stays the same.', 'All trips go one way, in own vans or by the carrier.', 'Interest and tax are left out.'],
    checkpoints: [
      rupeeCheck('kept', 'Keep the vans: payments of three years', stop, 'Leave out the garage rent of the first year, depreciation and head office. Take off the sale at the end.'),
      rupeeCheck('hand', 'Carrier: payments of three years', pay, 'Fees, the clerk and the pay on leaving, less the sale of the vans.'),
      rupeeCheck('gain', 'Difference over three years: the amount, without a sign', Math.abs(gain), 'Compare the two totals.', (v) => Math.abs((v.kept ?? 0) - (v.hand ?? 0))),
      rupeeCheck('limit', 'Highest charge for a trip in the first year', limit, 'Spread the difference over the trips of all three years.', (v) => fee + ((v.kept ?? 0) - (v.hand ?? 0)) / (3 * trips)),
    ],
    answer: [
      {
        text: '**(a) Payments year by year**',
        tables: [
          statement('Vans kept (₹)', ['Year 1', 'Year 2', 'Year 3', 'Total'], [
            ['Drivers, insurance, repairs', staff + care, staff + care + up, staff + care + 2 * up, 3 * (staff + care + up)],
            ['Diesel', diesel, diesel, diesel, 3 * diesel],
            ['Rent of the garage', null, rent, rent, 2 * rent],
            ['Overhaul', null, overhaul, null, overhaul],
            ['Less: Sale of old vans', null, null, end, end],
            ['**Net payments**', kept[0], kept[1], kept[2], stop],
          ]),
          {
            caption: 'Carrier (₹)',
            head: ['Particulars', 'Year 1', 'Year 2', 'Year 3', 'Total'],
            rows: [
              [`Fee, ${num(trips)} trips`, num(fees[0]), num(fees[1]), num(fees[2]), num(total(fees))],
              ['Clerk', num(watcher), num(watcher), num(watcher), num(3 * watcher)],
              ['Pay on leaving', num(leave), '', '', num(leave)],
              ['Less: Sale of vans', num(sale), '', '', num(sale)],
              ['**Net payments**', `**${m(hand[0])}**`, `**${m(hand[1])}**`, `**${m(hand[2])}**`, `**${m(pay)}**`],
            ],
          },
        ],
      },
      { text: `Over three years the ${good ? 'carrier costs' : 'vans cost'} **${inr(Math.abs(gain))} less**. ${good ? 'Hand the deliveries over.' : 'Keep the vans.'}` },
      {
        text: [
          '**(b) The manager’s sum**',
          `1. Depreciation (${inr(dep)}) is a book entry, and head office cost (${inr(share)}) goes on. Neither is saved.`,
          `2. The garage rent of the first year is due in any case, so it is saved only from the second year.`,
          `3. One year is multiplied by three. The fee goes up by ${inr(rise * trips)} a year in all, and the firm’s own pay, insurance and repairs by ${inr(up)}.`,
          '4. Single sums are left out: the sale of the vans, the pay on leaving, the overhaul saved, and the value of the vans at the end.',
          '5. The clerk who must watch the carrier is left out.',
        ].join('\n'),
      },
      { text: `**(c) Highest first-year charge**\nThe contract covers 3 × ${num(trips)} = ${num(3 * trips)} trips. ${inr(Math.abs(gain))} ÷ ${num(3 * trips)} = ${inr(Math.abs(ask))} a trip. Highest charge: ${inr(fee)} ${good ? '+' : '−'} ${inr(Math.abs(ask))} = **${inr(limit)}**.` },
      {
        text: [
          '**(d) Advice**',
          good
            ? `Take the contract. It costs ${inr(gain)} less over three years, and the charge could be up to ${inr(limit)}.`
            : `Keep the vans, unless the carrier comes down from ${inr(fee)} to ${inr(limit)} a trip or less.`,
          'The contract should fix:',
          '1. the time of delivery and the condition of the goods, with a cut in the fee if they are not met;',
          '2. the rise in the charge, also after the third year. Without vans and drivers the firm is in a weak place when it has to renew;',
          '3. who pays for goods that are lost or broken on the way.',
          'The firm should also ask what happens to the charge if the number of trips falls.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Vans kept: running payments of each year, with the rise of ${inr(up)}`),
      step(0.5, 'Garage rent counted from the second year only'),
      step(0.5, `Overhaul, and sale at the end taken off: total ${inr(stop)}`),
      step(1, `Carrier: fees of ${inr(total(fees))} with both rises`),
      step(0.5, `Clerk, pay on leaving and sale of vans: total ${inr(pay)}`),
      step(0.5, `${good ? 'Carrier' : 'Own vans'} better by ${inr(Math.abs(gain))}`),
      step(1, 'Two or more faults of the manager’s sum explained'),
      step(1, `Highest first-year charge of ${inr(limit)}`),
      step(1, 'Advice from the figures, with three terms or points'),
    ],
    watch: [
      'Rent that is due in both cases is left out, and it comes back in the year in which it can be saved.',
      'Money from old vans now, and from still older ones later, are two different sums.',
      'Spread the difference over the trips of all three years, not of one.',
      'Show the years side by side. A single total hides that the fee is rising.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (label: string) => figure(s, label);
  const [trips, fee, rise] = [g(/vans, ([\d,]+) trips/), g(/3 years: ₹ ([\d,]+) a trip/), g(/first year, ₹ ([\d,]+) more/)];
  const [up, overhaul, end, sale, leave, clerk] = [g(/go up by ₹ ([\d,]+) each/), g(/overhaul for ₹ ([\d,]+)/), g(/could be sold for ₹ ([\d,]+)/), g(/sold at once for ₹ ([\d,]+)/), g(/payment of ₹ ([\d,]+) in all/), g(/engaged at ₹ ([\d,]+)/)];
  const run = f('Total') - f('Depreciation') - f('Share of head office cost') - f('Rent of the garage');
  const kept = 3 * run + 3 * up + 2 * f('Rent of the garage') + overhaul - end;
  const cost = (charge: number) => trips * (3 * charge + 3 * rise) + 3 * clerk + leave - sale;
  let limit = 1;
  while (cost(limit) < kept) limit += 1;
  return cost(limit) === kept && f('Total') === f('Drivers’ pay') + f('Insurance and repairs') + f('Diesel') + f('Rent of the garage') + f('Depreciation') + f('Share of head office cost')
    && agrees(s, { kept, hand: cost(fee), gain: Math.abs(kept - cost(fee)), limit });
}

export const vansUnit = unitsFor('K10')(3, 'Own vans or a carrier for three years', 'Payments year by year, the faults of a manager’s sum, the highest charge, and the terms of a contract', { build, verify });
