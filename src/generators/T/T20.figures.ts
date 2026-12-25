/** T20 figure templates: takt time, share of useful time, time through the works, cards, stock in a loop, lots moved whole or one by one, and shorter set-ups. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { cardsNeeded, daysThrough, flowTime, lotTime, smallestLot, taktSeconds } from '@/engine/operations/lean';
import type { Template } from '../api';
import { COUNT, PERCENT, count, err, figureTemplate, grab, pickFirm, sum } from '../C/costing.shared';
import { TENTHS, plain, twoMarks, whole } from './T11.shared';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
const GOODS = ['kettles', 'school bags', 'desk lamps', 'steel bottles', 'door locks', 'toy trains', 'umbrellas', 'table fans'] as const;
const PART = ['', '', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'] as const;
const grouped = (v: number) => v.toLocaleString('en-IN', { maximumFractionDigits: 1 });
const PARTS = ['handles', 'hinges', 'buckles', 'switches', 'springs', 'lids'] as const;

const takt = figureTemplate({
  id: 'T20.takt-time',
  conceptId: 'c4',
  difficulty: 'easy',
  format: { ...TENTHS, text: (v: number) => `${toDecimals(v, 1)} seconds` },
  build(rng) {
    const [shifts, hours, pause] = [rng.int(1, 3), rng.pick([8, 9]), rng.pick([30, 40, 45, 60])];
    const minutes = shifts * (hours * 60 - pause);
    const seconds = rng.pick([24, 30, 36, 40, 45, 48, 50, 54, 60, 72, 75, 90]);
    const demand = (minutes * 60) / seconds;
    if (!whole(demand)) return null;
    return {
      text: `${pickFirm(rng)} runs ${shifts === 1 ? 'one shift' : `${shifts} shifts`} of ${hours} hours a day, each with ${pause} minutes of breaks. Customers need ${count(demand)} ${rng.pick(GOODS)} a day. What is the **takt time**?`,
      conventions: ['Takt time = time of work in a day ÷ units needed a day.'],
      hints: ['How many seconds of work does a day have?'],
      working: [
        { title: 'Time available', text: `${shifts} × (${hours * 60} − ${pause}) = ${count(minutes)} minutes = ${count(minutes * 60)} seconds` },
        { title: 'Takt time', text: `${count(minutes * 60)} ÷ ${count(demand)} = ${plain(seconds)} seconds` },
      ],
      explanation: `One unit has to be ready every ${plain(seconds)} seconds. Working faster would build up stock, and working more slowly would leave customers waiting.`,
      answer: taktSeconds(minutes, demand),
      errors: [
        err((shifts * hours * 3600) / demand, 'Left out the breaks.', 'Nothing is made in the breaks. Only the time of work counts.', true),
        err(shifts > 1 ? seconds / shifts : (3600 * hours - pause * 120) / demand, shifts > 1 ? 'Counted one shift only.' : 'Took the breaks off twice.', shifts > 1 ? `The day has ${shifts} shifts, and all of them work for the demand of the day.` : `Each shift has ${pause} minutes of breaks in all.`),
        err(((shifts * hours * 60 - pause * shifts * 2) * 60) / demand, 'Took the breaks off twice.', `Each shift has ${pause} minutes of breaks in all.`),
        err(((shifts * hours * 60 + pause * shifts) * 60) / demand, 'Added the breaks.', 'They shorten the time for work.'),
      ],
    };
  },
  check: (q) => {
    const s = q.prompt.text ?? '';
    const shifts = s.includes('one shift') ? 1 : grab(q, /runs (\d) shifts/);
    return (shifts * (grab(q, /of (\d+) hours a day/) * 3600 - grab(q, /with (\d+) minutes/) * 60)) / grab(q, /need ([\d,]+) /);
  },
});

const STEPS = [
  ['Cut the sheet', 'Bend the edges', 'Paint'],
  ['Sew the seams', 'Fit the zip', 'Pack'],
  ['Drill the holes', 'Fit the motor', 'Screw on the lid'],
  ['Mix the dough', 'Bake', 'Fill'],
] as const;
const useful = figureTemplate({
  id: 'T20.share-of-useful-time',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const names = rng.pick(STEPS);
    const work = [rng.int(3, 12), rng.int(4, 15), rng.int(2, 9)] as [number, number, number];
    const total = rng.pick([125, 200, 250, 400]);
    const [carry, check] = [rng.int(4, 20), rng.int(3, 15)];
    const lot = rng.int(20, total === 125 ? 30 : 80);
    const idle = [total - sum(work) - carry - check - lot, carry, lot, check] as [number, number, number, number];
    const good = sum(work);
    const share = (100 * good) / total;
    if (!whole(share * 100) || idle[0] < 15) return null;
    return {
      text: `${pickFirm(rng)} has followed one unit through the works. The table shows each step in minutes. What percentage of the whole time **adds value** for the customer?`,
      tables: [table(['Step', 'Minutes'], [['Wait in the store', String(idle[0])], [names[0], String(work[0])], ['Carry to the next hall', String(idle[1])], [names[1], String(work[1])], ['Wait for the rest of the lot', String(idle[2])], [names[2], String(work[2])], ['Check', String(idle[3])]])],
      hints: ['Which steps change the product in a way that the customer pays for?'],
      working: [
        { title: 'Useful time', text: `${work.join(' + ')} = ${good} minutes` },
        { title: 'Whole time', text: `${good} + ${idle.join(' + ')} = ${total} minutes` },
        { title: 'Share', text: `${good} ÷ ${total} = ${plain(share)}%` },
      ],
      explanation: `Only ${good} of ${total} minutes change the product: ${plain(share)}%. Waiting, carrying and checking add no value, even if a part of them cannot be avoided yet.`,
      answer: share,
      errors: [
        err((100 * (good + idle[3])) / total, 'Counted the check as value.', 'A check finds faults, but it does not change the product.', true),
        err((100 * good) / (total - good), 'Divided by the useless time.', 'The share is taken of the whole time.'),
        err((100 * (good + idle[1] + idle[3])) / total, 'Counted all steps in which somebody is busy.', 'Being busy is not the same as adding value. Carrying and checking do not change the product.'),
        err((100 * Math.max(...work)) / total, 'Counted the longest useful step only.', 'All three steps that change the product add value.'),
        err((100 * (work[0] + work[1])) / total, 'Left out the last useful step.', `“${names[2]}” changes the product as well.`),
      ],
    };
  },
  check: (q) => {
    const all = rows(q);
    const useless = sum(all.filter((r) => /^(Wait|Carry|Check)/.test(r[0] ?? '')).map((r) => num(r[1])));
    const total = sum(all.map((r) => num(r[1])));
    return 100 - (100 * useless) / total;
  },
});

const through = figureTemplate({
  id: 'T20.days-in-the-works',
  conceptId: 'c4',
  difficulty: 'medium',
  format: { ...TENTHS, text: (v: number) => `${toDecimals(v, 1)} days` },
  build(rng) {
    const perDay = rng.step(80, 400, 20);
    const [before, after] = [rng.int(6, 15), rng.int(2, 5)];
    const [n1, n2] = [perDay * before, perDay * after];
    const rise = rng.pick([20, 25, 50]);
    const faster = (perDay * (100 + rise)) / 100;
    if (!whole(faster) || !whole((n2 / faster) * 10)) return null;
    const answer = daysThrough(n2, faster);
    return {
      text: `On average, ${count(n1)} ${rng.pick(GOODS)} are in process at ${pickFirm(rng)}, and ${count(perDay)} are finished a day. A lean team brings the units in process down to ${count(n2)}. At the same time, output rises by ${rise}%. How many days does a unit then spend in the works **on average**?`,
      conventions: ['Time in the works = units in process ÷ output a day.'],
      hints: ['Work out the new output of a day first.'],
      working: [
        { title: 'New output', text: `${count(perDay)} + ${rise}% = ${count(faster)} a day` },
        { title: 'Time in the works', text: `${count(n2)} ÷ ${count(faster)} = ${plain(answer)} days` },
        { title: 'Before', text: `${count(n1)} ÷ ${count(perDay)} = ${before} days` },
      ],
      explanation: `The time falls from ${before} to ${plain(answer)} days. A customer who orders today gets the goods sooner, and forecasts have to reach less far ahead.`,
      answer,
      errors: [
        err(after, 'Used the old output.', `Output rises to ${count(faster)} a day.`, true),
        err(n1 / faster, 'Used the old number of units in process.', `The team has brought it down to ${count(n2)}.`),
        err((n2 / perDay) * (1 + rise / 100), 'Let the time grow with the output.', 'A higher output works off the same units in fewer days.'),
        err((n1 - n2) / faster, 'Took the units that have gone.', `What counts are the ${count(n2)} units that are still in process.`),
        err(after * (1 - rise / 100), `Took ${rise}% off the time.`, `Dividing by ${plain(1 + rise / 100)} is not the same as taking ${rise}% off.`),
      ],
    };
  },
  check: (q) => (100 * grab(q, /down to ([\d,]+)/)) / (grab(q, /and ([\d,]+) are finished/) * (100 + grab(q, /rises by (\d+)%/))),
});

const mostStock = figureTemplate({
  id: 'T20.most-stock-in-a-loop',
  conceptId: 'c5',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [cards, box, out] = [rng.int(6, 16), rng.step(20, 80, 5), rng.int(1, 3)];
    const perHour = rng.step(30, 120, 10);
    const now = cards - out;
    return {
      text: `A loop at ${pickFirm(rng)} runs with ${cards} kanban cards. Each full box holds ${box} ${rng.pick(PARTS)} and carries one card, and no box is filled without a card. The next station uses ${perHour} an hour. Now ${out === 1 ? 'one card is' : `${out} cards are`} taken out. How many parts can lie in the loop **at most**?`,
      hints: ['How many full boxes can there be?'],
      working: [
        { title: 'Cards left', text: `${cards} − ${out} = ${now}` },
        { title: 'Most parts', text: `${now} × ${box} = ${count(now * box)}` },
      ],
      explanation: `Without a card, no box may be filled. So the ${now} cards allow ${count(now * box)} parts at most. The number of cards is the brake on the stock.`,
      answer: now * box,
      errors: [
        err(cards * box, 'Counted the cards that were taken out.', `Only ${now} cards are left in the loop.`, true),
        err(now * perHour, 'Multiplied by the use of an hour.', `A card stands for a box, and a box holds ${box} parts.`),
        err((now - 1) * box, 'Left out one box as always empty.', 'All boxes may be full at the same time, for example when the next station stands still.'),
        err((cards + out) * box, 'Added the cards.', 'Cards taken out lower the stock.'),
        err(out * box, 'Found how much less there can be.', 'The question asks for what can still lie in the loop.'),
      ],
    };
  },
  check: (q) => {
    const s = q.prompt.text ?? '';
    const out = s.includes('one card is') ? 1 : grab(q, /Now (\d) cards/);
    return grab(q, /with (\d+) kanban/) * grab(q, /box holds (\d+)/) - out * grab(q, /box holds (\d+)/);
  },
});

const cards = figureTemplate({
  id: 'T20.number-of-cards',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [perHour, box] = [rng.step(60, 300, 10), rng.pick([20, 25, 30, 40, 50])];
    const [make, wait] = [rng.pick([0.5, 1, 1.5, 2]), rng.pick([0.5, 1, 1.5, 2])];
    const safety = rng.pick([10, 15, 20, 25]);
    const need = perHour * (make + wait);
    const exact = (need * (100 + safety)) / 100 / box;
    const answer = cardsNeeded(perHour, make + wait, safety, box);
    if (whole(exact) || answer < 6 || answer > 45) return null;
    const up = (x: number) => Math.ceil(x - 1e-9);
    return {
      text: `A station of ${pickFirm(rng)} uses ${perHour} ${rng.pick(PARTS)} an hour. After a card comes back, filling a box takes ${plain(make)} ${make === 1 ? 'hour' : 'hours'}, and waiting and moving take ${plain(wait)} ${wait === 1 ? 'hour' : 'hours'} more. A box holds ${box} parts. A safety margin of ${safety}% is added to the parts needed. How many **kanban cards** does the loop need?`,
      conventions: ['Cards = (parts used in one round of a card + margin) ÷ parts in a box, rounded up.'],
      hints: ['How many parts are used up in one round of a card?'],
      working: [
        { title: 'One round', text: `${plain(make)} + ${plain(wait)} = ${plain(make + wait)} ${make + wait === 1 ? 'hour' : 'hours'}, in which ${perHour} × ${plain(make + wait)} = ${count(need)} parts are used` },
        { title: 'With the margin', text: `${count(need)} × ${plain(1 + safety / 100)} = ${grouped((need * (100 + safety)) / 100)} parts` },
        { title: 'Cards', text: `${grouped((need * (100 + safety)) / 100)} ÷ ${box} = ${plain(exact)}, so ${answer} cards` },
      ],
      explanation: `The boxes have to last for one round of a card, with ${safety}% to spare. ${answer - 1} boxes would not be quite enough, so ${answer} cards go into the loop.`,
      answer,
      errors: [
        err(up(need / box), 'Left out the safety margin.', `${safety}% more parts are wanted, in case a box comes late.`, true),
        err(answer - 1, 'Rounded down.', 'Then the parts would not last for a full round with the margin.'),
        err(up((perHour * make * (100 + safety)) / 100 / box), 'Left out waiting and moving.', 'The station goes on using parts during this time too.'),
        err(answer + 1, 'Added one more card to be safe.', 'The margin is for safety already. Each needless card is needless stock.'),
        err(up((perHour * (make + 2 * wait) * (100 + safety)) / 100 / box), 'Counted waiting and moving twice.', `One round takes ${plain(make)} + ${plain(wait)} = ${plain(make + wait)} ${make + wait === 1 ? 'hour' : 'hours'} in all.`),
        err(up((perHour * (2 * make + wait) * (100 + safety)) / 100 / box), 'Counted the filling twice.', `One round takes ${plain(make)} + ${plain(wait)} = ${plain(make + wait)} ${make + wait === 1 ? 'hour' : 'hours'} in all.`),
        err(up(exact * (1 + safety / 100)), 'Added the margin twice.', `It is ${safety}% of the parts needed, once.`),
      ],
    };
  },
  check: (q) => {
    const parts = grab(q, /uses ([\d,]+) /) * (grab(q, /box takes ([\d.]+)/) + grab(q, /moving take ([\d.]+)/)) * (1 + grab(q, /margin of (\d+)%/) / 100);
    const box = grab(q, /A box holds (\d+)/);
    let n = 0;
    while (n * box < parts - 1e-6) n++;
    return n;
  },
});

const oneByOne = figureTemplate({
  id: 'T20.lots-or-one-by-one',
  conceptId: 'c6',
  difficulty: 'complex',
  format: { ...COUNT, text: (v: number) => `${count(v)} minutes` },
  build(rng) {
    const [units, steps, minutes] = [rng.step(20, 80, 5), rng.int(3, 6), rng.int(1, 4)];
    const [lot, flow] = [lotTime(units, steps, minutes), flowTime(units, steps, minutes)];
    return {
      text: `An order for ${units} ${rng.pick(GOODS)} passes ${steps} stations at ${pickFirm(rng)}. Each station takes ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} for a unit and has one worker. Today, the whole lot moves on only when its last unit is ready. In future, each unit moves on at once. How many **minutes earlier** will the order be complete?`,
      conventions: ['Moving takes no time. No other order is in the way.'],
      hints: ['One by one, the first unit passes all stations. How long after it does the last one come?'],
      working: [
        { title: 'As a whole lot', text: `${steps} stations × ${units} × ${minutes} = ${count(lot)} minutes` },
        { title: 'One by one', text: `First unit: ${steps} × ${minutes} = ${steps * minutes} minutes. The other ${units - 1} follow at ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} each: ${steps * minutes} + ${count((units - 1) * minutes)} = ${count(flow)} minutes` },
        { title: 'Earlier by', text: `${count(lot)} − ${count(flow)} = ${count(lot - flow)} minutes` },
      ],
      explanation: `The work is the same, but the waiting for the rest of the lot has gone. The order is ready after ${count(flow)} minutes and not after ${count(lot)}. A fault made at the first station would also be noticed much sooner at the next one.`,
      answer: lot - flow,
      errors: [
        err(lot - units * minutes, 'Forgot the way of the first unit.', `Before the last station can work steadily, the first unit has to pass the ${steps - 1} stations before it.`, true),
        err(flow, 'Found the new time.', 'The question asks by how much it is shorter than the old one.'),
        err(lot - steps * minutes, 'Looked at the first unit only.', `The order is complete when the last of ${units} units is ready.`),
        err(lot - (units + steps) * minutes, 'Counted one unit too many.', `After the first unit, ${units - 1} others follow.`),
        err(lot / 2, 'Guessed that one-piece flow halves the time.', 'The gain depends on the number of units and stations.'),
      ],
    };
  },
  check: (q) => {
    const [units, steps, m] = [grab(q, /order for (\d+)/), grab(q, /passes (\d+) stations/), grab(q, /station takes (\d+)/)];
    // Each of the steps after the first starts (units − 1) units earlier.
    return (steps - 1) * (units - 1) * m;
  },
});

const timesAMonth = figureTemplate({
  id: 'T20.how-often-each-kind',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const kinds = rng.int(3, 8);
    const old = rng.int(1, 3);
    const setupOld = rng.pick([60, 90, 120, 150, 180, 240]);
    const cut = rng.pick([3, 4, 5, 6]);
    const setupNew = setupOld / cut;
    const run = rng.step(140, 180, 5);
    const free = (kinds * old * setupOld) / 60;
    if (!whole(setupNew) || !whole(free)) return null;
    const answer = old * cut;
    return {
      text: `A press of ${pickFirm(rng)} has ${run + free} hours a month. It needs ${run} of them to make ${kinds} kinds of ${rng.pick(PARTS)}. The rest can be used for set-ups, one before each lot. A set-up took ${setupOld} minutes. With new clamps, it takes ${setupNew} minutes. How often a month can **each kind** now be made?`,
      hints: ['How many hours are free for set-ups?', 'How many set-ups fit into them, and among how many kinds are they shared?'],
      working: [
        { title: 'Free for set-ups', text: `${run + free} − ${run} = ${free} hours = ${count(free * 60)} minutes` },
        { title: 'Set-ups', text: `${count(free * 60)} ÷ ${setupNew} = ${count((free * 60) / setupNew)}` },
        { title: 'For each kind', text: `${count((free * 60) / setupNew)} ÷ ${kinds} = ${answer}` },
      ],
      explanation: `Each kind can be made ${answer} times a month and not only ${old === 1 ? 'once' : old === 2 ? 'twice' : 'three times'}. So the lots, and the stock from them, fall to one ${PART[cut]}.`,
      answer,
      errors: [
        err(old, 'Used the old time for a set-up.', `It now takes ${setupNew} minutes.`),
        err((free * 60) / setupNew, 'Found the set-ups of all kinds together.', `They are shared among ${kinds} kinds.`, true),
        err(Math.floor(((run + free) * 60) / setupNew / kinds), 'Used all hours for set-ups.', `The press needs ${run} hours to make the parts.`),
        err(answer - 1, 'Took one set-up off for the first lot.', 'Each lot needs a set-up before it, the first one too.'),
        err(old + cut, 'Added where the number is multiplied.', `A set-up takes one ${PART[cut]} of the time, so ${cut} times as many fit in.`),
        err(answer + old, 'Added the old set-ups to the new ones.', 'The new clamps take the place of the old way.'),
      ],
    };
  },
  check: (q) => ((grab(q, /has ([\d,]+) hours a month/) - grab(q, /needs (\d+) of them/)) * 60) / grab(q, /it takes (\d+) minutes/) / grab(q, /make (\d+) kinds/),
});

const lessStock = figureTemplate({
  id: 'T20.less-stock-by-quick-changes',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [demand, kinds] = [rng.step(6000, 24_000, 1000), rng.int(3, 6)];
    const times = rng.int(1, 3);
    const setupOld = rng.pick([2, 3, 4, 5]);
    const free = kinds * times * setupOld;
    const cut = rng.pick([2, 4, 5, 8]);
    const setupNew = (setupOld * 60) / cut;
    const [before, after] = [smallestLot(demand, kinds, free, setupOld), smallestLot(demand, kinds, free, setupNew / 60)];
    const fall = (kinds * (before - after)) / 2;
    if (!whole(before / 2) || !whole(after / 2) || !whole(setupNew) || free > 60) return null;
    return {
      text: `${pickFirm(rng)} makes ${kinds} kinds of ${rng.pick(PARTS)} on one press, ${count(demand)} of each a month. ${free} hours a month are free for set-ups, and all of them are used. A set-up takes ${setupOld} hours. After a training, it takes ${setupNew} minutes, and the free hours are used for smaller lots. By how many parts does the **average stock of all kinds together** fall?`,
      conventions: ['All lots of a kind are equal. Average stock of a kind = half a lot.'],
      hints: ['How many lots of each kind fit into the free hours, before and after?'],
      working: [
        { title: 'Lots before', text: `${free} ÷ ${setupOld} ÷ ${kinds} = ${times} of each kind, with ${count(demand)} ÷ ${times} = ${count(before)} parts` },
        { title: 'Lots after', text: `${free} × 60 ÷ ${setupNew} ÷ ${kinds} = ${times * cut} of each kind, with ${count(demand)} ÷ ${times * cut} = ${count(after)} parts` },
        { title: 'Average stock', text: `(${count(before)} − ${count(after)}) ÷ 2 × ${kinds} kinds = ${count(fall)}` },
      ],
      explanation: `The press is used for as many hours as before, but each lot is one ${PART[cut]} of the old one. The average stock falls from ${count((kinds * before) / 2)} to ${count((kinds * after) / 2)} parts, by ${count(fall)}.`,
      answer: fall,
      errors: [
        err(fall / kinds, 'Looked at one kind only.', `The stock of all ${kinds} kinds is wanted.`, true),
        err(kinds * (before - after), 'Took the whole lot as average stock.', 'A lot is used up bit by bit. On average, half of it is there.'),
        err((kinds * after) / 2, 'Found the stock that is left.', 'The question asks by how much it falls.'),
        err((kinds * before) / 2, 'Found the stock before the training.', 'Some stock is left also after it.'),
        err(((kinds * before) / 2) * (1 - 1 / (cut * times)), 'Compared with a single lot a month.', `Before the training, each kind was made ${['', 'once', 'twice', 'three times'][times]} a month.`),
      ],
    };
  },
  check: (q) => {
    const [kinds, demand, free, old, now] = [grab(q, /makes (\d+) kinds/), grab(q, /press, ([\d,]+) of each/), grab(q, /\. (\d+) hours a month/), grab(q, /set-up takes (\d+) hours/), grab(q, /it takes (\d+) minutes/) / 60];
    // Average stock of all kinds = kinds × (demand ÷ lots of a kind) ÷ 2.
    const stock = (setup: number) => (kinds * kinds * demand * setup) / free / 2;
    return Math.round((stock(old) - stock(now)) * 1000) / 1000;
  },
});

export const figureTemplates: Template[] = [takt, useful, through, mostStock, cards, oneByOne, timesAMonth, lessStock].map((t) => twoMarks(t));
