/**
 * T29 figure templates: the service level that pays, stock for a lead time, insurance and capital spares, rotable parts
 * and dead stock. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { chanceOfAtLeast, levelThatPays, sparesWithMachine, stockForLevel } from '@/engine/operations/spares';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, readNumber, rupees, sum, type OptionFormat } from '../C/costing.shared';
import { pickShop, DEC1, PCT1, RUPEE } from './T27.shared';
import { at, column, short, twoMarks, wholeNumber } from './T28.shared';
import { CHANCE, LIVES, UNSOLD, lifeTable, need, needTable, pickHeavy, pickPart } from './T29.shared';

const WHOLE_PCT: OptionFormat = { dp: 0, text: (n) => `${n}%`, roundingNote: 'Rates in the options are rounded to the nearest whole per cent.' };
const pct = (p: number) => `${short(100 * p, 1)}%`;
const parts = (n: number, many: string, one: string) => (n === 0 ? 'None' : n === 1 ? `1 ${one}` : `${n} ${many}`);
type Q = Parameters<typeof amounts>[0];
/** Printed table of chances: at most n are needed. */
const readNeed = (q: Q) => ({ n: column(q, 0), p: column(q, 1) });

// ---------------------------------------------------------------- c3: the service level that pays

const level = figureTemplate({
  id: 'T29.service-level-that-pays',
  conceptId: 'c3',
  difficulty: 'easy',
  format: WHOLE_PCT,
  build(rng) {
    const x = pickPart(rng);
    const share = rng.pick([60, 70, 75, 80, 85, 90, 94, 95, 96]);
    const total = rng.step(1000, 10000, 500);
    const few = (total * share) / 100;
    const many = total - few;
    if (!wholeNumber(few)) return null;
    return {
      text: `If a ${x.one} for ${x.on} is missing, the firm loses ${rupees(few)}. If one is left over at the end of the period, it loses ${rupees(many)}. Up to which chance of having enough does it pay to hold more ${x.many}?`,
      conventions: ['Service level that pays = loss for one too few ÷ (loss for one too few + loss for one too many).'],
      hints: ['Which of the two losses speaks for a larger stock?'],
      working: [
        { title: 'Both losses', text: `${rupees(few)} + ${rupees(many)} = ${rupees(total)}` },
        { title: 'Service level', text: `${rupees(few)} ÷ ${rupees(total)} = ${share}%` },
      ],
      explanation: `At a chance of ${share}% of having enough, one more ${x.one} saves on average as much as it costs. ${share > 50 ? 'A missing one is dearer than one left over, so the level is high.' : ''}`.trim(),
      answer: 100 * levelThatPays(few, many),
      errors: [
        err(100 - share, 'Set the loss for one too many above the line.', 'A dear shortage speaks for a high level, so its loss stands above the line.', true),
        err(100 - (100 * many) / few, 'Divided one loss by the other.', 'The base is the sum of both losses.'),
        err(50, 'Gave both losses the same weight.', `A missing one costs ${rupees(few)}, one left over ${rupees(many)}.`),
        err(100, 'Wanted never to run out.', 'That would need a stock without end.'),
      ],
    };
  },
  check: (q) => {
    const [few = NaN, many = NaN] = amounts(q);
    return 100 / (1 + many / few);
  },
});

const levelFromCosts = figureTemplate({
  id: 'T29.level-from-prices',
  conceptId: 'c3',
  difficulty: 'medium',
  format: WHOLE_PCT,
  build(rng) {
    const x = pickPart(rng);
    const draw = () => {
      const price = rng.step(400, 3000, 100);
      return { price, back: rng.step(100, price - 100, 50), hours: rng.int(2, 6), lost: rng.step(200, 1500, 100), express: rng.step(100, 900, 100) };
    };
    // Search for losses whose level is a whole per cent.
    let v = draw();
    const ratio = (w: typeof v) => 100 * levelThatPays(w.hours * w.lost + w.express, w.price - w.back);
    for (let k = 0; k < 60 && !(wholeNumber(ratio(v)) && ratio(v) >= 55 && ratio(v) <= 97); k++) v = draw();
    const { price, back, hours, lost, express } = v;
    const [few, many] = [hours * lost + express, price - back];
    const answer = ratio(v);
    if (!wholeNumber(answer) || answer < 55 || answer > 97) return null;
    return {
      text: `A ${x.one} for ${x.on} costs ${rupees(price)}. One that is left over at the end of the year is sold for ${rupees(back)}. If one is missing, a machine stands still for ${hours} hours, each worth ${rupees(lost)} of contribution, and express delivery costs ${rupees(express)} more than a normal one. Which service level pays?`,
      conventions: ['The part has to be paid for in any case when it is needed.', 'Interest and storage are left out.'],
      hints: ['Find the loss for one too many first, then the loss for one too few.'],
      working: [
        { title: 'One too many', text: `${rupees(price)} − ${rupees(back)} = ${rupees(many)}` },
        { title: 'One too few', text: `${hours} × ${rupees(lost)} + ${rupees(express)} = ${rupees(few)}` },
        { title: 'Service level', text: `${rupees(few)} ÷ (${rupees(few)} + ${rupees(many)}) = ${short(answer)}%` },
      ],
      explanation: `A missing ${x.one} costs ${rupees(few)}, one left over ${rupees(many)}. More should be held until the chance of having enough reaches ${short(answer)}%.`,
      answer,
      errors: [
        err((100 * few) / (few + price), 'Took the whole price as the loss for one left over.', `It still brings ${rupees(back)}.`, true),
        err((100 * hours * lost) / (hours * lost + many), 'Left out the express delivery.', 'It is a part of the loss when one is missing.'),
        err((100 * many) / (few + many), 'Exchanged the two losses.', 'The loss for one too few stands above the line.'),
        err((100 * lost) / (lost + many), 'Counted one hour of standstill.', `The machine stands still for ${hours} hours.`),
        err((100 * (few + price)) / (few + price + many), 'Added the price to the loss for a missing one.', 'The part must be bought in any case when it is needed.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, back = NaN, lost = NaN, express = NaN] = amounts(q);
    const few = grab(q, /still for (\d+) hours/) * lost + express;
    return (100 * few) / (few + price - back);
  },
});

const stockThatPays = computedTextTemplate({
  id: 'T29.stock-that-pays',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const x = pickPart(rng);
    const nd = need(rng);
    const share = rng.pick([80, 85, 90, 95, 96]);
    const total = rng.step(1000, 10000, 500);
    const few = (total * share) / 100;
    if (!wholeNumber(few)) return null;
    const s = stockForLevel(nd.upTo, share / 100);
    const nearest = Math.min(...nd.upTo.map((p) => Math.abs(p - share / 100)));
    const mean = Math.round(nd.mean);
    if (nearest < 0.004 || new Set([s, s - 1, s + 1, mean]).size < 4) return null;
    const say = (n: number) => parts(n, x.many, x.one);
    return {
      text: `Until the next delivery, ${short(nd.mean)} ${x.many} for ${x.on} are needed on average. A missing one costs ${rupees(few)}, one left over ${rupees(total - few)}. How many should be in stock?`,
      tables: [needTable(x.many, nd)],
      conventions: [CHANCE, 'If the level lies between two numbers, take the higher one.'],
      hints: ['First find the service level that pays. Then look for it in the table.'],
      working: [
        { title: 'Service level that pays', text: `${rupees(few)} ÷ ${rupees(total)} = ${share}%` },
        { title: 'Table', text: `${s - 1} are enough with a chance of ${pct(at(nd.upTo, s - 1))}, ${s} with a chance of ${pct(at(nd.upTo, s))}` },
      ],
      explanation: `With ${s} in stock, the chance of having enough reaches ${share}% for the first time.`,
      correct: say(s),
      errors: [
        err(say(s - 1), 'Rounded down in the table.', `With ${s - 1}, the chance of having enough is only ${pct(at(nd.upTo, s - 1))}.`, true),
        err(say(mean), 'Took the average need as the stock.', 'With this number, parts run out far too often.'),
        err(say(s + 1), 'Went one step too far.', `${s} are already enough for ${share}%.`),
      ],
    };
  },
  check: (q) => {
    const [few = NaN, many = NaN] = amounts(q);
    const t = readNeed(q);
    const i = t.p.findIndex((p) => p >= few / (few + many));
    const m = /^Until the next delivery, [\d.]+ (.+?) for the /.exec(q.prompt.text);
    return `${t.n[i]} ${m?.[1]}`;
  },
});

// ---------------------------------------------------------------- c4: stock for a lead time

const averageNeed = figureTemplate({
  id: 'T29.average-need-in-the-lead-time',
  conceptId: 'c4',
  difficulty: 'easy',
  format: DEC1,
  build(rng) {
    const x = pickPart(rng);
    const machines = rng.step(20, 120, 5);
    const life = rng.pick([5, 10, 15, 20, 25, 30]);
    const lead = rng.pick([2, 3, 4, 5, 6]) / 2;
    const answer = (machines * lead) / life;
    if (!wholeNumber(10 * answer) || answer < 1.5 || answer > 24 || Math.abs(answer - machines / life) < 0.15) return null;
    return {
      text: `One ${x.one} is fitted to each of ${machines} machines. It lasts ${life} months on average. A new delivery takes ${short(lead)} months. How many ${x.many} are needed on average while the firm waits for it?`,
      hints: ['How many are needed in one month?'],
      working: [
        { title: 'Need of a month', text: `${machines} ÷ ${life} = ${short(machines / life)}` },
        { title: 'Need in the lead time', text: `${machines} × ${short(lead)} ÷ ${life} = ${toDecimals(answer, 1)}` },
      ],
      explanation: `Each of the ${machines} machines needs a new ${x.one} every ${life} months. In ${short(lead)} months this makes ${toDecimals(answer, 1)} on average.`,
      answer,
      errors: [
        err(machines / life, 'Gave the need of one month.', `The delivery takes ${short(lead)} months.`, true),
        err((machines * 12) / life, 'Gave the need of a year.', `Only the ${short(lead)} months until the delivery count.`),
        err(machines / life / lead, 'Divided by the lead time.', 'A longer wait means that more are needed, not fewer.'),
        err((machines * (lead + 1)) / life, 'Counted one month too many.', `The delivery takes ${short(lead)} months.`),
      ],
    };
  },
  check: (q) => (grab(q, /each of (\d+) machines/) / grab(q, /lasts (\d+) months/)) * grab(q, /takes ([\d.]+) months/),
});

const buffer = computedTextTemplate({
  id: 'T29.buffer-stock',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const x = pickPart(rng);
    const nd = need(rng);
    if (!Number.isInteger(nd.mean)) return null;
    const share = rng.pick([85, 90, 95, 98]);
    const s = stockForLevel(nd.upTo, share / 100);
    const b = s - nd.mean;
    if (at(nd.upTo, s) - share / 100 < 0.002 || share / 100 - at(nd.upTo, s - 1) < 0.002) return null;
    if (b < 2 || new Set([b, b - 1, b + 1, s]).size < 4) return null;
    const say = (n: number) => parts(n, x.many, x.one);
    return {
      text: `During the lead time, ${nd.mean} ${x.many} for ${x.on} are needed on average. The stock is to be enough in at least ${share}% of all cases. How large must the **buffer stock** be?`,
      tables: [needTable(x.many, nd)],
      conventions: [CHANCE, 'Buffer stock = largest need that the stock must cover − average need in the lead time.'],
      hints: ['Look for the first number whose chance is not below the wanted level.'],
      working: [
        { title: 'Stock in all', text: `${s - 1}: only ${pct(at(nd.upTo, s - 1))}. ${s}: ${pct(at(nd.upTo, s))}, which is enough` },
        { title: 'Buffer stock', text: `${s} − ${nd.mean} = ${b}` },
      ],
      explanation: `The firm must be able to cover a need of ${s}. The average of ${nd.mean} is planned for in any case, so the buffer is ${b}.`,
      correct: say(b),
      errors: [
        err(say(s), 'Gave the whole stock.', `${nd.mean} of the ${s} cover the average need. Only the rest is the buffer.`, true),
        err(say(b - 1), 'Rounded down in the table.', `A stock of ${s - 1} is enough in only ${pct(at(nd.upTo, s - 1))} of all cases.`),
        err(say(b + 1), 'Went one step too far.', `A stock of ${s} already reaches ${pct(at(nd.upTo, s))}.`),
      ],
    };
  },
  check: (q) => {
    const t = readNeed(q);
    const want = (percents(q)[0] ?? NaN) / 100;
    const b = (t.n[t.p.findIndex((p) => p >= want)] ?? NaN) - grab(q, /lead time, (\d+) /);
    return `${b} ${/lead time, \d+ (.+?) for the /.exec(q.prompt.text)?.[1]}`;
  },
});

const runsOut = figureTemplate({
  id: 'T29.chance-of-running-out',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PCT1,
  build(rng) {
    const x = pickPart(rng);
    const nd = need(rng);
    const from = Math.max(0, Math.floor(nd.mean) - 1);
    const s = rng.int(from + 1, Math.min(nd.upTo.length - 2, from + 5));
    const p = at(nd.upTo, s);
    const answer = 100 * (1 - p);
    return {
      text: `The firm holds ${s} ${x.many} for ${x.on}. The table shows the chances for the need until the next delivery. What is the chance that this stock is **not** enough?`,
      tables: [needTable(x.many, nd)],
      conventions: [CHANCE],
      hints: [`The stock is enough if at most ${s} are needed.`],
      working: [
        { title: 'Stock is enough', text: `at most ${s} needed: ${pct(p)}` },
        { title: 'Stock is not enough', text: `100% − ${pct(p)} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `In ${toDecimals(answer, 1)}% of all cases more than ${s} are needed. Then a machine has to wait.`,
      answer,
      errors: [
        err(100 * p, 'Gave the chance that the stock is enough.', 'The question asks for the opposite case.', true),
        err(100 * (1 - at(nd.upTo, s - 1)), 'Counted the case in which the last one is used up.', `If exactly ${s} are needed, the stock is just enough.`),
        err(100 * (1 - at(nd.upTo, s + 1)), 'Read the line below.', `The line for ${s} shows the cases in which ${s} are enough.`),
        err(100 * (p - at(nd.upTo, s - 1)), `Gave the chance that exactly ${s} are needed.`, 'In this case the stock is still enough.'),
      ],
    };
  },
  check: (q) => {
    const t = readNeed(q);
    return 100 - 100 * (t.p[t.n.indexOf(grab(q, /holds (\d+) /))] ?? NaN);
  },
});

// ---------------------------------------------------------------- c5: insurance spares

const DEAR = [
  { one: 'main shaft', of: 'the cement mill of Shila Cement' }, { one: 'rotor', of: 'the power plant of Vidyut Mills' },
  { one: 'gearbox', of: 'the winding engine of Khanij Stone' }, { one: 'steam drum', of: 'the boiler of Rangoli Textiles' },
  { one: 'control unit', of: 'the paper machine of Aksharam Papers' }, { one: 'crank shaft', of: 'the ship engine of Tarini Lines' },
] as const;

const expectedLoss = figureTemplate({
  id: 'T29.expected-loss-without-the-spare',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEE,
  build(rng) {
    const x = rng.pick(DEAR);
    const safe = rng.pick([95, 96, 97, 98, 98.5, 99, 99.2]);
    const loss = rng.step(5_000_000, 40_000_000, 2_500_000);
    const fail = Math.round(10 * (100 - safe)) / 10;
    const answer = Math.round((loss * fail) / 100);
    const price = Math.round((answer * (rng.bool() ? 1.6 : 0.55)) / 50_000) * 50_000;
    if (Math.abs(price - answer) < 0.05 * answer) return null;
    return {
      text: `The ${x.one} of ${x.of} will last as long as the machine with a chance of ${safe}%. If it breaks and no spare is there, the firm loses ${rupees(loss)}. A spare costs ${rupees(price)}. What loss is to be expected on average **without** the spare?`,
      conventions: ['At most one failure is counted. With a spare at hand, a failure is taken to cost nothing more.'],
      hints: ['What is the chance that it breaks?'],
      working: [
        { title: 'Chance of a failure', text: `100% − ${safe}% = ${short(fail)}%` },
        { title: 'Expected loss', text: `${short(fail)}% of ${rupees(loss)} = ${rupees(answer)}` },
        { title: 'Beside the price', text: `The spare costs ${rupees(price)}, which is ${price > answer ? 'more' : 'less'}` },
      ],
      explanation: `The expected loss is ${rupees(answer)}. As the spare costs ${rupees(price)}, it is ${price > answer ? 'not ' : ''}worth buying on these figures.`,
      answer,
      errors: [
        err((loss * fail) / 100 + price, 'Added the price of the spare.', 'Without the spare, its price is not paid.', true),
        err((answer * safe) / 100, 'Multiplied by the chance of no failure as well.', `The loss comes with a chance of ${short(fail)}%, and nothing else belongs to it.`),
        err(Math.abs(answer - price), 'Gave the difference between the loss and the price.', 'The question asks for the expected loss itself.'),
        err((loss * fail) / 50, 'Doubled the chance of a failure.', `100% − ${safe}% is ${short(fail)}%.`),
      ],
    };
  },
  check: (q) => Math.round(((amounts(q)[0] ?? NaN) * (100 - (percents(q)[0] ?? NaN))) / 100),
});

const insuranceGain = figureTemplate({
  id: 'T29.gain-from-an-insurance-spare',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const x = rng.pick(DEAR);
    const chance = rng.int(4, 15);
    const wait = rng.step(20, 90, 5);
    const swap = rng.int(2, 8);
    const day = rng.step(100_000, 800_000, 50_000);
    const price = rng.step(200_000, 2_000_000, 50_000);
    const scrap = Math.round((price * rng.pick([0.1, 0.2, 0.3])) / 5000) * 5000;
    const saved = (chance * (wait - swap) * day) / 100;
    const gone = ((100 - chance) * (price - scrap)) / 100;
    const answer = saved - gone;
    if (!wholeNumber(answer) || answer < 0.1 * saved) return null;
    return {
      text: `The ${x.one} of ${x.of} breaks in the life of the machine with a chance of ${chance}%. Without a spare, the works then stands still for ${wait} days, with a spare for only ${swap} days. Each day costs ${rupees(day)}. A spare costs ${rupees(price)}. If it is never used, it is sold in the end for ${rupees(scrap)}. If it is used, its price would have had to be paid in any case. How much better off is the firm on average, if it buys the spare?`,
      conventions: ['At most one failure is counted. Interest is left out.'],
      hints: ['In which case is the price of the spare wasted?'],
      working: [
        { title: 'Saved if it breaks', text: `${chance}% of (${wait} − ${swap}) × ${rupees(day)} = ${rupees(saved)}` },
        { title: 'Wasted if it does not', text: `${100 - chance}% of (${rupees(price)} − ${rupees(scrap)}) = ${rupees(gone)}` },
        { title: 'Better off by', text: `${rupees(saved)} − ${rupees(gone)} = ${rupees(answer)}` },
      ],
      explanation: `With a chance of ${chance}%, the spare saves ${wait - swap} days. Otherwise the firm loses the price less the ${rupees(scrap)} that it brings. On average it is better off by ${rupees(answer)}.`,
      answer,
      errors: [
        err((chance * wait * day) / 100 - gone, 'Forgot the days that the exchange takes.', `Even with a spare, the works stands still for ${swap} days.`, true),
        err(saved - price, 'Charged the full price in all cases.', 'If the part breaks, it must be bought anyway. If not, it still brings something.'),
        err(saved, 'Counted only what is saved.', `If the ${x.one} never breaks, the spare has been bought for nothing.`),
        err(saved - ((100 - chance) * price) / 100, 'Left out what an unused spare brings.', `It is sold for ${rupees(scrap)}.`),
        err(saved - (price - scrap), 'Took the spare as unused in all cases.', `It stays unused with a chance of ${100 - chance}% only.`),
      ],
    };
  },
  check: (q) => {
    const [day = NaN, price = NaN, scrap = NaN] = amounts(q);
    const p = (percents(q)[0] ?? NaN) / 100;
    return p * (grab(q, /still for (\d+) days/) - grab(q, /only (\d+) days/)) * day - (1 - p) * (price - scrap);
  },
});

// ---------------------------------------------------------------- c6: capital spares

const nextSpare = figureTemplate({
  id: 'T29.worth-of-one-more-spare',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEE,
  build(rng) {
    const x = pickHeavy(rng);
    const p = rng.pick(LIVES);
    const n = rng.int(1, 3);
    const loss = rng.step(200_000, 3_000_000, 100_000);
    const chance = sum(p.slice(n));
    const answer = (loss * chance) / 100;
    const nth = ['', 'first', 'second', 'third'][n] as string;
    return {
      text: `A ${x.of} is bought for its whole life, and with it a few spare ${x.many}. Each ${x.one} that is needed but missing later costs ${rupees(loss)}. What does the **${nth}** spare save on average?`,
      tables: [lifeTable(x.many, p)],
      hints: [`In which cases is the ${nth} spare used?`],
      working: [
        { title: `At least ${n} needed`, text: `${p.slice(n).map((v) => `${v}%`).join(' + ')} = ${chance}%` },
        { title: 'Saved on average', text: `${chance}% of ${rupees(loss)} = ${rupees(answer)}` },
      ],
      explanation: `The ${nth} spare is used if ${n === 1 ? 'any' : `at least ${n}`} are needed. This has a chance of ${chance}%, so the spare saves ${rupees(answer)} on average. It pays as long as its price is not higher.`,
      answer,
      errors: [
        err((loss * at(p, n)) / 100, `Counted only the case that exactly ${n} ${n === 1 ? 'is' : 'are'} needed.`, 'If more are needed, this spare is used as well.', true),
        err((loss * sum(p.slice(n + 1))) / 100, `Counted only the cases with more than ${n}.`, `If exactly ${n} ${n === 1 ? 'is' : 'are'} needed, this spare is used too.`),
        err((loss * sum(p.slice(n - 1))) / 100, 'Began one line too high.', n === 1 ? 'If none is needed, this spare lies unused.' : `If only ${n - 1} ${n - 1 === 1 ? 'is' : 'are'} needed, this spare lies unused.`),
        err((loss * p.slice(n).reduce((t, v, k) => t + v * (n + k), 0)) / 100, 'Weighed the chances with all parts needed.', 'The question is about this one spare only.'),
        err((loss * (100 - chance)) / 100, 'Took the cases in which the spare is not used.', 'It saves something only when it is used.'),
      ],
    };
  },
  check: (q) => {
    const n = ['first', 'second', 'third'].findIndex((w) => q.prompt.text.includes(`**${w}**`)) + 1;
    return (amounts(q)[0] ?? NaN) * chanceOfAtLeast(column(q, 1).map((v) => v / 100), n);
  },
});

const howMany = computedTextTemplate({
  id: 'T29.spares-to-buy-with-the-machine',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const x = pickHeavy(rng);
    const p = rng.pick(LIVES);
    const chances = p.map((v) => v / 100);
    const loss = rng.step(200_000, 3_000_000, 100_000);
    const want = rng.pick([0, 1, 1, 2, 2, 3, 4]);
    const tail = (n: number) => sum(p.slice(n));
    // A price clearly between what this spare saves and what the next one saves.
    const [high, low] = [want === 0 ? 1.7 * tail(1) : tail(want), tail(want + 1)];
    const price = 1000 * Math.round((loss * (low + (high - low) * (0.3 + 0.4 * rng.next()))) / 100_000);
    const n = sparesWithMachine(chances, price, loss);
    if (n !== want || price < 5000) return null;
    const say = (k: number) => parts(k, x.many, x.one);
    const saves = (k: number) => rupees((loss * tail(k)) / 100);
    const most = Math.max(...p.map((_, k) => k).filter((k) => at(p, k) >= 5));
    const others = [0, 1, 2, 3, 4].filter((k) => k !== n).sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || (a === most ? -1 : 1));
    const three = others.slice(0, 3);
    const why = (k: number) =>
      k > n
        ? err(say(k), k === n + 1 ? 'Bought one more than pays.' : 'Bought for the rare cases.', `Number ${k} saves only ${saves(k)} on average, less than its price of ${rupees(price)}.`)
        : err(say(k), k === 0 ? 'Took it that no spare pays.' : 'Stopped too early.', `Number ${k + 1} saves ${saves(k + 1)} on average, more than its price of ${rupees(price)}.`);
    return {
      text: `With a new ${x.of}, spare ${x.many} can be bought for ${rupees(price)} each. Later they are no longer made, and each one that is needed but missing costs ${rupees(loss)}. How many spares should be bought with it?`,
      tables: [lifeTable(x.many, p)],
      conventions: [UNSOLD, 'Interest is left out.'],
      hints: ['Judge the first spare, then the second, and so on: chance that it is used × loss without it.'],
      working: [1, 2, 3, 4].map((k) => ({ title: `Spare ${k}`, text: `used with a chance of ${tail(k)}%, saves ${saves(k)}: ${(loss * tail(k)) / 100 >= price ? 'pays' : 'does not pay'}` })),
      explanation: `${n === 0 ? 'Even the first spare' : n === 4 ? 'Each of the four spares' : `Up to number ${n}, each spare`} saves ${n === 0 ? 'less than its price' : 'more than its price'} of ${rupees(price)}. ${n === 0 ? 'So none is bought.' : n === 4 ? 'More than four are never needed.' : `Number ${n + 1} does not.`}`,
      correct: say(n),
      errors: three.map((k, i) => (i === 0 ? { ...why(k), key: true } : why(k))),
    };
  },
  check: (q) => {
    const [price = NaN, loss = NaN] = amounts(q);
    // Expected cost of each number, all cases weighed.
    const p = column(q, 1).map((v) => v / 100);
    const cost = p.map((_, n) => n * price + sum(p.map((v, k) => v * Math.max(0, k - n) * loss)));
    const n = cost.indexOf(Math.min(...cost));
    const many = /spare (.+?) can be bought/.exec(q.prompt.text)?.[1] ?? '';
    return parts(n, many, many.replace(/s$/, ''));
  },
});

// ---------------------------------------------------------------- c7: rotable spares

const inWorkshop = figureTemplate({
  id: 'T29.units-in-the-workshop',
  conceptId: 'c7',
  difficulty: 'medium',
  format: DEC1,
  build(rng) {
    const s = pickShop(rng);
    const machines = rng.step(40, 240, 10);
    const run = rng.pick([20, 25, 30, 40, 50]);
    const round = rng.int(2, 9);
    const answer = (machines * round) / run;
    if (!wholeNumber(10 * answer) || answer < 3 || answer > 40) return null;
    return {
      text: `Each of the ${machines} ${s.many} of a firm has a motor that is taken out every ${run} weeks on average and is overhauled. From taking it out until it is ready on the shelf again, ${round} weeks pass. How many motors are on this round trip at any time, on average?`,
      conventions: ['The exchange of a motor takes no time worth counting.'],
      hints: ['How many motors are taken out in a week?'],
      working: [
        { title: 'Taken out in a week', text: `${machines} ÷ ${run} = ${short(machines / run)}` },
        { title: 'On the round trip', text: `${short(machines / run)} × ${round} weeks = ${toDecimals(answer, 1)}` },
      ],
      explanation: `Each week ${short(machines / run)} ${machines === run ? 'motor leaves' : 'motors leave'} the machines, and each is away for ${round} weeks. So ${toDecimals(answer, 1)} are away at any time. At least so many spare motors are needed, and a few more for uneven weeks.`,
      answer,
      errors: [
        err((machines * round) / (run + round), 'Added the round trip to the time in use.', 'Another motor takes its place at once, so each machine needs one every ' + run + ' weeks.', true),
        err(machines / run, 'Gave the number for one week.', `Each motor is away for ${round} weeks.`),
        err((machines * (round - 1)) / run, 'Counted one week too few.', `Each motor is away for ${round} weeks.`),
        err((machines * (round + 1)) / run, 'Counted one week too many.', `Each motor is away for ${round} weeks.`),
      ],
    };
  },
  check: (q) => (grab(q, /of the (\d+) /) / grab(q, /every (\d+) weeks/)) * grab(q, /again, (\d+) weeks/),
});

const shorterRound = figureTemplate({
  id: 'T29.saving-by-a-shorter-round',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const s = pickShop(rng);
    const out = rng.int(2, 12);
    const long = rng.int(4, 10);
    const quick = rng.int(2, long - 1);
    const price = rng.step(20_000, 120_000, 5_000);
    const rate = rng.pick([15, 18, 20, 24]);
    const cost = 1000 * rng.int(5, 60);
    const saved = (out * (long - quick) * price * rate) / 100;
    const answer = saved - cost;
    if (!wholeNumber(answer) || answer < 0.15 * saved) return null;
    return {
      text: `A firm exchanges ${out} motors a week on its ${s.many}, and each comes back from overhaul after ${long} weeks. With one more fitter for a few hours a week, at ${rupees(cost)} a year, they would come back after ${quick} weeks. A motor costs ${rupees(price)}, and holding stock costs ${rate}% of its value in a year. How much would the firm save in a year, once it holds fewer motors?`,
      conventions: ['The number of motors held is cut by as many as are on the round trip less.'],
      hints: ['How many motors are on the round trip now, and how many would be then?'],
      working: [
        { title: 'Fewer motors', text: `${out} × ${long} − ${out} × ${quick} = ${out * (long - quick)}` },
        { title: 'Lower cost of holding', text: `${out * (long - quick)} × ${rupees(price)} × ${rate}% = ${rupees(saved)}` },
        { title: 'Saving', text: `${rupees(saved)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The shorter round frees ${out * (long - quick)} motors. This saves ${rupees(saved)} a year, of which ${rupees(cost)} goes to the fitter.`,
      answer,
      errors: [
        err(saved, 'Forgot the pay of the fitter.', `${rupees(cost)} a year is the price of the shorter round.`, true),
        err((out * long * price * rate) / 100 - cost, 'Counted all motors on the round trip.', `With ${quick} weeks, ${out * quick} motors are still on it.`),
        err((out * quick * price * rate) / 100 - cost, 'Took the motors that stay on the round trip.', `Those that are freed count: ${out} × ${long - quick} = ${out * (long - quick)}.`),
        err(((long - quick) * price * rate) / 100 - cost, 'Counted one motor a week.', `${out} motors are exchanged each week.`),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, price = NaN] = amounts(q);
    return grab(q, /exchanges (\d+) motors/) * (grab(q, /overhaul after (\d+) weeks/) - grab(q, /back after (\d+) weeks/)) * price * ((percents(q)[0] ?? NaN) / 100) - cost;
  },
});

// ---------------------------------------------------------------- c8: stock that does not move

const deadStock = figureTemplate({
  id: 'T29.yearly-cost-of-dead-stock',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEE,
  build(rng) {
    const p1 = pickPart(rng);
    const p2 = pickPart(rng);
    const p3 = pickPart(rng);
    if (new Set([p1.one, p2.one, p3.one]).size < 3) return null;
    const rate = rng.pick([12, 15, 18, 20, 25]);
    const rows = [p1, p2, p3].map((p) => ({ p, n: rng.int(4, 40), price: rng.step(200, 3000, 100) }));
    const [a, b, c] = rows as [(typeof rows)[number], (typeof rows)[number], (typeof rows)[number]];
    const live = rng.int(0, 2);
    const dead = rows.filter((_, i) => i !== live);
    const value = sum(dead.map((r) => r.n * r.price));
    const all = sum([a, b, c].map((r) => r.n * r.price));
    const kept = rows[live] as (typeof rows)[number];
    const answer = (value * rate) / 100;
    if (!wholeNumber(answer)) return null;
    return {
      text: `Three parts have not moved for four years. The ${kept.p.many} are still held on purpose for an important machine. For the other two, there is no machine left. Holding stock costs ${rate}% of its value in a year. What does it cost in a year to go on holding the parts that nobody can use?`,
      tables: [table(['Part', 'Number', 'Price of one'], rows.map((r) => [`${r.p.many.charAt(0).toUpperCase()}${r.p.many.slice(1)}`, count(r.n), rupees(r.price)]))],
      conventions: ['Value the stock at the prices in the table.'],
      hints: ['Which of the three parts should be cleared out?'],
      working: [
        { title: 'Value of the useless parts', text: `${dead.map((r) => `${r.n} × ${rupees(r.price)}`).join(' + ')} = ${rupees(value)}` },
        { title: 'Cost of a year', text: `${rate}% of ${rupees(value)} = ${rupees(answer)}` },
      ],
      explanation: `The useless parts cost ${rupees(answer)} a year for money, space and care. They should be sold or scrapped. The ${kept.p.many} stay, as their machine still needs them.`,
      answer,
      errors: [
        err((all * rate) / 100, 'Counted the part that is held on purpose.', `The ${kept.p.many} are still needed, although they do not move.`, true),
        err((kept.n * kept.price * rate) / 100, 'Took the part that is held on purpose.', 'The question asks for the two that nobody can use.'),
        err(value, 'Gave the value of the stock.', `A year costs ${rate}% of it.`),
        err(((dead[0] as typeof kept).n * (dead[0] as typeof kept).price * rate) / 100, 'Counted only one of the two.', 'Two parts have no machine any more.'),
        err(((dead[1] as typeof kept).n * (dead[1] as typeof kept).price * rate) / 100, 'Counted only one of the two parts.', 'Both have no machine any more.'),
      ],
    };
  },
  check: (q) => {
    const keep = /years\. The (.+?) are still held/.exec(q.prompt.text)?.[1] ?? '';
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return (rows.filter((r) => r[0]?.toLowerCase() !== keep).reduce((t, r) => t + readNumber(r[1]) * readNumber(r[2]), 0) * (percents(q)[0] ?? NaN)) / 100;
  },
});

export const figureTemplates: Template[] = [
  level, levelFromCosts, stockThatPays, averageNeed, buffer, runsOut, expectedLoss, insuranceGain, nextSpare, howMany, inWorkshop, shorterRound, deadStock,
].map((t) => twoMarks(t as Template));
