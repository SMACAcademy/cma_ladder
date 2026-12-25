/** K09.d3: buses for a factory's staff. Buses in whole steps, free ones first, and the dearer source left alone. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { fromWord, grab, moves, rupeeCheck, statement, unitCheck, word } from './K09.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const DAYS = 25;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Palash Coaches', 'Champak Travels', 'Mogra Coach Lines', 'Kadamba Travels']);
  const [seats, buses] = [rng.pick([40, 45, 50]), rng.int(6, 9)];
  const free = rng.int(1, 3);
  const staff = seats * buses - rng.int(2, 8);
  const idleBuses = rng.int(3, 4);
  const idleDrivers = rng.int(1, idleBuses - 1);
  const need = buses - idleBuses;
  const [run, driver, hire] = [100 * rng.int(18, 30), 50 * rng.int(14, 20), 50 * rng.int(30, 60)];
  const rented = hire + driver;
  const town = rented + 50 * rng.pick([-1, 1]) * rng.int(3, 14);
  const pick = Math.min(rented, town);
  const cost = DAYS * (buses * run + (idleBuses - idleDrivers) * driver + need * pick);
  const gain = 1000 * rng.int(12, 45);
  const offer = Math.round((cost + gain) / 1000) * 1000;
  const change = offer - cost;
  const average = 100 * Math.ceil((offer / (DAYS * buses) + rng.int(300, 1200)) / 100);
  const one = DAYS * (run + pick);
  const pay = 50 * rng.int(28, 60);
  const heads = Math.ceil(one / pay);
  const asked = heads + rng.pick([-9, -7, -5, 4, 6, 8]);
  const spare = seats * buses - staff;
  const worth = asked * pay - one;
  // The further staff do not fit into the free seats, and one more bus is enough for them.
  if (free < 1 || need < 1 || asked <= spare + 3 || asked > seats || asked < 12 || Math.abs(worth) < 2000 || !clean(cost, change, one) || new Set([cost, one, change]).size < 3) return null;
  const useTown = town < rented;

  return {
    prompt: {
      text: [
        `A car factory asks ${firm} to bring ${num(staff)} of its staff to work and back on ${DAYS} days a month. It offers ${inr(offer)} a month. A bus has ${seats} seats and can make one trip each way.`,
        '',
        `- ${firm} has ${word(idleBuses)} spare buses, but only ${word(idleDrivers)} of its permanent drivers ${idleDrivers === 1 ? 'is' : 'are'} without work.`,
        `- Fuel and tolls would be ${inr(run)} a day for each bus on this work, whichever bus is used.`,
        `- A casual driver costs ${inr(driver)} a day.`,
        `- More buses can be hired at ${inr(hire)} a day each, without a driver.`,
        `- Or buses can be taken off the town routes, with their permanent drivers. A bus on a town route earns ${inr(town)} a day after its own fuel, but before its driver’s pay.`,
        '',
        `The manager works out that a bus costs the firm ${inr(average)} a day on average, with depreciation, insurance, garage rent and permanent drivers in it. The manager says: “${buses} buses for ${DAYS} days cost ${inr(average * buses * DAYS)}. The offer is too low.”`,
        '',
        '(a) How many buses are needed? Where should those beyond the spare ones come from?',
        '(b) Find the relevant cost of the work for a month, and its effect on profit.',
        '(c) What is wrong with the manager’s sum?',
        `(d) The factory now wants to send ${asked} more people, and offers ${inr(pay)} a month for each. They work as one team, so all of them travel or none. Should the firm agree? How large must such a team be to make one more bus worth while?`,
        '(e) Advise the firm in a few lines. Name two points beyond the figures.',
      ].join('\n'),
    },
    conventions: ['Everyone has a seat.', 'Permanent drivers are paid the same in every case.', 'A bus for the further people in (d) comes from the same source as the last bus in (a).'],
    checkpoints: [
      unitCheck('buses', 'Buses needed', buses, 'Divide the staff by the seats. A part of a bus means a whole bus.'),
      rupeeCheck('cost', 'Relevant cost of a month', cost, 'Fuel for all buses, casual drivers for the spare buses without one, and the cheaper source for the rest.', undefined, 1),
      rupeeCheck('gain', 'Rise or fall in profit in a month: the amount, without a sign', change, 'Set the offer against the relevant cost.', (o) => Math.abs(offer - (o.cost ?? 0))),
      rupeeCheck('one', 'Relevant cost of one more bus for a month', one, 'Fuel, and one more bus from the source chosen in (a).'),
      unitCheck('heads', 'Smallest team that makes one more bus worth while', heads, 'Divide the cost of one more bus by what a person pays. Think which way to round.', (o) => Math.ceil((o.one ?? 0) / pay)),
    ],
    answer: [
      { text: `**(a) Buses**\n${num(staff)} ÷ ${seats} = ${toDecimals(Math.round((staff / seats) * 100) / 100, 2)}, so **${buses} buses** are needed. ${word(idleBuses).replace(/^./, (c) => c.toUpperCase())} are spare, and ${need} must be found.\nHire: ${inr(hire)} + casual driver ${inr(driver)} = ${inr(rented)} a day. Town route: ${inr(town)} a day lost, and the driver comes with the bus.\n${useTown ? `Take the ${need === 1 ? 'bus' : 'buses'} off the town routes. That is ${inr(rented - town)} a day cheaper for each.` : `Hire the ${need === 1 ? 'bus' : 'buses'}. That is ${inr(town - rented)} a day cheaper for each than losing a town route.`}` },
      {
        text: '**(b) Relevant cost of a month**',
        tables: [statement('For one month (₹)', ['A day', `${DAYS} days`], [
          [`Fuel and tolls, ${buses} × ${inr(run)}`, buses * run, buses * run * DAYS],
          [`Casual drivers for spare buses, ${idleBuses - idleDrivers} × ${inr(driver)}`, (idleBuses - idleDrivers) * driver, (idleBuses - idleDrivers) * driver * DAYS],
          [useTown ? `Town earnings lost, ${need} × ${inr(town)}` : `Hired buses with drivers, ${need} × ${inr(rented)}`, need * pick, need * pick * DAYS],
          ['**Relevant cost**', cost / DAYS, cost],
          ['Offer', null, offer],
          ['**Rise in profit**', null, change],
        ])],
      },
      { text: `The work raises profit by **${inr(change)}** a month.` },
      { text: `**(c) The manager’s sum**\nThe average of ${inr(average)} holds depreciation, insurance, garage rent and permanent drivers. These are paid with or without the factory’s work, so they do not belong in this choice. The average also hides the two things that do matter: spare buses cost only their fuel and a driver, and ${useTown ? 'buses from the town routes cost what they earn there' : 'hired buses cost their hire'}.` },
      { text: `**(d) More people**\nOnly ${spare} seats are free, so ${asked} more people need one more bus. It costs ${DAYS} × (${inr(run)} + ${inr(pick)}) = ${inr(one)} a month.\nIt brings ${asked} × ${inr(pay)} = ${inr(asked * pay)}. Profit ${moves(worth)}, so the firm should ${worth > 0 ? 'agree' : 'not agree at this price'}.\nTo fill only the ${spare} free seats would cost nothing and bring ${spare} × ${inr(pay)} = ${inr(spare * pay)}, but the team does not split up.\nPeople needed: ${inr(one)} ÷ ${inr(pay)} = ${toDecimals(Math.round((one / pay) * 100) / 100, 2)}, so **${heads}**.` },
      {
        text: [
          '**(e) Advice**',
          `Take the factory’s work for ${num(staff)} staff at ${inr(offer)}. It adds ${inr(change)} a month. ${worth > 0 ? `Agree to the ${asked} further people as well, as long as at least ${heads} of them travel.` : `For the further people, ask for at least ${inr(Math.ceil(one / asked))} a head, or wait until ${heads} want to travel.`}`,
          'Points beyond the figures:',
          `1. All ${word(idleBuses)} spare buses will be on this work. If one breaks down, the firm has nothing in reserve, and late staff would stop the factory’s line.`,
          `2. The price fits a time when buses are spare. For a contract of several years the firm must also pay for new buses, so the term should be short or the price open to review.`,
          ...(useTown ? ['The firm may also lose its regular passengers on the town routes for good.'] : ['The owner of the hired buses may also raise the hire.']),
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `${buses} buses, with the part of a bus rounded up`),
      step(1, `The two sources compared: ${inr(rented)} against ${inr(town)} a day`),
      step(0.5, 'Permanent drivers left out, and casual drivers counted only where needed'),
      step(1, `Relevant cost of ${inr(cost)} a month`),
      step(0.5, `Rise in profit of ${inr(change)}`),
      step(1, 'The manager’s average holds costs that do not change, and hides the cost of the last buses'),
      step(1, `One more bus costs ${inr(one)}, set against ${inr(asked * pay)}, with the answer`),
      step(0.5, `${heads} people make one more bus worth while`),
      step(1, 'Advice from the figures, and two points beyond them'),
    ],
    watch: [
      'Start with the resources that are free. A bus without a driver is only half free.',
      'A bus on a town route brings its own driver. A hired bus does not.',
      'Work out the cost of the **next** bus in (d). The average for all buses is lower.',
      'A bus cannot be divided. Round the number of people up.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const t = s.prompt.text;
  const [staff, seats, offer] = [g(/bring ([\d,]+) of its staff/), g(/A bus has (\d+) seats/), g(/It offers ₹ ([\d,]+) a month/)];
  const [spare, drivers] = [fromWord(/has (\w+) spare buses/.exec(t)?.[1]), fromWord(/only (\w+) of its permanent/.exec(t)?.[1])];
  const [run, casual, hire, town] = [g(/would be ₹ ([\d,]+) a day for each bus/), g(/casual driver costs ₹ ([\d,]+)/), g(/hired at ₹ ([\d,]+)/), g(/town route earns ₹ ([\d,]+)/)];
  const buses = Math.ceil(staff / seats);
  // Every split of the further buses between hire and the town routes is tried.
  let best = Infinity;
  for (let hired = 0; hired <= buses - spare; hired++) best = Math.min(best, DAYS * (buses * run + (spare - drivers) * casual + hired * (hire + casual) + (buses - spare - hired) * town));
  const one = DAYS * (run + Math.min(hire + casual, town));
  let heads = 1;
  while (heads * g(/and offers ₹ ([\d,]+) a month for each/) < one) heads += 1;
  return best < offer && agrees(s, { buses, cost: best, gain: offer - best, one, heads });
}

export const coachesUnit = unitsFor('K09')(3, 'Buses for a factory’s staff', 'Buses in whole steps, the cheaper source, relevant cost of a month, a wrong average, one more bus, and advice', { build, verify });
