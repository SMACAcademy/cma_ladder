/**
 * A13 multiple choice added for the Foundation paper: the canteen of a club and a draft surplus put right (c1), a Life
 * Membership Fund and furniture sold in the year (c4), a building paid for out of its fund (c6) and the capital fund
 * worked back from the closing balances (c7). Each `verify` reads the printed figures back and works the answer out again.
 */
import type { Difficulty, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, numericMcq, shows, withRetries } from '../shared/objective';
import { FY_END, TOPIC, err, lower, pickOrg, pickYear, readAmount, rupees, rupeesIn, yearEnd, yearStart } from './A13.shared';

const meta = (id: string, conceptId: string, difficulty: Difficulty, version = 1) => ({ id, topicId: TOPIC, conceptId, kind: 'mcq' as const, difficulty, version, marks: difficulty === 'complex' ? 2 : 1 });

type Rows = [label: string, amount: number][];
const amounts = (r: Rows) => table(['Item', 'Amount'], r.map(([label, n]) => [label, rupees(n)]));
/** The figure printed beside the first label that starts with `start`. */
const shown = (q: McqQuestion, start: string) => readAmount(q.prompt.tables?.[0]?.rows.find((r) => (r[0] ?? '').startsWith(start))?.[1]);

// ---------------------------------------------------------------- c1: the canteen

const OUTLETS = ['canteen', 'restaurant', 'snack bar', 'tea room'];
const OPEN_FOOD = 'Opening stock of food and drinks';
const BUY_FOOD = 'Purchases of food and drinks';
const COOK = 'Wages of the cook';
const CLOSE_FOOD = 'Closing stock of food and drinks';
const SALES = 'Sales';

export const mcqCanteenProfitTemplate: Template<McqQuestion> = {
  ...meta('A13.mcq-canteen-profit', 'c1', 'medium', 2),
  generate: withRetries((rng) => {
    const o = pickOrg(rng);
    const y = pickYear(rng);
    const outlet = rng.pick(OUTLETS);
    const [open, buy, cook, close] = [rng.step(4000, 15000, 500), rng.step(80000, 200000, 2000), rng.step(24000, 60000, 2000), rng.step(4000, 15000, 500)];
    const cost = open + buy + cook - close;
    const sales = cost + rng.step(20000, 60000, 500);
    const profit = sales - cost;
    if (Math.abs(open - close) < 2000) return null;
    return numericMcq(rng, {
      prompt: rich(`${o.name} runs a ${outlet} for its members and keeps a separate Trading Account for it. What profit of the ${outlet} is taken to the Income and Expenditure Account of the year to ${yearEnd(y)}?`, [
        amounts([[SALES, sales], [OPEN_FOOD, open], [BUY_FOOD, buy], [COOK, cook], [CLOSE_FOOD, close]]),
      ]),
      conventions: [FY_END],
      hints: ['Work it out like the Trading Account of a shop.', 'Closing stock has not been sold, so it is taken off the cost.'],
      working: [
        { title: 'Cost of what was sold', text: `${rupees(open)} + ${rupees(buy)} + ${rupees(cook)} − ${rupees(close)} = ${rupees(cost)}` },
        { title: 'Profit', text: `${rupees(sales)} − ${rupees(cost)} = ${rupees(profit)}` },
      ],
      explanation: `The ${outlet} sold for ${rupees(sales)} what cost it ${rupees(cost)}. Only the profit of ${rupees(profit)} is income of the organisation.`,
      answer: profit,
      errors: [
        err(profit - close, 'Did not take off the closing stock.', 'Food and drinks still in hand are not a cost of this year’s sales.', true),
        err(profit + 2 * open - 2 * close, 'Took the two stocks the wrong way round.', 'Opening stock is added to the cost and closing stock is deducted.'),
        err(profit + cook, 'Left out the wages of the cook.', `The cook works only for the ${outlet}, so the wages are a cost of running it.`),
        err(profit + open, 'Left out the opening stock.', 'The stock in hand on 1 April was sold this year, so it is part of the cost.'),
      ],
      format: RUPEES,
      minGap: 500,
    });
  }),
  verify: (q) => shows(q, shown(q, SALES) + shown(q, CLOSE_FOOD) - shown(q, OPEN_FOOD) - shown(q, BUY_FOOD) - shown(q, COOK)),
};

// ---------------------------------------------------------------- c1: a draft surplus put right

interface Slip {
  text: (x: string) => string;
  /** How the surplus moves when the slip is put right. */
  sign: 1 | -1;
  wrong: string;
  why: string;
}
const CAPITAL_SLIPS: Slip[] = [
  { text: (x) => `A legacy of ${x} was credited as income.`, sign: -1, wrong: 'Left the legacy in the surplus.', why: 'A legacy is a capital receipt: it goes to the capital fund.' },
  { text: (x) => `A donation of ${x} for a new building was credited as income.`, sign: -1, wrong: 'Left the donation for the building in the surplus.', why: 'A donation for a stated purpose goes to a fund for that purpose.' },
  { text: (x) => `Life membership fees of ${x} were credited as income.`, sign: -1, wrong: 'Left the life membership fees in the surplus.', why: 'Life membership fees are a capital receipt here: they go to the capital fund.' },
];
const RAISING: Slip[] = [
  { text: (x) => `Subscriptions of ${x} due for the year but unpaid were left out.`, sign: 1, wrong: 'Deducted the unpaid subscriptions.', why: 'Subscriptions due are income of the year, so the surplus goes up.' },
  { text: (x) => `Insurance of ${x} paid for next year was charged as an expense.`, sign: 1, wrong: 'Deducted the insurance paid for next year.', why: 'Insurance for next year is not an expense of this year, so the surplus goes up.' },
  { text: (x) => `Hall rent of ${x} earned but not received was left out.`, sign: 1, wrong: 'Deducted the hall rent not received.', why: 'The hall rent was earned this year, so the surplus goes up.' },
];
const LOWERING: Slip[] = [
  { text: (x) => `Depreciation of ${x} on furniture was left out.`, sign: -1, wrong: 'Added the depreciation.', why: 'Depreciation is an expense, so the surplus goes down.' },
  { text: (x) => `Unpaid salaries of ${x} were left out.`, sign: -1, wrong: 'Added the unpaid salaries.', why: 'Unpaid salaries are an expense of this year, so the surplus goes down.' },
  { text: (x) => `Subscriptions of ${x} received for next year were credited as income.`, sign: -1, wrong: 'Added the subscriptions for next year.', why: 'Subscriptions for next year are not income yet, so the surplus goes down.' },
];

export const mcqSurplusCorrectedTemplate: Template<McqQuestion> = {
  ...meta('A13.mcq-surplus-corrected', 'c1', 'complex', 2),
  generate: withRetries((rng) => {
    const o = pickOrg(rng);
    const y = pickYear(rng);
    const [capital, up, down] = [rng.pick(CAPITAL_SLIPS), rng.pick(RAISING), rng.pick(LOWERING)];
    const [big, add, less] = [rng.step(20000, 60000, 1000), rng.step(3000, 15000, 500), rng.step(3000, 15000, 500)];
    if (Math.abs(add - less) < 1500) return null;
    const draft = big + rng.step(35000, 90000, 500);
    const right = draft - big + add - less;
    const facts = rng.shuffle([capital.text(rupees(big)), up.text(rupees(add)), down.text(rupees(less))]);
    return numericMcq(rng, {
      prompt: rich([`The draft Income and Expenditure Account of ${o.name} for the year ended ${yearEnd(y)} shows a surplus of ${rupees(draft)}. These mistakes were then found:`, ...facts.map((f) => `• ${f}`), 'What is the correct surplus?'].join('\n')),
      conventions: [FY_END, ...(capital.text('').startsWith('Life') ? ['Life membership fees are added to the capital fund.'] : [])],
      hints: ['Take one mistake at a time: should the surplus go up or down?', 'A capital receipt is not income, however large it is.'],
      working: [{ title: 'Correct surplus', text: `${rupees(draft)} − ${rupees(big)} + ${rupees(add)} − ${rupees(less)} = ${rupees(right)}` }],
      explanation: `${capital.why} ${up.why} ${down.why} The correct surplus is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(right + big, capital.wrong, capital.why, true),
        err(right - 2 * add, up.wrong, up.why),
        err(right + 2 * less, down.wrong, down.why),
      ],
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify(q) {
    const lines = q.prompt.text.split('\n').filter((l) => l.startsWith('• '));
    const [draft] = rupeesIn(q.prompt.text);
    if (draft === undefined || lines.length !== 3) return false;
    let v = draft;
    for (const l of lines) {
      const x = rupeesIn(l)[0] ?? NaN;
      v += /due for the year but unpaid|paid for next year|earned but not received/.test(l) ? x : /legacy|new building|Life membership|Depreciation|Unpaid salaries|received for next year/.test(l) ? -x : NaN;
    }
    return shows(q, v);
  },
};

// ---------------------------------------------------------------- c4: a Life Membership Fund

const LM_OPEN = 'Life Membership Fund on 1 April';
const LM_NEW = 'Life membership fees received in the year';

export const mcqLifeFundTemplate: Template<McqQuestion> = {
  ...meta('A13.mcq-life-membership-fund', 'c4', 'medium', 2),
  generate: withRetries((rng) => {
    const o = pickOrg(rng);
    const y = pickYear(rng);
    const [old, joined, fee, part] = [rng.int(20, 60), rng.int(5, 15), rng.step(5000, 12000, 1000), rng.step(400, 1000, 100)];
    const open = old * rng.step(3000, 4500, 500);
    const fresh = joined * fee;
    const share = (old + joined) * part;
    const close = open + fresh - share;
    return numericMcq(rng, {
      prompt: rich(
        `${o.name} keeps a Life Membership Fund. It had ${old} life members on ${yearStart(y)}, and ${joined} more joined in the year. Every year ${rupees(part)} for each life member, old or new, is moved from the fund to the Income and Expenditure Account. What is the balance of the fund on ${yearEnd(y)}?`,
        [amounts([[LM_OPEN, open], [LM_NEW, fresh]])],
      ),
      conventions: [FY_END],
      hints: ['New fees go into the fund; the yearly share comes out of it.', 'Count the new life members as well as the old ones for the yearly share.'],
      working: [
        { title: 'Moved to income', text: `${old + joined} × ${rupees(part)} = ${rupees(share)}` },
        { title: 'Balance', text: `${rupees(open)} + ${rupees(fresh)} − ${rupees(share)} = ${rupees(close)}` },
      ],
      explanation: `The fees of the year are added to the fund and this year’s share, ${rupees(share)}, becomes income. The fund closes at ${rupees(close)}.`,
      answer: close,
      errors: [
        err(close + share, 'Did not take out this year’s share.', 'The members were served for one more year, so a part of their fees has now been earned.', true),
        err(close + 2 * share, 'Added this year’s share to the fund.', 'The share leaves the fund and becomes income.'),
        err(close - fresh, 'Left out the fees of the new life members.', 'With such a fund, new fees are credited to it and not to income.'),
        err(close + joined * part, 'Took the share for the old life members only.', 'The question says that the share is for each life member, old or new.'),
      ],
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify(q) {
    const m = /had (\d+) life members .* and (\d+) more joined .* Every year ₹ ([\d,]+) for each/.exec(q.prompt.text);
    return m !== null && shows(q, shown(q, LM_OPEN) + shown(q, LM_NEW) - (Number(m[1]) + Number(m[2])) * readAmount(m[3]));
  },
};

// ---------------------------------------------------------------- c4: old furniture sold

export const mcqFurnitureSoldTemplate: Template<McqQuestion> = {
  ...meta('A13.mcq-furniture-sold', 'c4', 'complex', 2),
  generate: withRetries((rng) => {
    const o = pickOrg(rng);
    const y = pickYear(rng);
    const rate = rng.pick([5, 10, 15, 20]);
    const held = rng.step(80000, 240000, 10000);
    const sold = rng.step(10000, 30000, 2000);
    const loss = rng.step(1000, 5000, 500);
    const price = sold - loss;
    const dep = ((held - sold) * rate) / 100;
    const total = dep + loss;
    return numericMcq(rng, {
      prompt: rich(
        `On ${yearStart(y)} the furniture of ${o.name} stood in its books at ${rupees(held)}. On that day, furniture with a book value of ${rupees(sold)} was sold for ${rupees(price)}. Depreciation is ${rate}% a year on the rest. By how much do the sale and the depreciation together reduce the surplus of the year?`,
      ),
      conventions: [FY_END],
      hints: ['First find the loss on the sale.', 'The furniture sold wears out for someone else now: leave it out of the depreciation.'],
      working: [
        { title: 'Loss on sale', text: `${rupees(sold)} − ${rupees(price)} = ${rupees(loss)}` },
        { title: 'Depreciation', text: `(${rupees(held)} − ${rupees(sold)}) × ${rate}% = ${rupees(dep)}` },
        { title: 'Together', text: `${rupees(loss)} + ${rupees(dep)} = ${rupees(total)}` },
      ],
      explanation: `The loss of ${rupees(loss)} and depreciation of ${rupees(dep)} on the furniture kept are both expenses: ${rupees(total)}. The money received is not income.`,
      answer: total,
      errors: [
        err(total + (sold * rate) / 100, 'Charged depreciation on the furniture sold as well.', 'It was sold on the first day of the year, so there is none to charge on it.', true),
        err(dep, 'Left out the loss on the sale.', 'The furniture was sold for less than its book value, and the difference is a loss.'),
        err(dep - loss, 'Treated the loss on the sale as a profit.', 'The price is below the book value, so it is a loss: an expense.'),
        err(dep + sold, 'Charged the whole book value of the furniture sold.', 'Only the part not recovered in the price is a loss.'),
      ],
      format: RUPEES,
      minGap: 500,
    });
  }),
  verify(q) {
    const [held = NaN, sold = NaN, price = NaN] = rupeesIn(q.prompt.text);
    const rate = Number(/Depreciation is (\d+)%/.exec(q.prompt.text)?.[1] ?? NaN);
    return shows(q, sold - price + ((held - sold) * rate) / 100);
  },
};

// ---------------------------------------------------------------- c6: a building paid for out of its fund

const CAP = 'Capital Fund on 1 April';
const BF = 'Building Fund on 1 April';
const GIFT = 'Donations received for the building';
const PRICE = 'Price of the building, paid by cheque';

export const mcqBuildingFromFundTemplate: Template<McqQuestion> = {
  ...meta('A13.mcq-building-from-fund', 'c6', 'complex'),
  generate: withRetries((rng) => {
    const o = pickOrg(rng);
    const y = pickYear(rng);
    const [cap, fund, gifts] = [rng.step(1500000, 3000000, 50000), rng.step(300000, 900000, 50000), rng.step(200000, 700000, 50000)];
    const have = fund + gifts;
    const enough = rng.bool();
    const price = enough ? have - rng.step(50000, 250000, 50000) : have + rng.step(50000, 250000, 50000);
    if (price === gifts || price === fund) return null;
    const used = Math.min(price, have);
    const right = cap + used;
    return numericMcq(rng, {
      prompt: rich(`${o.name} bought a building in the year ended ${yearEnd(y)} and used its Building Fund for it. What is its Capital Fund after the purchase, before the surplus of the year is added?`, [
        amounts([[CAP, cap], [BF, fund], [GIFT, gifts], [PRICE, price]]),
      ]),
      conventions: [FY_END, 'When a special fund pays for an asset, the amount used is transferred to the Capital Fund.'],
      hints: ['How much was in the Building Fund once the donations came in?', 'The fund cannot pay out more than it has.'],
      working: [
        { title: 'Building Fund with the donations', text: `${rupees(fund)} + ${rupees(gifts)} = ${rupees(have)}` },
        { title: 'Used for the building', text: enough ? `The price of ${rupees(price)} is within the fund: ${rupees(used)}` : `The price of ${rupees(price)} is more than the fund: ${rupees(used)}` },
        { title: 'Capital Fund', text: `${rupees(cap)} + ${rupees(used)} = ${rupees(right)}` },
      ],
      explanation: enough
        ? `The fund pays the whole price, so ${rupees(used)} moves to the Capital Fund. The other ${rupees(have - used)} stays in the Building Fund.`
        : `The fund can pay only ${rupees(used)}. All of it moves to the Capital Fund and the Building Fund closes at nil. The rest of the price comes out of the bank balance.`,
      answer: right,
      errors: [
        enough
          ? err(cap + have, 'Transferred the whole Building Fund.', 'Only the amount used for the building is transferred; the rest stays in the fund.', true)
          : err(cap + price, 'Transferred the whole price of the building.', 'The fund held less than the price, so no more than its balance can be transferred.', true),
        err(cap, 'Transferred nothing.', 'The purpose of the fund has been met, so the amount used is moved to the Capital Fund.'),
        err(cap + gifts, 'Added only the donations of the year.', 'The donations went to the Building Fund; what moves is the amount used for the building.'),
        err(cap - price, 'Deducted the price of the building.', 'Buying an asset is not a loss: cash has been turned into a building.'),
      ],
      format: RUPEES,
      minGap: 20000,
    });
  }),
  verify: (q) => shows(q, shown(q, CAP) + Math.min(shown(q, PRICE), shown(q, BF) + shown(q, GIFT))),
};

// ---------------------------------------------------------------- c7: the capital fund worked back

export const mcqCapitalFundWorkedBackTemplate: Template<McqQuestion> = {
  ...meta('A13.mcq-capital-fund-worked-back', 'c7', 'complex', 2),
  generate: withRetries((rng) => {
    const o = pickOrg(rng);
    const y = pickYear(rng);
    const stock = `Stock of ${lower(o.consumable)}`;
    const [cash, furniture, goods, due] = [rng.step(40000, 120000, 1000), rng.step(80000, 200000, 5000), rng.step(5000, 25000, 500), rng.step(4000, 15000, 500)];
    const [advance, salaries] = [rng.step(3000, 12000, 500), rng.step(3000, 12000, 500)];
    const surplus = rng.step(15000, 50000, 500);
    if (new Set([due, advance, salaries]).size < 3) return null;
    const close = cash + furniture + goods + due - advance - salaries;
    const open = close - surplus;
    return numericMcq(rng, {
      prompt: rich(`These are all the balances of ${o.name} on ${yearEnd(y)}, except the Capital Fund. The surplus of the year was ${rupees(surplus)} and there were no capital receipts. What was the Capital Fund on ${yearStart(y)}?`, [
        amounts([['Cash and bank', cash], ['Furniture', furniture], [stock, goods], ['Subscriptions outstanding', due], ['Subscriptions received in advance', advance], ['Outstanding salaries', salaries]]),
      ]),
      conventions: [FY_END],
      hints: ['Assets less liabilities give the Capital Fund at the end of the year.', 'Then go back to the start of the year.'],
      working: [
        { title: 'Capital Fund at the end', text: `${rupees(cash + furniture + goods + due)} − ${rupees(advance + salaries)} = ${rupees(close)}` },
        { title: 'Capital Fund at the start', text: `${rupees(close)} − ${rupees(surplus)} = ${rupees(open)}` },
      ],
      explanation: `The fund stood at ${rupees(close)} at the end. The surplus of ${rupees(surplus)} was added during the year, so it began at ${rupees(open)}.`,
      answer: open,
      errors: [
        err(close, 'Gave the Capital Fund at the end of the year.', 'The question asks for the start: the surplus of the year has to be taken off.', true),
        err(close + surplus, 'Added the surplus.', 'The surplus is already in the closing fund, so it is taken off to go back to the start.'),
        err(open + 2 * advance, 'Took the subscriptions received in advance as an asset.', 'They are owed to the members as service: a liability.'),
        err(open - 2 * due, 'Took the subscriptions outstanding as a liability.', 'The members owe this money, so it is an asset.'),
      ],
      format: RUPEES,
      minGap: 1000,
    });
  }),
  verify(q) {
    const surplus = /surplus of the year was ₹ ([\d,]+)/.exec(q.prompt.text)?.[1];
    return shows(q, shown(q, 'Cash') + shown(q, 'Furniture') + shown(q, 'Stock') + shown(q, 'Subscriptions outstanding') - shown(q, 'Subscriptions received') - shown(q, 'Outstanding salaries') - readAmount(surplus));
  },
};

export const examOnlyTemplates: Template[] = [
  mcqCanteenProfitTemplate,
  mcqSurplusCorrectedTemplate,
  mcqLifeFundTemplate,
  mcqFurnitureSoldTemplate,
  mcqBuildingFromFundTemplate,
  mcqCapitalFundWorkedBackTemplate,
];
