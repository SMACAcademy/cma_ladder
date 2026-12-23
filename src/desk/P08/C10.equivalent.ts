/**
 * C10.d4 to C10.d6: equivalent units and the valuation of output and work in progress. d4 has normal and
 * abnormal loss but no opening stock; d5 has opening stock by FIFO; d6 has opening stock by weighted average.
 */
import type { Table } from '@/content/types';
import { equivalentUnits, evaluate, normalLossUnits, type Line } from '@/engine/costing/process';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { RATE_SLACK, UNITS_AND_MONEY, account, agrees, clean, figure, inr, num, pickFirm, pickMonth, printed, slack, step, unitOf } from './kit';

const E = ['material', 'labour', 'overheads'] as const;
type Element = (typeof E)[number];
const NAMES: Record<Element, string> = { material: 'Material', labour: 'Labour', overheads: 'Overheads' };
const at = (conversion: number): Record<Element, number> => ({ material: 100, labour: conversion, overheads: conversion });
const STAGES = [20, 25, 30, 40, 50, 60, 70, 75, 80];

// ---------------------------------------------------------------- the three statements

const production = (rows: readonly (readonly [label: string, line: Line<Element> | null, units: number, stage: number])[], total: Record<Element, number>): Table => ({
  caption: 'Statement of equivalent production',
  head: ['Output', 'Units', 'Material %', 'Material units', 'Labour and overheads %', 'Labour and overheads units'],
  rows: [
    ...rows.map(([label, line, units, stage]) =>
      line
        ? [label, num(units), line.equivalent.material === 0 ? '—' : `${(line.equivalent.material * 100) / units}%`, num(line.equivalent.material), `${stage}%`, num(line.equivalent.labour)]
        : [label, num(units), '—', '—', '—', '—'],
    ),
    ['**Total**', `**${num(rows.reduce((sum, r) => sum + r[2], 0))}**`, '', `**${num(total.material)}**`, '', `**${num(total.labour)}**`],
  ],
});

const costTable = (cost: Record<Element, number>, total: Record<Element, number>, rates: Record<Element, number>): Table => ({
  caption: 'Statement of cost per equivalent unit',
  head: ['Element', 'Cost ₹', 'Equivalent units', 'Rate ₹'],
  rows: [...E.map((e) => [NAMES[e], num(cost[e]), num(total[e]), num(rates[e])]), ['**Total**', `**${num(E.reduce((s, e) => s + cost[e], 0))}**`, '', `**${num(E.reduce((s, e) => s + rates[e], 0))}**`]],
});

/** The combined rate that the closing units and unfinished units are valued at. */
const together = (rates: Record<Element, number>): string => `Labour and overheads together: ${inr(rates.labour)} + ${inr(rates.overheads)} = ${inr(rates.labour + rates.overheads)} for each equivalent unit.`;

/** One line of the evaluation: equivalent units of each element at its rate. */
const valued = (label: string, line: Line<Element>, rates: Record<Element, number>): string[] => {
  const used = E.filter((e) => line.equivalent[e] > 0);
  return [label, used.map((e) => `${NAMES[e]} ${num(line.equivalent[e])} × ${num(rates[e])}`).join('; '), num(used.reduce((s, e) => s + line.equivalent[e] * rates[e], 0))];
};
const evaluation = (rows: string[][]): Table => ({ caption: 'Statement of evaluation', head: ['Particulars', 'Working', '₹'], rows });

/** The figures every one of the three units asks for, in working order. */
function points(p: {
  total: Record<Element, number>;
  cost: Record<Element, number>;
  rates: Record<Element, number>;
  closing: Line<Element>;
  closingValue: number;
  completed: number;
  completedValue: number;
  fromRates: (material: number, conversion: number) => number;
  look: { material: string; conversion: string; rate: string; completed: string };
}): Checkpoint[] {
  const conversion = p.cost.labour + p.cost.overheads;
  return [
    { id: 'unitsM', label: 'Equivalent units of material', unit: 'units', value: p.total.material, tolerance: 0, look: p.look.material },
    { id: 'unitsC', label: 'Equivalent units of labour and overheads', unit: 'units', value: p.total.labour, tolerance: 0, look: p.look.conversion },
    { id: 'rateM', label: 'Material cost per equivalent unit', unit: 'rupees', value: p.rates.material, tolerance: RATE_SLACK, look: p.look.rate, fromOwn: (own) => p.cost.material / (own.unitsM ?? 0) },
    {
      id: 'rateC', label: 'Labour and overheads together, per equivalent unit', unit: 'rupees', value: p.rates.labour + p.rates.overheads, tolerance: RATE_SLACK,
      look: 'Add the rate for labour to the rate for overheads. Both use the same equivalent units.',
      fromOwn: (own) => conversion / (own.unitsC ?? 0),
    },
    {
      id: 'closing', label: 'Value of closing work in progress', unit: 'rupees', value: p.closingValue, tolerance: slack(p.closing.units),
      look: `Multiply ${num(p.closing.equivalent.material)} units by the material rate and ${num(p.closing.equivalent.labour)} by the rate for labour and overheads.`,
      fromOwn: (own) => p.closing.equivalent.material * (own.rateM ?? 0) + p.closing.equivalent.labour * (own.rateC ?? 0),
    },
    { id: 'completed', label: 'Cost of the completed output', unit: 'rupees', value: p.completedValue, tolerance: slack(p.completed), look: p.look.completed, fromOwn: (own) => p.fromRates(own.rateM ?? 0, own.rateC ?? 0) },
  ];
}

const TASK = 'Prepare:\n(a) a statement of equivalent production,\n(b) a statement of cost per equivalent unit and a statement of evaluation, and\n(c) the Process Account.';
const TOGETHER = 'Labour and overheads are always at the same stage of completion.';

// ---------------------------------------------------------------- d4: losses, no opening stock

function buildNoOpening(rng: Rng): DeskSheet | null {
  const introduced = rng.step(4000, 12_000, 1000);
  const pct = rng.pick([4, 5, 6, 8]);
  const normal = normalLossUnits(introduced, pct);
  const abnormal = rng.step(50, 200, 50);
  const closing = rng.step(400, 1200, 100);
  const completed = introduced - normal - abnormal - closing;
  const [stage, lossStage] = rng.shuffle(STAGES).slice(0, 2) as [number, number];
  const s = equivalentUnits({ elements: E, method: 'fifo', introduced, completed, closing: { units: closing, done: at(stage) }, normalLoss: normal, lossDone: at(lossStage) });
  const rates = { material: rng.int(14, 48), labour: rng.int(5, 20), overheads: rng.int(4, 18) };
  const scrap = rng.int(3, Math.floor(rates.material / 2));
  const cost = { material: rates.material * s.total.material, labour: rates.labour * s.total.labour, overheads: rates.overheads * s.total.overheads };
  const scrapValue = normal * scrap;
  const price = Math.floor(rates.material * 0.7);
  const added = cost.material + scrapValue - introduced * price;
  if (abnormal >= normal || !clean(s.total.labour, s.abnormalLoss.equivalent.labour, s.closing.equivalent.labour, added) || added < 5000) return null;
  const v = evaluate({ elements: E, method: 'fifo' }, s, cost);
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const unitCost = v.unitCost;

  return {
    prompt: {
      text: `The figures below are for a process of ${firm} in ${month}. There was no opening work in progress.\n\n${TASK}`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Units introduced', `${num(introduced)} units at ${inr(price)} each`],
            ['Material added', inr(added)],
            ['Direct labour', inr(cost.labour)],
            ['Production overheads', inr(cost.overheads)],
            ['Units completed and transferred', `${num(completed)} units`],
            ['Closing work in progress', `${num(closing)} units; labour and overheads ${stage}% complete`],
            ['Normal loss', `${pct}% of the units introduced`],
            ['Scrap value of a lost unit', inr(scrap)],
            ['Abnormal loss', `Labour and overheads ${lossStage}% complete`],
          ],
        },
      ],
    },
    conventions: [
      'Material is 100% complete in closing work in progress and in units of abnormal loss.',
      TOGETHER,
      'Units not accounted for by output, closing work in progress and normal loss are abnormal loss.',
      'The scrap value of the normal loss is taken off the cost of material.',
    ],
    checkpoints: points({
      total: s.total, cost, rates, closing: s.closing, closingValue: v.closing, completed, completedValue: v.completed,
      fromRates: (m, c) => completed * (m + c),
      look: {
        material: 'Add completed units, abnormal loss and closing work in progress in full. The normal loss counts for nothing.',
        conversion: `Take the abnormal loss at ${lossStage}% and closing work in progress at ${stage}%.`,
        rate: 'Material cost is the units introduced and the material added, less the scrap value of the normal loss.',
        completed: 'Completed units at the total of all the rates.',
      },
    }),
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Normal loss: ${num(introduced)} × ${pct}% = ${num(normal)} units; scrap value ${num(normal)} × ${inr(scrap)} = ${inr(scrapValue)}.`,
          `2. Abnormal loss: ${num(introduced)} − ${num(completed)} − ${num(closing)} − ${num(normal)} = ${num(abnormal)} units.`,
          `3. Net material cost: ${num(introduced)} × ${inr(price)} + ${inr(added)} − ${inr(scrapValue)} = ${inr(cost.material)}.`,
        ].join('\n'),
      },
      {
        text: '**(a) Equivalent production**',
        tables: [
          production([['Completed units', s.completed, completed, 100], ['Normal loss', null, normal, 0], ['Abnormal loss', s.abnormalLoss, abnormal, lossStage], ['Closing work in progress', s.closing, closing, stage]], s.total),
        ],
      },
      {
        text: '**(b) Cost and evaluation**',
        tables: [
          costTable(cost, s.total, rates),
        ],
      },
      {
        text: together(rates),
        tables: [
          evaluation([['Completed units', `${num(completed)} × ${num(unitCost)}`, num(v.completed)], valued('Abnormal loss', s.abnormalLoss, rates), valued('Closing work in progress', s.closing, rates), ['**Total**', '', `**${num(v.completed + v.abnormalLoss + v.closing)}**`]]),
        ],
      },
      {
        text: '**(c) Process Account**',
        tables: [
          account(
            'Process Account',
            UNITS_AND_MONEY,
            [['To Units introduced', introduced, introduced * price], ['To Material added', null, added], ['To Direct labour', null, cost.labour], ['To Production overheads', null, cost.overheads]],
            [['By Normal Loss A/c', normal, scrapValue], ['By Abnormal Loss A/c', abnormal, v.abnormalLoss], ['By Output transferred', completed, v.completed], ['By Closing work in progress', closing, v.closing]],
          ),
        ],
      },
    ],
    guide: [
      step(0.5, `Abnormal loss of ${num(abnormal)} units found, so that all ${num(introduced)} units are accounted for`),
      step(0.5, 'Normal loss shown in units but given no equivalent units'),
      step(0.5, `Abnormal loss counted: ${num(s.abnormalLoss.equivalent.material)} for material and ${num(s.abnormalLoss.equivalent.labour)} for labour and overheads`),
      step(0.5, `Closing work in progress counted: ${num(closing)} for material and ${num(s.closing.equivalent.labour)} for labour and overheads`),
      step(0.5, `Totals of ${num(s.total.material)} and ${num(s.total.labour)} equivalent units`),
      step(0.5, `Scrap value of ${inr(scrapValue)} taken off the material cost`),
      step(0.5, `Material rate of ${inr(rates.material)}`),
      step(0.5, `Labour rate of ${inr(rates.labour)} and overheads rate of ${inr(rates.overheads)}`),
      step(1, `Completed output valued at ${inr(v.completed)}`),
      step(0.5, `Abnormal loss valued at ${inr(v.abnormalLoss)}`),
      step(0.5, `Closing work in progress valued at ${inr(v.closing)}`),
      step(0.5, 'Process account: units and all costs debited, normal loss credited at scrap value'),
      step(0.5, 'Process account: the other values credited, with both sides agreeing'),
    ],
    watch: [
      'Leave the normal loss out of the equivalent units. Its scrap value comes off the material cost instead.',
      'Give material and labour separate columns: the closing units are complete in one and not in the other.',
      'Check that output, abnormal loss and closing work in progress add up to the net cost before you draw up the account.',
    ],
  };
}

function verifyNoOpening(s: DeskSheet): boolean {
  const [introduced = NaN, price = NaN] = printed(s, 'Units introduced');
  const completed = figure(s, 'Units completed and transferred');
  const [w = NaN, stage = NaN] = printed(s, 'Closing work in progress');
  const normal = (introduced * figure(s, 'Normal loss')) / 100;
  const abnormal = introduced - completed - w - normal;
  // Units that went in and were not a normal loss all took their full material.
  const unitsM = introduced - normal;
  const unitsC = completed + (w * stage + abnormal * figure(s, 'Abnormal loss')) / 100;
  const rateM = (introduced * price + figure(s, 'Material added') - normal * figure(s, 'Scrap value of a lost unit')) / unitsM;
  const rateC = (figure(s, 'Direct labour') + figure(s, 'Production overheads')) / unitsC;
  return abnormal > 0 && agrees(s, { unitsM, unitsC, rateM, rateC, closing: w * rateM + (w * stage * rateC) / 100, completed: completed * (rateM + rateC) });
}

export const noOpeningUnit = unitOf(4, 'Equivalent units with normal and abnormal loss', 'Statements of equivalent production, cost and evaluation, and a process account', { build: buildNoOpening, verify: verifyNoOpening });

// ---------------------------------------------------------------- d5 and d6: opening stock

function drawOpening(rng: Rng, method: 'fifo' | 'average') {
  const opening = rng.step(400, 1500, 100);
  const introduced = rng.step(4000, 9000, 500);
  const closing = rng.step(500, 1600, 100);
  const completed = opening + introduced - closing;
  const [openStage, stage] = rng.shuffle(STAGES).slice(0, 2) as [number, number];
  const s = equivalentUnits({ elements: E, method, opening: { units: opening, done: at(openStage) }, introduced, completed, closing: { units: closing, done: at(stage) } });
  const rates = { material: rng.int(14, 48), labour: rng.int(6, 20), overheads: rng.int(5, 18) };
  const before = (e: Element) => 10 * Math.round((((opening * at(openStage)[e]) / 100) * rates[e] * (0.78 + 0.14 * rng.next())) / 10);
  const brought = { material: before('material'), labour: before('labour'), overheads: before('overheads') };
  const whole = (e: Element) => rates[e] * s.total[e] - (method === 'average' ? brought[e] : 0);
  const cost = { material: whole('material'), labour: whole('labour'), overheads: whole('overheads') };
  if (!clean(s.total.labour, s.closing.equivalent.labour, (opening * openStage) / 100, ...Object.values(cost), ...Object.values(brought))) return null;
  return { opening, introduced, closing, completed, openStage, stage, s, rates, brought, cost, v: evaluate({ elements: E, method }, s, cost, brought) };
}
type Opening = NonNullable<ReturnType<typeof drawOpening>>;

const openingAccount = (c: Opening) =>
  account(
    'Process Account',
    UNITS_AND_MONEY,
    [
      ['To Opening work in progress', c.opening, c.brought.material + c.brought.labour + c.brought.overheads],
      ['To Material', c.introduced, c.cost.material],
      ['To Direct labour', null, c.cost.labour],
      ['To Production overheads', null, c.cost.overheads],
    ],
    [['By Output transferred', c.completed, c.v.completed], ['By Closing work in progress', c.closing, c.v.closing]],
  );

const unitRows = (c: Opening) => [
  ['Opening work in progress', `${num(c.opening)} units; labour and overheads ${c.openStage}% complete`],
  ['Units introduced', `${num(c.introduced)} units`],
  ['Units completed and transferred', `${num(c.completed)} units`],
  ['Closing work in progress', `${num(c.closing)} units; labour and overheads ${c.stage}% complete`],
];
const OPENING_CONVENTIONS = ['Material is added at the start, so it is 100% complete in opening and closing work in progress.', TOGETHER, 'No units were lost.'];

function buildFifo(rng: Rng): DeskSheet | null {
  const c = drawOpening(rng, 'fifo');
  if (!c) return null;
  const { s, v, rates } = c;
  const finish = s.openingFinished as Line<Element>;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const broughtTotal = c.brought.material + c.brought.labour + c.brought.overheads;
  const fresh = s.completed.units;
  const left = finish.equivalent.labour;
  return {
    prompt: {
      text: `A process of ${firm} had work in progress at the beginning and at the end of ${month}. Use the **first-in, first-out (FIFO)** method.\n\n${TASK}`,
      tables: [
        { head: ['Units', 'Details'], rows: unitRows(c) },
        { head: ['Cost', 'Amount'], rows: [['Value of opening work in progress', inr(broughtTotal)], ['Material', inr(c.cost.material)], ['Direct labour', inr(c.cost.labour)], ['Production overheads', inr(c.cost.overheads)]] },
      ],
    },
    conventions: [...OPENING_CONVENTIONS, 'Material, labour and overheads are the costs of this month alone.'],
    checkpoints: points({
      total: s.total, cost: c.cost, rates, closing: s.closing, closingValue: v.closing, completed: c.completed, completedValue: v.completed,
      fromRates: (m, r) => broughtTotal + left * r + fresh * (m + r),
      look: {
        material: 'The opening units had all their material last month, so they count for nothing here.',
        conversion: `On the opening units count only the ${100 - c.openStage}% that was left to do.`,
        rate: 'Divide only this month’s material cost. Leave the value of the opening work in progress out.',
        completed: 'Three parts: the value brought forward, the cost of finishing the opening units, and the units started and completed at the full rate.',
      },
    }),
    answer: [
      { text: `**Working note**\nUnits started and completed: ${num(c.completed)} − ${num(c.opening)} = ${num(fresh)}.` },
      {
        text: '**(a) Equivalent production, FIFO**',
        tables: [production([['Opening units completed', finish, c.opening, 100 - c.openStage], ['Started and completed', s.completed, fresh, 100], ['Closing work in progress', s.closing, c.closing, c.stage]], s.total)],
      },
      {
        text: '**(b) Cost and evaluation**',
        tables: [
          costTable(c.cost, s.total, rates),
        ],
      },
      {
        text: together(rates),
        tables: [
          evaluation([
            ['Opening units: value brought forward', '', num(broughtTotal)],
            valued('Opening units: cost of finishing', finish, rates),
            ['Started and completed', `${num(fresh)} × ${num(v.unitCost)}`, num(fresh * v.unitCost)],
            ['**Output transferred**', '', `**${num(v.completed)}**`],
            valued('Closing work in progress', s.closing, rates),
            ['**Total**', '', `**${num(v.completed + v.closing)}**`],
          ]),
        ],
      },
      { text: '**(c) Process Account**', tables: [openingAccount(c)] },
    ],
    guide: [
      step(1, `Opening units: nothing for material and ${num(left)} equivalent units for labour and overheads`),
      step(0.5, `Units started and completed taken as ${num(fresh)}`),
      step(0.5, `Closing work in progress counted: ${num(c.closing)} for material and ${num(s.closing.equivalent.labour)} for labour and overheads`),
      step(0.5, `Totals of ${num(s.total.material)} and ${num(s.total.labour)} equivalent units`),
      step(0.5, `Material rate of ${inr(rates.material)}, from this month’s cost alone`),
      step(0.5, `Labour rate of ${inr(rates.labour)}`),
      step(0.5, `Overheads rate of ${inr(rates.overheads)}`),
      step(0.5, `Cost of finishing the opening units, ${inr(v.openingFinished)}`),
      step(0.5, `Units started and completed valued at ${inr(fresh * v.unitCost)}`),
      step(0.5, `Value brought forward added, to give output of ${inr(v.completed)}`),
      step(0.5, `Closing work in progress valued at ${inr(v.closing)}`),
      step(0.5, 'Process account: opening work in progress and the month’s costs debited, with their units'),
      step(0.5, 'Process account: output and closing work in progress credited, with both sides agreeing'),
    ],
    watch: [
      'Opening units count for the work **left to do**, not for the work already done.',
      'Keep the value brought forward out of the rates, but do not forget to add it to the output.',
      'The units completed include the opening units. Take them out before you value the rest at the full rate.',
    ],
  };
}

function buildAverage(rng: Rng): DeskSheet | null {
  const c = drawOpening(rng, 'average');
  if (!c) return null;
  const { s, v, rates } = c;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const both = { material: c.cost.material + c.brought.material, labour: c.cost.labour + c.brought.labour, overheads: c.cost.overheads + c.brought.overheads };
  return {
    prompt: {
      text: `A process of ${firm} had work in progress at the beginning and at the end of ${month}. Use the **weighted average** method.\n\n${TASK}`,
      tables: [
        { head: ['Units', 'Details'], rows: unitRows(c) },
        {
          head: ['Cost', 'In opening work in progress', 'Added this month'],
          rows: [['Material', inr(c.brought.material), inr(c.cost.material)], ['Direct labour', inr(c.brought.labour), inr(c.cost.labour)], ['Production overheads', inr(c.brought.overheads), inr(c.cost.overheads)]],
        },
      ],
    },
    conventions: OPENING_CONVENTIONS,
    checkpoints: points({
      total: s.total, cost: both, rates, closing: s.closing, closingValue: v.closing, completed: c.completed, completedValue: v.completed,
      fromRates: (m, r) => c.completed * (m + r),
      look: {
        material: 'Add the completed units and the closing units, both in full.',
        conversion: `Completed units count in full, whenever they were started. Add closing units at ${c.stage}%.`,
        rate: 'Add the material cost in opening work in progress to the material added this month before you divide.',
        completed: 'All completed units at the total of the three rates.',
      },
    }),
    answer: [
      {
        text: '**(a) Equivalent production, weighted average**',
        tables: [production([['Completed units', s.completed, c.completed, 100], ['Closing work in progress', s.closing, c.closing, c.stage]], s.total)],
      },
      {
        text: ['**(b) Cost and evaluation**', ...E.map((e) => `${NAMES[e]}: ${inr(c.brought[e])} brought forward + ${inr(c.cost[e])} added = ${inr(both[e])}.`)].join('\n'),
        tables: [
          costTable(both, s.total, rates),
        ],
      },
      {
        text: together(rates),
        tables: [
          evaluation([['Completed units', `${num(c.completed)} × ${num(v.unitCost)}`, num(v.completed)], valued('Closing work in progress', s.closing, rates), ['**Total**', '', `**${num(v.completed + v.closing)}**`]]),
        ],
      },
      { text: '**(c) Process Account**', tables: [openingAccount(c)] },
    ],
    guide: [
      step(0.5, `All ${num(c.completed)} completed units counted in full for each element`),
      step(0.5, `Closing work in progress counted: ${num(c.closing)} for material and ${num(s.closing.equivalent.labour)} for labour and overheads`),
      step(0.5, 'No separate line for the opening units, and their stage of completion not used'),
      step(0.5, `Totals of ${num(s.total.material)} and ${num(s.total.labour)} equivalent units`),
      step(1, `Cost brought forward added to this month’s cost, element by element: ${inr(both.material)}, ${inr(both.labour)} and ${inr(both.overheads)}`),
      step(0.5, `Material rate of ${inr(rates.material)}`),
      step(0.5, `Labour rate of ${inr(rates.labour)}`),
      step(0.5, `Overheads rate of ${inr(rates.overheads)}`),
      step(1, `Completed output valued at ${inr(v.completed)}, with one rate for all the units`),
      step(0.5, `Closing work in progress valued at ${inr(v.closing)}`),
      step(0.5, 'Process account: opening work in progress and the month’s costs debited, with their units'),
      step(0.5, 'Process account: output and closing work in progress credited, with both sides agreeing'),
    ],
    watch: [
      'The stage of the opening work in progress is printed, but this method does not use it.',
      'Add the cost brought forward to each element **before** dividing, and do not add it again to the output.',
      'Closing units are complete in material but not in labour and overheads.',
    ],
  };
}

/** Works from the units at the end of the month; FIFO then takes away what was done before it began. */
function verifyOpening(s: DeskSheet, method: 'fifo' | 'average'): boolean {
  const fifo = method === 'fifo';
  const [opening = NaN, openStage = NaN] = printed(s, 'Opening work in progress');
  const [w = NaN, stage = NaN] = printed(s, 'Closing work in progress');
  const completed = figure(s, 'Units completed and transferred');
  if (opening + figure(s, 'Units introduced') !== completed + w || s.prompt.text.includes('FIFO') !== fifo) return false;
  const cost = (label: string) => figure(s, label) + (fifo ? 0 : figure(s, label, 2));
  const unitsM = completed + w - (fifo ? opening : 0);
  const unitsC = completed + (w * stage) / 100 - (fifo ? (opening * openStage) / 100 : 0);
  const rateM = cost('Material') / unitsM;
  const rateC = (cost('Direct labour') + cost('Production overheads')) / unitsC;
  const closing = w * rateM + (w * stage * rateC) / 100;
  const charged = cost('Material') + cost('Direct labour') + cost('Production overheads') + (fifo ? figure(s, 'Value of opening work in progress') : 0);
  return agrees(s, { unitsM, unitsC, rateM, rateC, closing, completed: charged - closing });
}

export const fifoUnit = unitOf(5, 'Equivalent units by FIFO', 'Statements of equivalent production, cost and evaluation, and a process account, with opening stock', { build: buildFifo, verify: (s) => verifyOpening(s, 'fifo') });
export const averageUnit = unitOf(6, 'Equivalent units by weighted average', 'Statements of equivalent production, cost and evaluation, and a process account, with opening stock', {
  build: buildAverage,
  verify: (s) => verifyOpening(s, 'average'),
});
