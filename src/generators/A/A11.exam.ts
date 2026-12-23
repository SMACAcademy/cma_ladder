/**
 * A11 multiple choice added for the Foundation paper: the Manufacturing Account of a firm that makes its goods (c9), a
 * draft net profit put right (c2), the total of a short Balance Sheet (c3), goods on approval at the year end (c2, c3)
 * and a manager’s commission on net profit (c2). Each `verify` reads the printed figures back and works the answer out
 * again.
 */
import type { CommonError, Difficulty, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, answerText, numericMcq, shows, textMcq, withRetries } from '../shared/objective';
import { FY_END, TOPIC, err, pickTrader, pickYear, readAmount, rupees, rupeesIn, sumOf, yearEnd, yearStart } from './A11.shared';

const meta = (id: string, conceptId: string, difficulty: Difficulty, version = 1) => ({ id, topicId: TOPIC, conceptId, kind: 'mcq' as const, difficulty, version, marks: difficulty === 'complex' ? 2 : 1 });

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
  ...meta('A11.mcq-raw-materials-consumed', 'c9', 'medium', 2),
  generate: withRetries((rng) => {
    const { firm, material } = maker(rng);
    const y = pickYear(rng);
    const [open, buy, carriage, close] = [rng.step(15000, 80000, 1000), rng.step(200000, 700000, 5000), rng.step(5000, 20000, 500), rng.step(15000, 80000, 1000)];
    const used = open + buy + carriage - close;
    return numericMcq(rng, {
      prompt: rich(`${firm} uses ${material}. From the figures below, find the raw materials consumed in the year ended ${yearEnd(y)}.`, [amounts([[OPEN_RM, open], [BUY_RM, buy], [CARRIAGE, carriage], [CLOSE_RM, close]])]),
      conventions: [FY_END],
      hints: ['Add what was there and what came in, then take off what is left.', 'The cost of bringing the materials in is a part of their cost.'],
      working: [{ title: 'Raw materials consumed', text: `${rupees(open)} + ${rupees(buy)} + ${rupees(carriage)} − ${rupees(close)} = ${rupees(used)}` }],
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
  ...meta('A11.mcq-cost-of-manufacture', 'c9', 'complex', 2),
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
        { title: 'Work-in-progress', text: `${rupees(used + wages + factory)} + ${rupees(open)} − ${rupees(close)} = ${rupees(cost)}` },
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
  ...meta('A11.mcq-gross-profit-of-a-maker', 'c9', 'complex', 2),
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
        { title: 'Cost of goods sold', text: `${rupees(open)} + ${rupees(made)} − ${rupees(close)} = ${rupees(sold)}` },
        { title: 'Net sales', text: `${rupees(sales)} − ${rupees(returns)} = ${rupees(sales - returns)}` },
        { title: 'Gross profit', text: `${rupees(sales - returns)} − ${rupees(sold)} = ${rupees(gp)}` },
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
  ...meta('A11.mcq-draft-profit-corrected', 'c2', 'complex', 2),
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
        { title: 'Correct net profit', text: `${rupees(draft)}${items.map((i) => ` ${i.sign === 1 ? '+' : '−'} ${rupees(i.n)}`).join('')} = ${rupees(right)}` },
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
  ...meta('A11.mcq-balance-sheet-total', 'c3', 'complex', 2),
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
        { title: 'Closing capital', text: `${rupees(cap)} + ${rupees(profit)} − ${rupees(draw)} = ${rupees(cap + profit - draw)}` },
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

// ---------------------------------------------------------------- c2, c3: goods sent on approval at the year end

const APPROVAL = 'Goods are sold only when the customer approves them.';

export const mcqApprovalProfitTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-goods-on-approval-profit', 'c2', 'medium'),
  generate: withRetries((rng) => {
    const { firm, goods } = pickTrader(rng);
    const y = pickYear(rng);
    const cost = rng.step(10000, 60000, 1000);
    const price = cost * (1 + rng.pick([20, 25, 30, 40, 50]) / 100);
    const draft = rng.step(150000, 450000, 1000);
    const right = draft - price + cost;
    return numericMcq(rng, {
      prompt: rich(
        `${firm} sent ${goods} costing ${rupees(cost)} to a customer on approval in March ${y + 1} and recorded a sale of ${rupees(price)}. On ${yearEnd(y)} the customer had not yet replied, and the goods were left out of the closing stock. The draft net profit is ${rupees(draft)}. What is the correct net profit?`,
      ),
      conventions: [FY_END, APPROVAL],
      hints: ['There has been no sale yet, so whose goods are they?', 'One correction is at the selling price and the other at cost.'],
      working: [
        { title: 'Reverse the sale', text: `${rupees(draft)} − ${rupees(price)} = ${rupees(draft - price)}` },
        { title: 'Add the goods to closing stock, at cost', text: `${rupees(draft - price)} + ${rupees(cost)} = ${rupees(right)}` },
      ],
      explanation: `The sale of ${rupees(price)} comes out, and the goods join the closing stock at their cost of ${rupees(cost)}. The profit falls by the difference, ${rupees(price - cost)}, which has not been earned.`,
      answer: right,
      errors: [
        err(draft - price, 'Reversed the sale but left the goods out of the closing stock.', 'The goods still belong to the firm, so they are part of its stock at cost.', true),
        err(draft + price - cost, 'Added the profit on the goods instead of taking it out.', 'The draft already counts this profit, and it has not been earned.'),
        err(draft - cost, 'Took the cost of the goods off the profit.', 'The sale is reversed at the selling price, and the cost is then added to the closing stock.'),
        err(draft + cost, 'Added the goods to the stock but did not reverse the sale.', 'The same goods cannot be both sold and in stock.'),
      ],
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify(q) {
    const [cost = NaN, price = NaN, draft = NaN] = rupeesIn(q.prompt.text);
    return shows(q, draft - (price - cost));
  },
};

const DRAFT_DEBTORS = 'Sundry debtors';
const DRAFT_STOCK = 'Closing stock, at cost';
const debtorsAndStock = (debtors: number, stock: number) => `Debtors ${rupees(debtors)}; closing stock ${rupees(stock)}`;

export const mcqApprovalBalanceSheetTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-goods-on-approval-balance-sheet', 'c3', 'medium'),
  generate(rng) {
    const { firm, goods } = pickTrader(rng);
    const y = pickYear(rng);
    const cost = rng.step(8000, 40000, 1000);
    const price = cost * (1 + rng.pick([20, 25, 30, 40, 50]) / 100);
    const debtors = rng.step(120000, 300000, 1000);
    const stock = rng.step(60000, 200000, 1000);
    const right = debtorsAndStock(debtors - price, stock + cost);
    return textMcq(rng, {
      prompt: rich(
        `The draft figures of ${firm} on ${yearEnd(y)} are below. ${goods.charAt(0).toUpperCase()}${goods.slice(1)} costing ${rupees(cost)}, sent to a customer on approval, had been recorded as a credit sale of ${rupees(price)}. The customer has not yet replied. Which figures should the Balance Sheet show?`,
        [amounts([[DRAFT_DEBTORS, debtors], [DRAFT_STOCK, stock]])],
      ),
      conventions: [APPROVAL, 'The closing stock was counted without these goods.'],
      hints: ['A customer who has not accepted the goods owes nothing for them.', 'At what value is stock shown?'],
      working: [
        { title: 'Debtors', text: `${rupees(debtors)} − ${rupees(price)} = ${rupees(debtors - price)}` },
        { title: 'Closing stock', text: `${rupees(stock)} + ${rupees(cost)} = ${rupees(stock + cost)}` },
      ],
      explanation: `The debtor was recorded at the selling price, so ${rupees(price)} comes off debtors. The goods are still the firm’s own and join the stock at their cost, ${rupees(cost)}.`,
      correct: right,
      errors: [
        err(debtorsAndStock(debtors - price, stock + price), 'Valued the goods in stock at the selling price.', 'Stock is shown at cost; the selling price would count a profit not yet earned.', true),
        ...rng.shuffle([
          err(debtorsAndStock(debtors - cost, stock + cost), 'Took the cost of the goods off debtors.', 'The customer was charged with the selling price, so that is what comes off.'),
          err(debtorsAndStock(debtors - price, stock), 'Left the goods out of the closing stock.', 'Until the customer accepts them, the goods belong to the firm.'),
          err(debtorsAndStock(debtors, stock + cost), 'Left the customer among the debtors.', 'No sale has taken place, so the customer owes nothing yet.'),
        ]).slice(0, 2),
      ],
    });
  },
  verify(q) {
    const [cost = NaN, price = NaN] = rupeesIn(q.prompt.text);
    return answerText(q) === debtorsAndStock(shown(q, DRAFT_DEBTORS) - price, shown(q, DRAFT_STOCK) + cost);
  },
};

// ---------------------------------------------------------------- c2: commission of the manager on net profit

export const mcqManagerCommissionTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-manager-commission', 'c2', 'medium'),
  generate: withRetries((rng) => {
    const { firm } = pickTrader(rng);
    const y = pickYear(rng);
    const rate = rng.pick([5, 8, 10, 12]);
    const after = rng.bool();
    // Steps that keep both commissions in whole rupees without making the answer the only round figure.
    const profit = (100 + rate) * rng.step(1000, 4000, rate % 5 === 0 ? 20 : 25);
    const gross = Math.round((profit * rng.pick([1.5, 1.8, 2, 2.4])) / 1000) * 1000;
    const [onBefore, onAfter] = [(profit * rate) / 100, (profit * rate) / (100 + rate)];
    const commission = after ? onAfter : onBefore;
    return numericMcq(rng, {
      prompt: rich(
        `For the year ended ${yearEnd(y)}, ${firm} has a gross profit of ${rupees(gross)} and a net profit of ${rupees(profit)} before any commission to the manager. The manager is entitled to ${rate}% of the net profit ${after ? 'after' : 'before'} charging this commission. Find the commission.`,
      ),
      conventions: [FY_END],
      hints: [after ? 'The commission is a part of the profit given: what is left is 100, and the commission is the rate on that 100.' : 'Is the profit given the one on which the rate is worked?'],
      working: [
        after
          ? { title: 'Commission', text: `${rupees(profit)} × ${rate} ÷ ${100 + rate} = ${rupees(commission)}` }
          : { title: 'Commission', text: `${rupees(profit)} × ${rate} ÷ 100 = ${rupees(commission)}` },
      ],
      explanation: after
        ? `The profit left is 100 parts and the commission ${rate} parts, so the profit given is ${100 + rate} parts. Check: ${rate}% of ${rupees(profit - commission)} is ${rupees(commission)}.`
        : `The rate applies to the profit as it stands before the commission, which is the figure given: ${rupees(commission)}.`,
      answer: commission,
      errors: [
        after
          ? err(onBefore, 'Worked the rate on the profit before the commission.', `The rate is on the profit left after the commission, so divide by ${100 + rate}, not by 100.`, true)
          : err(onAfter, 'Worked the rate on the profit after the commission.', 'The agreement says before charging the commission, so divide by 100.', true),
        err((gross * rate) / 100, 'Worked the rate on the gross profit.', 'The agreement gives the manager a share of the net profit.'),
        err((profit * rate) / (100 - rate), `Divided by ${100 - rate} instead.`, after ? `The profit left is 100 parts and the commission comes on top, so the profit given is ${100 + rate} parts, not ${100 - rate}.` : 'The rate applies directly to the profit given, so it is only multiplied by the rate.'),
        err((gross * rate) / (100 + rate), `Took the gross profit and divided by ${100 + rate}.`, 'The agreement gives the manager a share of the net profit.'),
      ],
      format: RUPEES,
      minGap: 50,
    });
  }),
  verify(q) {
    const profit = rupeesIn(q.prompt.text)[1] ?? NaN;
    const rate = Number(/entitled to (\d+)%/.exec(q.prompt.text)?.[1]);
    // On the profit after the commission c: c = rate% of (profit − c).
    return shows(q, /after charging/.test(q.prompt.text) ? profit - profit / (1 + rate / 100) : (rate * profit) / 100);
  },
};

export const mcqProfitAfterCommissionTemplate: Template<McqQuestion> = {
  ...meta('A11.mcq-profit-after-commission', 'c2', 'complex'),
  generate: withRetries((rng) => {
    const { firm } = pickTrader(rng);
    const y = pickYear(rng);
    const rate = rng.pick([5, 8, 10, 12]);
    const omitted = rng.pick(OMITTED);
    const [left, n] = [100 * rng.step(1000, 4000, 5), (100 + rate) * rng.step(50, 150, 50)];
    const profit = ((100 + rate) * left) / 100;
    const draft = profit - omitted.sign * n;
    const share = (p: number) => (p * 100) / (100 + rate);
    return numericMcq(rng, {
      prompt: rich(
        `The draft net profit of ${firm} for the year ended ${yearEnd(y)} is ${rupees(draft)}, before the item below and before the manager’s commission. The manager is entitled to ${rate}% of the net profit after charging the commission. What net profit is carried to the Capital Account?`,
        [table(['Item left out'], [[omitted.text(n)]])],
      ),
      conventions: [FY_END],
      hints: ['Correct the profit for the item first.', `If the profit left is 100, the profit before the commission is ${100 + rate}.`],
      working: [
        { title: 'Profit before commission', text: `${rupees(draft)} ${omitted.sign === 1 ? '+' : '−'} ${rupees(n)} = ${rupees(profit)}` },
        { title: 'Commission', text: `${rupees(profit)} × ${rate} ÷ ${100 + rate} = ${rupees(profit - left)}` },
        { title: 'Net profit', text: `${rupees(profit)} − ${rupees(profit - left)} = ${rupees(left)}` },
      ],
      explanation: `${omitted.why} The commission of ${rupees(profit - left)} is itself an expense, and it is ${rate}% of the ${rupees(left)} that is left.`,
      answer: left,
      errors: [
        err(profit - (profit * rate) / 100, 'Worked the commission on the profit before charging it.', `The rate is on the profit left after the commission, so divide by ${100 + rate}, not by 100.`, true),
        err(share(draft), 'Left out the correction for the item.', omitted.why),
        err(share(draft - omitted.sign * n), 'Corrected the profit the wrong way for the item.', omitted.why),
        err(profit, 'Stopped at the profit before the commission.', 'The commission is an expense of the year, so it is charged before the profit goes to capital.'),
      ],
      format: RUPEES,
      minGap: 200,
    });
  }),
  verify(q) {
    const draft = rupeesIn(q.prompt.text)[0] ?? NaN;
    const text = q.prompt.tables?.[0]?.rows[0]?.[0] ?? '';
    const sign = OMITTED.find((o) => o.test.test(text))?.sign ?? NaN;
    const rate = Number(/entitled to (\d+)%/.exec(q.prompt.text)?.[1]);
    return shows(q, (draft + sign * (rupeesIn(text)[0] ?? NaN)) / (1 + rate / 100));
  },
};

export const examOnlyTemplates: Template[] = [
  mcqManufacturingItemTemplate,
  mcqMaterialsConsumedTemplate,
  mcqCostOfManufactureTemplate,
  mcqMakersGrossProfitTemplate,
  mcqDraftProfitTemplate,
  mcqBalanceSheetTotalTemplate,
  mcqApprovalProfitTemplate,
  mcqApprovalBalanceSheetTemplate,
  mcqManagerCommissionTemplate,
  mcqProfitAfterCommissionTemplate,
];
