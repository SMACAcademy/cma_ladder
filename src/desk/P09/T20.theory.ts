/** T20.d1: theory. Wastes found in a given firm with a cure for each, and one further question on just in time. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

type Found = readonly [waste: string, seen: string, cure: string];
interface Case {
  firm: string;
  text: string;
  found: readonly [Found, Found, Found, Found];
}
const CASES: Case[] = [
  {
    firm: 'Ratna Chairs',
    text: 'Its saw cuts legs for 300 chairs a day, though 180 are sold. The legs are stacked in a shed across the yard and fetched again. Two assemblers often stand idle, because seats are missing. One chair in fifteen is sent back, because a screw is loose.',
    found: [
      ['Making too much', 'legs for 300 chairs are cut, and 180 are sold', 'The saw should cut only what assembly calls for, for example with a card for each box of legs'],
      ['Transport', 'legs go across the yard and back', 'The saw and the assembly should stand side by side, so that the shed is not needed'],
      ['Waiting', 'assemblers stand idle without seats', 'Seats and legs should be called for at the same pace, and the work levelled'],
      ['Faults', 'one chair in fifteen comes back with a loose screw', 'A driver that stops only at the right force would rule out the mistake at its source'],
    ],
  },
  {
    firm: 'Sneha Hospital Kitchen',
    text: 'It cooks 450 lunches, and some 60 come back untouched. Rice for four months lies in the cellar. The cooks walk to the cellar for each spice. Each tray is decorated with a paper flower, which patients put aside.',
    found: [
      ['Making too much', '60 lunches come back untouched', 'The wards should report the number needed each morning, and the kitchen cook to this number'],
      ['Stock', 'rice for four months lies in the cellar', 'Smaller loads should be ordered more often. This sets space and money free and keeps the rice fresh'],
      ['Movement', 'cooks walk to the cellar for each spice', 'Spices that are used daily should stand beside the stove, each at its fixed place'],
      ['Needless processing', 'a paper flower that patients put aside', 'The kitchen should ask what patients value, for example warm food, and leave the rest out'],
    ],
  },
  {
    firm: 'Omkar Printers',
    text: 'Printed sheets lie for three days until a lot of 5,000 is complete. Then a van takes them to another hall for cutting. The workers look for the right knife for a quarter of an hour. Every twentieth job is printed again because of a wrong date.',
    found: [
      ['Waiting', 'sheets lie for three days until the lot is complete', 'Smaller lots should move on sooner. For this, the change from one job to the next must become shorter'],
      ['Transport', 'a van carries the sheets to another hall', 'The cutter should stand behind the press'],
      ['Movement', 'workers look for the knife', 'Each knife needs a marked place, as in the 5S'],
      ['Faults', 'every twentieth job has a wrong date', 'The date should be taken from the order by itself, and be checked before the first sheet is printed'],
    ],
  },
  {
    firm: 'Aastha Insurance',
    text: 'A claim is worked on for 40 minutes, but the customer waits for 18 days. Each claim is entered into two systems. Files lie in trays before each of six desks. A third of all claims is sent back because a paper is missing.',
    found: [
      ['Waiting', 'the customer waits 18 days for 40 minutes of work', 'The six desks should become one team that finishes a claim in one go'],
      ['Needless processing', 'each claim is entered twice', 'The two systems should be joined, or one of them given up'],
      ['Stock', 'files are piled up in trays before each desk', 'A limit for each tray shows where work piles up, and calls for help there'],
      ['Faults', 'a third of the claims comes back for a missing paper', 'A form that can be sent only when all papers are attached would prevent this'],
    ],
  },
  {
    firm: 'Pavan Coolers',
    text: 'All winter, it builds coolers by a plan of last year and fills two rented halls. Motors for five months are bought at once. Boards travel to a painter 30 km away and back. The fitters bend down for each of the 24 screws of a cooler.',
    found: [
      ['Making too much too early', 'coolers are built by an old plan and fill two halls', 'Only a part should be built before the season. The rest should follow the orders of dealers week by week'],
      ['Stock', 'motors for five months are bought at once', 'The supplier could bring smaller loads under a contract for the year'],
      ['Transport', 'boards travel 60 km for their paint', 'A small paint box in the works, or a painter nearby, would save the trips'],
      ['Movement', 'fitters bend for each screw', 'Screws should hang in a tray at the height of the hands'],
    ],
  },
];

const wastePart = (x: Case): Part => ({
  ask: '(a) Name four kinds of waste that can be seen here, and suggest a cure for each. (4 marks)',
  title: '(a) Four wastes and their cures',
  points: x.found.map(([w, seen, cure]) => `**${w}:** ${seen}. ${cure}.`),
  guide: x.found.map(([w]) => `${w}: seen in the case, with a cure that fits`),
});

const ENDS: Record<'needs' | 'pull' | 'limits' | 'order', () => Part> = {
  needs: () => ({
    ask: '(b) Explain three conditions that a firm must meet before just in time can work. (3 marks)',
    title: '(b) What just in time needs',
    points: [
      '**Short set-ups.** Only if a change costs little time can small lots be made often.',
      '**Sound parts and sure machines.** There is no stock to replace a faulty part or to bridge a breakdown. So faults are prevented at the source, and machines are cared for daily.',
      '**Sure suppliers.** A few suppliers, near the works, bring small loads on time. They get long contracts and know the plan. A fairly level demand would be another good point.',
    ],
    guide: ['One condition with its reason', 'A second condition with its reason', 'A third condition with its reason'],
  }),
  pull: () => ({
    ask: '(b) Explain push and pull, and show how kanban cards limit the stock. (3 marks)',
    title: '(b) Push, pull and kanban',
    points: [
      '**Push.** A plan or forecast says what is made. Each station passes its goods on, whether they are needed or not.',
      '**Pull.** The use of a part starts the making of the next one. The last step, close to the customer, sets the pace.',
      '**Kanban.** Each full box carries a card. When a box is emptied, its card goes back and calls for one more. Without a card, nothing is made, so the stock can never be larger than the cards allow.',
    ],
    guide: ['Push explained', 'Pull explained', 'How cards call for parts and limit the stock'],
  }),
  limits: () => ({
    ask: '(b) Give two gains of just in time and one risk, each with a reason. (3 marks)',
    title: '(b) Gains and a risk',
    points: [
      '**Less money and space.** Material and half-made goods hardly lie about. The money can be used elsewhere, and halls become free.',
      '**Shorter time and earlier signs of faults.** Goods no longer wait in piles. The next step sees a fault after a few pieces.',
      '**Risk.** One late truck or one broken machine can stop the whole works. For parts that are hard to replace, a small stock or a second source is wise.',
    ],
    guide: ['One gain with its reason', 'A second gain with its reason', 'A risk with its reason'],
  }),
  order: () => ({
    ask: '(b) Explain any three of these: 5S, poka-yoke, kaizen, takt time. (3 marks)',
    title: '(b) Three terms',
    points: [
      '**5S:** sort, set in order, shine, standardise and sustain. These steps bring order to a workplace and keep it there.',
      '**Poka-yoke:** a device that makes a mistake impossible or shows it at once, like a plug that fits in one way only.',
      '**Kaizen:** improvement in many small steps by all who do the work. As a fourth term, **takt time** is the time available divided by the units demanded. It gives the pace of the line.',
    ],
    guide: ['One term rightly explained', 'A second term rightly explained', 'A third term rightly explained'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const a = wastePart(x);
  const b = ENDS[rng.pick(['needs', 'pull', 'limits', 'order'] as const)]();
  return {
    prompt: { text: `Read this about ${x.firm}. ${x.text}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Other cures that fit the case earn the same marks.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Transport is about goods. Movement is about people.',
      'A cure removes the cause. A larger store or more checkers do not.',
      'Point to the place in the case where the waste can be seen.',
    ],
  };
}

export const theoryUnit = unitsFor('T20')(1, 'Theory: find the waste, and make just in time work', 'Four wastes in a given firm with their cures, then three points on just in time', {
  build,
  verify: (s) => {
    const x = CASES.find((c) => s.prompt.text.startsWith(`Read this about ${c.firm}. ${c.text}`));
    return x !== undefined && new Set(x.found.map((f) => f[0])).size === 4 && sevenPoints(s) && x.found.every((f) => s.answer[0]?.text.includes(f[1]) === true);
  },
});
