/** T20.d2: takt time, time in the works before and after, the cards of a loop, and the money that leaves the loop with the needless cards. */
import { cardsNeeded, daysThrough, taktSeconds } from '@/engine/operations/lean';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';

const CASES = [
  { goods: 'school bags', part: 'zips' },
  { goods: 'desk lamps', part: 'sockets' },
  { goods: 'table fans', part: 'motors' },
  { goods: 'steel bottles', part: 'lids' },
  { goods: 'door locks', part: 'springs' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const x = rng.pick(CASES);
  const [shifts, pause] = [rng.int(1, 2), rng.pick([30, 40, 45, 60])];
  const minutes = shifts * (480 - pause);
  const seconds = rng.pick([30, 36, 40, 45, 50, 54, 60, 70, 72]);
  const demand = (minutes * 60) / seconds;
  if (!Number.isInteger(demand)) return null;
  const [before, after] = [rng.int(6, 14), rng.int(2, 4)];
  const perHour = 3600 / seconds;
  if (!Number.isInteger(perHour)) return null;
  const [hours, safety, box] = [rng.pick([1.5, 2, 2.5, 3, 4]), rng.pick([10, 20, 25]), rng.pick([10, 15, 20, 25])];
  const need = (perHour * hours * (100 + safety)) / 100;
  const cards = cardsNeeded(perHour, hours, safety, box);
  if (cards < 5 || cards > 30) return null;
  const old = cards + rng.int(6, 20);
  const [price, rate] = [rng.step(40, 240, 10), rng.pick([12, 15, 18, 20])];
  const money = (old - cards) * box * price;
  const saving = (money * rate) / 100;
  if (!Number.isInteger(saving)) return null;
  const exact = need / box;
  const shown = Math.round(exact * 100) / 100;
  const needText = String(Math.round(need * 10) / 10);
  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${x.goods} in ${shifts === 1 ? 'one shift' : 'two shifts'} of 8 hours a day, each with ${pause} minutes of breaks. Customers need ${num(demand)} ${x.goods} a day, and just as many are made. ${num(demand * before)} are in process. A lean team wants to bring this down to ${num(demand * after)}.\n\nEach of the ${x.goods} needs one of the ${x.part}. In working time, the line uses ${perHour} an hour. From the moment a box is emptied until it is back full, ${hours} hours pass. A box holds ${box}. A margin of ${safety}% is added. Today, ${old} kanban cards are in this loop, one for each full box. The ${x.part} cost ${inr(price)} each, and keeping stock costs ${rate}% of its value a year.\n\n(a) Find the takt time in seconds. What does it tell the line?\n(b) How many days does a unit spend in the works now, and how many after the team has reached its aim?\n(c) How many cards does the loop need?\n(d) By how much does the highest value of the stock in the loop fall, if the needless cards are taken out? What is the yearly saving on this amount?\n(e) Why should the cards be taken out one after another and not all at once?`,
    },
    conventions: ['Takt time = time of work in a day ÷ units needed a day.', 'Time in the works = units in process ÷ output a day.', 'Cards = (parts used in one round + margin) ÷ parts in a box, rounded up. The highest stock is all boxes full.'],
    checkpoints: [
      plainCheck('takt', 'Takt time (seconds)', seconds, 'Take the breaks off, and turn minutes into seconds.'),
      plainCheck('days', 'Days in the works now', before, 'How many days of output are in process?'),
      plainCheck('cards', 'Cards that the loop needs', cards, 'Parts used in one round, with the margin, in full boxes.'),
      rupeeCheck('money', 'Fall of the highest stock value', money, 'How many boxes fall away, and what is one box worth?', (o) => (old - (o.cards ?? 0)) * box * price),
      rupeeCheck('saving', 'Saving a year', saving, 'Take the yearly rate on the amount that is set free.', (o) => ((o.money ?? 0) * rate) / 100),
    ],
    answer: [
      { text: `**(a) Takt time**\nTime available: ${shifts} × (480 − ${pause}) = ${num(minutes)} minutes = ${num(minutes * 60)} seconds.\n${num(minutes * 60)} ÷ ${num(demand)} = **${seconds} seconds**.\nEvery ${seconds} seconds, one unit has to be ready. Slower means that customers wait, and faster means that stock piles up.` },
      { text: `**(b) Days in the works**\nNow: ${num(demand * before)} ÷ ${num(demand)} = **${before} days**.\nAfter: ${num(demand * after)} ÷ ${num(demand)} = **${after} days**.` },
      { text: `**(c) Cards**\nUsed in one round: ${perHour} × ${hours} = ${num(perHour * hours)} ${x.part}.\nWith the margin: ${num(perHour * hours)} × ${(100 + safety) / 100} = ${needText}.\n${needText} ÷ ${box} = ${shown}${Number.isInteger(exact) ? '' : ', rounded up'}: **${cards} cards**.` },
      { text: `**(d) Money set free**\nNeedless cards: ${old} − ${cards} = ${old - cards}.\n${old - cards} × ${box} × ${inr(price)} = **${inr(money)}**.\nSaving a year: ${inr(money)} × ${rate}% = **${inr(saving)}**.` },
      { text: `**(e) One card after another**\n- Stock covers late boxes, faults and breakdowns. With each card less, the next of these problems shows up, and its cause can be removed before going on.\n- If all cards were taken out at once, several problems would come together and the line would stop.` },
    ],
    guide: [
      step(1, `Takt time of ${seconds} seconds, with the breaks taken off`),
      step(0.5, 'Meaning: the pace of demand, neither slower nor faster'),
      step(1, `${before} days now and ${after} days after`),
      step(1, `Need of one round with the margin: ${needText} ${x.part}`),
      step(0.5, `${cards} cards, in full boxes`),
      step(1, `Value set free: ${inr(money)}`),
      step(1, `Saving of ${inr(saving)} a year`),
      step(1, 'Step by step: each problem shows up and is removed, and the line does not stop'),
    ],
    watch: [
      'No unit is made during breaks.',
      'The value that is set free comes once. The saving comes every year.',
      'Round the boxes up, even if the figure is only a little above a whole number.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const shifts = s.prompt.text.includes('one shift') ? 1 : 2;
  const demand = grab(s, /need ([\d,]+) /);
  const cards = cardsNeeded(grab(s, /uses ([\d,]+) an hour/), grab(s, /back full, ([\d.]+) hours/), grab(s, /margin of (\d+)%/), grab(s, /box holds (\d+)/));
  const money = (grab(s, /Today, (\d+) kanban/) - cards) * grab(s, /box holds (\d+)/) * grab(s, /cost ₹ ([\d,]+) each/);
  return agrees(s, {
    takt: taktSeconds(shifts * (480 - grab(s, /with (\d+) minutes/)), demand),
    days: daysThrough(grab(s, /are made\. ([\d,]+) are in process/), demand),
    cards,
    money,
    saving: (money * grab(s, /costs (\d+)% of its value/)) / 100,
  });
}

export const loopUnit = unitsFor('T20')(2, 'Pace, days in the works, and the cards of a loop', 'Takt time, time in the works, number of cards, money set free, and why the stock falls step by step', { build, verify });
