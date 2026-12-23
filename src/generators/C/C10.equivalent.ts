/**
 * C10 figure templates on equivalent units (c6) and the choice between FIFO and the weighted average
 * method (c7). Material is complete from the start; labour and overheads move together as one element,
 * conversion. Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import { equivalentUnits, evaluate } from '@/engine/costing/process';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, rupees, val } from './costing.shared';
import { cellNumbers, twoMarks } from './C10.shared';

const E = ['material', 'conversion'] as const;
const NO_LOSS = 'No units were lost.';
const MATERIAL_FIRST = 'All material goes in at the start of the process.';
const CONVERSION = 'Labour and overheads are at the same stage and are taken together.';
const STAGES = [20, 25, 30, 40, 60, 70, 75, 80];

/** Units with no loss: opening and closing work, material complete, conversion part done. */
function flow(rng: Rng, withOpening: boolean) {
  const opening = withOpening ? rng.step(200, 1000, 100) : 0;
  const introduced = rng.step(3000, 9000, 500);
  const closing = rng.step(400, 1200, 100);
  const [openDone, closeDone] = rng.shuffle(STAGES).slice(0, 2) as [number, number];
  return { opening, introduced, closing, completed: opening + introduced - closing, openDone, closeDone };
}
type Flow = ReturnType<typeof flow>;

const statement = (u: Flow, method: 'fifo' | 'average') =>
  equivalentUnits({
    elements: E,
    method,
    ...(u.opening > 0 ? { opening: { units: u.opening, done: { material: 100, conversion: u.openDone } } } : {}),
    introduced: u.introduced,
    completed: u.completed,
    closing: { units: u.closing, done: { material: 100, conversion: u.closeDone } },
  });

const flowRows = (u: Flow): string[][] => [
  ...(u.opening > 0 ? [['Opening work in progress', `${count(u.opening)} units, ${u.openDone}% complete`]] : []),
  ['Units introduced', `${count(u.introduced)} units`],
  ['Units completed and transferred', `${count(u.completed)} units`],
  ['Closing work in progress', `${count(u.closing)} units, ${u.closeDone}% complete`],
];
const FLOW_HEAD = ['Particulars', 'Units'];
const STAGE_NOTE = 'The percentage of completion is for labour and overheads. Material is complete in all units.';

// ---------------------------------------------------------------- c6

const closingUnits = figureTemplate({
  id: 'C10.equivalent-units-of-closing-stock',
  conceptId: 'c6',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const units = rng.step(400, 2400, 100);
    const pct = rng.pick(STAGES);
    const answer = (units * pct) / 100;
    return {
      text: `At the end of ${m} the process of ${f} had ${count(units)} units still to be finished. Their material was complete, but only ${pct}% of the labour and overheads had been done. How many equivalent units of labour and overheads do they stand for?`,
      hints: ['The work done on these units would have finished how many whole ones?'],
      working: [{ title: 'Equivalent units', text: `${count(units)} × ${pct}% = ${count(answer)}` }],
      explanation: `The labour and overheads spent on ${count(units)} part-finished units would have finished ${count(answer)} units.`,
      answer,
      errors: [
        err(units, 'Counted every unit as complete.', 'That is right for material here, but labour and overheads have gone only part of the way.', true),
        err((units * (100 - pct)) / 100, 'Took the work still to be done.', 'Closing stock counts for the work already done on it.'),
        err((units * pct) / 200, 'Split the figure between labour and overheads.', 'Both have reached the same stage, so the same figure serves for each.'),
        err((units * (100 + pct)) / 200, 'Averaged the stages of material and of labour and overheads.', 'Each element of cost has its own equivalent units.'),
      ],
    };
  },
  check: (q) => (grab(q, /had ([\d,]+) units/) * (percents(q)[0] ?? NaN)) / 100,
});

const totalUnits = figureTemplate({
  id: 'C10.equivalent-units-no-opening',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const u = flow(rng, false);
    const answer = statement(u, 'fifo').total.conversion;
    return {
      text: `These are the units of a process of ${f} for ${m}. There was no opening work in progress. What are the equivalent units of labour and overheads for the month?`,
      tables: [table(FLOW_HEAD, flowRows(u))],
      conventions: [NO_LOSS, STAGE_NOTE],
      hints: ['Finished units count in full. How much do the unfinished ones add?'],
      working: [
        { title: 'Closing work in progress', text: `${count(u.closing)} × ${u.closeDone}% = ${count(answer - u.completed)}` },
        { title: 'Total', text: `${count(u.completed)} + ${count(answer - u.completed)} = ${count(answer)}` },
      ],
      explanation: `The ${count(u.completed)} finished units count in full, and the unfinished units add ${count(answer - u.completed)}: ${count(answer)} in all.`,
      answer,
      errors: [
        err(u.introduced, 'Counted the unfinished units as complete.', 'That gives the equivalent units of material, not of labour and overheads.', true),
        err(u.completed, 'Left out the unfinished units.', 'Work has been done on them, so they count in part.'),
        err(u.completed + (u.closing * (100 - u.closeDone)) / 100, 'Took the work still to be done on closing stock.', 'Closing stock counts for the work already done.'),
      ],
    };
  },
  check: (q) => {
    const [w = NaN, pct = NaN] = cellNumbers(q, 'Closing work in progress');
    return val(q, 'Units completed and transferred') + (w * pct) / 100;
  },
});

const closingValue = figureTemplate({
  id: 'C10.value-of-closing-stock',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const u = flow(rng, false);
    const s = statement(u, 'fifo');
    const [a, b] = [rng.int(20, 90), rng.int(15, 70)];
    const costs = { material: a * s.total.material, conversion: b * s.total.conversion };
    const v = evaluate({ elements: E, method: 'fifo' }, s, costs);
    const done = s.closing.equivalent.conversion;
    return {
      text: `A process of ${f} had no opening work in progress in ${m}. What is the value of its closing work in progress?`,
      tables: [table(['Particulars', 'Details'], [...flowRows(u), ['Cost of material', rupees(costs.material)], ['Labour and overheads', rupees(costs.conversion)]])],
      conventions: [NO_LOSS, STAGE_NOTE],
      hints: ['Find one rate for material and another for labour and overheads.', 'Each rate goes with its own equivalent units.'],
      working: [
        { title: 'Material rate', text: `${rupees(costs.material)} ÷ ${count(s.total.material)} = ${rupees(a)}` },
        { title: 'Labour and overheads rate', text: `${rupees(costs.conversion)} ÷ (${count(u.completed)} + ${count(done)}) = ${rupees(b)}` },
        { title: 'Closing stock', text: `${count(u.closing)} × ${rupees(a)} + ${count(done)} × ${rupees(b)} = ${rupees(v.closing)}` },
      ],
      explanation: `The unfinished units hold all their material but only ${u.closeDone}% of the labour and overheads: ${rupees(v.closing)}.`,
      answer: v.closing,
      errors: [
        err(u.closing * (a + b), 'Valued the unfinished units as complete.', 'They hold only part of the labour and overheads.', true),
        err(done * (a + b), 'Used the stage of labour and overheads for material as well.', 'Material is complete in these units.'),
        err(u.closing * a, 'Left out the labour and overheads done on them.', `${u.closeDone}% of that work is already in the units.`),
        err(((costs.material + costs.conversion) * u.closing) / u.introduced, 'Shared the whole cost by the number of units, finished or not.', 'A part-finished unit has not taken as much labour and overheads as a finished one.'),
      ],
    };
  },
  check: (q) => {
    const [w = NaN, pct = NaN] = cellNumbers(q, 'Closing work in progress');
    const done = val(q, 'Units completed and transferred');
    const part = (w * pct) / 100;
    return (val(q, 'Cost of material') * w) / (done + w) + (val(q, 'Labour and overheads') * part) / (done + part);
  },
});

// ---------------------------------------------------------------- c7

const openingWork = figureTemplate({
  id: 'C10.fifo-work-on-opening-stock',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const u = flow(rng, true);
    const answer = statement(u, 'fifo').openingFinished?.equivalent.conversion ?? NaN;
    return {
      text: `The process of ${f} began ${m} with ${count(u.opening)} units on which ${u.openDone}% of the labour and overheads had been done. It transferred ${count(u.completed)} finished units during the month, these among them. Under FIFO, how many equivalent units of labour and overheads does the month show for finishing the opening units?`,
      conventions: ['The first-in, first-out (FIFO) method is used.'],
      hints: ['FIFO counts only the work done in this month.'],
      working: [{ title: 'Work still to be done', text: `${count(u.opening)} × (100% − ${u.openDone}%) = ${count(answer)}` }],
      explanation: `${u.openDone}% of the work belongs to the month before. This month adds the other ${100 - u.openDone}%, which is ${count(answer)} equivalent units.`,
      answer,
      errors: [
        err((u.opening * u.openDone) / 100, 'Took the work done last month.', 'FIFO shows this month’s work, which is what was left to do.', true),
        err(answer / 2, 'Split the figure between labour and overheads.', 'Both have reached the same stage, so the same figure serves for each.'),
        err(u.opening, 'Counted the opening units in full.', 'Part of their work was done and counted last month.'),
        err(u.completed - u.opening, 'Gave the units started and finished in the month.', 'Those come on another line of the statement.'),
      ],
    };
  },
  check: (q) => (grab(q, /with ([\d,]+) units/) * (100 - (percents(q)[0] ?? NaN))) / 100,
});

/** Equivalent units of labour and overheads with opening stock, by either method. */
function withOpening(method: 'fifo' | 'average') {
  const fifo = method === 'fifo';
  return figureTemplate({
    id: fifo ? 'C10.fifo-equivalent-units' : 'C10.average-equivalent-units',
    conceptId: 'c7',
    difficulty: 'medium',
    format: COUNT,
    build(rng) {
      const [f, m] = [pickFirm(rng), pickMonth(rng)];
      const u = flow(rng, true);
      const s = statement(u, method);
      const answer = s.total.conversion;
      const before = (u.opening * u.openDone) / 100;
      const end = s.closing.equivalent.conversion;
      return {
        text: `A process of ${f} shows these units for ${m}. What are the equivalent units of labour and overheads by the ${fifo ? 'first-in, first-out (FIFO)' : 'weighted average'} method?`,
        tables: [table(FLOW_HEAD, flowRows(u))],
        conventions: [NO_LOSS, STAGE_NOTE],
        hints: [fifo ? 'Split the finished units into those on hand at the start and those started this month.' : 'This method asks only how far the units had gone by the end of the month.'],
        working: fifo
          ? [
              { title: 'Finishing the opening units', text: `${count(u.opening)} × ${100 - u.openDone}% = ${count(u.opening - before)}` },
              { title: 'Started and finished', text: `${count(u.completed)} − ${count(u.opening)} = ${count(u.completed - u.opening)}` },
              { title: 'Closing work in progress', text: `${count(u.closing)} × ${u.closeDone}% = ${count(end)}` },
              { title: 'Total', text: `${count(u.opening - before)} + ${count(u.completed - u.opening)} + ${count(end)} = ${count(answer)}` },
            ]
          : [
              { title: 'Finished units', text: `${count(u.completed)} × 100% = ${count(u.completed)}` },
              { title: 'Closing work in progress', text: `${count(u.closing)} × ${u.closeDone}% = ${count(end)}` },
              { title: 'Total', text: `${count(u.completed)} + ${count(end)} = ${count(answer)}` },
            ],
        explanation: fifo
          ? `FIFO counts this month’s work only: ${count(answer)} equivalent units.`
          : `Every finished unit counts in full, whenever it was started, and closing stock adds ${count(end)}: ${count(answer)}.`,
        answer,
        errors: [
          fifo
            ? err(answer + before, 'Used the weighted average method.', 'Work done on the opening units last month is left out under FIFO.', true)
            : err(answer - before, 'Used the FIFO method.', 'The weighted average method does not take off the work done last month.', true),
          fifo
            ? err(answer - u.opening + 2 * before, 'Took the work already done on the opening units.', 'This month’s work on them is what was left to do.')
            : err(answer + before, 'Added last month’s work a second time.', 'It is already inside the finished units.'),
          fifo
            ? err(answer + u.opening, 'Counted the opening units twice.', 'They are part of the units transferred, so take them out before counting the rest in full.')
            : err(u.completed + u.closing, 'Counted the closing units as complete.', 'That is right for material only.'),
          err(answer - 2 * end + u.closing, 'Took the work still to be done on closing stock.', 'Closing stock counts for the work already done.'),
          err(u.completed, 'Counted the finished units alone.', 'Work was also done on the closing stock.'),
        ],
      };
    },
    check: (q) => {
      const [o = NaN, p = NaN] = cellNumbers(q, 'Opening work in progress');
      const [w = NaN, d = NaN] = cellNumbers(q, 'Closing work in progress');
      const average = val(q, 'Units completed and transferred') + (w * d) / 100;
      return fifo ? average - (o * p) / 100 : average;
    },
  });
}

const averageCost = figureTemplate({
  id: 'C10.average-cost-per-unit',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const u = flow(rng, true);
    const s = statement(u, 'average');
    const [a, b] = [rng.int(60, 180), rng.int(50, 150)];
    const before = { material: u.opening * Math.round(a * 0.85), conversion: Math.round((u.opening * u.openDone * b * 0.85) / 1000) * 10 };
    const now = { material: a * s.total.material - before.material, conversion: b * s.total.conversion - before.conversion };
    const v = evaluate({ elements: E, method: 'average' }, s, now, before);
    const all = now.material + now.conversion + before.material + before.conversion;
    return {
      text: `A process of ${f} uses the weighted average method. From the figures for ${m}, what is the cost of one finished unit?`,
      tables: [
        table(FLOW_HEAD, flowRows(u)),
        table(['Cost', 'In opening stock', 'Added this month'], [['Material', rupees(before.material), rupees(now.material)], ['Labour and overheads', rupees(before.conversion), rupees(now.conversion)]]),
      ],
      conventions: [NO_LOSS, STAGE_NOTE],
      hints: ['Add the two amounts of each element before dividing.', 'The stage of the opening stock is not needed.'],
      working: [
        { title: 'Equivalent units', text: `Material ${count(u.completed)} + ${count(u.closing)} = ${count(s.total.material)}; labour and overheads ${count(u.completed)} + ${count(s.closing.equivalent.conversion)} = ${count(s.total.conversion)}` },
        { title: 'Material', text: `${rupees(before.material + now.material)} ÷ ${count(s.total.material)} = ${rupees(a)}` },
        { title: 'Labour and overheads', text: `${rupees(before.conversion + now.conversion)} ÷ ${count(s.total.conversion)} = ${rupees(b)}` },
        { title: 'Finished unit', text: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}` },
      ],
      explanation: `The method mixes the cost brought forward with the cost of the month, element by element: ${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}.`,
      answer: v.unitCost,
      errors: [
        err(now.material / s.total.material + now.conversion / s.total.conversion, 'Left out the cost in the opening stock.', 'The units include last month’s work, so the cost must include it too.', true),
        err(all / s.total.material, 'Divided all the cost by the units of material.', 'Labour and overheads have fewer equivalent units, so they need a division of their own.'),
        err(all / u.completed, 'Divided all the cost by the finished units.', 'Part of the cost belongs to the closing stock.'),
        err(all / u.introduced, 'Divided all the cost by the units introduced.', 'The cost covers the work in every unit handled, not only the new ones.'),
      ],
    };
  },
  check: (q) => {
    const [w = NaN, d = NaN] = cellNumbers(q, 'Closing work in progress');
    const done = val(q, 'Units completed and transferred');
    return (val(q, 'Material', 1) + val(q, 'Material', 2)) / (done + w) + (val(q, 'Labour and overheads', 1) + val(q, 'Labour and overheads', 2)) / (done + (w * d) / 100);
  },
});

const fifoTransfer = figureTemplate({
  id: 'C10.fifo-cost-of-finished-units',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const u = { ...flow(rng, true), opening: rng.step(500, 1500, 100), introduced: rng.step(2000, 5000, 500) };
    u.completed = u.opening + u.introduced - u.closing;
    if (u.completed - u.opening < 500) return null;
    const [a, b] = [rng.int(30, 120), rng.int(20, 100)];
    const brought = Math.round((u.opening * (a + (b * u.openDone) / 100) * (0.75 + 0.1 * rng.next())) / 100) * 100;
    const left = (u.opening * (100 - u.openDone)) / 100;
    const fresh = u.completed - u.opening;
    const answer = brought + left * b + fresh * (a + b);
    return {
      text: `The process of ${f} began ${m} with ${count(u.opening)} units, valued at ${rupees(brought)}, on which ${u.openDone}% of the labour and overheads had been done. This month’s rates per equivalent unit are ${rupees(a)} for material and ${rupees(b)} for labour and overheads. The process transferred ${count(u.completed)} finished units. What is the cost of these units under FIFO?`,
      conventions: [MATERIAL_FIRST, 'The first-in, first-out (FIFO) method is used.', CONVERSION],
      hints: ['The finished units are of two kinds: those on hand at the start and those started this month.', 'The opening units bring their old cost with them.'],
      working: [
        { title: 'Opening units, cost brought forward', text: rupees(brought) },
        { title: 'Finishing them', text: `${count(u.opening)} × ${100 - u.openDone}% × ${rupees(b)} = ${rupees(left * b)}` },
        { title: 'Started and finished this month', text: `${count(fresh)} × (${rupees(a)} + ${rupees(b)}) = ${rupees(fresh * (a + b))}` },
        { title: 'Total', text: `${rupees(brought)} + ${rupees(left * b)} + ${rupees(fresh * (a + b))} = ${rupees(answer)}` },
      ],
      explanation: `The opening units carry their old cost and the cost of finishing them; the other ${count(fresh)} units are at this month’s full rate: ${rupees(answer)}.`,
      answer,
      errors: [
        err(u.completed * (a + b), 'Valued every finished unit at this month’s full rate.', 'The opening units were partly made last month, at last month’s cost.', true),
        err(left * b + fresh * (a + b), 'Left out the cost brought forward.', 'The opening units bring the cost of last month’s work with them.'),
        err(brought + fresh * (a + b), 'Left out the cost of finishing the opening units.', `They still needed ${100 - u.openDone}% of the labour and overheads.`),
        err(brought + (u.opening * u.openDone * b) / 100 + fresh * (a + b), 'Charged the opening units with the work already done.', 'This month adds only the work that was left.'),
        err(brought + left * b + u.completed * (a + b), 'Counted the opening units twice.', 'They are among the units transferred, so take them out first.'),
      ],
    };
  },
  check: (q) => {
    const [brought = NaN, a = NaN, b = NaN] = amounts(q);
    const opening = grab(q, /with ([\d,]+) units/);
    return brought + grab(q, /transferred ([\d,]+)/) * (a + b) - opening * a - (opening * (percents(q)[0] ?? NaN) * b) / 100;
  },
});

export const equivalentTemplates: Template[] = [closingUnits, totalUnits, closingValue, openingWork, withOpening('fifo'), withOpening('average'), averageCost, fifoTransfer].map((t) => twoMarks(t));
