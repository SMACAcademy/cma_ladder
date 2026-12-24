/**
 * A38 Final accounts of a trader or manufacturer with adjustments: the topic pack. Follows A11 of the Foundation
 * paper: adjustments that touch three or four places, managers' commission, the manufacturing account with goods
 * transferred above cost, and errors found in a draft.
 */
import { commissionOn, profitInStock } from '@/engine/accounting/finalAccounts';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A38';

const concepts: Concept[] = [
  { id: 'c1', title: 'One effect or two', oneLiner: 'An item inside the trial balance is entered once more; an adjustment outside it is entered twice or more.', links: ['c3', 'c8'] },
  { id: 'c2', title: 'Goods that leave without a sale', oneLiner: 'Own use, samples, fire and goods on approval each take cost out of the Trading Account in their own way.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Expenses and incomes of the year', oneLiner: 'Balances at both ends of the year turn what was paid into what was used.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Debtors and their provisions', oneLiner: 'Clear out what is not a debt, then bad debts, then the doubtful ones, then discount.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Commission on the profit', oneLiner: 'A percentage before charging the commission differs from the same percentage after charging it.', links: ['c3', 'c8'] },
  { id: 'c6', title: 'Manufacturing Account', oneLiner: 'It collects the cost of the goods finished in the year and hands them to the Trading Account.', links: ['c7', 'c1'] },
  { id: 'c7', title: 'Factory profit inside the stock', oneLiner: 'Goods transferred above cost carry a profit that is not earned until a customer buys them.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Putting a draft right', oneLiner: 'Each error is followed to every place it has touched: gross profit, net profit, assets, liabilities.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked examples

/** The trader: every step of the final accounts. The pack test works them again by hand. */
export const SHOP = (() => {
  const t = { stock: 50_000, purchases: 3_00_000, wages: 20_000, salaries: 48_000, insurance: 9000, bad: 2000, drawings: 40_000, furniture: 80_000, debtors: 92_000, bank: 29_000, sales: 4_57_000, provision: 3000, creditors: 35_000, capital: 1_75_000 };
  const a = { stock: 60_000, own: 4000, burnt: 15_000, claim: 10_000, approval: 12_000, approvalCost: 9000, ahead: 2000, owing: 4000, provisionPct: 5, depPct: 10, commissionPct: 10 };
  const gross = t.sales - a.approval + a.stock + a.approvalCost + a.burnt - (t.stock + t.purchases - a.own + t.wages);
  const good = t.debtors - a.approval;
  const provision = (good * a.provisionPct) / 100;
  const dep = (t.furniture * a.depPct) / 100;
  const before = gross - (t.salaries + a.owing) - (t.insurance - a.ahead) - (t.bad + provision - t.provision) - dep - (a.burnt - a.claim);
  const commission = commissionOn(before, a.commissionPct, 'after');
  const net = before - commission;
  const assets = t.furniture - dep + a.stock + a.approvalCost + good - provision + a.claim + a.ahead + t.bank;
  const liabilities = t.capital + net - t.drawings - a.own + t.creditors + a.owing + commission;
  return { t, a, gross, good, provision, dep, before, commission, net, assets, liabilities };
})();

/** The maker: goods transferred at cost plus 25%. */
export const FACTORY = (() => {
  const v = { used: 1_60_000, wages: 70_000, factory: 40_000, wip0: 12_000, wip1: 18_000, scrap: 4000, pct: 25, fin0: 50_000, fin1: 75_000, sales: 4_00_000, office: 60_000 };
  const cost = v.used + v.wages + v.factory + v.wip0 - v.wip1 - v.scrap;
  const loaded = (cost * v.pct) / 100;
  const gross = v.sales + v.fin1 - v.fin0 - cost - loaded;
  const [was, now] = [profitInStock(v.fin0, v.pct), profitInStock(v.fin1, v.pct)];
  return { v, cost, loaded, gross, was, now, net: loaded + gross - v.office - (now - was) };
})();

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const { t, a } = SHOP;
const F = FACTORY;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: `In the first worked example the customer accepts the goods on approval on 30 March after all. How does the net profit before the commission change, if debtors are then ${r(t.debtors)} and the provision stays at ${a.provisionPct}%?`,
    hints: ['Sales, stock and the provision all move.'],
    working: `Sales rise by ${r(a.approval)} and the stock falls by ${r(a.approvalCost)}: + ${r(a.approval - a.approvalCost)}. The provision rises by ${a.provisionPct}% of ${r(a.approval)}, which is ${r((a.approval * a.provisionPct) / 100)}.`,
    explanation: `The profit rises by ${r(a.approval - a.approvalCost - (a.approval * a.provisionPct) / 100)}.`,
    choices: [
      [`It rises by ${r(a.approval - a.approvalCost)}`, 'Forgot the provision on the new debt.', 'Debtors are higher, and 5% of the increase has to be provided for.', 'key'],
      `It rises by ${r(a.approval - a.approvalCost - (a.approval * a.provisionPct) / 100)}`,
      [`It rises by ${r(a.approval)}`, 'Added the whole selling price.', 'The goods leave the closing stock at the same time.'],
      ['It does not change', 'Thought that an accepted sale touches the balance sheet only.', 'An accepted sale earns the profit on the goods.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the second worked example the firm decides to transfer goods at factory cost from the start, with no profit added. What happens to the net profit of the year?',
    hints: ['Work out the profit with both stocks of finished goods at cost.'],
    working: `At cost the stocks are ${r(F.v.fin0 - F.was)} and ${r(F.v.fin1 - F.now)}. Cost of goods sold: ${n(F.v.fin0 - F.was)} + ${n(F.cost)} − ${n(F.v.fin1 - F.now)} = ${r(F.v.fin0 - F.was + F.cost - F.v.fin1 + F.now)}. Net profit: ${n(F.v.sales)} − ${n(F.v.fin0 - F.was + F.cost - F.v.fin1 + F.now)} − ${n(F.v.office)} = ${r(F.net)}.`,
    explanation: 'It stays the same. The transfer price only divides the profit between factory and shop.',
    choices: [
      [`It falls by ${r(F.loaded)}, the profit of the factory`, 'Forgot that the shop pays less for the goods.', 'The gross profit of the shop rises when the transfer price falls.', 'key'],
      ['It rises by the provision for unrealised profit', 'Took the provision for a saving.', 'Without a loading there is no profit in the stock, and no provision is needed.'],
      'It stays the same',
      ['It falls by the profit inside the closing stock', 'Counted that profit as earned.', 'The provision had taken it out already.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Where the marks are lost**',
      'You know the order: Trading Account, Profit and Loss Account, balance sheet. At this level the trial balance is the easy part. The marks lie in the notes below it, and most of them hide more than one entry.',
      '',
      '**First rule.** An item **inside** the trial balance has been entered on both sides already, so it goes to one place only. “Outstanding wages” there is a liability, and wages are not touched again. An adjustment **outside** the trial balance needs its full double entry.',
      '',
      '**Second rule.** Ask of every note: who has the goods, who owes the money, and which year does it belong to?',
      '',
      '**Closing stock** is valued at cost or net realisable value, whichever is lower. If it was counted some days late, walk back to the last day of the year: take out what came in after that day, and put back, at cost, what went out.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Notes that touch three or four places',
      head: ['Note', 'Trading Account', 'Profit and Loss Account', 'Balance sheet'],
      rows: [
        ['Goods for own use, at cost', 'Deduct from purchases', '—', 'Add to drawings'],
        ['Goods given as samples, at cost', 'Deduct from purchases', 'Charge as advertising', '—'],
        ['Goods burnt, partly insured', 'Credit the full cost', 'Charge what nobody makes good', 'Claim is an asset'],
        ['Goods on approval, entered as sold', 'Deduct from sales at the selling price; add to stock at cost', 'Lower base for the provision', 'Deduct from debtors; add to stock at cost'],
        ['Goods bought, still on the way', 'Add to purchases and to closing stock', '—', 'Add to creditors and to stock'],
        ['Asset debited to Purchases', 'Deduct from purchases', 'Charge depreciation', 'Add to the asset, less depreciation'],
        ['Private expense paid by the business', '—', 'Deduct from the expense', 'Add to drawings'],
        ['Same person owes and is owed', '—', 'Lower base for the provision', 'Deduct the smaller amount from debtors and creditors'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: a trader with seven notes',
    md: [
      `Trial balance of a trader at 31 March 2026. Debit: stock ${n(t.stock)}, purchases ${n(t.purchases)}, wages ${n(t.wages)}, salaries ${n(t.salaries)}, insurance ${n(t.insurance)}, bad debts ${n(t.bad)}, drawings ${n(t.drawings)}, furniture ${n(t.furniture)}, debtors ${n(t.debtors)}, bank ${n(t.bank)}. Credit: sales ${n(t.sales)}, provision for doubtful debts ${n(t.provision)}, creditors ${n(t.creditors)}, capital ${n(t.capital)}.`,
      '',
      `**Notes.** Stock in the shop ${n(a.stock)}. Goods for own use ${n(a.own)}. Goods burnt ${n(a.burnt)}, claim admitted ${n(a.claim)}. Goods on approval entered as sold for ${n(a.approval)}, cost ${n(a.approvalCost)}. Prepaid insurance ${n(a.ahead)}, outstanding salaries ${n(a.owing)}. Provision ${a.provisionPct}% of debtors, depreciation of furniture ${a.depPct}%. The manager gets ${a.commissionPct}% of the net profit after charging the commission.`,
      '',
      `**Gross profit:** (${n(t.sales)} − ${n(a.approval)}) + ${n(a.stock)} + ${n(a.approvalCost)} + ${n(a.burnt)} − (${n(t.stock)} + ${n(t.purchases)} − ${n(a.own)} + ${n(t.wages)}) = **${r(SHOP.gross)}**.`,
      `**Debtors:** ${n(t.debtors)} − ${n(a.approval)} = ${n(SHOP.good)}; provision ${n(SHOP.provision)}. Charge: ${n(t.bad)} + ${n(SHOP.provision)} − ${n(t.provision)} = ${n(t.bad + SHOP.provision - t.provision)}.`,
      `**Profit before the commission:** ${n(SHOP.gross)} − ${n(t.salaries + a.owing)} − ${n(t.insurance - a.ahead)} − ${n(t.bad + SHOP.provision - t.provision)} − ${n(SHOP.dep)} − ${n(a.burnt - a.claim)} = ${r(SHOP.before)}.`,
      `**Commission:** ${n(SHOP.before)} × ${a.commissionPct} ÷ ${100 + a.commissionPct} = ${r(SHOP.commission)}. **Net profit: ${r(SHOP.net)}.** Check: ${a.commissionPct}% of ${n(SHOP.net)} is ${n(SHOP.commission)}.`,
    ].join('\n'),
    table: {
      caption: 'Balance sheet at 31 March 2026 (₹)',
      head: ['Capital and liabilities', '₹', 'Assets', '₹'],
      rows: [
        [`Capital: ${n(t.capital)} + ${n(SHOP.net)} − ${n(t.drawings)} − ${n(a.own)}`, n(t.capital + SHOP.net - t.drawings - a.own), 'Furniture', n(t.furniture - SHOP.dep)],
        ['Creditors', n(t.creditors), `Stock: ${n(a.stock)} + ${n(a.approvalCost)}`, n(a.stock + a.approvalCost)],
        ['Outstanding salaries', n(a.owing), 'Debtors, less provision', n(SHOP.good - SHOP.provision)],
        ['Commission due', n(SHOP.commission), 'Claim on the insurer', n(a.claim)],
        ['—', '—', 'Prepaid insurance', n(a.ahead)],
        ['—', '—', 'Bank', n(t.bank)],
        ['Total', n(SHOP.liabilities), 'Total', n(SHOP.assets)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A firm that makes its goods**',
      'The **Manufacturing Account** comes first. It is debited with opening work in progress, raw materials consumed, wages and all factory expenses, depreciation of plant included. It is credited with closing work in progress and with what scrap fetches. What is left is the **cost of goods manufactured**, which goes to the Trading Account in the place of purchases. Stocks of finished goods stay in the Trading Account.',
      '',
      '**Transfer above cost.** Some firms charge the shop more than cost, to see whether the factory earns its keep. The Manufacturing Account then shows a profit, which is credited to the Profit and Loss Account. But finished goods still in the shop contain a part of it that no customer has paid for. With a loading of 25% on cost, that part is 25 ÷ 125 of the transfer price. It is held back by a **provision for unrealised profit**.',
      '',
      'Only the **change** in the provision goes to the Profit and Loss Account: a rise is a charge, a fall a credit. In the balance sheet the whole provision is taken off the stock, which brings it back to cost.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: factory and shop',
    md: [
      `Raw materials consumed ${n(F.v.used)}, wages ${n(F.v.wages)}, factory expenses ${n(F.v.factory)}, scrap sold ${n(F.v.scrap)}. Work in progress: ${n(F.v.wip0)} at the start, ${n(F.v.wip1)} at the end. Goods go to the shop at cost plus ${F.v.pct}%. Finished goods at the transfer price: ${n(F.v.fin0)} at the start, ${n(F.v.fin1)} at the end. Sales ${n(F.v.sales)}, office and selling expenses ${n(F.v.office)}.`,
      '',
      `**Factory cost:** ${n(F.v.wip0)} + ${n(F.v.used)} + ${n(F.v.wages)} + ${n(F.v.factory)} − ${n(F.v.wip1)} − ${n(F.v.scrap)} = ${r(F.cost)}. **Factory profit:** ${F.v.pct}% = ${r(F.loaded)}. Transfer: ${r(F.cost + F.loaded)}.`,
      `**Gross profit of the shop:** ${n(F.v.sales)} + ${n(F.v.fin1)} − ${n(F.v.fin0)} − ${n(F.cost + F.loaded)} = ${r(F.gross)}.`,
      `**Provision:** ${n(F.v.fin1)} × 25/125 = ${n(F.now)}, against ${n(F.was)} brought forward. Charge: ${r(F.now - F.was)}.`,
      `**Net profit:** ${n(F.loaded)} + ${n(F.gross)} − ${n(F.v.office)} − ${n(F.now - F.was)} = **${r(F.net)}**.`,
      '',
      `**Check with everything at cost:** goods sold cost ${n(F.v.fin0 - F.was)} + ${n(F.cost)} − ${n(F.v.fin1 - F.now)} = ${n(F.v.fin0 - F.was + F.cost - F.v.fin1 + F.now)}, and ${n(F.v.sales)} − ${n(F.v.fin0 - F.was + F.cost - F.v.fin1 + F.now)} − ${n(F.v.office)} = ${n(F.net)}.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Working a full problem in 25 minutes',
    steps: [
      { title: 'Number the notes', md: 'Beside each note write its places: T, P, B. A note with one letter is usually not finished.' },
      { title: 'Clean the debtors early', md: 'Goods on approval, wrong debits and set-offs change the base of the provision. Then: further bad debts, doubtful debts, discount.' },
      { title: 'Goods first, expenses next', md: 'Finish purchases, sales and stock before you strike the gross profit. Then adjust the expenses.' },
      { title: 'Commission last', md: 'It depends on every other figure. **Before** charging: profit × rate ÷ 100. **After** charging: profit × rate ÷ (100 + rate).' },
      { title: 'Partners: divide the profit after it is found', md: 'Interest on a loan from a partner is an expense, and comes before the net profit. Interest on capital, a partner’s salary and the shares come after it, in the Profit and Loss Appropriation Account.' },
      { title: 'Balance', md: 'If the two sides differ, look for a note that you entered once. Half the difference may be an item on the wrong side.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why is the Trading Account credited with goods that burnt?**',
      'Gross profit should show how well the shop buys and sells. Without the credit, the cost of the burnt goods would sit in the cost of goods sold, and the rate of gross profit would fall in a year in which trading was as good as ever.',
      '',
      'So the full cost is taken out, and the part that the insurer does not pay is shown by its own name in the Profit and Loss Account. The net profit is the same either way. What improves is the reading of it, and next year the rate of gross profit can still be trusted, for example to estimate a stock.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'An item inside the trial balance', 'It is entered in one place only, as its double entry was made earlier.', '“Outstanding wages ₹ 3,000” in the trial balance: a liability, nothing more.', 'Adding it to wages again.'),
  card('c1', 'Closing stock inside the trial balance', 'It goes to the balance sheet only. Purchases have been reduced already, and are often called adjusted purchases.', 'Adjusted purchases = opening stock + purchases − closing stock.', 'Crediting it to the Trading Account as well.'),
  card('c1', 'Stock counted after the end of the year', 'Walk back: deduct goods received after the last day, and add goods sent out after it, at cost.', 'Count ₹ 90,000 − bought ₹ 20,000 + cost of goods sold ₹ 30,000 = ₹ 1,00,000.', 'Adding back the goods sold at their selling price.'),
  card('c2', 'Goods burnt and partly insured', 'Trading Account: credit the full cost. Profit and Loss Account: charge cost less salvage and claim. Balance sheet: the claim is an asset.', 'Cost ₹ 15,000, claim ₹ 10,000: loss ₹ 5,000.', 'Crediting the Trading Account with the claim only.'),
  card('c2', 'Goods on approval that were entered as sold', 'Take them out of sales and debtors at the selling price, and add them to the stock at cost.', 'Selling price ₹ 12,000, cost ₹ 9,000: the profit falls by ₹ 3,000.', 'Forgetting that the provision is worked on lower debtors.'),
  card('c2', 'Goods in transit at the end of the year', 'If the buyer owns them, add them to purchases and creditors, and to the closing stock.', 'Goods of ₹ 16,000 on the way: no change in the profit.', 'Entering the stock and not the purchase.'),
  card('c3', 'Expense with balances at both ends', 'Paid + prepaid at the start − prepaid at the end + outstanding at the end − outstanding at the start.', '₹ 30,000 paid, prepaid ₹ 4,000 then ₹ 6,000: ₹ 28,000 is charged.', 'Treating last year’s prepaid amount as a deduction.'),
  card('c3', 'Interest on a loan taken during the year', 'Work it by months from the date of the loan. What is not yet paid is a liability.', '₹ 2,00,000 at 9% from 1 July: nine months, ₹ 13,500.', 'Charging twelve months.'),
  card('c3', 'Loan and capital of a partner', 'Interest on the loan is an expense of the firm. Interest on the capital is a part of the division of the profit.', 'Loan ₹ 40,000 at 10% for six months: ₹ 2,000 is charged before the net profit.', 'Entering both in the Appropriation Account.'),
  card('c4', 'Order of work on debtors', 'Remove what is not a debt, write off bad debts, provide for doubtful debts, then provide for discount on the rest.', '₹ 1,00,000 good, 5% doubtful, 2% discount: ₹ 1,00,000 − ₹ 5,000 − ₹ 1,900.', 'Working the discount on all debtors.'),
  card('c4', 'Charge for bad and doubtful debts', 'Bad debts in the trial balance + further bad debts + new provision − old provision.', '₹ 2,000 + ₹ 4,000 − ₹ 3,000 = ₹ 3,000.', 'Taking the old provision off debtors in the balance sheet.'),
  card('c5', 'Commission before charging it', 'Profit before the commission × rate ÷ 100.', '10% of ₹ 88,000 = ₹ 8,800.', 'Using it when the terms say “after charging such commission”.'),
  card('c5', 'Commission after charging it', 'Profit before the commission × rate ÷ (100 + rate).', '₹ 88,000 × 10 ÷ 110 = ₹ 8,000, which is 10% of ₹ 80,000.', 'Dividing by 100.'),
  card('c6', 'Cost of goods manufactured', 'Opening work in progress + materials consumed + wages + factory expenses − closing work in progress − sale of scrap.', '₹ 12,000 + ₹ 2,70,000 − ₹ 18,000 − ₹ 4,000 = ₹ 2,60,000.', 'Putting finished goods in the Manufacturing Account.'),
  card('c7', 'Unrealised profit in the closing stock', 'Stock at the transfer price × loading ÷ (100 + loading), when the loading is a percentage of cost.', '₹ 75,000 at cost plus 25%: ₹ 15,000.', 'Taking 25% of ₹ 75,000.'),
  card('c7', 'Provision for unrealised profit', 'Only the change goes to the Profit and Loss Account. The whole provision is taken off the stock in the balance sheet.', 'From ₹ 10,000 to ₹ 15,000: a charge of ₹ 5,000.', 'Charging ₹ 15,000.'),
  card('c8', 'An asset debited to Purchases', 'Take it out of purchases, add it to the asset, and charge depreciation from the date it was put to use.', 'Machine ₹ 38,000, half a year at 10%: the profit rises by ₹ 38,000 − ₹ 1,900.', 'Forgetting the depreciation.'),
  card('c8', 'Stock found from a pledge', 'An overdraft at its limit = stock × (100 − margin)%. So stock = overdraft × 100 ÷ (100 − margin).', 'Overdraft ₹ 90,000, margin 25%: stock ₹ 1,20,000.', 'Adding 25% to the overdraft.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The trial balance of Neha Bhat shows “Adjusted purchases ₹ 4,20,000” and “Closing stock ₹ 60,000”, both on the debit side. Net sales are ₹ 5,60,000, and there are no direct expenses. What is the gross profit?',
    hints: ['Which stocks are inside adjusted purchases?'],
    working: 'Adjusted purchases contain the opening stock, and the closing stock has been deducted. So they are the cost of goods sold. ₹ 5,60,000 − ₹ 4,20,000 = ₹ 1,40,000.',
    explanation: 'The gross profit is ₹ 1,40,000. The closing stock goes to the balance sheet only.',
    choices: [
      ['₹ 2,00,000', 'Credited the closing stock to the Trading Account.', 'It has been taken out of purchases already.', 'key'],
      ['₹ 80,000', 'Added the closing stock to the cost of the goods sold.', 'The closing stock is not sold. It is outside adjusted purchases already.'],
      '₹ 1,40,000',
      ['₹ 5,00,000', 'Used the closing stock in place of purchases.', 'The cost of the goods sold is ₹ 4,20,000.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A trader paid ₹ 48,000 on 1 July 2025 for a licence that runs for twelve months, and charged all of it. Salaries of ₹ 9,000 for March 2026 were not entered. What happens to the net profit of the year ended 31 March 2026 when both points are put right?',
    hints: ['How many months of the licence lie after 31 March 2026?'],
    working: 'April, May and June 2026 are prepaid: ₹ 48,000 × 3/12 = ₹ 12,000, which raises the profit. The salaries lower it by ₹ 9,000.',
    explanation: 'The net profit rises by ₹ 3,000.',
    choices: [
      ['It rises by ₹ 27,000', 'Took the nine months of this year as prepaid.', 'Nine months, from July to March, belong to this year.', 'key'],
      'It rises by ₹ 3,000',
      ['It falls by ₹ 21,000', 'Deducted the prepaid amount.', 'It was charged too early, so it is taken out of the expenses.'],
      ['It rises by ₹ 21,000', 'Added the salaries.', 'They are a cost of March, though nothing has been paid.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A maker of wooden toys paid ₹ 36,000 for the rent of one building. The workshop uses three-quarters of it, and the office the rest. The whole rent was charged in the Manufacturing Account, which transfers goods at cost. None of the toys made in the year is unsold. What changes when this is put right?',
    hints: ['The rent is charged either way. In which account?'],
    working: 'One-quarter, ₹ 9,000, moves from the Manufacturing Account to the Profit and Loss Account. The cost of goods manufactured falls by ₹ 9,000, the gross profit rises by ₹ 9,000, and the expenses below it rise by the same amount.',
    explanation: 'The gross profit rises by ₹ 9,000 and the net profit stays as it was.',
    choices: [
      ['Gross profit and net profit both rise by ₹ 9,000', 'Took the rent of the office out and did not charge it elsewhere.', 'It is an office expense, and goes to the Profit and Loss Account.', 'key'],
      ['Gross profit rises by ₹ 27,000, net profit does not change', 'Moved the share of the workshop.', 'Three-quarters belong to the workshop, and stay in the cost of making.'],
      ['Nothing changes, as the rent is charged in full either way', 'Looked at the net profit only.', 'The cost of the goods made contained rent of the office.'],
      'Gross profit rises by ₹ 9,000, net profit does not change',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'On 31 March 2026 a trader’s balance sheet agrees, and shows a net profit of ₹ 95,000. It is then found that sales include ₹ 30,000 for goods sold on behalf of a friend, for a commission of 10%. The friend has not been paid anything, and none of the friend’s goods are in the stock. What are the correct net profit and the amount due to the friend?',
    hints: ['Whose sale was it, and what did the trader earn?'],
    working: 'The sale belongs to the friend: sales fall by ₹ 30,000. The trader earns 10%, which is ₹ 3,000. Net profit: ₹ 95,000 − ₹ 30,000 + ₹ 3,000 = ₹ 68,000. The friend is owed ₹ 30,000 − ₹ 3,000 = ₹ 27,000.',
    explanation: 'Net profit ₹ 68,000, due to the friend ₹ 27,000.',
    choices: [
      ['₹ 65,000 and ₹ 30,000', 'Left out the commission.', 'The trader keeps 10% of the sale as income.', 'key'],
      ['₹ 98,000 and ₹ 27,000', 'Added the commission and left the sale in place.', 'The sale is not the trader’s, so all of it leaves sales.'],
      ['₹ 95,000 and ₹ 27,000', 'Changed the balance sheet only.', 'A new liability without any other change would leave the two sides unequal.'],
      '₹ 68,000 and ₹ 27,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A manager is to receive a commission on the net profit after charging it: nothing on the first ₹ 1,00,000 and 25% on the rest. The profit before the commission is ₹ 2,25,000. What is the commission?',
    hints: ['Let the final profit be ₹ 1,00,000 + x. The commission is a quarter of x.'],
    working: '₹ 2,25,000 − ₹ 1,00,000 = ₹ 1,25,000 has to cover the rest of the final profit and the commission on it. The commission is ₹ 1,25,000 × 25 ÷ 125 = ₹ 25,000. Check: the final profit is ₹ 2,00,000, and 25% of the ₹ 1,00,000 above the limit is ₹ 25,000.',
    explanation: 'The commission is ₹ 25,000.',
    choices: [
      '₹ 25,000',
      ['₹ 31,250', 'Took 25% of the rest before charging the commission.', 'The terms say after charging it, so the rest is 125 parts and the commission 25 parts.', 'key'],
      ['₹ 45,000', 'Used the whole profit and forgot the free part.', 'The first ₹ 1,00,000 earns no commission.'],
      ['₹ 56,250', 'Took 25% of the whole profit before the commission.', 'The first ₹ 1,00,000 is free, and the base is the profit after charging.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: notes with more than one effect'),
  cardsLevel(T, 2, 'Cards: treatments and formulas'),
  questionLevel(T, 3, 'recognition', 'Where does it go?', 10, 0.8, {
    templateIds: ['A38.true-one-effect-or-two', 'A38.tf-one-effect-or-two', 'A38.goods-that-left-without-a-sale', 'A38.true-manufacturing-account'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Step by step: goods, debtors, factory', 8, 0.7, {
    templateIds: ['A38.match-adjustment-and-entry', 'A38.loss-after-salvage-and-claim', 'A38.debtors-after-two-provisions', 'A38.cost-of-goods-made-with-scrap'],
    handwrittenIds: hwIds(T, 3),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Commission, stock and exchange', 10, 0.7, {
    templateIds: ['A38.net-profit-from-the-commission', 'A38.change-in-the-stock-provision', 'A38.machine-taken-in-exchange', 'A38.which-profit-is-wrong'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'complex', 'Hidden adjustments', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Adjusted purchases', definition: 'Purchases with the opening stock added and the closing stock deducted: the cost of the goods sold, before direct expenses.' },
  { term: 'Goods on approval', definition: 'Goods sent to a customer who may still return them. They stay in the stock of the sender until they are accepted.' },
  { term: 'Goods in transit', definition: 'Goods that belong to the buyer but have not arrived by the last day of the year.' },
  { term: 'Salvage', definition: 'What damaged goods still fetch after a fire or an accident.' },
  { term: 'Set-off', definition: 'Taking the smaller of two amounts, due from and to the same person, off both debtors and creditors.' },
  { term: 'Net realisable value', definition: 'The expected selling price, less the cost to finish and to sell the goods.' },
  { term: 'Manufacturing Account', definition: 'The account that collects the cost of the goods finished in the year.' },
  { term: 'Work in progress', definition: 'Goods that are in the factory and not finished at the end of the period.' },
  { term: 'Transfer price', definition: 'The amount at which the factory charges finished goods to the shop.' },
  { term: 'Provision for unrealised profit', definition: 'An amount held back for the factory’s profit inside unsold finished goods.' },
  { term: 'Profit and Loss Adjustment Account', definition: 'An account used to correct the profit when errors are found after a draft was made.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M3',
    unitTitle: 'Final accounts: commercial, not-for-profit and incomplete records',
    title: 'Final accounts of a trader or manufacturer with adjustments',
    summary:
      'Adjustments that touch two, three or four places: goods for own use, samples, fire and insurance, goods on approval and in transit; prepaid and outstanding items at both ends of the year; debtors, set-off and provisions brought forward; managers’ commission before and after charging it; the manufacturing account, transfer above cost and unrealised profit in stock; drafts put right; and the final accounts of a partnership firm.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
