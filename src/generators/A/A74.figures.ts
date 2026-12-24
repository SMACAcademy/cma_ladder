/**
 * A74 figure templates: current and non-current amounts, share capital and reserves, borrowings, other liabilities, fixed assets,
 * ageing, ratios, contingent liabilities and commitments. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { isCurrent, loanSplit } from '@/engine/accounting/scheduleThree';
import type { Template } from '../api';
import { RUPEES, computedTextTemplate, err, figureTemplate, grab, readNumber, rupees as r, val } from '../C/costing.shared';
import { after, line, listTemplate, pickCompany, rows, twoMarks } from './A73.shared';
import { nos } from './company.shared';

const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];

// ---------------------------------------------------------------- c1 and c5: assets

const currentAssets = listTemplate({
  id: 'A74.total-of-current-assets',
  conceptId: 'c5',
  difficulty: 'easy',
  ask: (who) => `These are some balances of ${who} on 31 March 2027. What is the total of its current assets?`,
  head: 'Balance',
  show: 7,
  pool: [
    line('Inventories', [6_00_000, 12_00_000, 50_000], 1, 'Left out inventories.', 'Inventories are held to be sold or used within the operating cycle.', { always: true }),
    line('Trade receivables, due within three months', [5_00_000, 11_00_000, 40_000], 1, 'Left out trade receivables.', 'They will be received within the operating cycle.', { always: true }),
    line('Balance with a bank in current account', [80_000, 3_00_000, 20_000], 1, 'Left out the bank balance.', 'Cash and cash equivalents are current, as nothing restricts their use.', { always: true }),
    line('Insurance paid for the next year', [30_000, 90_000, 7000], 1, 'Left out the prepaid insurance.', 'It is a short-term advance, used up within twelve months.', { key: true }),
    line('Interest accrued on a bank deposit', [25_000, 75_000, 6000], 1, 'Left out the interest accrued.', 'It is receivable soon, and is shown under other current assets.', { key: true }),
    line('Advance paid for a machine to be delivered in May 2027', [2_10_000, 5_00_000, 30_000], 0, 'Took the advance for a machine as current.', 'A capital advance will turn into a machine and not into cash, so it is non-current even if delivery is near.', { key: true }),
    line('Security deposit with the electricity board', [1_10_000, 2_60_000, 25_000], 0, 'Took the security deposit as current.', 'It stays with the board as long as the supply goes on, so it is another non-current asset.', { key: true }),
    line('Shares of a subsidiary', [3_20_000, 7_00_000, 45_000], 0, 'Took shares of a subsidiary as current.', 'They are held to control the other company and not for sale, so they are non-current investments.'),
  ],
  result: 'Total current assets',
  hints: ['Which of these will turn into cash, or be used up, within twelve months or one operating cycle?'],
  explanation: 'Current assets are those to be realised or used up in the operating cycle or within twelve months, and free cash.',
});

const nonCurrentAssets = listTemplate({
  id: 'A74.total-of-non-current-assets',
  conceptId: 'c5',
  difficulty: 'complex',
  ask: (who) => `${who} is drawing up its Balance Sheet on 31 March 2027. Its operating cycle is six months. What is the total of non-current assets in this list?`,
  head: 'Balance',
  show: 8,
  pool: [
    line('Plant, at cost', [40_00_000, 70_00_000, 2_00_000], 1, 'Left out the plant.', 'Plant is the main non-current asset here.', { always: true }),
    line('Accumulated depreciation on plant', [8_00_000, 16_00_000, 50_000], -1, 'Took the plant at cost.', 'Plant is shown at cost less accumulated depreciation.', { always: true, key: true }),
    line('New shed under construction', [4_00_000, 9_00_000, 50_000], 1, 'Left out the shed that is not finished.', 'Capital work-in-progress is a non-current asset.', { always: true }),
    line('Advance to the builder of the shed, who will finish in June 2027', [1_50_000, 3_50_000, 20_000], 1, 'Took the advance to the builder as current.', 'A capital advance is non-current, whenever the work is due.', { key: true, always: true }),
    line('Deposit with a landlord, for a lease that ends in 2031', [1_20_000, 3_00_000, 15_000], 1, 'Left out the deposit with the landlord.', 'Security deposits that come back after more than a year are other non-current assets.', { key: true }),
    line('Computer software in use', [90_000, 2_60_000, 17_000], 1, 'Left out the software.', 'It is an intangible asset, shown beside property, plant and equipment.'),
    line('Dues of a customer, to be received in October 2028 under a special agreement', [1_30_000, 3_10_000, 18_000], 1, 'Took the customer’s dues as current.', 'They come in after more than twelve months and outside the operating cycle, so they are long-term trade receivables.', { key: true }),
    line('Government bonds that mature in August 2027', [2_20_000, 5_20_000, 30_000], 0, 'Took bonds that mature soon as non-current.', 'They will be cash within twelve months, so they are current on this date.', { key: true }),
    line('Advance to a supplier of raw materials', [70_000, 2_10_000, 14_000], 0, 'Took an advance for materials as non-current.', 'It will turn into materials within the operating cycle.'),
  ],
  result: 'Total non-current assets',
  hints: ['Look at what each advance or balance will turn into, and when.'],
  explanation: 'An advance follows the asset that it buys: for plant or buildings it is non-current, and for materials it is current.',
});

const plantNote = twoMarks(
  figureTemplate({
    id: 'A74.carrying-amount-of-plant',
    conceptId: 'c5',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const gross = rng.step(60_00_000, 1_20_00_000, 1_00_000);
      const bought = rng.step(10_00_000, 25_00_000, 1_00_000);
      const soldCost = rng.step(6_00_000, 14_00_000, 1_00_000);
      const soldDep = soldCost * rng.pick([0.4, 0.5, 0.6, 0.7]);
      const open = Math.round((gross * rng.pick([0.25, 0.3, 0.35])) / 10_000) * 10_000;
      const year = Math.round(((gross + bought - soldCost) * 0.1) / 10_000) * 10_000;
      const price = soldCost - soldDep + rng.pick([-1, 1]) * rng.step(30_000, 1_10_000, 20_000);
      const answer = gross + bought - soldCost - (open + year - soldDep);
      return {
        text: `The note on Property, Plant and Equipment of ${pickCompany(rng)} has these figures for plant. At what amount does plant appear in the Balance Sheet on 31 March 2027?`,
        tables: rows('Plant', [['Gross block on 1 April 2026', gross], ['Bought during the year', bought], ['Cost of a machine sold in the year', soldCost], ['Price got for that machine', price], ['Accumulated depreciation on 1 April 2026', open], ['Depreciation for the year, all assets', year], ['Accumulated depreciation on the machine sold, up to the sale', soldDep]]),
        hints: ['Work out the gross block and the accumulated depreciation separately, each from opening to closing.'],
        working: [
          { title: 'Gross block on 31 March', text: `${r(gross)} + ${r(bought)} - ${r(soldCost)} = ${r(gross + bought - soldCost)}` },
          { title: 'Accumulated depreciation on 31 March', text: `${r(open)} + ${r(year)} - ${r(soldDep)} = ${r(open + year - soldDep)}` },
          { title: 'Carrying amount', text: `${r(gross + bought - soldCost)} - ${r(open + year - soldDep)} = ${r(answer)}` },
        ],
        explanation: 'A sale takes both the cost and the accumulated depreciation of the asset out of the note. The price goes into the profit or loss on sale, and not into the note.',
        answer,
        errors: [
          err(answer - soldDep, 'Left the depreciation of the machine sold in the total.', 'When an asset goes, its accumulated depreciation goes with it.', true),
          err(answer + soldCost - price, 'Took off the sale price in place of cost.', 'The gross block is at cost, so the cost of the machine leaves it.'),
          err(answer + soldCost - soldDep, 'Left the machine that was sold in both totals.', 'Its cost leaves the gross block, and its depreciation leaves the accumulated depreciation.'),
          err(answer - bought, 'Left out the plant bought.', 'Purchases of the year add to the gross block.'),
          err(answer - price, 'Took off the sale price as well as the book value.', 'The price does not enter the note. It only decides the profit or loss on sale.'),
          err(answer + year, 'Left out the depreciation of the year.', 'It adds to accumulated depreciation.'),
          err(gross + bought - soldCost, 'Showed the gross block.', 'The Balance Sheet carries plant at cost less accumulated depreciation.'),
        ],
      };
    },
    check(q) {
      const v = (l: string) => val(q, l);
      return v('Gross block on 1 April 2026') + v('Bought during the year') - v('Cost of a machine sold in the year') - v('Accumulated depreciation on 1 April 2026') - v('Depreciation for the year, all assets') + v('Accumulated depreciation on the machine sold, up to the sale');
    },
  }),
);

// ---------------------------------------------------------------- c2: the operating cycle

const OPERATING = ['Trade receivables from dealers', 'Trade receivables from the government', 'Timber being seasoned', 'Unfinished boats'] as const;
const OTHERS = ['Loan to another company', 'Fixed deposit with a bank'] as const;
const withinCycle = twoMarks(
  figureTemplate({
    id: 'A74.current-assets-with-a-long-cycle',
    conceptId: 'c2',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const cycle = rng.pick([16, 18, 20, 24]);
      const between = () => rng.int(13, cycle);
      const ops = rng.shuffle(OPERATING);
      const list: { name: string; months: number; x: number; op: boolean }[] = [
        { name: ops[0] as string, months: rng.int(3, 11), x: rng.step(6_00_000, 12_00_000, 40_000), op: true },
        { name: ops[1] as string, months: between(), x: rng.step(4_10_000, 9_00_000, 30_000), op: true },
        { name: ops[2] as string, months: cycle + rng.int(3, 8), x: rng.step(1_20_000, 3_00_000, 20_000), op: true },
        { name: OTHERS[0], months: between(), x: rng.step(2_30_000, 5_00_000, 30_000), op: false },
        { name: OTHERS[1], months: rng.int(4, 11), x: rng.step(1_40_000, 3_40_000, 40_000), op: false },
      ];
      const total = (keep: (l: (typeof list)[number]) => boolean) => list.filter(keep).reduce((s, l) => s + l.x, 0);
      const now = (l: (typeof list)[number]) => isCurrent(l.months, l.op ? cycle : 12);
      const answer = total(now);
      return {
        text: `${pickCompany(rng)} builds wooden boats. Its normal operating cycle is ${cycle} months. From the list below, find the total of current assets on 31 March 2027.`,
        tables: [table(['Asset', 'To be realised after', 'Amount'], rng.shuffle(list).map((l) => [l.name, `${l.months} months`, r(l.x)]))],
        hints: ['Which assets belong to the operating cycle? For the others, only twelve months count.'],
        working: list.map((l) => ({
          title: `${l.name}: ${l.months} months`,
          text: now(l) ? `Current: within ${l.op && l.months > 12 ? `the operating cycle of ${cycle} months` : 'twelve months'}. ${r(l.x)}` : `Non-current: beyond ${l.op ? `the operating cycle of ${cycle} months` : 'twelve months, and it is no part of the operating cycle'}`,
        })),
        explanation: `The current assets add up to ${r(answer)}. The longer cycle helps only assets that are part of it: stocks and trade receivables.`,
        answer,
        errors: [
          err(total((l) => l.months <= 12), 'Applied twelve months to every asset.', 'Stocks and trade receivables are current if they are realised within the operating cycle, even when that is longer.', true),
          err(total((l) => l.months <= cycle), 'Applied the operating cycle to every asset.', 'A loan and a deposit are not part of the operating cycle, so they are tested against twelve months.'),
          err(total((l) => l.op), 'Took all stocks and trade receivables as current.', 'One of them will be realised only after the operating cycle.'),
          err(total((l) => l.op && l.months <= cycle), 'Left out the fixed deposit.', 'It matures within twelve months, so it is current though it is not an operating asset.'),
        ],
      };
    },
    check(q) {
      const cycle = grab(q, /cycle is (\d+) months/);
      return rowsOf(q).reduce((s, x) => ((OPERATING as readonly string[]).includes(x[0] ?? '') ? readNumber(x[1]) <= cycle : readNumber(x[1]) <= 12) ? s + readNumber(x[2]) : s, 0);
    },
  }),
);

// ---------------------------------------------------------------- c3: share capital and reserves

const shareCapital = twoMarks(
  figureTemplate({
    id: 'A74.share-capital-in-the-balance-sheet',
    conceptId: 'c3',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const shares = rng.step(40_000, 1_20_000, 5000);
      const called = rng.pick([7, 8]);
      const unpaid = rng.step(1000, 3000, 200);
      const each = rng.pick([2, 3]);
      const forfeited = rng.step(4000, 15_000, 1000);
      const advance = rng.step(6000, 20_000, 2000) + 500;
      const answer = shares * called - unpaid * each + forfeited;
      return {
        text: `${pickCompany(rng)} has issued ${nos(shares)} equity shares of ₹ 10 each, all subscribed, on which ₹ ${called} a share has been called up. A call of ₹ ${each} a share is unpaid on ${nos(unpaid)} shares. Forfeited Shares Account, for shares forfeited earlier, stands at ${r(forfeited)}. Calls received in advance are ${r(advance)}. What amount does Share Capital show in the Balance Sheet?`,
        hints: ['Start from the capital called up on the shares subscribed.', 'Forfeited shares have a place in the note on share capital.'],
        working: [
          { title: 'Called up', text: `${nos(shares)} × ₹ ${called} = ${r(shares * called)}` },
          { title: 'Less: Calls unpaid', text: `${nos(unpaid)} × ₹ ${each} = ${r(unpaid * each)}` },
          { title: 'Add: Forfeited shares', text: r(forfeited) },
          { title: 'Share capital', text: `${r(shares * called)} - ${r(unpaid * each)} + ${r(forfeited)} = ${r(answer)}` },
        ],
        explanation: 'Calls unpaid are deducted and the sum originally paid on forfeited shares is added. Calls in advance are not capital yet, and are shown under other current liabilities.',
        answer,
        errors: [
          err(answer + unpaid * each, 'Did not deduct calls unpaid.', 'Calls unpaid are shown as a deduction from called-up capital, and not as an asset.', true),
          err(answer - forfeited, 'Left out forfeited shares.', 'The amount originally paid up on them is added to share capital until they are re-issued.'),
          err(answer + advance, 'Added calls in advance.', 'They have been paid before they were due and are a liability until the call is made.'),
          err(answer - 2 * forfeited, 'Deducted forfeited shares.', 'The amount is held by the company, so it is added.'),
          err(shares * 10 - unpaid * each + forfeited, 'Took the full face value.', `Only ₹ ${called} a share has been called up.`),
        ],
      };
    },
    check(q) {
      const [shares, unpaid] = [grab(q, /issued ([\d,]+) equity/), grab(q, /unpaid on ([\d,]+) shares/)];
      return shares * grab(q, /which ₹ (\d+) a share/) - unpaid * grab(q, /call of ₹ (\d+)/) + after(q, 'stands at');
    },
  }),
);

const reserves = listTemplate({
  id: 'A74.reserves-and-surplus',
  conceptId: 'c3',
  difficulty: 'medium',
  ask: (who) => `What amount does ${who} show for Reserves and Surplus in its Balance Sheet on 31 March 2027?`,
  show: 7,
  pool: [
    line('General Reserve on 1 April 2026', [6_00_000, 12_00_000, 50_000], 1, 'Left out the opening General Reserve.', 'It is a part of Reserves and Surplus.', { always: true }),
    line('Surplus on 1 April 2026', [4_10_000, 9_00_000, 35_000], 1, 'Left out the opening Surplus.', 'Undistributed profit of earlier years is carried forward.', { always: true }),
    line('Profit for the year', [8_20_000, 15_00_000, 45_000], 1, 'Left out the profit of the year.', 'It is added to Surplus.', { always: true }),
    line('Securities Premium', [2_30_000, 5_00_000, 30_000], 1, 'Left out Securities Premium.', 'It is not share capital. It is one of the reserves.', { key: true }),
    line('Interim dividend paid during the year', [1_40_000, 3_60_000, 20_000], -1, 'Did not deduct the interim dividend.', 'It was paid out of Surplus.', { always: true }),
    line('Transfer from Surplus to General Reserve', [1_10_000, 2_90_000, 30_000], 0, 'Deducted the transfer.', 'The sum leaves Surplus and enters General Reserve, so the total does not change.', { wrongly: -1, key: true }),
    line('Final dividend proposed by the board in May 2027', [1_70_000, 4_10_000, 40_000], 0, 'Deducted the proposed dividend.', 'It is not a liability on 31 March 2027. The notes give the amount.', { wrongly: -1, key: true }),
    line('Share application money pending allotment', [90_000, 2_50_000, 15_000], 0, 'Added share application money.', 'It has a line of its own between shareholders’ funds and non-current liabilities.'),
  ],
  result: 'Reserves and Surplus',
  hints: ['Which of these change the total, and which only move money inside it?'],
  explanation: 'Reserves and Surplus holds all reserves and the undistributed profit, after dividends that have been paid or declared.',
});

const negative = twoMarks(
  computedTextTemplate({
    id: 'A74.reserves-with-a-loss',
    conceptId: 'c3',
    difficulty: 'easy',
    build(rng) {
      const reserve = rng.step(2_00_000, 6_00_000, 20_000);
      const lossBefore = rng.step(3_00_000, 8_00_000, 30_000);
      const loss = rng.step(1_00_000, 4_00_000, 20_000);
      const net = reserve - lossBefore - loss;
      if (net >= 0 || -net === reserve || Math.abs(net) === lossBefore + loss) return null;
      return {
        text: `On 1 April 2026 ${pickCompany(rng)} had a General Reserve of ${r(reserve)} and a debit balance of ${r(lossBefore)} in Surplus. It made a loss of ${r(loss)} in 2026-27. How is this shown in the Balance Sheet on 31 March 2027?`,
        hints: ['Is a loss an asset? Where does the form place it?'],
        working: [
          { title: 'Surplus', text: `${r(lossBefore)} + ${r(loss)} = ${r(lossBefore + loss)}, a debit balance` },
          { title: 'With General Reserve', text: `${r(lossBefore + loss)} - ${r(reserve)} = ${r(-net)}, still a debit` },
        ],
        explanation: 'A debit balance is a negative figure under Surplus, and the total of Reserves and Surplus may itself be negative.',
        correct: `Reserves and Surplus: minus ${r(-net)}`,
        errors: [
          err(`Reserves and Surplus: ${r(reserve)}. Other non-current assets: loss of ${r(lossBefore + loss)}`, 'Showed the loss as an asset.', 'The loss brings no future benefit. It is deducted within Reserves and Surplus.', true),
          err(`Reserves and Surplus: minus ${r(lossBefore + loss)}`, 'Left out General Reserve.', 'The negative Surplus is set off against the other reserves in the total.'),
          err(`Reserves and Surplus: nil. Loss of ${r(-net)} deducted from Share Capital`, 'Took the rest of the loss off share capital.', 'Share capital is not changed by a loss.'),
        ],
      };
    },
    check: (q) => `Reserves and Surplus: minus ${r(after(q, 'debit balance of') + after(q, 'made a loss of') - after(q, 'General Reserve of'))}`,
  }),
);

// ---------------------------------------------------------------- c4: borrowings and other liabilities

const PERIODS = [['quarterly', 4], ['half-yearly', 2], ['yearly', 1]] as const;
const loan = twoMarks(
  figureTemplate({
    id: 'A74.term-loan-in-two-parts',
    conceptId: 'c4',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const [word, a] = rng.pick(PERIODS);
      const count = a * rng.int(5, 8);
      const each = (a === 1 ? rng.step(3_00_000, 8_00_000, 20_000) : rng.step(1_00_000, 3_00_000, 10_000));
      const paid = rng.int(1, count - 2 * a - 1);
      const left = count - paid;
      const interest = rng.step(20_000, 60_000, 3000);
      const long = rng.bool();
      const split = loanSplit(left * each, a * each);
      const answer = long ? split.nonCurrent : split.current;
      return {
        text: `${pickCompany(rng)} took a term loan of ${r(count * each)}, to be repaid in ${count} equal ${word} instalments. On 31 March 2027 it paid the instalment due that day, which was the ${ordinal(paid)}. Interest accrued but not yet due is ${r(interest)}. What amount of the loan is shown under ${long ? 'long-term' : 'short-term'} borrowings on that date?`,
        hints: ['How many instalments fall due in the next twelve months?'],
        working: [
          { title: 'Still to be repaid', text: `${count} - ${paid} = ${left} instalments of ${r(each)}, or ${r(left * each)}` },
          { title: 'Due within twelve months', text: `${a} × ${r(each)} = ${r(split.current)}: current maturities, under short-term borrowings` },
          { title: 'Due later', text: `${r(left * each)} - ${r(split.current)} = ${r(split.nonCurrent)}: long-term borrowings` },
        ],
        explanation: 'The part due within twelve months is shown as current maturities under short-term borrowings. The rest is long-term. Interest accrued goes to other current liabilities.',
        answer,
        errors: long
          ? [
              err(left * each, 'Showed the whole balance as long-term.', 'Instalments due within twelve months are current maturities.', true),
              err(answer + interest, 'Added the interest.', 'Interest accrued but not due is another current liability.'),
              err(split.current, 'Gave the part that is due within twelve months.', 'That part is shown under short-term borrowings.'),
              err(answer - each, 'Took one instalment too many out of the balance.', `Only ${a} ${a === 1 ? 'instalment falls' : 'instalments fall'} due in the next twelve months.`),
              err((count - a) * each, 'Forgot the instalments already paid.', `The company has paid ${paid} of them.`),
            ]
          : [
              err(a === 1 ? 2 * each : each, a === 1 ? 'Took two instalments.' : 'Took only the next instalment.', a === 1 ? 'With yearly instalments only one falls due in the next twelve months.' : `With ${word} instalments, ${a} fall due in the next twelve months.`, true),
              err(answer + interest, 'Added the interest.', 'Interest accrued but not due is another current liability.'),
              err(left * each, 'Showed the whole balance as short-term.', 'Only what is due within twelve months is current.'),
              err(split.nonCurrent, 'Gave the part that is due later.', 'That part is shown under long-term borrowings.'),
              err(answer - interest, 'Deducted the interest.', 'Interest does not change the loan. It is another current liability.'),
            ],
      };
    },
    check(q) {
      const [count, paid] = [grab(q, /in (\d+) equal/), grab(q, /was the (\d+)/)];
      const a = PERIODS.find(([w]) => q.prompt.text.includes(`equal ${w}`))?.[1] ?? NaN;
      const each = after(q, 'term loan of') / count;
      return q.prompt.text.includes('under long-term') ? (count - paid - a) * each : a * each;
    },
  }),
);
function ordinal(n: number): string {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${tail}`;
}

const shortBorrowings = listTemplate({
  id: 'A74.short-term-borrowings',
  conceptId: 'c4',
  difficulty: 'easy',
  ask: (who) => `What is the total of short-term borrowings of ${who} on 31 March 2027?`,
  head: 'Balance on 31 March 2027',
  show: 7,
  pool: [
    line('Cash credit from a bank', [4_00_000, 9_00_000, 50_000], 1, 'Left out the cash credit.', 'A loan repayable on demand is a short-term borrowing.', { always: true }),
    line('Instalments of a term loan due by 31 March 2028', [2_10_000, 6_00_000, 30_000], 1, 'Put the current maturities somewhere else.', 'Current maturities of long-term borrowings are disclosed under short-term borrowings.', { always: true, key: true }),
    line('Instalments of the same loan due after 31 March 2028', [8_30_000, 15_00_000, 60_000], 0, 'Added the long-term part of the loan.', 'What falls due after twelve months is a long-term borrowing.', { always: true }),
    line('Loan from a director, repayable on demand', [1_10_000, 3_00_000, 20_000], 1, 'Left out the director’s loan.', 'Loans from related parties that are repayable on demand are short-term borrowings.', { key: true }),
    line('Interest accrued on these loans', [30_000, 90_000, 7000], 0, 'Added the interest accrued.', 'Interest accrued on borrowings is another current liability.', { key: true }),
    line('Owed to suppliers of materials', [3_40_000, 8_00_000, 45_000], 0, 'Added trade payables.', 'Suppliers’ dues for goods are trade payables and not borrowings.'),
    line('Deposits taken from the public for six months', [1_30_000, 3_70_000, 40_000], 1, 'Left out public deposits.', 'Deposits repayable within twelve months are short-term borrowings.', { key: true }),
  ],
  result: 'Short-term borrowings',
  hints: ['Borrowed money only, and only what can be called for within twelve months.'],
  explanation: 'Short-term borrowings are loans repayable on demand, other short loans and deposits, and the current maturities of long-term borrowings.',
});

const otherCurrent = listTemplate({
  id: 'A74.other-current-liabilities',
  conceptId: 'c4',
  difficulty: 'medium',
  ask: (who) => `${who} closes its books on 31 March 2027. Which total goes under “Other current liabilities”?`,
  head: 'Credit balance',
  show: 7,
  pool: [
    line('Interest accrued but not due on debentures', [60_000, 1_80_000, 10_000], 1, 'Left out interest that is not yet due.', 'Interest accrued on borrowings, due or not, is another current liability.', { always: true }),
    line('Dividend of last year not yet claimed', [15_000, 60_000, 5000], 1, 'Left out the unclaimed dividend.', 'Unpaid dividends are listed under this head.', { always: true }),
    line('Calls received in advance', [25_000, 80_000, 6000], 1, 'Took calls in advance as share capital.', 'They become capital only when the call is made. Until then they are another current liability.', { key: true }),
    line('GST collected and not yet paid over', [40_000, 1_30_000, 11_000], 1, 'Left out the GST.', 'Statutory dues are other payables under this head.', { key: true }),
    line('Owed for a machine bought in March 2027', [1_10_000, 3_20_000, 17_000], 1, 'Took the machine’s supplier as a trade payable.', 'Trade payables are for goods and services of the normal business. Dues for fixed assets are other payables.', { key: true }),
    line('Instalment of a term loan due in September 2027', [1_50_000, 3_60_000, 30_000], 0, 'Added the current maturity of the term loan.', 'Current maturities of long-term borrowings are shown under short-term borrowings.', { key: true, always: true }),
    line('Provision for warranty claims of the next year', [35_000, 1_20_000, 9000], 0, 'Added the warranty provision.', 'It is a short-term provision, because its amount has to be estimated.'),
    line('Owed to suppliers of raw materials', [2_20_000, 5_10_000, 40_000], 0, 'Added trade payables.', 'They have a line of their own, split between micro and small enterprises and others.'),
  ],
  result: 'Other current liabilities',
  hints: ['Take out borrowings, trade payables and provisions first.'],
  explanation: 'This head takes in current liabilities that are not borrowings, trade payables or provisions.',
});

const corrected = twoMarks(
  figureTemplate({
    id: 'A74.current-liabilities-after-correction',
    conceptId: 'c4',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const draft = rng.step(20_00_000, 40_00_000, 1_00_000);
      const maturity = rng.step(2_00_000, 6_00_000, 20_000);
      const dividend = rng.step(1_10_000, 4_50_000, 30_000);
      const advance = rng.step(1_50_000, 5_50_000, 35_000);
      const answer = draft + maturity - dividend - advance;
      if (new Set([maturity, dividend, advance, dividend + advance]).size < 4) return null;
      return {
        text: `A draft Balance Sheet of ${pickCompany(rng)} on 31 March 2027 shows current liabilities of ${r(draft)}. A review finds three points:\n\n- Term loan instalments of ${r(maturity)}, due in 2027-28, are under long-term borrowings.\n- Short-term provisions include ${r(dividend)} for a final dividend that the board proposed in May 2027.\n- Provision for tax of the year is shown in full, and advance tax of ${r(advance)} for the same year is under current assets. The provision is the larger of the two.\n\nWhat are the current liabilities after correction, with tax shown net?`,
        hints: ['Take the three points one by one. One adds to current liabilities and two reduce them.'],
        working: [
          { title: 'Current maturities', text: `They belong to short-term borrowings: + ${r(maturity)}` },
          { title: 'Proposed dividend', text: `Not a liability on 31 March: - ${r(dividend)}` },
          { title: 'Tax', text: `The provision is shown less advance tax: - ${r(advance)}` },
          { title: 'Corrected total', text: `${r(draft)} + ${r(maturity)} - ${r(dividend)} - ${r(advance)} = ${r(answer)}` },
        ],
        explanation: 'What is due within twelve months is current, what was not yet declared is no liability, and tax of the same year is shown net of advance tax.',
        answer,
        errors: [
          err(answer + dividend, 'Left the proposed dividend among provisions.', 'Under AS 4 a dividend declared after the reporting date is not recognised as a liability. The notes give it.', true),
          err(answer - maturity, 'Left the instalments under long-term borrowings.', 'Instalments due within twelve months are current maturities.'),
          err(answer + advance, 'Left the tax provision in full.', 'The question asks for tax to be shown net.'),
          err(answer - 2 * maturity, 'Deducted the instalments.', 'They move from non-current to current liabilities, so the total rises.'),
          err(answer + 2 * dividend, 'Added the proposed dividend once more.', 'It has already been included in the draft, and it does not belong there.'),
        ],
      };
    },
    check: (q) => after(q, 'current liabilities of') + after(q, 'instalments of') - after(q, 'provisions include') - after(q, 'advance tax of'),
  }),
);

const funds = twoMarks(
  figureTemplate({
    id: 'A74.shareholders-funds-after-correction',
    conceptId: 'c3',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const draft = rng.step(50_00_000, 90_00_000, 1_00_000);
      const unpaid = rng.step(20_000, 90_000, 10_000);
      const formation = rng.step(1_10_000, 2_90_000, 20_000);
      const pending = rng.step(3_00_000, 8_00_000, 40_000);
      const dividend = rng.step(2_10_000, 4_90_000, 40_000);
      const answer = draft - unpaid - formation - pending + dividend;
      if (new Set([unpaid, formation, pending, dividend]).size < 4 || Math.abs(answer - draft) < draft * 0.01) return null;
      return {
        text: `A draft Balance Sheet of ${pickCompany(rng)} on 31 March 2027 shows shareholders’ funds of ${r(draft)}. A review finds these points:\n\n- Calls unpaid of ${r(unpaid)} are shown as a current asset.\n- Preliminary expenses of ${r(formation)}, spent during the year on forming the company, are shown as an asset.\n- Share application money pending allotment of ${r(pending)} is included in shareholders’ funds.\n- A final dividend of ${r(dividend)} proposed after the year-end has been deducted from Surplus.\n\nWhat are the shareholders’ funds after correction? Ignore tax.`,
        hints: ['For each point ask: does it belong to shareholders’ funds, and with which sign?'],
        working: [
          { title: 'Calls unpaid', text: `Deducted from share capital: - ${r(unpaid)}` },
          { title: 'Preliminary expenses', text: `Charged to profit and loss when incurred: - ${r(formation)}` },
          { title: 'Share application money', text: `A line of its own, below shareholders’ funds: - ${r(pending)}` },
          { title: 'Proposed dividend', text: `Added back to Surplus: + ${r(dividend)}` },
          { title: 'Corrected total', text: `${r(draft)} - ${r(unpaid)} - ${r(formation)} - ${r(pending)} + ${r(dividend)} = ${r(answer)}` },
        ],
        explanation: 'Neither unpaid calls nor preliminary expenses are assets. Under AS 26 the cost of forming a company is an expense when it is incurred.',
        answer,
        errors: [
          err(answer + formation, 'Left preliminary expenses as an asset.', 'They bring no asset that the company controls, so AS 26 charges them to profit and loss.', true),
          err(answer + pending, 'Left the application money in shareholders’ funds.', 'The form gives it a line of its own until shares are allotted.'),
          err(answer - dividend, 'Left the proposed dividend deducted.', 'It was not declared by the year-end, so it stays in Surplus and is given in the notes.'),
          err(answer + unpaid, 'Left calls unpaid as an asset.', 'They are deducted from called-up capital.'),
          err(answer - 2 * dividend, 'Deducted the proposed dividend twice.', 'It was deducted in the draft, and it has to be added back.'),
        ],
      };
    },
    check: (q) => after(q, 'funds of') - after(q, 'Calls unpaid of') - after(q, 'Preliminary expenses of') - after(q, 'pending allotment of') + after(q, 'final dividend of'),
  }),
);

// ---------------------------------------------------------------- c6: ageing and ratios

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
/** The 15th of the month that lies `back` months before March 2027. */
const day15 = (back: number): string => {
  const m = 2027 * 12 + 2 - back;
  return `15 ${MONTH[m % 12] as string} ${Math.floor(m / 12)}`;
};
const backOf = (s: string | undefined): number => {
  const m = /15 (\w+) (\d{4})/.exec(s ?? '');
  return 2027 * 12 + 2 - (Number(m?.[2]) * 12 + (MONTH as readonly string[]).indexOf(m?.[1] ?? ''));
};
const BUCKETS = [['less than 6 months', 0, 5], ['6 months to 1 year', 6, 11], ['1 to 2 years', 12, 23]] as const;
const ageing = twoMarks(
  figureTemplate({
    id: 'A74.receivables-in-an-age-group',
    conceptId: 'c6',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const [name, lo, hi] = rng.pick(BUCKETS);
      const credit = 3;
      // By due date: two bills in the group, one that is in it only by bill date, one that leaves it by bill date, one elsewhere, one not due.
      const dues = [lo === 0 ? rng.int(0, 1) : rng.int(lo + 1, lo + 2), rng.int(hi - 2, hi), rng.int(lo - 3, lo - 1), rng.int(hi + 1, hi + 4)];
      const other = lo === 0 ? rng.int(12, 20) : lo === 6 ? rng.int(14, 20) : rng.int(3, 7);
      const months = [...new Set([...dues, other, rng.int(-2, -1)])];
      if (months.length < 6) return null;
      const bills = rng.shuffle(months.map((m) => ({ m, x: rng.step(60_000, 3_20_000, 10_000) + rng.pick([0, 5000]) })));
      const total = (keep: (m: number) => boolean) => bills.filter((b) => keep(b.m)).reduce((s, b) => s + b.x, 0);
      const inside = (m: number) => m >= lo && m <= hi;
      const answer = total(inside);
      return {
        text: `${pickCompany(rng)} allows ${credit} months’ credit. These bills are unpaid on 31 March 2027. None is disputed. In the ageing schedule for the Balance Sheet, what amount stands in the column “${name}”?`,
        tables: [table(['Bill dated', 'Due on', 'Amount'], bills.map((b) => [day15(b.m + credit), day15(b.m), r(b.x)]))],
        hints: ['From which date does the ageing schedule count?', 'A bill that is not yet due has a place of its own.'],
        working: [
          { title: 'Bills in this column, by due date', text: bills.filter((b) => inside(b.m)).map((b) => `Due ${day15(b.m)}: ${r(b.x)}`).join('; ') },
          { title: 'Total', text: r(answer) },
        ],
        explanation: 'The periods run from the due date of payment to the reporting date. Bills not yet due are shown separately.',
        answer,
        errors: [
          err(total((m) => inside(m + credit)), 'Counted from the date of the bill.', 'The schedule counts from the due date of payment.', true),
          err(total((m) => m <= hi), lo === 0 ? 'Added the bill that is not yet due.' : 'Added the bills that are younger than this group.', lo === 0 ? 'Amounts not due are shown separately from the overdue ones.' : 'Each bill stands in one column only.'),
          err(total((m) => m >= lo), 'Added the bills that are older than this group.', 'Each bill stands in one column only.'),
          err(bills.find((b) => b.m === dues[0])?.x ?? NaN, 'Missed the oldest bill of the group.', `It was due on ${day15(dues[1] as number)}, which is still within the group.`),
          err(total(() => true), 'Added all the bills.', 'The schedule spreads the total over its columns.'),
        ],
      };
    },
    check(q) {
      const [, lo, hi] = BUCKETS.find(([n]) => q.prompt.text.includes(`“${n}”`)) ?? ['', NaN, NaN];
      return rowsOf(q).reduce((s, x) => (backOf(x[1]) >= lo && backOf(x[1]) <= hi ? s + readNumber(x[2]) : s), 0);
    },
  }),
);

const RATIOS: { name: string; low: number; high: number; unit: string }[] = [
  { name: 'Current ratio', low: 1.4, high: 2.4, unit: ' times' },
  { name: 'Debt-equity ratio', low: 0.4, high: 1.2, unit: ' times' },
  { name: 'Inventory turnover ratio', low: 4, high: 9, unit: ' times' },
  { name: 'Trade receivables turnover ratio', low: 5, high: 10, unit: ' times' },
  { name: 'Net profit ratio', low: 6, high: 14, unit: '%' },
  { name: 'Return on capital employed', low: 12, high: 22, unit: '%' },
];
const change = (a: number, b: number) => ((b - a) / a) * 100;
const ratioNote = twoMarks(
  computedTextTemplate({
    id: 'A74.ratio-that-needs-an-explanation',
    conceptId: 'c6',
    difficulty: 'medium',
    build(rng) {
      const chosen = rng.shuffle(RATIOS).slice(0, 4).map((x, i) => {
        const was = Math.round((x.low + (x.high - x.low) * rng.int(0, 10) / 10) * 100) / 100;
        const by = (rng.bool() ? 1 : -1) * (i === 0 ? rng.int(28, 42) : rng.int(9, 22));
        return { ...x, was, now: Math.round(was * (100 + by)) / 100 };
      });
      const shown = rng.shuffle(chosen);
      const right = chosen[0] as (typeof chosen)[number];
      const rest = chosen.slice(1).map((x) => ({ ...x, c: change(x.was, x.now) }));
      if (Math.abs(change(right.was, right.now)) < 26.5 || rest.some((x) => Math.abs(x.c) > 23.5)) return null;
      const biggest = [...rest].sort((a, b) => Math.abs(b.now - b.was) - Math.abs(a.now - a.was))[0];
      const say = (c: number) => `${c > 0 ? 'rose' : 'fell'} by ${toDecimals(Math.abs(c), 1)}%`;
      return {
        text: `${pickCompany(rng)} discloses these ratios in its notes. For which one does Schedule III ask the company to explain the change?`,
        tables: [table(['Ratio', '2025-26', '2026-27'], shown.map((x) => [x.name, `${toDecimals(x.was, 2)}${x.unit}`, `${toDecimals(x.now, 2)}${x.unit}`]))],
        hints: ['Measure each change as a percentage of last year’s ratio.'],
        working: shown.map((x) => ({ title: x.name, text: `It ${say(change(x.was, x.now))}: from ${toDecimals(x.was, 2)} to ${toDecimals(x.now, 2)}.` })),
        explanation: 'A change of more than 25% over the year before has to be explained, in either direction.',
        correct: right.name,
        errors: rest.map((x) => err(x.name, 'Judged the change by its size in points.', `It ${say(x.c)}, which is within 25%.`, x === biggest ? true : undefined)),
      };
    },
    check: (q) => rowsOf(q).filter((x) => Math.abs(change(readNumber(x[1]), readNumber(x[2]))) > 25).map((x) => x[0]).join('/'),
  }),
);

// ---------------------------------------------------------------- c7: contingent liabilities and commitments

const contingent = listTemplate({
  id: 'A74.contingent-liabilities',
  conceptId: 'c7',
  difficulty: 'medium',
  ask: (who) => `The accountant of ${who} has made this list for the notes on 31 March 2027. What is the total of contingent liabilities?`,
  head: 'Item',
  show: 6,
  pool: [
    line('Claim of a customer, denied by the company, whose outcome is uncertain', [2_00_000, 6_00_000, 30_000], 1, 'Left out the claim that is denied.', 'A claim not acknowledged as debt is a contingent liability while its outcome is uncertain.', { always: true }),
    line('Guarantee given for a subsidiary’s loan', [5_10_000, 12_00_000, 50_000], 1, 'Left out the guarantee.', 'The company has to pay if the subsidiary does not.', { always: true, key: true }),
    line('Bills of customers discounted with a bank and not yet due', [1_20_000, 4_00_000, 35_000], 1, 'Left out the discounted bills.', 'If a customer fails to pay, the bank can recover the sum from the company.', { key: true }),
    line('Price still to be paid on a contract for a new building', [6_30_000, 14_00_000, 60_000], 0, 'Added the building contract.', 'It is a commitment. The payment is certain once the work is done.', { always: true, key: true }),
    line('Final dividend proposed after the year-end', [1_80_000, 4_50_000, 40_000], 0, 'Added the proposed dividend.', 'It is disclosed separately, as a dividend proposed, and is not a contingent liability.', { key: true }),
    line('Damages that a court has ordered the company to pay, and it accepts', [90_000, 2_70_000, 25_000], 0, 'Added a debt that is certain.', 'The company owes it, so it is a liability in the Balance Sheet.'),
  ],
  result: 'Contingent liabilities',
  hints: ['A contingent liability depends on an uncertain event. Which items do?'],
  explanation: 'Claims not acknowledged as debt, guarantees and similar sums are contingent. Contracts still to be carried out are commitments.',
});

const commitments = twoMarks(
  figureTemplate({
    id: 'A74.amount-of-commitments',
    conceptId: 'c7',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const contract = rng.step(40_00_000, 90_00_000, 1_00_000);
      const done = contract * rng.pick([0.3, 0.4, 0.45, 0.6]);
      const shares = rng.step(10_000, 40_000, 2000);
      const uncalled = rng.pick([2, 3, 4]);
      const guarantee = rng.step(5_00_000, 12_00_000, 50_000);
      const partly = shares * uncalled;
      const answer = contract - done + partly;
      return {
        text: `${pickCompany(rng)} has a contract of ${r(contract)} for a new factory. Work worth ${r(done)} was done and recorded by 31 March 2027. The company holds ${nos(shares)} shares of ₹ 10 each in another company, on which ₹ ${uncalled} a share has not been called. It has also guaranteed a friendly company’s loan of ${r(guarantee)}. What is the total of commitments in its notes?`,
        hints: ['Commitments are payments that the company has bound itself to make later.'],
        working: [
          { title: 'Contract still to be carried out', text: `${r(contract)} - ${r(done)} = ${r(contract - done)}` },
          { title: 'Uncalled on shares held', text: `${nos(shares)} × ₹ ${uncalled} = ${r(partly)}` },
          { title: 'Commitments', text: `${r(contract - done)} + ${r(partly)} = ${r(answer)}` },
        ],
        explanation: 'The guarantee is a contingent liability. The work already recorded is in capital work-in-progress.',
        answer,
        errors: [
          err(answer + guarantee, 'Added the guarantee.', 'A guarantee is a contingent liability, because the payment depends on another company’s default.', true),
          err(contract - done, 'Left out the uncalled money on shares.', 'Uncalled liability on partly paid investments is a commitment.'),
          err(contract + partly, 'Took the whole contract.', 'The work done has already been recorded.'),
          err(done + partly, 'Took the work done in place of the work left.', 'What has been done is recorded in the books.'),
          err(contract - done - partly, 'Deducted the uncalled money.', 'The company will have to pay it when it is called.'),
        ],
      };
    },
    check: (q) => after(q, 'contract of') - after(q, 'Work worth') + grab(q, /holds ([\d,]+) shares/) * grab(q, /which ₹ (\d+) a share/),
  }),
);

export const figureTemplates: Template[] = [currentAssets, nonCurrentAssets, plantNote, withinCycle, shareCapital, reserves, negative, loan, shortBorrowings, otherCurrent, corrected, funds, ageing, ratioNote, contingent, commitments];
