/** K13.d2: a whole question on yield management. Rooms kept for late guests, a wedding party, overbooking, and advice. */
import { expectedFrom, overbookingCost, bestOverbooking, placesToKeep } from '@/engine/strategic/seats';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, pick, rupeeCheck, statement, unitCheck } from './K14.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const PLACES = [
  { name: 'Parijat Lake Hotel', early: 'Tour groups', late: 'Business guests', season: 'a night in March' },
  { name: 'Hotel Kanchan View', early: 'Pilgrim groups', late: 'Families', season: 'a night in October' },
  { name: 'Neem Tree Inn', early: 'Trekking clubs', late: 'Visitors to the fair', season: 'a night in January' },
  { name: 'The Lotus Court', early: 'Holiday guests', late: 'Conference guests', season: 'a night in August' },
] as const;
const NAMES = ['First', 'Second', 'Third', 'Fourth', 'Fifth'] as const;
const more = (n: number) => (n === 0 ? 'no more bookings than rooms' : `${n} more ${n === 1 ? 'booking' : 'bookings'} than rooms`);

function build(rng: Rng): DeskSheet | null {
  const h = rng.pick(PLACES);
  const rooms = 10 * rng.int(8, 14);
  const v = 100 * rng.int(3, 7);
  const [low, full] = [100 * rng.int(18, 32), 100 * rng.int(30, 60)];
  const chances = rng.pick([[95, 85, 70, 50, 25], [90, 80, 60, 40, 20], [95, 90, 75, 45, 15], [90, 75, 65, 35, 10], [95, 80, 60, 30, 10]]);
  const blocks = chances.map((c) => ({ places: 10, chance: c / 100 }));
  const [cl, cf] = [low - v, full - v];
  const kept = placesToKeep(blocks, cl, cf);
  const now = 10 * rng.pick([0, 1, 4, 5]);
  const [best, manager] = [kept, now].map((k) => Math.round(expectedFrom(blocks, rooms, k, cl, cf))) as [number, number];
  const stay = rng.pick([[20, 30, 30, 20], [10, 30, 40, 20], [30, 40, 20, 10], [15, 25, 35, 25], [25, 35, 25, 15]]);
  const refused = 100 * rng.int(20, 90);
  const costs = [0, 1, 2, 3].map((x) => Math.round(overbookingCost(stay.map((p) => p / 100), x, cl, refused)));
  const over = bestOverbooking(stay.map((p) => p / 100), cl, refused);
  const party = 5 * rng.int(4, 9);
  const rate = low - 100 * rng.int(3, 9);
  const meals = 1000 * rng.int(5, 40);
  const effect = party * (rate - low) + meals;
  const need = (100 * cl) / cf;
  if (full < 1.25 * low || kept < 10 || kept > 40 || now === kept || best - manager < 3000 || party > rooms - kept || Math.abs(effect) < 2000 || rate <= v || chances.some((c) => Math.abs(c - need) < 3)) return null;
  const sorted = [...costs].sort((x, y) => x - y) as [number, number, number, number];
  if (over === 0 || sorted[1] - sorted[0] < 40 || !clean(best, manager, ...costs)) return null;
  const good = effect > 0;
  const part = (x: number) => stay.map((p, n) => (n === x ? '' : `${p}% × ${Math.abs(n - x)} ${n > x ? 'empty' : 'refused'}`)).filter((t) => t !== '').join(' + ');

  return {
    prompt: {
      text: `${h.name} has ${rooms} rooms. ${h.early} book weeks ahead at ${inr(low)} a night and would take every room. ${h.late} book in the last days and pay ${inr(full)}. A room in use costs ${inr(v)} a night. For ${h.season} the manager ${now === 0 ? `wants to sell all rooms early, “since a sold room is a sold room”` : `wants to keep ${now} rooms for late guests, “as they pay so much more”`}.\n\nThe first table shows how likely it is that rooms kept for late guests will be sold, in blocks of ten.\n\n(a) How many rooms should be kept for late guests? What contribution can be expected from the night?\n(b) What contribution can be expected under the manager’s plan?\n(c) A wedding party asks for ${party} rooms, all or none, at ${inr(rate)}. It would also order a dinner with a contribution of ${inr(meals)}. Should the hotel accept?\n(d) Some guests who book early never come, as the second table shows. An empty room then loses the contribution of an early guest. A guest who is refused costs ${inr(refused)} for another hotel, a taxi and a gift. How many bookings beyond the rooms should be taken? What else should the manager think of before using such rules?`,
      tables: [
        { caption: 'Rooms kept for late guests', head: ['Block', 'Chance that it is sold'], rows: chances.map((c, i) => [`${NAMES[i]} ten`, `${c}%`]) },
        { caption: 'Guests who do not come', head: ['Number', 'Chance'], rows: stay.map((p, i) => [String(i), `${p}%`]) },
      ],
    },
    conventions: ['A block is sold in full or not at all, and a kept room that is not sold stays empty.', 'Leave guests who do not come out of parts (a) to (c). In part (d), compare 0, 1, 2 and 3 further bookings.'],
    checkpoints: [
      unitCheck('kept', 'Rooms to keep for late guests', kept, 'What does each kind of guest leave after the cost of a room? Which chance makes the two equal?'),
      rupeeCheck('best', 'Expected contribution of the best plan', best, 'Rooms sold early at a sure contribution, and each kept block at its chance.', (o) => expectedFrom(blocks, rooms, o.kept ?? 0, cl, cf), 1),
      rupeeCheck('manager', 'Expected contribution of the manager’s plan', manager, 'The same sum with the number of rooms that the manager wants to keep.'),
      rupeeCheck('more', 'What the best plan brings more than the manager’s', best - manager, 'Compare the two expected figures.', (o) => (o.best ?? 0) - (o.manager ?? 0), 1),
      rupeeCheck('effect', 'Gain or loss from the wedding party', Math.abs(effect), 'Whose rooms would the party take? Compare the rates, and add the dinner.'),
      rupeeCheck('over', 'Lowest expected cost of empty rooms and refusals', pick(costs, over), 'Work out all four numbers of further bookings.', undefined, 1),
    ],
    answer: [
      {
        text: `**(a) Rooms to keep**\nAn early guest leaves ${inr(low)} − ${inr(v)} = ${inr(cl)}, a late one ${inr(full)} − ${inr(v)} = ${inr(cf)}. A room should wait while the chance is above ${inr(cl)} ÷ ${inr(cf)} = ${Math.round(need * 10) / 10}%.\n${kept === 10 ? 'Only the first block has' : `The first ${['', '', 'two', 'three', 'four'][kept / 10]} blocks have`} a higher chance. Keep **${kept}** rooms and sell ${rooms - kept} early.`,
      },
      {
        text: '**(a) and (b) Expected contribution**',
        tables: [
          statement('Expected contribution of the night (₹)', ['Best plan', 'Manager’s plan'], [
            ['Rooms sold early', num(rooms - kept), num(rooms - now)],
            [`Early guests at ${inr(cl)}`, (rooms - kept) * cl, (rooms - now) * cl],
            ...chances.map((c, i): [string, number, number] => [`${NAMES[i]} ten: ${c}% of ${inr(10 * cf)}`, i * 10 < kept ? Math.round((c * cf) / 10) : 0, i * 10 < now ? Math.round((c * cf) / 10) : 0]),
            ['**Expected contribution**', best, manager],
          ]),
        ],
      },
      {
        text: `The best plan brings **${inr(best)}**, against **${inr(manager)}** under the manager’s plan: ${inr(best - manager)} more. ${now === 0 ? 'A sold room is not always the best room: it may have shut out a better guest.' : now > kept ? 'Late guests pay more, but the last kept blocks are too seldom sold.' : 'More rooms should wait, since late guests are likely enough.'}`,
      },
      {
        text: `**(c) The wedding party**\nEarly guests would take all rooms that are not kept. So the party takes ${party} rooms from them, not from late guests, and not empty ones.\nRooms: ${party} × (${inr(rate)} − ${inr(low)}) = a loss of ${inr(party * (low - rate))}. Dinner: ${inr(meals)}.\nTogether **${good ? 'a gain' : 'a loss'} of ${inr(Math.abs(effect))}**. ${good ? 'Accept the party.' : `Do not accept on these terms. The dinner makes good only a part of what the lower rate loses. The party would have to pay at least ${inr(-effect)} more in all.`}`,
      },
      {
        text: `**(d) Overbooking**\nAn empty room loses ${inr(cl)}, a refusal ${inr(refused)}.`,
        tables: [{ caption: 'Expected cost of a night', head: ['Further bookings', 'Working', 'Expected cost (₹)'], rows: costs.map((c, x) => [String(x), part(x), x === over ? `**${num(c)}**` : num(c)]) }],
      },
      {
        text: `The lowest cost is **${inr(pick(costs, over))}**. So take **${more(over)}**.\n**Before using such rules,** the manager should think of these points:\n- The chances come from the past. A festival or a strike changes them, so they must be worked out again as the night comes nearer.\n- A regular guest who is refused, or who learns that a stranger paid less, may never come back. This cost is hard to see in the table.\n- The staff at the desk need to know what to say and whom to refuse. If they are paid for each booking, they will fill the house with early groups.`,
      },
    ],
    guide: [
      step(1, `Contribution of ${inr(cl)} and ${inr(cf)}, and the chance at which both are equal`),
      step(1, `Keeps ${kept} rooms for late guests`),
      step(1, `Expected contribution of ${inr(best)}`),
      step(1, `Manager’s plan worth ${inr(manager)}, with a comment`),
      step(1, `Wedding party: compared with early guests, ${good ? 'gain' : 'loss'} of ${inr(Math.abs(effect))}`),
      step(1, `Expected cost for each number of further bookings, the lowest being ${inr(pick(costs, over))}`),
      step(1, 'Names two points beyond the figures, such as loyalty, staff or old forecasts'),
    ],
    watch: [
      'Take off the cost of a room before you compare the two rates. A room that stays empty saves it.',
      'The party does not push out late guests here. Ask whose rooms it would take.',
      'The best number of further bookings is not simply the average number of guests who stay away.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = (re: RegExp) => grab(s, re);
  const [rooms, low, full, v] = [q(/has (\d+) rooms/), q(/ahead at ₹ ([\d,]+)/), q(/last days and pay ₹ ([\d,]+)/), q(/in use costs ₹ ([\d,]+)/)];
  const [party, rate, meals, refused] = [q(/asks for (\d+) rooms/), q(/all or none, at ₹ ([\d,]+)/), q(/contribution of ₹ ([\d,]+)/), q(/refused costs ₹ ([\d,]+)/)];
  const now = /keep (\d+) rooms for late guests, “/.test(s.prompt.text) ? q(/keep (\d+) rooms for late guests, “/) : 0;
  const col = (t: number) => (s.prompt.tables?.[t]?.rows ?? []).map((r) => Number((r[1] ?? '').replace('%', '')) / 100);
  const [sold, stay] = [col(0), col(1)];
  const worth = (blocks: number) => (rooms - 10 * blocks) * (low - v) + sold.slice(0, blocks).reduce((x, y) => x + y, 0) * 10 * (full - v);
  const all = [0, 1, 2, 3, 4, 5].map(worth);
  const cost = (x: number) => stay.reduce((sum, p, n) => sum + p * (Math.max(0, n - x) * (low - v) + Math.max(0, x - n) * refused), 0);
  return agrees(s, {
    kept: 10 * all.indexOf(Math.max(...all)),
    best: Math.max(...all),
    manager: worth(now / 10),
    more: Math.max(...all) - worth(now / 10),
    effect: Math.abs(party * (rate - v) + meals - party * (low - v)),
    over: Math.min(...[0, 1, 2, 3].map(cost)),
  });
}

export const roomsUnit = wholeQuestion(unitsFor('K13')(2, 'Rooms for early and late guests', 'Rooms to keep by expected contribution, a wedding party, further bookings, and the limits of such rules', { build, verify }));
