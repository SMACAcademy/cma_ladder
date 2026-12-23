/**
 * A11 multiple choice added for the Foundation paper: the Manufacturing Account of a firm that makes its goods (c9), a
 * draft net profit put right (c2) and the total of a short Balance Sheet (c3). Each `verify` reads the printed figures
 * back and works the answer out again.
 */
import type { CommonError, Difficulty, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, answerText, numericMcq, shows, textMcq, withRetries } from '../shared/objective';
import { FY_END, TOPIC, err, pickYear, readAmount, rupees, rupeesIn, sumOf, yearEnd, yearStart } from './A11.shared';

const meta = (id: string, conceptId: string, difficulty: Difficulty) => ({ id, topicId: TOPIC, conceptId, kind: 'mcq' as const, difficulty, version: 1, marks: difficulty === 'complex' ? 2 : 1 });

const MAKERS: { firm: string; material: string }[] = [
  { firm: 'Rekha Soap Works', material: 'oils and soda' },
  { firm: 'Bhaskar Steel Furniture', material: 'steel sheets' },
  { firm: 'Hill View Biscuits', material: 'flour and sugar' },
  { firm: 'Ayesha Leather Goods', material: 'leather' },
  { firm: 'Coastal Paper Bags', material: 'paper' },
  { firm: 'Ranjit Candles', material: 'wax' },
  { firm: 'Malati Garments', material: 'cloth' },
  { firm: 'Evergreen Wooden Toys', material: 'wood' },
];
const maker = (rng: Rng) => rng.pick(MAKERS);

type Rows = [label: string, amount: number][];
const amounts = (r: Rows) => table(['Item', 'Amount'], r.map(([label, n]) => [label, rupees(n)]));
/** The figure printed beside a label in the first table. */
const shown = (q: McqQuestion, label: string) => readAmount(q.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[1]);

// ---------------------------------------------------------------- c9: what goes in the Manufacturing Account

const FACTORY: [item: string, why: string][] = [
  ['Wages of the workers who run the machines', 'These wages are paid for making the goods.'],
  ['Rent of the factory building', 'The factory is where the goods are made.'],
  ['Depreciation on the factory machines', 'The machines wear out in making the goods.'],
  ['Salary of the factory supervisor', 'The supervisor looks after the making of the goods.'],
  ['Power used in the factory', 'The power runs the machines that make the goods.'],
];
const ELSEWHERE: [item: string, why: string][] = [
  ['Salaries of the office staff', 'The office runs the business as a whole: Profit and Loss Account.'],
  ['Carriage paid to deliver goods to customers', 'Delivery comes after the goods are made and sold: Profit and Loss Account.'],
  ['Purchases of finished goods for resale', 'These goods were made by someone else: Trading Account.'],
  ['Opening stock of finished goods', 'These goods were finished in an earlier year: Trading Account.'],
  ['Commission paid to the sales staff', 'This is a cost of selling: Profit and Loss Account.'],
  ['Bad debts written off', 'This is a loss on credit sales: Profit and Loss Account.'],
];

export const mcqManufacturingItemTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-manufacturing-item', 'c9', 'easy'),
  generate(rng) {
    const { firm, material } = maker(rng);
    const [right, because] = rng.pick(FACTORY);
    return textMcq(rng, {
      prompt: rich(
        rng.pick([
          `${firm} makes its own goods from ${material}. Which of these is debited to its Manufacturing Account?`,
          `The accountant of ${firm}, which makes goods from ${material}, is drawing up its Manufacturing Account. Which of these is debited there?`,
          `Which of these is part of the cost of goods manufactured by ${firm}, a maker of goods from ${material}?`,
        ]),
      ),
      conventions: [],
      hints: ['The Manufacturing Account collects only the costs of making the goods.'],
      working: [{ title: 'Classify', text: because }],
      explanation: `${because} It is part of the cost of goods manufactured.`,
      correct: right,
      errors: rng.shuffle(ELSEWHERE).slice(0, 3).map(([item, why], i) => err(item, 'Chose an item that is not a cost of making the goods.', why, i === 0 ? true : undefined)),
    });
  },
  verify(q) {
    const made = q.options.filter((o) => FACTORY.some(([t]) => t === o.text));
    return made.length === 1 && made[0]?.text === answerText(q);
  },
};

// ---------------------------------------------------------------- c9: raw materials consumed

const OPEN_RM = 'Opening stock of raw materials';
const BUY_RM = 'Purchases of raw materials';
const CARRIAGE = 'Carriage inwards on raw materials';
const CLOSE_RM = 'Closing stock of raw materials';

export const mcqMaterialsConsumedTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-raw-materials-consumed', 'c9', 'medium'),
  generate: withRetries((rng) => {
    const { firm, material } = maker(rng);
    const y = pickYear(rng);
    const [open, buy, carriage, close] = [rng.step(15000, 80000, 1000), rng.step(200000, 700000, 5000), rng.step(5000, 20000, 500), rng.step(15000, 80000, 1000)];
    const used = open + buy + carriage - close;
    return numericMcq(rng, {
      prompt: rich(`${firm} uses ${material}. From the figures below, find the raw materials consumed in the year ended ${yearEnd(y)}.`, [amounts([[OPEN_RM, open], [BUY_RM, buy], [CARRIAGE, carriage], [CLOSE_RM, close]])]),
      conventions: [FY_END],
      hints: ['Add what was there and what came in, then take off what is left.', 'The cost of bringing the materials in is a part of their cost.'],
      working: [{ title: 'Raw materials consumed', text: `${rupees(open)} + ${rupees(buy)} + ${rupees(carriage)} - ${rupees(close)} = ${rupees(used)}` }],
      explanation: `Materials worth ${rupees(open + buy + carriage)} were there to be used and ${rupees(close)} is left, so ${rupees(used)} was used up.`,
      answer: used,
      errors: [
        err(used - carriage, 'Left out the carriage inwards.', 'Carriage paid to bring the materials in adds to their cost.', true),
        err(used - open + 2 * close - open, 'Added the closing stock and deducted the opening stock.', 'The opening stock was there to be used; the closing stock was not used.'),
        err(used + close, 'Did not deduct the closing stock.', 'Materials still in hand have not been consumed.'),
        err(used - open, 'Left out the opening stock.', 'Materials left from last year were also there to be used.'),
      ],
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify: (q) => shows(q, shown(q, OPEN_RM) + shown(q, BUY_RM) + shown(q, CARRIAGE) - shown(q, CLOSE_RM)),
};

// ---------------------------------------------------------------- c9: cost of goods manufactured

const OPEN_WIP = 'Opening work-in-progress';
const CLOSE_WIP = 'Closing work-in-progress';
const USED = 'Raw materials consumed';
const WAGES = 'Factory wages';
const OVERHEAD = ['Factory rent', 'Depreciation on factory machines', 'Salary of the factory manager', 'Factory power'];
const OFFICE = ['Office salaries', 'Advertisement', 'Office rent'];

export const mcqCostOfManufactureTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-cost-of-manufacture', 'c9', 'complex'),
  generate: withRetries((rng) => {
    const { firm } = maker(rng);
    const y = pickYear(rng);
    const [overhead, office] = [rng.pick(OVERHEAD), rng.pick(OFFICE)];
    const [open, close] = [rng.step(8000, 45000, 1000), rng.step(8000, 45000, 1000)];
    const [used, wages, factory, other] = [rng.step(180000, 500000, 5000), rng.step(90000, 250000, 5000), rng.step(20000, 90000, 2000), rng.step(20000, 90000, 2000)];
    if (Math.abs(open - close) < 4000) return null;
    const cost = open + used + wages + factory - close;
    const rows = rng.shuffle<[string, number]>([[OPEN_WIP, open], [CLOSE_WIP, close], [USED, used], [WAGES, wages], [overhead, factory], [office, other]]);
    return numericMcq(rng, {
      prompt: rich(`What is the cost of goods manufactured by ${firm} in the year ended ${yearEnd(y)}, to be carried to its Trading Account?`, [amounts(rows)]),
      conventions: [FY_END],
      hints: ['Leave out any cost that has nothing to do with the factory.', 'Goods half made at the start were finished this year; those half made at the end were not.'],
      working: [
        { title: 'Costs of the factory', text: `${rupees(used)} + ${rupees(wages)} + ${rupees(factory)} = ${rupees(used + wages + factory)}` },
        { title: 'Work-in-progress', text: `${rupees(used + wages + factory)} + ${rupees(open)} - ${rupees(close)} = ${rupees(cost)}` },
      ],
      explanation: `The year’s factory costs, plus the opening and less the closing work-in-progress, come to ${rupees(cost)}. ${office} is charged in the Profit and Loss Account.`,
      answer: cost,
      errors: [
        err(cost + other, `Included ${office.toLowerCase()}.`, 'It is not a cost of making the goods, so it goes to the Profit and Loss Account.', true),
        err(cost - 2 * open + 2 * close, 'Took the work-in-progress the wrong way round.', 'Opening work-in-progress is added and closing work-in-progress is deducted.'),
        err(cost + close, 'Did not deduct the closing work-in-progress.', 'Goods still half made at the end are not finished goods of this year.'),
        err(cost - factory, `Left out ${overhead.toLowerCase()}.`, 'It is a cost of running the factory, so it is part of the cost of the goods made there.'),
      ],
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify(q) {
    const factory = q.prompt.tables?.[0]?.rows.filter((r) => OVERHEAD.includes(r[0] ?? '')).map((r) => readAmount(r[1])) ?? [];
    return factory.length === 1 && shows(q, shown(q, OPEN_WIP) + shown(q, USED) + shown(q, WAGES) + sumOf(factory) - shown(q, CLOSE_WIP));
  },
};

// ---------------------------------------------------------------- c9: gross profit of a firm that makes its goods

const MADE = 'Cost of goods manufactured';
const OPEN_FG = 'Opening stock of finished goods';
const CLOSE_FG = 'Closing stock of finished goods';
const CLOSE_MATERIALS = 'Closing stock of raw materials';

export const mcqMakersGrossProfitTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-gross-profit-of-a-maker', 'c9', 'complex'),
  generate: withRetries((rng) => {
    const { firm } = maker(rng);
    const y = pickYear(rng);
    const made = rng.step(300000, 800000, 5000);
    const [open, close, materials] = [rng.step(20000, 90000, 1000), rng.step(20000, 90000, 1000), rng.step(10000, 40000, 1000)];
    const sold = open + made - close;
    const gp = Math.round((sold * rng.int(18, 40)) / 100 / 1000) * 1000;
    const returns = rng.step(5000, 20000, 1000);
    const sales = sold + gp + returns;
    if (Math.abs(open - close) < 4000) return null;
    return numericMcq(rng, {
      prompt: rich(`${firm} has drawn up its Manufacturing Account for the year ended ${yearEnd(y)}. Find its gross profit.`, [
        amounts([[MADE, made], [OPEN_FG, open], [CLOSE_FG, close], [CLOSE_MATERIALS, materials], ['Sales', sales], ['Sales returns', returns]]),
      ]),
      conventions: [FY_END, 'Raw materials were taken into account in finding the cost of goods manufactured.'],
      hints: ['The cost of goods manufactured takes the place of purchases.', 'Which of the stocks belongs in the Trading Account?'],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(open)} + ${rupees(made)} - ${rupees(close)} = ${rupees(sold)}` },
        { title: 'Net sales', text: `${rupees(sales)} - ${rupees(returns)} = ${rupees(sales - returns)}` },
        { title: 'Gross profit', text: `${rupees(sales - returns)} - ${rupees(sold)} = ${rupees(gp)}` },
      ],
      explanation: `Only the stocks of finished goods enter the Trading Account. Net sales of ${rupees(sales - returns)} less goods costing ${rupees(sold)} leave ${rupees(gp)}.`,
      answer: gp,
      errors: [
        err(gp + materials, 'Also credited the closing stock of raw materials.', 'Raw materials were dealt with in the Manufacturing Account.', true),
        err(gp + returns, 'Did not deduct the sales returns.', 'Goods that customers sent back are not sales.'),
        err(gp + 2 * open - 2 * close, 'Took the stocks of finished goods the wrong way round.', 'The opening stock adds to the cost of goods sold and the closing stock reduces it.'),
        err(gp + open, 'Left out the opening stock of finished goods.', 'Goods finished last year and sold this year are a cost of this year’s sales.'),
      ],
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify: (q) => shows(q, shown(q, 'Sales') - shown(q, 'Sales returns') - (shown(q, OPEN_FG) + shown(q, MADE) - shown(q, CLOSE_FG))),
};

// ---------------------------------------------------------------- c2: a draft net profit put right

interface Omission {
  text: (n: number) => string;
  test: RegExp;
  /** Effect on the net profit when it is put right. */
  sign: 1 | -1;
  why: string;
}
const OMITTED: Omission[] = [
  { text: (n) => `Salaries of ${rupees(n)} for March are unpaid.`, test: /^Salaries of .* unpaid\.$/, sign: -1, why: 'Unpaid salaries are an expense of the year, so they reduce the profit.' },
  { text: (n) => `Depreciation of ${rupees(n)} on furniture is to be charged.`, test: /^Depreciation of/, sign: -1, why: 'Depreciation is an expense, so it reduces the profit.' },
  { text: (n) => `Bad debts of ${rupees(n)} are to be written off.`, test: /^Bad debts of/, sign: -1, why: 'Bad debts are a loss, so they reduce the profit.' },
  { text: (n) => `Insurance of ${rupees(n)} was paid for next year.`, test: /^Insurance of/, sign: 1, why: 'Insurance paid for next year is not an expense of this year, so the profit rises.' },
  { text: (n) => `Commission of ${rupees(n)} earned is still to be received.`, test: /^Commission of/, sign: 1, why: 'Commission earned is income of this year, so the profit rises.' },
  { text: (n) => `Rent of ${rupees(n)} received from a tenant belongs to next year.`, test: /^Rent of/, sign: -1, why: 'Rent received for next year is not income of this year, so the profit falls.' },
];

export const mcqDraftProfitTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-draft-profit-corrected', 'c2', 'complex'),
  generate: withRetries((rng) => {
    const firm = rng.pick(['Meera Textiles', 'Vikram Paints', 'Tara Book House', 'Sahil Electricals', 'Nandini Footwear', 'Rohan Sports Corner', 'Priya Toy World']);
    const y = pickYear(rng);
    const draft = rng.step(120000, 400000, 1000);
    const picked = rng.shuffle([...rng.shuffle(OMITTED.filter((o) => o.sign === -1)).slice(0, 2), rng.pick(OMITTED.filter((o) => o.sign === 1))]);
    const items = picked.map((o) => ({ ...o, n: rng.step(3000, 20000, 500) }));
    const right = draft + sumOf(items.map((i) => i.sign * i.n));
    const turned = (i: (typeof items)[number], key?: true): CommonError<number> => err(right - 2 * i.sign * i.n, `Adjusted the wrong way for the item “${i.text(i.n).replace(/\.$/, '')}”.`, i.why, key);
    return numericMcq(rng, {
      prompt: rich(`The draft accounts of ${firm} for the year ended ${yearEnd(y)} show a net profit of ${rupees(draft)}. The items below were then found to have been left out. What is the correct net profit?`, [
        table(['No.', 'Item'], items.map((i, k) => [String(k + 1), i.text(i.n)])),
      ]),
      conventions: [FY_END],
      hints: ['For each item, ask whether it makes the profit of this year higher or lower.'],
      working: [
        ...items.map((i, k) => ({ title: `Item ${k + 1}`, text: `${i.why} ${i.sign === 1 ? 'Add' : 'Deduct'} ${rupees(i.n)}.` })),
        { title: 'Correct net profit', text: `${rupees(draft)}${items.map((i) => ` ${i.sign === 1 ? '+' : '-'} ${rupees(i.n)}`).join('')} = ${rupees(right)}` },
      ],
      explanation: `Expenses and losses of the year are deducted, and amounts that belong to next year are taken out. The net profit comes to ${rupees(right)}.`,
      answer: right,
      errors: items.sort((a, b) => b.sign - a.sign).map((i, k) => turned(i, k === 0 ? true : undefined)),
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify(q) {
    const draft = rupeesIn(q.prompt.text)[0] ?? NaN;
    const effects = (q.prompt.tables?.[0]?.rows ?? []).map(([, text = '']) => (OMITTED.find((o) => o.test.test(text))?.sign ?? NaN) * (rupeesIn(text)[0] ?? NaN));
    return effects.length === 3 && shows(q, draft + sumOf(effects));
  },
};

// ---------------------------------------------------------------- c3: total of a short Balance Sheet

const CAP = 'Capital on 1 April';
const PROFIT = 'Net profit for the year';
const DRAW = 'Drawings';

export const mcqBalanceSheetTotalTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-balance-sheet-total', 'c3', 'complex'),
  generate: withRetries((rng) => {
    const firm = rng.pick(['Kaveri Provision Stores', 'Arjun Hardware Mart', 'Imran Crockery House', 'Fatima Dry Fruits', 'Gurpreet Auto Spares', 'Sunita Kitchenware', 'Deepak Steel Traders']);
    const y = pickYear(rng);
    const [cap, profit, draw, creditors, unpaid, prepaid] = [rng.step(200000, 600000, 5000), rng.step(60000, 180000, 1000), rng.step(20000, 80000, 1000), rng.step(30000, 120000, 1000), rng.step(5000, 18000, 500), rng.step(4000, 15000, 500)];
    const total = cap + profit - draw + creditors + unpaid;
    return numericMcq(rng, {
      prompt: rich(`The figures below are from the books of ${firm} after all adjustments. What is the total of its Balance Sheet as at ${yearEnd(y)}?`, [
        amounts([[CAP.replace('1 April', yearStart(y)), cap], [PROFIT, profit], [DRAW, draw], ['Sundry creditors', creditors], ['Outstanding expenses', unpaid], ['Prepaid expenses', prepaid]]),
      ]),
      conventions: [FY_END, 'There are no other liabilities.'],
      hints: ['Both sides have the same total, so build up the side for which you have every figure.'],
      working: [
        { title: 'Closing capital', text: `${rupees(cap)} + ${rupees(profit)} - ${rupees(draw)} = ${rupees(cap + profit - draw)}` },
        { title: 'Total', text: `${rupees(cap + profit - draw)} + ${rupees(creditors)} + ${rupees(unpaid)} = ${rupees(total)}` },
      ],
      explanation: `The capital and liabilities side can be added up in full: closing capital, creditors and unpaid expenses make ${rupees(total)}. Prepaid expenses are one of the assets on the other side.`,
      answer: total,
      errors: [
        err(total + prepaid, 'Added the prepaid expenses as a liability.', 'Prepaid expenses are an asset, already part of the other side.', true),
        err(total + draw, 'Did not deduct the drawings.', 'Drawings reduce the capital.'),
        err(total - unpaid, 'Left out the outstanding expenses.', 'Expenses still to be paid are a liability.'),
        err(total - profit, 'Left out the net profit.', 'The profit of the year belongs to the proprietor and is added to capital.'),
      ],
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const cap = readAmount(rows.find((r) => /^Capital on/.test(r[0] ?? ''))?.[1]);
    return shows(q, cap + shown(q, PROFIT) - shown(q, DRAW) + shown(q, 'Sundry creditors') + shown(q, 'Outstanding expenses'));
  },
};

export const examOnlyTemplates: Template[] = [
  mcqManufacturingItemTemplate,
  mcqMaterialsConsumedTemplate,
  mcqCostOfManufactureTemplate,
  mcqMakersGrossProfitTemplate,
  mcqDraftProfitTemplate,
  mcqBalanceSheetTotalTemplate,
];
