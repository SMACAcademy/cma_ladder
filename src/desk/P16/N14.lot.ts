/** N14.d2: the order size from the slope of the yearly cost, a store that is too small, and a room for rent. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { drawUntil, fig, grab, plainCheck, rupeeCheck, dip } from './N14.kit';

const USERS = [
  { firm: 'Vatsala Confectioners', what: 'glucose', unit: 'kg', one: 'kg', room: 'dry room' },
  { firm: 'Dhanvi Textiles', what: 'cotton yarn', unit: 'kg', one: 'kg', room: 'yarn room' },
  { firm: 'Saptarang Printers', what: 'printing paper', unit: 'reams', one: 'ream', room: 'paper store' },
  { firm: 'Niramay Hospitals', what: 'saline', unit: 'bottles', one: 'bottle', room: 'medicine store' },
  { firm: 'Kalpataru Furniture', what: 'varnish', unit: 'litres', one: 'litre', room: 'varnish store' },
  { firm: 'Suruchi Pickles', what: 'mustard oil', unit: 'litres', one: 'litre', room: 'oil cellar' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(USERS);
  const [n, q, h, u] = [rng.int(3, 8), rng.step(400, 2400, 100), rng.int(4, 24), rng.int(1, 5)];
  const D = n * q;
  const O = (h * q) / (2 * n);
  const m = n + rng.int(2, 8);
  const room = D / m;
  const T = (x: number) => (D * O) / x + D * u + (h * x) / 2;
  const [best, small] = [T(q), T(room)];
  const extra = small - best;
  if (!clean(O, room, best, small, extra) || room % 10 !== 0 || O < 100 || O > 3000 || extra < 1500) return null;
  const rent = 100 * Math.round((extra * (rng.bool() ? rng.int(45, 80) : rng.int(120, 160))) / 10000);
  const good = rent < extra;
  if (Math.abs(rent - extra) < 300) return null;
  return {
    prompt: {
      text: `${k.firm} uses ${num(D)} ${k.unit} of ${k.what} a year, at an even rate. An order costs ${inr(O)}, plus carriage of ${inr(u)} for every ${k.one}. To keep one ${k.one} in store for a year costs ${inr(h)}.\n\n(a) Write down the yearly cost T of ordering, carriage and storing as a function of the order size q. Find the best q with the help of calculus, and prove that it is a lowest point. Why does the carriage not matter for q?\n(b) How many orders a year does this mean, and what is the lowest yearly cost?\n(c) The ${k.room} holds only ${num(room)} ${k.unit}. Which order size is best within this limit, and what does it cost a year? Give the reason with the slope of T.\n(d) A neighbour offers a further room for ${inr(rent)} a year. With it, any order size could be stored. Should the firm take the offer? What is the highest rent that it should pay?`,
    },
    conventions: ['A new lot comes in when the old one is used up, so on average half a lot is in store.', 'The further room can be had only as a whole and for full years. Storing in it costs as much for each unit as in the own store.', `The price of ${k.what} is the same for all order sizes, so it is left out of T.`],
    checkpoints: [
      plainCheck('lot', `Best order size without a limit, in ${k.unit}`, q, 'Set the slope of T to nil.'),
      plainCheck('orders', 'Orders a year with this size', n, 'Yearly use divided by the order size.', (own) => D / (own.lot ?? 1)),
      rupeeCheck('least', 'Lowest yearly cost, with carriage', best, 'Put the best order size into T. The carriage belongs to the total.', (own) => (own.orders ?? 0) * O + D * u + (h * (own.lot ?? 0)) / 2, 1),
      rupeeCheck('small', `Yearly cost if ${num(room)} ${k.unit} are ordered each time`, small, 'More orders, but less in store.'),
      rupeeCheck('rent', 'Highest rent for the further room', extra, 'What does the limit of the own store cost the firm in a year?', (own) => (own.small ?? 0) - (own.least ?? 0), 1),
    ],
    answer: [
      { text: `**(a) The best order size**\nOrders a year: ${num(D)} ÷ q, each at ${inr(O)} + ${inr(u)} × q. Average stock: q ÷ 2.\nT = ${num(D)}/q × (${num(O)} + ${fig(u) === '1' ? '' : fig(u)}q) + ${h}q/2 = ${num(D * O)}/q + ${num(D * u)} + ${fig(h / 2)}q\ndT/dq = −${num(D * O)}/q² + ${fig(h / 2)} = 0\nq² = ${num(D * O)} ÷ ${fig(h / 2)} = ${num(q * q)}, so **q = ${num(q)} ${k.unit}**.\nd²T/dq² = ${num(2 * D * O)}/q³. This is positive for every q above nil, so T has its lowest point here.\nThe carriage comes to ${num(D)} × ${inr(u)} = ${inr(D * u)} a year, whatever the order size. A fixed amount has no slope, so it drops out.` },
      { text: `**(b) Orders and cost**\n${num(D)} ÷ ${num(q)} = **${n} orders** a year`, tables: [{ head: ['Yearly cost', `Lots of ${num(q)}`, `Lots of ${num(room)}`], rows: [['Orders', num(n * O), num(m * O)], ['Carriage', num(D * u), num(D * u)], ['Storing', num((h * q) / 2), num((h * room) / 2)], ['**Total**', `**${num(best)}**`, `**${num(small)}**`]] }] },
      { text: `**(c) The limit of the store**\nAt q = ${num(room)} the slope of T is −${num(D * O)} ÷ ${num(room * room)} + ${fig(h / 2)} = ${fig(Math.round((-(D * O) / (room * room) + h / 2) * 100) / 100)}. It is negative, and so it is for every smaller lot. Cost falls on the whole way up to ${num(room)}, so the firm should fill its store: **${num(room)} ${k.unit}** at a time, with ${m} orders a year. The yearly cost is **${inr(small)}**.` },
      { text: `**(d) The further room**\nThe limit costs the firm ${inr(small)} − ${inr(best)} = **${inr(extra)}** a year. This is the highest rent that it should pay.\n${good
        ? `**Advice:** take the room at ${inr(rent)} and order ${num(q)} ${k.unit} at a time. This saves ${inr(extra - rent)} a year after the rent.`
        : `**Advice:** do not take the room at ${inr(rent)}. The rent is ${inr(rent - extra)} more than the room saves. Stay with lots of ${num(room)} ${k.unit}, and offer the neighbour less than ${inr(extra)}.`} Before the firm decides, it should check the yearly use. ${good ? 'If the use falls, the best lot becomes smaller, and the room is worth less.' : 'If the use grows, the best lot becomes larger, and the room is worth more.'}` },
    ],
    guide: [
      step(1, 'Yearly cost T as a function of q, with half a lot in store'),
      step(1, `Slope nil at q = ${num(q)}`),
      step(1, 'Second derivative positive, and the reason why carriage drops out'),
      step(1, `${n} orders and a lowest cost of ${inr(best)}`),
      step(1, `Lots of ${num(room)}, as the slope is still negative there`),
      step(1, `Yearly cost of ${inr(small)} within the limit`),
      step(1, `Highest rent of ${inr(extra)}, and the advice ${good ? 'to take' : 'against taking'} the room`),
    ],
    watch: [
      'Only half a lot is in store on average. Without the ½, the lot comes out too small.',
      'Carriage drops out of the slope, but not out of the total cost.',
      'Do not work out the slope again for the small store. Look at its sign there.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [D, O, u] = [grab(s, /uses ([\d,]+)/), grab(s, /order costs ₹ ([\d,]+)/), grab(s, /carriage of ₹ ([\d,]+)/)];
  const [h, room] = [grab(s, /for a year costs ₹ ([\d,]+)/), grab(s, /holds only ([\d,]+)/)];
  const T = (x: number) => (D / x) * (O + u * x) + (h * x) / 2;
  const lot = Math.round(dip(T, 1, D));
  // Within the store the lowest cost must lie at its limit.
  return Math.abs(dip(T, 1, room) - room) < 1e-6 && agrees(s, { lot, orders: D / lot, least: T(lot), small: T(room), rent: T(room) - T(lot) });
}
export const lotUnit = unitsFor('N14')(2, 'The best order size and a store that is too small', 'Yearly cost as a function, its slope and second test, the best lot within a limit, and the highest rent for more room', { build: drawUntil(build, 3000), verify });
