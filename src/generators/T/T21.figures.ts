/**
 * T21 figure templates: labour productivity, index numbers, all inputs together, value added, lost time and performance,
 * and machine time against hand time. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { indexOf, pieceTime, riseNeeded, sources, totalIndex } from '@/engine/operations/productivity';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum, type OptionFormat } from '../C/costing.shared';
import { DEC1, DEC2, PCT1 } from './T27.shared';
import { at, cap, column, short, twoMarks, wholeNumber } from './T28.shared';
import { near, pickMaker } from './T21.shared';

const PIECES: OptionFormat = { dp: 0, text: (n) => count(n), roundingNote: 'Figures in the options are rounded to the nearest whole number.' };
type Q = Parameters<typeof amounts>[0];
const cell = (q: Q, row: number, col: number) => column(q, col)[row] ?? NaN;
/** Per cents of the question as shares, in order. */
const shares = (q: Q) => percents(q).map((p) => p / 100);

// ---------------------------------------------------------------- c2: one input

const labour = figureTemplate({
  id: 'T21.output-for-a-labour-hour',
  conceptId: 'c2',
  difficulty: 'easy',
  format: DEC2,
  build(rng) {
    const m = pickMaker(rng);
    const workers = rng.int(6, 40);
    const days = rng.int(20, 26);
    const day = rng.int(7, 9);
    const hours = workers * days * day;
    const output = Math.round((hours * rng.int(40, 260)) / 1000) * 10;
    const answer = output / hours;
    if (Math.abs(answer - 1) < 0.1) return null;
    return {
      text: `${m.firm} has ${workers} workers. In a month of ${days} working days with ${day} hours each, it makes ${count(output)} ${m.many}. What is the output for each labour hour?`,
      hints: ['How many labour hours were worked in the month?'],
      working: [
        { title: 'Labour hours', text: `${workers} × ${days} × ${day} = ${count(hours)}` },
        { title: 'Productivity', text: `${count(output)} ÷ ${count(hours)} = ${toDecimals(answer, 2)} ${m.many} an hour` },
      ],
      explanation: `The ${workers} workers worked ${count(hours)} hours and made ${count(output)} ${m.many}. This is ${toDecimals(answer, 2)} for each hour.`,
      answer,
      errors: [
        err(output / (workers * days), 'Gave the output for a day of one worker.', `Each day has ${day} hours.`, true),
        err(hours / output, 'Divided the hours by the output.', `This gives the hours for one ${m.one}.`),
        err(output / (days * day), 'Forgot that several people work at the same time.', `Each hour of the month counts ${workers} times.`),
        err(output / (workers * (days + 5) * day), 'Counted days on which nobody worked.', `The month has ${days} working days.`),
      ],
    };
  },
  check: (q) => grab(q, /makes ([\d,]+) /) / (grab(q, /has (\d+) workers/) * grab(q, /of (\d+) working days/) * grab(q, /with (\d+) hours/)),
});

const needed = figureTemplate({
  id: 'T21.rise-that-pays-for-higher-wages',
  conceptId: 'c2',
  difficulty: 'complex',
  format: PCT1,
  build(rng) {
    const m = pickMaker(rng);
    const pay = rng.int(8, 25);
    const cost = rng.int(2, pay - 4);
    const wage = 20 * rng.int(5, 15);
    const pace = rng.int(2, 12);
    const answer = 100 * riseNeeded(pay / 100, cost / 100);
    return {
      text: `A worker of ${m.firm} earns ${rupees(wage)} an hour and makes ${pace} ${m.many} in this time. Pay will rise by ${pay}%. The labour cost of a ${m.one} may rise by no more than ${cost}%. By how many per cent must labour productivity rise at least?`,
      conventions: ['Workers are paid by the hour.'],
      hints: ['What may a piece cost in labour, and how many must then come out of an hour?'],
      working: [
        { title: 'Pay for an hour', text: `100% → ${100 + pay}%` },
        { title: `Labour cost of a ${m.one}`, text: `100% → at most ${100 + cost}%` },
        { title: 'Output for an hour', text: `${100 + pay} ÷ ${100 + cost} = ${toDecimals((100 + pay) / (100 + cost), 4)}, a rise of ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Labour cost of a piece = pay for an hour ÷ output for an hour. So output must rise to ${100 + pay} ÷ ${100 + cost} of today’s, which is ${toDecimals(answer, 1)}% more.`,
      answer,
      errors: [
        err(pay - cost, 'Took one rate from the other.', 'The rates belong to a quotient. Divide 1 + the first by 1 + the second.', true),
        err(pay, 'Held the labour cost of a piece at its old level.', `It may rise by ${cost}%.`),
        err(100 * ((1 + pay / 100) * (1 + cost / 100) - 1), 'Multiplied the two rises.', 'A higher cost of a piece lowers the rise that is needed.'),
        err(100 * (1 - (100 + cost) / (100 + pay)), 'Related the change to the new output.', 'A rise is measured against the old output.'),
        err(cost, 'Gave the rise that is allowed for the cost.', 'The question asks for the output of an hour.'),
      ],
    };
  },
  check: (q) => {
    const [pay = NaN, cost = NaN] = shares(q);
    const [wage = NaN] = amounts(q);
    const pace = grab(q, /makes (\d+) /);
    // Pieces that an hour must give at the highest labour cost allowed.
    return 100 * ((wage * (1 + pay)) / ((wage / pace) * (1 + cost)) / pace - 1);
  },
});

// ---------------------------------------------------------------- c1: output and input both move

const bothMove = computedTextTemplate({
  id: 'T21.output-and-hours-both-change',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const m = pickMaker(rng);
    const [a, b] = [rng.int(-20, 40), rng.int(-25, 30)];
    if (Math.abs(a) < 5 || Math.abs(b) < 5 || a === b) return null;
    const exact = 100 * ((100 + a) / (100 + b) - 1);
    const say = (x: number) => (Math.abs(x) < 0.05 ? 'It does not change' : `It ${x > 0 ? 'rises' : 'falls'} by ${toDecimals(Math.abs(x), 1)}%`);
    // Not exactly half way between two printed values.
    if (Math.abs((Math.abs(10 * exact) % 1) - 0.5) < 1e-6) return null;
    if (Math.abs(exact) < 2 || Math.abs(exact - (a - b)) < 0.3) return null;
    const words = (x: number, what: string) => `${what} ${x > 0 ? 'rises' : 'falls'} by ${Math.abs(x)}%`;
    return {
      text: `At ${m.firm}, ${words(a, 'the output')} within a year. In the same time, ${words(b, 'the number of labour hours')}. What happens to labour productivity?`,
      conventions: ['Rates are rounded to one decimal place.'],
      hints: ['Start with an output of 100 and with 100 hours.'],
      working: [
        { title: 'Now', text: `output ${100 + a}, hours ${100 + b}` },
        { title: 'Productivity', text: `${100 + a} ÷ ${100 + b} = ${toDecimals((100 + a) / (100 + b), 4)}, compared with 1 before` },
      ],
      explanation: `Productivity is output ÷ hours, so ${100 + a} is divided by ${100 + b}. ${say(exact)}.`,
      correct: say(exact),
      errors: [
        err(say(a - b), 'Took one rate from the other.', 'Output is divided by hours, and so are the two rates of change.', true),
        err(say(100 * ((100 + b) / (100 + a) - 1)), 'Divided the hours by the output.', 'This is the change of the hours for one piece.'),
        err(say(a), 'Looked at the output only.', 'The hours have changed as well.'),
        err(say(-exact), 'Turned the direction round.', `${100 + a} for ${100 + b} hours is ${exact > 0 ? 'more' : 'less'} than 1 for each hour.`),
      ],
    };
  },
  check: (q) => {
    const r = [...q.prompt.text.matchAll(/(rises|falls) by (\d+)%/g)].map((m) => (m[1] === 'rises' ? 1 : -1) * Number(m[2]));
    const x = ((100 + (r[0] ?? NaN)) / (100 + (r[1] ?? NaN)) - 1) * 100;
    return `It ${x > 0 ? 'rises' : 'falls'} by ${toDecimals(Math.abs(x), 1)}%`;
  },
});

// ---------------------------------------------------------------- c3: index numbers

const index = figureTemplate({
  id: 'T21.index-against-the-base-year',
  conceptId: 'c3',
  difficulty: 'easy',
  format: DEC1,
  build(rng) {
    const m = pickMaker(rng);
    const [h0, h1] = [rng.step(2000, 9000, 100), rng.step(2000, 9000, 100)];
    const pace = rng.int(10, 40) / 10;
    const o0 = 10 * Math.round((h0 * pace) / 10);
    const o1 = 10 * Math.round((h1 * pace * rng.int(85, 130)) / 1000);
    const answer = indexOf({ output: o1, hours: h1 }, { output: o0, hours: h0 });
    if (Math.abs(answer - 100) < 3 || Math.abs(h1 / h0 - 1) < 0.05 || h1 > 1.6 * h0 || h1 < 0.65 * h0) return null;
    return {
      text: `Find the index of labour productivity of ${m.firm} for this year, with the base year = 100.`,
      tables: [table(['Item', 'Base year', 'This year'], [[`${cap(m.many)} made`, count(o0), count(o1)], ['Labour hours', count(h0), count(h1)]])],
      hints: ['Work out the output for an hour in both years.'],
      working: [
        { title: 'Base year', text: `${count(o0)} ÷ ${count(h0)} = ${toDecimals(o0 / h0, 4)}` },
        { title: 'This year', text: `${count(o1)} ÷ ${count(h1)} = ${toDecimals(o1 / h1, 4)}` },
        { title: 'Index', text: `100 × ${toDecimals(o1 / h1, 4)} ÷ ${toDecimals(o0 / h0, 4)} = ${toDecimals(answer, 1)}` },
      ],
      explanation: `Each hour gives ${toDecimals(Math.abs(answer - 100), 1)}% ${answer > 100 ? 'more' : 'less'} than in the base year, so the index is ${toDecimals(answer, 1)}.`,
      answer,
      errors: [
        err((100 * o1) / o0, 'Compared the output only.', 'The number of hours has changed too.', true),
        err(10_000 / answer, 'Divided the base year by this year.', 'The year that is judged stands above the line.'),
        err((100 * h1) / h0, 'Compared the hours only.', 'An index of productivity needs output and hours.'),
        err(((100 * o1) / o0) * (h1 / h0), 'Multiplied by the change in hours.', 'More hours lower the output for each hour.'),
      ],
    };
  },
  check: (q) => 100 * ((cell(q, 0, 2) * cell(q, 1, 1)) / (cell(q, 1, 2) * cell(q, 0, 1))),
});

const constantPrices = figureTemplate({
  id: 'T21.index-without-the-rise-in-prices',
  conceptId: 'c3',
  difficulty: 'medium',
  format: DEC1,
  build(rng) {
    const m = pickMaker(rng);
    const price = rng.int(4, 18);
    const [h0, h1] = [rng.step(3000, 9000, 100), rng.step(3000, 9000, 100)];
    const s0 = 1000 * rng.int(900, 4000);
    const s1 = 1000 * Math.round((s0 * (h1 / h0) * rng.int(92, 135)) / 100_000);
    const answer = (100 * (s1 / (1 + price / 100) / h1)) / (s0 / h0);
    if (Math.abs(answer - 100) < 2 || h1 > 1.3 * h0 || h1 < 0.75 * h0 || Math.abs(h1 / h0 - 1) < 0.04) return null;
    return {
      text: `The table shows the output of ${m.firm}, valued at the selling prices of each year. All selling prices have risen by ${price}% since the base year. Find the index of labour productivity for this year at the prices of the base year (base year = 100).`,
      tables: [table(['Item', 'Base year', 'This year'], [['Value of output', rupees(s0), rupees(s1)], ['Labour hours', count(h0), count(h1)]])],
      hints: ['What would this year’s output be worth at the old prices?'],
      working: [
        { title: 'Output at base prices', text: `${rupees(s1)} ÷ ${toDecimals(1 + price / 100, 2)} = ${rupees(Math.round(s1 / (1 + price / 100)))}` },
        { title: 'For an hour', text: `this year ₹ ${toDecimals(s1 / (1 + price / 100) / h1, 2)}, base year ₹ ${toDecimals(s0 / h0, 2)}` },
        { title: 'Index', text: `100 × ${toDecimals(s1 / (1 + price / 100) / h1, 2)} ÷ ${toDecimals(s0 / h0, 2)} = ${toDecimals(answer, 1)}` },
      ],
      explanation: `At equal prices, an hour gives ${toDecimals(Math.abs(answer - 100), 1)}% ${answer > 100 ? 'more' : 'less'} than in the base year. The rise in prices is no gain in productivity.`,
      answer,
      errors: [
        err(answer * (1 + price / 100), 'Left the rise in prices in the figure.', 'Dearer goods are not more goods.', true),
        err((100 * s1) / (1 + price / 100) / s0, 'Forgot the change in hours.', 'Productivity relates the output to the hours.'),
        err(answer * (1 + price / 100) - price, 'Took the rise in prices off the index.', 'The value must be divided by 1 + the rise.'),
        err(answer * (1 + price / 100) ** 2, 'Multiplied by the rise in prices.', 'To get back to old prices, divide.'),
        err(10_000 / answer, 'Divided the base year by this year.', 'The year that is judged stands above the line.'),
      ],
    };
  },
  check: (q) => {
    const p = shares(q)[0] ?? NaN;
    return (100 * cell(q, 0, 2) * cell(q, 1, 1)) / (cell(q, 0, 1) * (1 + p) * cell(q, 1, 2));
  },
});

const split = figureTemplate({
  id: 'T21.output-due-to-higher-productivity',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PIECES,
  build(rng) {
    const m = pickMaker(rng);
    const pace = rng.int(2, 9);
    const h0 = rng.step(1000, 5000, 100);
    const h1 = h0 + rng.step(300, 1600, 100);
    const extra = rng.int(4, 30) / 100;
    const o1 = 10 * Math.round((h1 * pace * (1 + extra)) / 10);
    const o0 = pace * h0;
    const s = sources({ output: o1, hours: h1 }, { output: o0, hours: h0 });
    if (Math.abs(s.fromHours - s.fromProductivity) < 0.1 * s.fromProductivity) return null;
    return {
      text: `Last year, ${m.firm} made ${count(o0)} ${m.many} in ${count(h0)} labour hours. This year it made ${count(o1)} in ${count(h1)} hours. How many of the additional ${m.many} are due to higher productivity?`,
      conventions: ['The additional hours are counted at the productivity of last year. The rest of the additional output is due to higher productivity.'],
      hints: ['What would this year’s hours have given at last year’s productivity?'],
      working: [
        { title: 'Last year', text: `${count(o0)} ÷ ${count(h0)} = ${pace} an hour` },
        { title: 'This year’s hours at this rate', text: `${count(h1)} × ${pace} = ${count(h1 * pace)}` },
        { title: 'Due to productivity', text: `${count(o1)} − ${count(h1 * pace)} = ${count(s.fromProductivity)}` },
      ],
      explanation: `Of the ${count(o1 - o0)} additional ${m.many}, ${count(s.fromHours)} come from more hours and ${count(s.fromProductivity)} from more output in each hour.`,
      answer: s.fromProductivity,
      errors: [
        err(o1 - o0, 'Gave the whole additional output.', `${count(h1 - h0)} more hours were worked. They explain a part of it.`, true),
        err(s.fromHours, 'Gave the part that comes from more hours.', 'The question asks for the other part.'),
        err((o1 / h1 - pace) * h0, 'Used last year’s hours.', 'By the convention, the gain in each hour counts for all hours of this year.'),
        err((o1 / h1 - pace) * (h1 - h0), 'Counted the gain only in the additional hours.', 'Each hour of this year gives more than before.'),
      ],
    };
  },
  check: (q) => {
    const [o0, h0] = [grab(q, /made ([\d,]+) [a-z]+ in/), grab(q, /in ([\d,]+) labour hours/)];
    const [o1, h1] = [grab(q, /This year it made ([\d,]+)/), grab(q, /This year it made [\d,]+ in ([\d,]+)/)];
    return (o1 / h1 - o0 / h0) * h1;
  },
});

// ---------------------------------------------------------------- c4: all inputs, value added

const allInputs = figureTemplate({
  id: 'T21.productivity-of-all-inputs',
  conceptId: 'c4',
  difficulty: 'medium',
  format: DEC2,
  build(rng) {
    const m = pickMaker(rng);
    const lab = 5000 * rng.int(20, 80);
    const mat = 5000 * rng.int(30, 120);
    const energy = 5000 * rng.int(4, 20);
    const capital = 5000 * rng.int(10, 40);
    const all = lab + mat + energy + capital;
    const price = 10 * rng.int(8, 60);
    const units = Math.round((all * rng.int(105, 160)) / 100 / price / 10) * 10;
    const answer = (units * price) / all;
    return {
      text: `In a month, ${m.firm} makes ${count(units)} ${m.many} that sell for ${rupees(price)} each. It uses the inputs in the table. What is the productivity of all inputs together?`,
      tables: [table(['Input', 'Cost of the month'], [['Labour', rupees(lab)], ['Material', rupees(mat)], ['Energy', rupees(energy)], ['Machines and buildings', rupees(capital)]])],
      conventions: ['Value the output at the selling price.'],
      hints: ['Add up the inputs in rupees first.'],
      working: [
        { title: 'Output', text: `${count(units)} × ${rupees(price)} = ${rupees(units * price)}` },
        { title: 'Inputs', text: `${[lab, mat, energy, capital].map(rupees).join(' + ')} = ${rupees(all)}` },
        { title: 'Productivity', text: `${rupees(units * price)} ÷ ${rupees(all)} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `Each rupee of input gives an output worth ₹ ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err((units * price) / (all - capital), 'Left out machines and buildings.', 'Capital is an input like the others.', true),
        err(all / (units * price), 'Divided the inputs by the output.', 'Output stands above the line.'),
        err((units * price) / (lab + mat), 'Took labour and material only.', 'All four inputs belong below the line.'),
        err((units * price - mat) / all, 'Took the material off the output.', 'This would be a kind of value added. The question asks for the whole output.'),
        err((units * price) / (all + mat), 'Counted the material twice.', 'Each input is counted once.'),
      ],
    };
  },
  check: (q) => (grab(q, /makes ([\d,]+) /) * (amounts(q)[0] ?? NaN)) / sum(column(q, 1)),
});

const valueAdded = figureTemplate({
  id: 'T21.value-added-for-a-rupee-of-wages',
  conceptId: 'c4',
  difficulty: 'medium',
  format: DEC2,
  build(rng) {
    const m = pickMaker(rng);
    const wages = 10_000 * rng.int(8, 40);
    const ratio = rng.int(130, 320) / 100;
    const services = 10_000 * rng.int(4, 20);
    const material = 10_000 * rng.int(15, 90);
    const overhead = 10_000 * rng.int(3, 12);
    const sales = 10_000 * Math.round((wages * ratio + services + material) / 10_000);
    const answer = (sales - material - services) / wages;
    return {
      text: `${m.firm} sells its output of a month for ${rupees(sales)}. It paid ${rupees(material)} for material and ${rupees(services)} for electricity, transport and other services bought from outside. Wages were ${rupees(wages)}, and rent and depreciation ${rupees(overhead)}. What is the value added for each rupee of wages?`,
      conventions: ['Value added = output − what is bought from others in the month: material and services. Here, rent and depreciation are not taken off.'],
      hints: ['What part of the sales value has the firm itself created?'],
      working: [
        { title: 'Value added', text: `${rupees(sales)} − ${rupees(material)} − ${rupees(services)} = ${rupees(sales - material - services)}` },
        { title: 'For a rupee of wages', text: `${rupees(sales - material - services)} ÷ ${rupees(wages)} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The firm adds ${rupees(sales - material - services)} to what it buys. This is ₹ ${toDecimals(answer, 2)} for each rupee of wages.`,
      answer,
      errors: [
        err((sales - material) / wages, 'Took off the material only.', 'Electricity, transport and other services are bought from others too.', true),
        err((sales - material - services - wages) / wages, 'Took off the wages as well.', 'Wages are paid out of the value added.'),
        err(sales / wages, 'Used the whole sales value.', 'A part of it was made by the suppliers.'),
        err((sales - material - services) / (wages + overhead), 'Divided by wages, rent and depreciation.', 'The question asks for each rupee of wages.'),
        err((sales - material - services - overhead) / wages, 'Took off rent and depreciation.', 'By the convention, they are not taken off.'),
      ],
    };
  },
  check: (q) => {
    const [sales = NaN, material = NaN, services = NaN, wages = NaN] = amounts(q);
    return (sales - material - services) / wages;
  },
});

const NAMES = ['Labour', 'Material', 'Energy', 'Machines and buildings'] as const;
const weakest = computedTextTemplate({
  id: 'T21.which-productivity-fell-most',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const m = pickMaker(rng);
    for (let k = 0; k < 60; k++) {
      const out = 10_000 * rng.int(60, 150);
      const growth = rng.int(5, 25);
      const out1 = near((out * (100 + growth)) / 100, 0);
      const base = [rng.int(20, 35), rng.int(35, 60), rng.int(4, 10), rng.int(8, 18)].map((p) => 1000 * Math.round((out * p) / 100_000));
      const now = base.map((b) => 1000 * Math.round((b * (100 + rng.int(-8, 45))) / 100_000));
      const change = base.map((b, i) => 100 * ((out1 / at(now, i)) / (out / b) - 1));
      const order = [0, 1, 2, 3].sort((a, b) => at(change, a) - at(change, b));
      const [w, next] = order as [number, number];
      const most = [0, 1, 2, 3].reduce((a, i) => (at(now, i) - at(base, i) > at(now, a) - at(base, a) ? i : a), 0);
      if (at(change, w) > -4 || at(change, next) - at(change, w) < 3 || (most === w && rng.next() < 0.6) || at(change, order[3] as number) < 2) continue;
      const say = (i: number) => `That of ${at2(i)}`;
      return {
        text: `The table shows output and inputs of ${m.firm} in two years. The productivity of which input has fallen most, in per cent?`,
        tables: [table(['Item', 'Last year', 'This year'], [['Value of output', rupees(out), rupees(out1)], ...NAMES.map((n, i) => [n, rupees(at(base, i)), rupees(at(now, i))])])],
        conventions: ['All values are at the prices of last year.'],
        hints: ['Compare the growth of each input with the growth of the output.'],
        working: NAMES.map((n, i) => ({ title: n, text: `${toDecimals(out / at(base, i), 2)} → ${toDecimals(out1 / at(now, i), 2)}, a change of ${signed(at(change, i))}` })),
        explanation: `Output rose by ${growth}%. ${NAMES[w as 0]} rose by ${signed(100 * (at(now, w) / at(base, w) - 1)).replace('+', '')}, more than any other. So its productivity fell most, by ${toDecimals(Math.abs(at(change, w)), 1)}%.`,
        correct: say(w),
        errors: [0, 1, 2, 3].filter((i) => i !== w).map((i) =>
          most === w && i === next
            ? err(say(i), 'Did not compare all four ratios.', `Its productivity changed by ${signed(at(change, i))}, that of ${at2(w)} by ${signed(at(change, w))}.`, true)
            : i === most
            ? err(say(i), 'Took the largest rise in rupees.', `Its productivity changed by ${signed(at(change, i))}. A large input can rise by many rupees and still rise little in per cent.`, true)
            : err(say(i), 'Did not compare all four ratios.', `Its productivity changed by ${signed(at(change, i))}, that of ${at2(w)} by ${signed(at(change, w))}.`),
        ),
      };
    }
    return null;
  },
  check: (q) => {
    const [a, b] = [column(q, 1), column(q, 2)];
    const rise = [1, 2, 3, 4].map((i) => (b[i] ?? NaN) / (a[i] ?? NaN));
    return `That of ${at2(rise.indexOf(Math.max(...rise)))}`;
  },
});
function at2(i: number): string {
  return (NAMES[i as 0] as string).toLowerCase();
}
function signed(x: number): string {
  return `${x < 0 ? '−' : '+'}${toDecimals(Math.abs(x), 1)}%`;
}

const total = figureTemplate({
  id: 'T21.index-of-total-productivity',
  conceptId: 'c4',
  difficulty: 'complex',
  format: DEC1,
  build(rng) {
    const m = pickMaker(rng);
    const price = 10 * rng.int(20, 60);
    const wage = 10 * rng.int(8, 20);
    const kilo = 5 * rng.int(6, 24);
    const o0 = 100 * rng.int(20, 60);
    const h0 = 50 * Math.round((o0 * price * rng.int(20, 35)) / 100 / wage / 50);
    const k0 = 50 * Math.round((o0 * price * rng.int(30, 50)) / 100 / kilo / 50);
    const grow = (x: number, low: number, high: number) => 10 * Math.round((x * rng.int(low, high)) / 1000);
    const [o1, h1, k1] = [grow(o0, 105, 130), grow(h0, 92, 118), grow(k0, 98, 130)];
    const [in0, in1] = [h0 * wage + k0 * kilo, h1 * wage + k1 * kilo];
    const answer = totalIndex({ outputs: [o1], inputs: [h1, k1] }, { outputs: [o0], inputs: [h0, k0] }, { outputs: [price], inputs: [wage, kilo] });
    if (Math.abs(answer - 100) < 1.5) return null;
    const lab = 100 * ((o1 / h1) / (o0 / h0));
    const mat = 100 * ((o1 / k1) / (o0 / k0));
    if (Math.abs(lab - mat) < 4) return null;
    return {
      text: `Find the index of total productivity of ${m.firm} for this year, with labour and material as the inputs. Value output and inputs of both years at the prices of the base year (base year = 100).`,
      tables: [table(['Item', 'Price in the base year', 'Base year', 'This year'], [
        [`${cap(m.many)} made`, rupees(price), count(o0), count(o1)],
        ['Labour hours', rupees(wage), count(h0), count(h1)],
        ['Kilograms of material', rupees(kilo), count(k0), count(k1)],
      ])],
      hints: ['Add up labour and material in rupees for each year.'],
      working: [
        { title: 'Inputs', text: `base year ${count(h0)} × ${rupees(wage)} + ${count(k0)} × ${rupees(kilo)} = ${rupees(in0)}, this year ${rupees(in1)}` },
        { title: 'Output', text: `base year ${rupees(o0 * price)}, this year ${rupees(o1 * price)}` },
        { title: 'Productivity', text: `${toDecimals((o0 * price) / in0, 4)} and ${toDecimals((o1 * price) / in1, 4)}` },
        { title: 'Index', text: `100 × ${toDecimals((o1 * price) / in1, 4)} ÷ ${toDecimals((o0 * price) / in0, 4)} = ${toDecimals(answer, 1)}` },
      ],
      explanation: `Output changed to ${toDecimals((100 * o1) / o0, 1)}% and all inputs to ${toDecimals((100 * in1) / in0, 1)}% of the base year. The index of total productivity is ${toDecimals(answer, 1)}.`,
      answer,
      errors: [
        err(lab, 'Worked out the index for labour alone.', 'Material is an input too.', true),
        err(mat, 'Worked out the index for material alone.', 'Labour is an input too.'),
        err((100 * o1) / o0, 'Compared the output only.', 'The inputs have changed as well.'),
        err(10_000 / answer, 'Divided the base year by this year.', 'The year that is judged stands above the line.'),
        err(((100 * o1) / o0) * (in1 / in0), 'Multiplied by the change in inputs.', 'More input lowers productivity.'),
      ],
    };
  },
  check: (q) => {
    const [p, a, b] = [column(q, 1), column(q, 2), column(q, 3)];
    const inputs = (x: number[]) => (x[1] ?? NaN) * (p[1] ?? NaN) + (x[2] ?? NaN) * (p[2] ?? NaN);
    return (100 * ((b[0] ?? NaN) / (a[0] ?? NaN)) * inputs(a)) / inputs(b);
  },
});

// ---------------------------------------------------------------- c5: people and their hours

const performance = figureTemplate({
  id: 'T21.performance-of-a-worker',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PCT1,
  build(rng) {
    const m = pickMaker(rng);
    const each = rng.pick([6, 8, 10, 12, 15, 20, 24, 30]);
    const day = rng.pick([7, 8, 9]);
    const other = rng.pick([1, 1.5, 2]);
    const made = Math.round(((day - other) * 60 * rng.int(80, 135)) / 100 / each);
    const answer = (100 * made * each) / (60 * (day - other));
    if (Math.abs(answer - 100) < 2 || made < 5) return null;
    return {
      text: `At ${m.firm}, the standard time for a ${m.one} is ${each} minutes. A worker was present for ${day} hours, of which ${short(other)} ${other === 1 ? 'hour was' : 'hours were'} spent on work without a standard, and made ${made} ${m.many} in the rest of the time. What was the performance of the worker in this time?`,
      hints: ['How many standard minutes are in the work that was done?'],
      working: [
        { title: 'Work done', text: `${made} × ${each} = ${count(made * each)} standard minutes` },
        { title: 'Time for it', text: `(${day} − ${short(other)}) × 60 = ${count(60 * (day - other))} minutes` },
        { title: 'Performance', text: `${count(made * each)} ÷ ${count(60 * (day - other))} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `The worker did the work of ${count(made * each)} standard minutes in ${count(60 * (day - other))} minutes. This is ${toDecimals(answer, 1)}% of the standard.`,
      answer,
      errors: [
        err((100 * made * each) / (60 * day), 'Counted the time spent on other work.', `The ${m.many} were made in ${short(day - other)} hours only.`, true),
        err(1_000_000 / (100 * answer), 'Divided the time worked by the standard time.', 'A worker who needs less than the standard time has more than 100%.'),
        err((100 * made * each) / (60 * (day - other)) - 100, 'Gave only the difference from 100%.', 'Performance is the whole rate.'),
        err((100 * made * each) / (60 * (day - 2 * other)), 'Took the other work off twice.', `${short(day)} − ${short(other)} = ${short(day - other)} hours.`),
      ],
    };
  },
  check: (q) => (100 * grab(q, /made (\d+) /) * grab(q, /is (\d+) minutes/)) / (60 * (grab(q, /present for (\d+)/) - grab(q, /of which ([\d.]+)/))),
});

const paid = figureTemplate({
  id: 'T21.use-of-paid-or-worked-hours',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PCT1,
  build(rng) {
    const m = pickMaker(rng);
    const workers = rng.int(10, 40);
    const days = rng.int(22, 26);
    const all = workers * days * 8;
    const absent = rng.int(Math.ceil(workers * 0.6), workers * 2);
    const idle = 2 * rng.int(Math.ceil(all * 0.01), Math.floor(all * 0.05));
    const worked = all - 8 * absent - idle;
    const each = rng.pick([0.5, 1, 1.5, 2, 2.5, 4, 5]);
    const made = Math.round((worked * rng.int(78, 118)) / 100 / each);
    const std = made * each;
    const useOfWorked = rng.bool();
    const answer = (100 * std) / (useOfWorked ? worked : all);
    const other = (100 * std) / (useOfWorked ? all : worked);
    return {
      text: `${m.firm} employs ${workers} workers for ${days} days of 8 hours in a month. ${absent} working days were lost by absence, and the workers present stood idle for ${count(idle)} hours in all. They made ${count(made)} ${m.many}. The standard time for one is ${short(each)} ${each === 1 ? 'hour' : 'hours'}. Express the standard hours of the work done as a percentage of ${useOfWorked ? 'the hours **really worked**' : 'all hours for which workers were **employed**'}.`,
      hints: [useOfWorked ? 'Take off the hours of absence and the idle hours.' : 'All hours count here, whether they were used or not.'],
      working: [
        { title: 'Standard hours of the work done', text: `${count(made)} × ${short(each)} = ${count(std)}` },
        { title: 'All hours', text: `${workers} × ${days} × 8 = ${count(all)}` },
        ...(useOfWorked ? [{ title: 'Really worked', text: `${count(all)} − ${absent} × 8 − ${count(idle)} = ${count(worked)}` }] : []),
        { title: 'Rate', text: `${count(std)} ÷ ${count(useOfWorked ? worked : all)} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: useOfWorked
        ? `In the hours really worked, the workers reached ${toDecimals(answer, 1)}% of the standard. For all hours employed, the rate is only ${toDecimals(other, 1)}%, because of absence and idle time.`
        : `Only ${toDecimals(answer, 1)}% of all hours employed became standard output. In the hours really worked the rate was ${toDecimals(other, 1)}%. The rest was lost by absence and idle time.`,
      answer,
      errors: [
        err(other, useOfWorked ? 'Divided by all hours employed.' : 'Divided by the hours really worked.', useOfWorked ? 'Absence and idle time are not worked hours.' : 'Here, lost hours stay in the lower figure.', true),
        err((100 * std) / (all - 8 * absent), 'Took off the absence only.', useOfWorked ? 'Idle hours were not worked either.' : 'Nothing is taken off for this rate.'),
        err((100 * std) / (all - idle), 'Took off the idle hours only.', useOfWorked ? 'In the days of absence nobody worked either.' : 'Nothing is taken off for this rate.'),
        err((100 * worked) / all, 'Compared the worked hours with all hours.', 'This says nothing about the output.'),
        err((100 * std) / (all - absent - idle), 'Took days for hours.', 'A day of absence costs 8 hours.'),
      ],
    };
  },
  check: (q) => {
    const all = grab(q, /employs (\d+)/) * grab(q, /for (\d+) days/) * 8;
    const lost = grab(q, /(\d+) working days were lost/) * 8 + grab(q, /idle for ([\d,]+)/);
    return (100 * (grab(q, /They made ([\d,]+)/) * grab(q, /for one is ([\d.]+)/))) / (/really worked/.test(q.prompt.text) ? all - lost : all);
  },
});

const threeRates = figureTemplate({
  id: 'T21.three-rates-in-one',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PCT1,
  build(rng) {
    const m = pickMaker(rng);
    const [a, b] = [rng.int(4, 15), rng.int(5, 20)];
    const p = rng.int(80, 115);
    if (p === 100) return null;
    const answer = ((100 - a) * (100 - b) * p) / 10_000;
    return {
      text: `At ${m.firm}, workers are absent for ${a}% of the hours for which they are paid. When present, they wait for material and tools for ${b}% of the time. While they work, their performance is ${p}% of the standard. What percentage of the standard output of all paid hours is reached?`,
      hints: ['Start with 100 paid hours. How many of them are left for work?'],
      working: [
        { title: 'Present', text: `${100 - a} of 100 paid hours` },
        { title: 'At work', text: `${100 - a} × ${100 - b}% = ${short(((100 - a) * (100 - b)) / 100)} hours` },
        { title: 'Standard hours of output', text: `${short(((100 - a) * (100 - b)) / 100)} × ${p}% = ${toDecimals(answer, 1)}` },
      ],
      explanation: `The three rates follow each other, so they are multiplied: ${100 - a}% × ${100 - b}% × ${p}% = ${toDecimals(answer, 1)}%.`,
      answer,
      errors: [
        err(p - a - b, 'Took both losses off the performance.', `The waiting is ${b}% of the time present, not of all paid hours. The performance counts only while people work.`, true),
        err(((100 - a - b) * p) / 100, 'Added absence and waiting.', `The waiting is ${b}% of the time present, not of all paid hours.`),
        err(((100 - b) * p) / 100, 'Left out the absence.', 'Hours of absence are paid as well.'),
        err(((100 - a) * p) / 100, 'Left out the waiting.', 'No output is made while people wait.'),
        err(((100 - a) * (100 - b)) / 100, 'Left out the performance.', `While they work, people reach ${p}% of the standard.`),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, p = NaN] = shares(q);
    return 100 * (1 - a) * (1 - b) * p;
  },
});

// ---------------------------------------------------------------- c6: machine time and hand time

interface Cycle {
  machine: number;
  hand: number;
  days: number;
  day: number;
}
const minutes = (c: Cycle) => 60 * c.days * c.day;

const fasterMachine = figureTemplate({
  id: 'T21.output-with-a-faster-machine',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PIECES,
  build(rng) {
    const m = pickMaker(rng);
    for (let k = 0; k < 200; k++) {
      const c: Cycle = { machine: rng.int(6, 36), hand: rng.int(3, 18), days: rng.int(20, 26), day: rng.pick([7, 8]) };
      const fast = rng.pick([10, 20, 25, 50, 60]);
      const [now, then] = [pieceTime(c.machine, c.hand), pieceTime(c.machine, c.hand, { machine: 1 + fast / 100 })];
      const [before, answer] = [minutes(c) / now, minutes(c) / then];
      if (!wholeNumber(then) || !wholeNumber(before) || !wholeNumber(answer)) continue;
      return {
        text: `For a ${m.one}, a machine runs for ${c.machine} minutes, and then its operator works for ${c.hand} minutes while it stands still. The works is open for ${c.days} days of ${c.day} hours in a month. The machine is replaced by one that does ${fast}% more work in the same time. How many ${m.many} can then be made in a month?`,
        hints: ['Only the time of the machine gets shorter. Divide it, do not take a per cent off.'],
        working: [
          { title: 'New machine time', text: `${c.machine} ÷ ${toDecimals(1 + fast / 100, 2)} = ${short(c.machine / (1 + fast / 100))} minutes` },
          { title: `Time for a ${m.one}`, text: `${short(c.machine / (1 + fast / 100))} + ${c.hand} = ${short(then)} minutes` },
          { title: 'Output', text: `${count(minutes(c))} ÷ ${short(then)} = ${count(answer)}` },
        ],
        explanation: `The output rises from ${count(before)} to ${count(answer)}, which is ${toDecimals(100 * (answer / before - 1), 1)}%. The operator’s ${c.hand} minutes stay as they are, so the whole gains less than the machine.`,
        answer: Math.round(answer),
        errors: [
          err(Math.round(before * (1 + fast / 100)), 'Raised the whole output by the gain of the machine.', `The operator’s ${c.hand} minutes do not get shorter.`, true),
          err(Math.round(minutes(c) / (c.machine * (1 - fast / 100) + c.hand)), `Cut the machine time by ${fast}%.`, `${fast}% more work in the same time means dividing the time by ${toDecimals(1 + fast / 100, 2)}.`),
          err(Math.round(before), 'Gave the output of the old machine.', 'The new one is faster.'),
          err(Math.round(minutes(c) / (c.machine * (1 + fast / 100) + c.hand)), 'Made the machine time longer.', 'A faster machine needs less time.'),
        ],
      };
    }
    return null;
  },
  check: (q) => {
    const f = 1 + (shares(q)[0] ?? NaN);
    return Math.round((grab(q, /open for (\d+) days/) * grab(q, /days of (\d+) hours/) * 60) / (grab(q, /runs for (\d+)/) / f + grab(q, /works for (\d+)/)));
  },
});

const slowerHand = figureTemplate({
  id: 'T21.output-with-a-slower-operator',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PIECES,
  build(rng) {
    const m = pickMaker(rng);
    for (let k = 0; k < 300; k++) {
      const c: Cycle = { machine: rng.int(6, 36), hand: rng.int(4, 20), days: rng.int(20, 26), day: rng.pick([7, 8]) };
      const down = rng.pick([20, 25, 40, 50]);
      const plant = rng.pick([75, 80, 90]);
      const slow = pieceTime(c.machine, c.hand, { hand: 1 - down / 100 });
      const [before, answer] = [(minutes(c) * plant) / 100 / (c.machine + c.hand), (minutes(c) * plant) / 100 / slow];
      if (!wholeNumber(slow) || !wholeNumber(answer) || !wholeNumber(before)) continue;
      const wrong = (minutes(c) * plant) / 100 / (c.machine + c.hand * (1 + down / 100));
      if (Math.round(wrong) - answer < 3) continue;
      return {
        text: `For a ${m.one}, a machine runs for ${c.machine} minutes, and then its operator works for ${c.hand} minutes while it stands still. The works is open for ${c.days} days of ${c.day} hours in a month, of which ${plant}% can be used. A new operator does ${down}% less work in the same time than the old one. How many ${m.many} can be made in a month now?`,
        hints: [`How long does somebody need who does ${100 - down}% of the work in the same time?`],
        working: [
          { title: 'New hand time', text: `${c.hand} ÷ ${toDecimals(1 - down / 100, 2)} = ${short(c.hand / (1 - down / 100))} minutes` },
          { title: `Time for a ${m.one}`, text: `${c.machine} + ${short(c.hand / (1 - down / 100))} = ${short(slow)} minutes` },
          { title: 'Usable time', text: `${count(minutes(c))} × ${plant}% = ${count((minutes(c) * plant) / 100)} minutes` },
          { title: 'Output', text: `${count((minutes(c) * plant) / 100)} ÷ ${short(slow)} = ${count(answer)}` },
        ],
        explanation: `Somebody who does ${100 - down}% of the work in the same time needs 1 ÷ ${toDecimals(1 - down / 100, 2)} = ${toDecimals(1 / (1 - down / 100), 2)} times as long. The output falls from ${count(before)} to ${count(answer)}.`,
        answer: Math.round(answer),
        errors: [
          err(Math.round(wrong), `Made the hand time ${down}% longer.`, `${down}% less work in the same time means dividing the time by ${toDecimals(1 - down / 100, 2)}.`, true),
          err(Math.round(before * (1 - down / 100)), 'Cut the whole output by the loss of the operator.', 'The machine works as fast as before.'),
          err(Math.round((answer * 100) / plant), 'Counted all hours of the works as usable.', `Only ${plant}% of them can be used.`),
          err(Math.round(before), 'Gave the output with the old operator.', 'The new one needs more time.'),
        ],
      };
    }
    return null;
  },
  check: (q) => {
    const [plant = NaN, down = NaN] = shares(q);
    const hand = grab(q, /works for (\d+)/) / (1 - down);
    return Math.round((grab(q, /open for (\d+) days/) * grab(q, /days of (\d+) hours/) * 60 * plant) / (grab(q, /runs for (\d+)/) + hand));
  },
});

export const figureTemplates: Template[] = [
  labour, needed, bothMove, index, constantPrices, split, allInputs, valueAdded, weakest, total, performance, paid, threeRates, fasterMachine, slowerHand,
].map((t) => twoMarks(t as Template));
