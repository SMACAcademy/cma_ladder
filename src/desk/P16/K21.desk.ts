/** K21.d3: the minutes of an order desk, a new customer who needs more than is free, and three ways to make room. */
import { isWhole } from '@/engine/math/money';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rupeeCheck, statement, step, unitsFor } from './K21.kit';

type Way = 'overtime' | 'clerk' | 'app';

function build(rng: Rng): DeskSheet | null {
  const clerks = rng.int(4, 7);
  const minutes = 90_000;
  const perMin = rng.pick([3, 4]);
  const pay = minutes * perMin;
  const [phone, app, abroad] = [rng.step(16, 30, 2), rng.step(4, 10, 2), rng.step(30, 60, 5)];
  const [nPhone, nApp, nAbroad] = [rng.step(6000, 14_000, 500), rng.step(4000, 12_000, 500), rng.step(1000, 4000, 200)];
  const can = clerks * minutes;
  const used = nPhone * phone + nApp * app + nAbroad * abroad;
  const free = can - used;
  const orders = rng.step(2000, 5000, 500);
  const margin = rng.step(90, 220, 10);
  const need = orders * phone;
  const short = need - free;
  const over = rng.step(6, 10, 1);
  const share = rng.pick([10, 20, 25]);
  const moved = (nPhone * share) / 100;
  const won = moved * (phone - app);
  const guide = rng.step(40_000, 160_000, 10_000);
  const rest = Math.max(0, short - won);
  const cost: Record<Way, number> = { overtime: short * over, clerk: pay, app: guide + rest * over };
  if (free < 5000 || free > 0.2 * can || short < 5000 || short > minutes || won > short + 20_000 || ![moved, won].every((x) => isWhole(x))) return null;
  const ranked = (Object.keys(cost) as Way[]).sort((p, q) => cost[p] - cost[q]);
  const [best, second] = ranked as [Way, Way, Way];
  if (cost[second] - cost[best] < 10_000) return null;
  const gross = orders * margin;
  const gain = gross - cost[best];
  if (Math.abs(gain) < 15_000 || gross > 4 * cost[best]) return null;
  const names: Record<Way, string> = { overtime: 'overtime', clerk: 'one more clerk', app: 'moving old customers to the app' };
  const pays = gain > 0;
  const charge = Math.ceil(-gain / orders);

  return {
    prompt: {
      text: `The order desk of ${pickFirm(rng)} has ${clerks} clerks. Each costs ${inr(pay)} a year and has ${num(minutes)} minutes for orders, after breaks and training. The table shows what orders take.\n\nA chain of shops would send ${num(orders)} orders a year, all by phone. Each would bring ${inr(margin)} after all costs except the work of the desk. The chain comes with all its orders or not at all. There are three ways to make room:\n- **Overtime** costs ${inr(over)} a minute.\n- **One more clerk** can be hired, for the whole year only.\n- **The app:** a helper for ${inr(guide)} a year could move ${share}% of the present phone orders to the app. If this is not enough, overtime covers the rest.\n\n(a) Work out what one order of each kind costs at the desk, and the cost of the capacity that is not used today.\n(b) How many minutes are missing if the chain comes?\n(c) Which way of making room is the cheapest?\n(d) Should the firm take the chain? Name one point that could change your advice.`,
      tables: [{ head: ['Kind of order', 'Orders a year', 'Minutes each'], rows: [['By phone', num(nPhone), String(phone)], ['By app', num(nApp), String(app)], ['From abroad', num(nAbroad), String(abroad)]] }],
    },
    conventions: ['The cost of a minute rests on practical capacity. The present clerks stay in any case, and their free time has no other use.'],
    checkpoints: [
      rupeeCheck('phone', 'Cost of one phone order at the desk', phone * perMin, 'Pay of a clerk ÷ minutes gives the cost of a minute.'),
      plainCheck('free', 'Minutes that are free today', free, 'All minutes of the clerks, less the minutes of all three kinds of orders.'),
      rupeeCheck('idle', 'Cost of the capacity not used today', free * perMin, 'Free minutes at the cost of a minute.', (own) => (own.free ?? 0) * perMin),
      plainCheck('short', 'Minutes missing if the chain comes', short, 'Minutes for the orders of the chain, less the free ones.', (own) => need - (own.free ?? 0)),
      rupeeCheck('room', 'Cost of the cheapest way to make room', cost[best], 'Work out all three. The app may need some overtime as well.'),
      rupeeCheck('gain', `What the chain would ${pays ? 'add to' : 'take from'} the yearly profit`, Math.abs(gain), 'What its orders bring, less the cost of making room.', (own) => Math.abs(gross - (own.room ?? 0))),
    ],
    answer: [
      {
        text: `**(a) Cost of an order**\nA minute costs ${inr(pay)} ÷ ${num(minutes)} = ${inr(perMin)}.`,
        tables: [
          statement('Use of the desk', ['Minutes each', 'Cost each (₹)', 'Minutes a year'], [
            ['By phone', phone, phone * perMin, nPhone * phone],
            ['By app', app, app * perMin, nApp * app],
            ['From abroad', abroad, abroad * perMin, nAbroad * abroad],
            ['**Used**', null, null, used],
            [`Free, of ${num(can)}`, null, null, free],
          ]),
        ],
      },
      { text: `Unused capacity costs ${num(free)} × ${inr(perMin)} = ${inr(free * perMin)} a year.` },
      { text: `**(b) Minutes missing**\nThe chain needs ${num(orders)} × ${phone} = ${num(need)} minutes. ${num(need)} − ${num(free)} = ${num(short)} are missing.` },
      {
        text: '**(c) Three ways to make room**',
        tables: [
          statement('Yearly cost', ['Working', '₹'], [
            ['Overtime', `${num(short)} × ${inr(over)}`, cost.overtime],
            ['One more clerk', `${num(minutes)} minutes, enough`, cost.clerk],
            ['The app', `${inr(guide)}${rest > 0 ? ` + ${num(rest)} × ${inr(over)}` : ', no overtime needed'}`, cost.app],
          ]),
        ],
      },
      { text: `The app wins back ${num(moved)} × (${phone} − ${app}) = ${num(won)} minutes. The cheapest way is **${names[best]}**, at ${inr(cost[best])}.` },
      {
        text: [
          '**(d) Advice**',
          pays
            ? `1. **Take the chain.** Its orders bring ${num(orders)} × ${inr(margin)} = ${inr(gross)}. After ${inr(cost[best])} for ${names[best]}, ${inr(gain)} a year remain.`
            : `1. **Do not take the chain on these terms.** Its orders bring ${num(orders)} × ${inr(margin)} = ${inr(gross)}, and making room costs at least ${inr(cost[best])}. The firm would lose ${inr(-gain)} a year.`,
          `2. At the full rate, ${num(orders)} phone orders use ${inr(need * perMin)} of desk time. This year the firm needs to count only the cost of making room. It should know the full figure all the same, for the day when the desk has no free minutes left.`,
          pays
            ? `3. **What could change this:** the ${inr(cost[best])} hold for the present load. If other customers grow as well, the free ${num(free)} minutes are gone, and the chain will need all its minutes at extra cost.`
            : `3. **What could change this:** if the chain ordered by app, each order would take ${app} minutes and not ${phone}, or ${num(orders * app)} in all.${orders * app <= free ? ' They would fit into the free time, and the chain should then be welcome.' : ''} A charge of ${inr(charge)} for each phone order of the chain would also close the gap.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Cost of a minute ${inr(perMin)}, and the cost of each kind of order`),
      step(1, `Free minutes ${num(free)}, and ${inr(free * perMin)} for unused capacity`),
      step(1, `Minutes missing: ${num(short)}`),
      step(1, `Overtime ${inr(cost.overtime)} and one more clerk ${inr(cost.clerk)}`),
      step(1, `The app with ${rest > 0 ? 'overtime for the rest' : 'no overtime'}: ${inr(cost.app)}`),
      step(1, `${pays ? 'Gain' : 'Loss'} of ${inr(Math.abs(gain))} and clear advice`),
      step(1, 'A point that could change the advice, taken from the case'),
    ],
    watch: [
      'Free minutes cost nothing more. Only the missing ones have to be paid for.',
      'A phone order moved to the app still takes some minutes.',
      'A clerk is hired for the whole year, even if a few hours would do.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const pay = grab(s, /Each costs ₹ ([\d,]+) a year/);
  const each = grab(s, /has ([\d,]+) minutes for orders/);
  const [phone, app] = [at(s, 0, 0, 2), at(s, 0, 1, 2)];
  const free = grab(s, /has (\d+) clerks/) * each - [0, 1, 2].reduce((t, r) => t + at(s, 0, r, 1) * at(s, 0, r, 2), 0);
  const orders = grab(s, /would send ([\d,]+) orders/);
  const over = grab(s, /costs ₹ (\d+) a minute/);
  const short = orders * phone - free;
  const won = (at(s, 0, 0, 1) * grab(s, /move (\d+)% of/) * (phone - app)) / 100;
  const ways = [short * over, pay, grab(s, /helper for ₹ ([\d,]+)/) + Math.max(0, short - won) * over];
  const room = Math.min(...ways);
  const gain = orders * grab(s, /bring ₹ (\d+) after/) - room;
  // The cheapest way is the one named, and a clerk is enough.
  const named = [/\*\*overtime\*\*, at/, /\*\*one more clerk\*\*, at/, /\*\*moving old customers to the app\*\*, at/][ways.indexOf(room)]!;
  return short > 0 && short <= each && named.test(allText(s)) && /\*\*Take the chain\.\*\*/.test(allText(s)) === gain > 0
    && agrees(s, { phone: (phone * pay) / each, free, idle: (free * pay) / each, short, room, gain: Math.abs(gain) });
}

export const deskUnit = unitsFor('K21')(3, 'Room for one more customer?', 'The cost of an order from its minutes, minutes that are missing, three ways to make room, and advice', { build: patient(build, 4000), verify });
