/**
 * A38 figure templates: goods that leave without a sale (c2), items of time (c3), debtors and
 * provisions (c4), managers' commission (c5), the manufacturing account (c6), profit inside stock (c7)
 * and errors found at the end of the year (c8). The options are the exact results of named slips.
 */
import { debtorsAtYearEnd } from '@/engine/accounting/doubtfulDebts';
import { commissionOn, profitInStock } from '@/engine/accounting/finalAccounts';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, grab, percents, rupees as r, val } from '../C/costing.shared';
import { lines, pickPerson, twoMarks, whole } from './A38.shared';

const YEAR = 'the year ended 31 March 2026';

// ---------------------------------------------------------------- c1: closing stock

const LATE = { count: 'Stock counted on 6 April 2026, at cost', bought: 'Goods bought and received from 1 to 6 April', sold: 'Goods sold and sent out from 1 to 6 April, at selling price' } as const;

const countedLate = figureTemplate({
  id: 'A38.stock-counted-late',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([20, 25, 30, 40]);
    const p = { count: rng.step(80_000, 2_40_000, 1000), bought: rng.step(12_000, 60_000, 1000), sold: rng.step(20_000, 80_000, 1000) };
    const cost = (p.sold * (100 - pct)) / 100;
    if (!whole(cost) || Math.abs(cost - p.bought) < 4000) return null;
    const right = p.count - p.bought + cost;
    return {
      text: `${pickPerson(rng)} could count the stock only on 6 April 2026. The accounts are for ${YEAR}. Gross profit is ${pct}% of the selling price. What is the closing stock on 31 March 2026, at cost?`,
      tables: [lines(LATE, p)],
      conventions: ['No goods were returned from 1 to 6 April, and nothing was lost.'],
      hints: ['Walk back from 6 April. What was not yet there on 31 March, and what was still there?'],
      working: [
        { title: 'Cost of the goods sold in April', text: `${r(p.sold)} × ${100 - pct}% = ${r(cost)}` },
        { title: 'Back to 31 March', text: `${r(p.count)} − ${r(p.bought)} + ${r(cost)} = ${r(right)}` },
      ],
      explanation: `Goods bought in April were not there on 31 March, and goods sold in April still were. The stock was ${r(right)}.`,
      answer: right,
      errors: [
        err(p.count - p.bought + p.sold, 'Added the goods sold at their selling price.', 'Stock is valued at cost, so the profit has to come out first.', true),
        err(p.count + p.bought - cost, 'Walked forward in place of back.', 'April purchases come out of the count, and April sales go back in.'),
        err(p.count + cost, 'Left the April purchases in the stock.', 'They reached the shop after 31 March.'),
        err(p.count - p.bought, 'Left out the goods sold in April.', 'They were still in the shop on 31 March.'),
        err(p.count, 'Took the count of 6 April as it stood.', 'Goods came in and went out after the year had ended.'),
      ],
    };
  },
  check: (q) => val(q, LATE.count) - val(q, LATE.bought) + (val(q, LATE.sold) * (100 - (percents(q)[0] ?? NaN))) / 100,
});

// ---------------------------------------------------------------- c2: goods that leave without a sale

const fire = figureTemplate({
  id: 'A38.loss-after-salvage-and-claim',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([20, 25, 50]);
    const cost = rng.step(20_000, 60_000, 1000);
    const price = (cost * (100 + pct)) / 100;
    const salvage = rng.step(1000, 6000, 500);
    const right = rng.step(Math.round(cost * 0.15 / 500) * 500, Math.round(cost * 0.4 / 500) * 500, 500);
    const claim = cost - salvage - right;
    if (!whole(price) || claim < 5000 || claim === right) return null;
    return {
      text: `Fire destroyed goods in the godown of ${pickPerson(rng)}. They would have sold for ${r(price)}, and the usual profit is ${pct}% on cost. The damaged goods fetched ${r(salvage)}, and the insurer admitted a claim of ${r(claim)}. What loss is charged to the Profit and Loss Account?`,
      conventions: ['The amount fetched by the damaged goods is set against the loss.'],
      hints: ['Begin with what the goods had cost.'],
      working: [
        { title: 'Cost of the goods', text: `${r(price)} × 100 ÷ ${100 + pct} = ${r(cost)}` },
        { title: 'Loss that nobody makes good', text: `${r(cost)} − ${r(salvage)} − ${r(claim)} = ${r(right)}` },
      ],
      explanation: `The Trading Account is credited with the cost of ${r(cost)}. The Profit and Loss Account bears ${r(right)}.`,
      answer: right,
      errors: [
        err(price - salvage - claim, 'Measured the loss from the selling price.', 'The goods had not been sold, so no profit was earned on them. The loss is measured from cost.', true),
        err(cost - claim, 'Left out what the damaged goods fetched.', 'It makes good a part of the loss.'),
        err((price * (100 - pct)) / 100 - salvage - claim, `Took ${pct}% off the selling price.`, `The profit is ${pct}% on cost, so cost is the price × 100 ÷ ${100 + pct}.`),
        err(cost - salvage, 'Left out the claim.', 'The insurer owes that part. It is an asset until it is paid.'),
        err(claim, 'Charged the claim in place of the loss.', 'The claim is what the insurer makes good.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, salvage = NaN, claim = NaN] = amounts(q);
    return price / (1 + (percents(q)[0] ?? NaN) / 100) - (salvage + claim);
  },
});

const ownUse = figureTemplate({
  id: 'A38.own-goods-entered-as-a-sale',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(8000, 24_000, 500);
    const price = cost + rng.step(2000, 9000, 500);
    const gross = rng.step(90_000, 1_80_000, 1000);
    const right = gross - (price - cost);
    return {
      text: `${pickPerson(rng)} took goods from the shop for the family. They had cost ${r(cost)} and would have sold for ${r(price)}. The bookkeeper debited Drawings and credited Sales with ${r(price)}. The draft Trading Account shows a gross profit of ${r(gross)}. What is the gross profit after the entry is put right?`,
      conventions: ['Goods taken for own use are charged to the proprietor at cost, through Purchases.'],
      hints: ['Two lines of the Trading Account change: sales and purchases.'],
      working: [
        { title: 'Sales fall', text: `by ${r(price)}` },
        { title: 'Purchases fall', text: `by ${r(cost)}` },
        { title: 'Gross profit', text: `${r(gross)} − ${r(price)} + ${r(cost)} = ${r(right)}` },
      ],
      explanation: `Nobody earns a profit by taking goods home. The ${r(price - cost)} goes out, and the gross profit is ${r(right)}.`,
      answer: right,
      errors: [
        err(gross - price, 'Took the goods out of sales, and left them in purchases.', 'The goods are no longer for sale, so their cost leaves purchases too.', true),
        err(gross + cost, 'Took the cost out of purchases, and left the sale.', 'No sale was made, so sales fall by the full entry.'),
        err(gross - price - cost, 'Deducted both amounts.', 'Lower purchases raise the profit.'),
        err(gross + price - cost, 'Added the profit on the goods.', 'The draft contains that profit already, and it has to come out.'),
        err(gross - cost, 'Deducted the cost of the goods.', 'Lower purchases raise the profit; it is the false sale that lowers it.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, price = NaN] = amounts(q);
    return grab(q, /gross profit of ₹ ([\d,]+)/) - price + cost;
  },
});

// ---------------------------------------------------------------- c3: items of time

const INS = { paid: 'Insurance paid in the year', start: 'Prepaid on 1 April 2025', end: 'Prepaid on 31 March 2026' } as const;

const insurance = figureTemplate({
  id: 'A38.expense-prepaid-at-both-ends',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = { paid: rng.step(18_000, 48_000, 500), start: rng.step(2000, 12_000, 500), end: rng.step(2000, 12_000, 500) };
    if (Math.abs(p.start - p.end) < 1500) return null;
    const right = p.paid + p.start - p.end;
    return {
      text: `What amount of insurance is charged in the accounts of ${pickPerson(rng)} for ${YEAR}?`,
      tables: [lines(INS, p)],
      conventions: ['The amount prepaid on 1 April 2025 was brought down as a debit balance of the Insurance Account.'],
      hints: ['What was prepaid a year ago has been used up by now.'],
      working: [{ title: 'Used in the year', text: `${r(p.paid)} + ${r(p.start)} − ${r(p.end)} = ${r(right)}` }],
      explanation: `The cover used in the year cost ${r(right)}. The ${r(p.end)} for next year is an asset.`,
      answer: right,
      errors: [
        err(p.paid - p.start + p.end, 'Turned both adjustments the wrong way round.', 'The balance at the start was used this year, and the balance at the end will be used next year.', true),
        err(p.paid - p.end, 'Left out the amount prepaid at the start.', 'It paid for cover in this year.'),
        err(p.paid + p.start, 'Left the amount for next year in the charge.', 'That cover is still to come.'),
        err(p.paid, 'Charged what was paid.', 'A payment and a cost are not the same when cover runs across two years.'),
        err(p.paid - p.start - p.end, 'Deducted both balances.', 'Only the balance at the end belongs to another year.'),
      ],
    };
  },
  check: (q) => val(q, INS.start) + val(q, INS.paid) - val(q, INS.end),
});

const loan = figureTemplate({
  id: 'A38.interest-still-owed',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [month, months] = rng.pick([['1 June 2025', 10], ['1 July 2025', 9], ['1 August 2025', 8], ['1 October 2025', 6]] as const);
    const pct = rng.pick([8, 9, 10, 12]);
    const principal = rng.step(1_00_000, 4_00_000, 10_000);
    const yearly = (principal * pct) / 100;
    const due = (yearly * months) / 12;
    const paid = (yearly * rng.pick([2, 3, 4, 5])) / 12;
    const right = due - paid;
    if (!whole(due, paid) || right <= 0 || right === paid) return null;
    return {
      text: `A loan of ${r(principal)} at ${pct}% a year was taken on ${month}. The trial balance of 31 March 2026 shows “Interest on loan ${r(paid)}”, which is the interest paid so far. What amount is shown in the balance sheet as interest outstanding?`,
      conventions: ['Interest is worked by months. None of the loan has been repaid.'],
      hints: ['For how many months has the loan been used by 31 March 2026?'],
      working: [
        { title: 'Interest of the year', text: `${r(principal)} × ${pct}% × ${months}/12 = ${r(due)}` },
        { title: 'Still owed', text: `${r(due)} − ${r(paid)} = ${r(right)}` },
      ],
      explanation: `${r(due)} is charged in the Profit and Loss Account, and ${r(right)} of it is a liability.`,
      answer: right,
      errors: [
        err(yearly - paid, 'Took interest for twelve months.', `The loan was taken on ${month}, so it has run for ${months} months.`, true),
        err(due, 'Gave the interest charged for the year.', 'A part of it has been paid, so less is still owed.'),
        err((yearly * (months - 1)) / 12 - paid, 'Counted one month too few.', `From ${month} to 31 March there are ${months} months, both ends included.`),
        err(paid, 'Gave the interest that was paid.', 'What is paid is no longer owed.'),
        err((yearly * (12 - months)) / 12, 'Counted the months before the loan was taken.', 'Interest runs from the day of the loan.'),
      ],
    };
  },
  check: (q) => {
    const [principal = NaN, paid = NaN] = amounts(q);
    const months = { June: 10, July: 9, August: 8, October: 6 }[/on 1 (\w+) 2025/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN;
    return (principal * (percents(q)[0] ?? NaN) * months) / 1200 - paid;
  },
});

// ---------------------------------------------------------------- c4: debtors and provisions

const bothProvisions = figureTemplate({
  id: 'A38.debtors-after-two-provisions',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const good = rng.step(60_000, 1_60_000, 2000);
    const bad = rng.step(2000, 6000, 500);
    const [p, d] = [rng.pick([5, 10]), rng.pick([2, 3])];
    const old = rng.step(3000, 8000, 500);
    const n = debtorsAtYearEnd({ debtors: good + bad, furtherBad: bad, ratePct: p, opening: old, discountPct: d });
    if (!whole(n.provision, n.discountProvision)) return null;
    return {
      text: `The trial balance of ${pickPerson(rng)} shows debtors of ${r(good + bad)} and a provision for doubtful debts of ${r(old)}. A further ${r(bad)} has to be written off as bad. The new provisions are ${p}% for doubtful debts and ${d}% for discount on debtors. At what amount do debtors stand in the balance sheet?`,
      conventions: ['The provision for discount is worked on debtors that are expected to pay.'],
      hints: ['Three steps, each on what the step before has left.'],
      working: [
        { title: 'Good debtors', text: `${r(good + bad)} − ${r(bad)} = ${r(good)}` },
        { title: 'Provision for doubtful debts', text: `${r(good)} × ${p}% = ${r(n.provision)}` },
        { title: 'Provision for discount', text: `(${r(good)} − ${r(n.provision)}) × ${d}% = ${r(n.discountProvision)}` },
        { title: 'Balance sheet', text: `${r(good)} − ${r(n.provision)} − ${r(n.discountProvision)} = ${r(n.net)}` },
      ],
      explanation: `Debtors stand at ${r(n.net)}. The old provision of ${r(old)} is used in the Profit and Loss Account, not here.`,
      answer: n.net,
      errors: [
        err(n.net - old, 'Deducted the old provision as well.', 'The new provision takes the place of the old one; it does not come on top of it.', true),
        err(n.remaining - n.provision, 'Left out the provision for discount.', 'Debtors who pay early will pay less, and the balance sheet allows for that.'),
        err(n.net + bad, 'Did not write off the further bad debts.', 'They are known to be lost, so they leave debtors first.'),
        err(n.remaining - n.discountProvision, 'Left out the provision for doubtful debts.', 'Both provisions are taken off debtors.'),
        err(n.net - bad, 'Deducted the bad debts twice.', 'One deduction is enough.'),
      ],
    };
  },
  check: (q) => {
    const [total = NaN, , bad = NaN] = amounts(q);
    const [p = NaN, d = NaN] = percents(q);
    return ((total - bad) * (100 - p) * (100 - d)) / 10_000;
  },
});

const falseDebtors = figureTemplate({
  id: 'A38.debtors-that-are-not-debtors',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([20, 25]);
    const cost = rng.step(8000, 20_000, 1000);
    const price = (cost * (100 + pct)) / 100;
    const rent = rng.step(3000, 9000, 500);
    const both = rng.step(2000, 7000, 500);
    const owed = both + rng.step(2000, 6000, 500);
    const good = rng.step(80_000, 1_60_000, 2000);
    const total = good + price + rent + both;
    const right = good * 0.95;
    if (!whole(price, right, total * 0.05)) return null;
    return {
      text: `Debtors in the trial balance of ${pickPerson(rng)} are ${r(total)}. They include the three amounts below. The provision for doubtful debts is to be 5%. At what amount do debtors stand in the balance sheet, after the provision?`,
      tables: [
        {
          head: ['Amount included in debtors', '₹'],
          rows: [
            [`Goods sent on approval and not yet accepted, entered as sold (cost ${r(cost)})`, r(price)],
            ['Rent of the shop for the year, debited to the landlord', r(rent)],
            [`Due from a customer to whom ${r(owed)} is owed for goods`, r(both)],
          ],
        },
      ],
      conventions: ['Amounts due from and to the same person are set off.'],
      hints: ['Which of the three will be paid to the shop in cash?'],
      working: [
        { title: 'Take out all three', text: `${r(total)} − ${r(price)} − ${r(rent)} − ${r(both)} = ${r(good)}` },
        { title: 'Provision', text: `${r(good)} × 5% = ${r(good * 0.05)}` },
        { title: 'Balance sheet', text: `${r(good)} − ${r(good * 0.05)} = ${r(right)}` },
      ],
      explanation: `Goods on approval are stock, the rent is an expense, and the last amount is settled by set-off. True debtors are ${r(good)}, or ${r(right)} after the provision.`,
      answer: right,
      errors: [
        err((total - cost - rent - both) * 0.95, 'Took out the goods on approval at cost.', 'They were entered in debtors at the selling price. Cost is their value in the stock.', true),
        err((total - price - both) * 0.95, 'Left the rent in debtors.', 'The landlord owes nothing. The rent belongs in the Profit and Loss Account.'),
        err((total - price - rent) * 0.95, 'Left out the set-off.', 'More is owed to this customer than is due, so nothing will come in.'),
        err(good - total * 0.05, 'Took 5% of the debtors in the trial balance.', 'The provision is worked on the true debtors.'),
        err((total - price - rent - owed) * 0.95, 'Set off the whole amount owed to the customer.', 'Only the smaller of the two amounts can be set off. The rest stays a creditor.'),
      ],
    };
  },
  check: (q) => {
    const total = amounts(q)[0] ?? NaN;
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.reduce((left, x) => left - Number((x[1] ?? '').replace(/[₹ ,]/g, '')), total) * 0.95;
  },
});

// ---------------------------------------------------------------- c5: commission

const twoManagers = figureTemplate({
  id: 'A38.commission-of-two-managers',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b] = [rng.pick([4, 5, 8, 12]), rng.pick([5, 10])];
    const profit = (b === 10 ? 11_000 : 10_500) * rng.int(10, 30);
    const sales = commissionOn(profit, a, 'before');
    const right = commissionOn(profit - sales, b, 'after');
    if (!whole(sales, right)) return null;
    return {
      text: `The net profit of a firm is ${r(profit)} before any commission. The sales manager receives ${a}% of the net profit before any commission is charged. The general manager receives ${b}% of the net profit after both commissions are charged. What is the commission of the general manager?`,
      hints: ['Take off the first commission. What percentage of the rest is the second one?'],
      working: [
        { title: 'Sales manager', text: `${r(profit)} × ${a}% = ${r(sales)}` },
        { title: 'Profit left', text: `${r(profit)} − ${r(sales)} = ${r(profit - sales)}` },
        { title: 'General manager', text: `${r(profit - sales)} × ${b} ÷ ${100 + b} = ${r(right)}` },
      ],
      explanation: `The final net profit is ${r(profit - sales - right)}, and ${b}% of it is ${r(right)}.`,
      answer: right,
      errors: [
        err(commissionOn(profit - sales, b, 'before'), `Took ${b}% of the profit before the second commission.`, `The profit after charging is 100 parts and the commission ${b} parts, so the profit before is ${100 + b} parts.`, true),
        err(commissionOn(profit, b, 'after'), 'Left out the commission of the sales manager.', 'The base is what remains after both commissions.'),
        err(commissionOn(profit, b, 'before'), `Took ${b}% of the profit before any commission.`, 'That is the base of the sales manager only.'),
        err(sales, 'Gave the commission of the sales manager.', 'The question asks for the second commission.'),
        err(((profit - sales) * (100 - b) * b) / (100 * (100 + b)), 'Took the second commission off first, and then used the after basis as well.', `Multiplying by ${b} ÷ ${100 + b} allows for the second commission already.`),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN] = percents(q);
    const left = (amounts(q)[0] ?? NaN) * (1 - a / 100);
    return left - left / (1 + b / 100);
  },
});

const fromCommission = figureTemplate({
  id: 'A38.net-profit-from-the-commission',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const after = rng.bool();
    const pct = rng.pick([5, 8, 10]);
    const base = rng.step(80_000, 2_40_000, 5000);
    const fee = (base * pct) / 100;
    const drawings = rng.step(24_000, 60_000, 1000);
    const right = after ? base : base - fee;
    if (!whole(fee)) return null;
    return {
      text: `The balance sheet of ${pickPerson(rng)} shows “Commission due to the manager ${r(fee)}”. The manager is entitled to ${pct}% of the net profit ${after ? 'after' : 'before'} charging this commission. Drawings of the year were ${r(drawings)}. What net profit was carried to the Capital Account?`,
      conventions: ['The whole commission of the year is still unpaid.'],
      hints: [`The commission is ${pct}% of a profit. Of which one?`],
      working: after
        ? [{ title: 'Profit after the commission', text: `${r(fee)} × 100 ÷ ${pct} = ${r(right)}` }]
        : [
            { title: 'Profit before the commission', text: `${r(fee)} × 100 ÷ ${pct} = ${r(base)}` },
            { title: 'Profit carried to capital', text: `${r(base)} − ${r(fee)} = ${r(right)}` },
          ],
      explanation: after ? `The base is the final profit itself, so ${r(right)} went to capital.` : `The base is the profit before the commission, so the commission still comes off: ${r(right)}.`,
      answer: right,
      errors: [
        after
          ? err(base - fee, 'Deducted the commission once more.', 'The percentage was taken of the profit that is left after charging it.', true)
          : err(base, 'Stopped at the profit before the commission.', 'The commission is an expense, so it comes off before the profit goes to capital.', true),
        err(base + fee, after ? 'Gave the profit before the commission.' : 'Added the commission.', after ? 'The commission has been charged by the time the profit goes to capital.' : 'The commission lowers the profit.'),
        err(right - drawings, 'Deducted the drawings.', 'Drawings are taken from capital. They are not an expense.'),
        err(base + drawings, 'Added the drawings.', 'Drawings do not pass through the Profit and Loss Account.'),
        err((after ? base - fee : base) - drawings, after ? 'Deducted both the commission and the drawings.' : 'Deducted the drawings in place of the commission.', 'Drawings are never charged against the profit.'),
      ],
    };
  },
  check: (q) => {
    const fee = amounts(q)[0] ?? NaN;
    return (fee / (percents(q)[0] ?? NaN)) * 100 - (q.prompt.text.includes('before charging') ? fee : 0);
  },
});

// ---------------------------------------------------------------- c6: the manufacturing account

const MFG = { material: 'Raw materials consumed', wages: 'Direct wages', factory: 'Factory expenses', office: 'Office salaries', open: 'Work in progress on 1 April 2025', close: 'Work in progress on 31 March 2026', scrap: 'Sale of factory scrap' } as const;

const factoryCost = figureTemplate({
  id: 'A38.cost-of-goods-made-with-scrap',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = { material: rng.step(90_000, 2_00_000, 1000), wages: rng.step(40_000, 90_000, 1000), factory: rng.step(24_000, 60_000, 1000), office: rng.step(12_000, 40_000, 1000), open: rng.step(8000, 30_000, 1000), close: rng.step(8000, 30_000, 1000), scrap: rng.step(3000, 8000, 500) };
    if (Math.abs(p.open - p.close) < 3000) return null;
    const right = p.material + p.wages + p.factory + p.open - p.close - p.scrap;
    return {
      text: `What cost of goods manufactured does ${pickPerson(rng)} transfer to the Trading Account for ${YEAR}?`,
      tables: [lines(MFG, p)],
      conventions: ['Work in progress is valued at factory cost. The sale of scrap is credited to the Manufacturing Account.'],
      hints: ['Take what the factory used, then allow for goods unfinished at each end.'],
      working: [
        { title: 'Cost put in', text: `${r(p.material)} + ${r(p.wages)} + ${r(p.factory)} = ${r(p.material + p.wages + p.factory)}` },
        { title: 'Work in progress', text: `+ ${r(p.open)} − ${r(p.close)}` },
        { title: 'Less scrap', text: `${r(p.material + p.wages + p.factory + p.open - p.close)} − ${r(p.scrap)} = ${r(right)}` },
      ],
      explanation: `The goods finished in the year cost ${r(right)}. Office salaries go to the Profit and Loss Account.`,
      answer: right,
      errors: [
        err(right - 2 * p.open + 2 * p.close, 'Exchanged the two figures of work in progress.', 'Goods unfinished at the start were finished this year; those at the end were not.', true),
        err(right + p.scrap, 'Left out the sale of scrap.', 'It gives back a part of the cost.'),
        err(right + p.office, 'Included the office salaries.', 'They are not a cost of the factory.'),
        err(right + p.close, 'Did not take out the closing work in progress.', 'These goods are not finished yet.'),
        err(right - p.open, 'Left out the opening work in progress.', 'It was finished this year, so its cost is in the goods.'),
      ],
    };
  },
  check: (q) => val(q, MFG.open) + val(q, MFG.material) + val(q, MFG.wages) + val(q, MFG.factory) - val(q, MFG.close) - val(q, MFG.scrap),
});

// ---------------------------------------------------------------- c7: profit inside stock

const inside = figureTemplate({
  id: 'A38.profit-inside-closing-stock',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = rng.pick([10, 20, 25]);
    const q = rng.pick([15, 30, 40, 50]);
    const cost = rng.step(30_000, 90_000, 2000);
    const stock = (cost * (100 + p)) / 100;
    const right = profitInStock(stock, p);
    if (!whole(stock, right)) return null;
    return {
      text: `A factory transfers finished goods to its own shop at cost plus ${p}%. The shop sells them at ${q}% above the transfer price. On 31 March 2026 the shop holds goods with a transfer price of ${r(stock)}. How much unrealised profit is in this stock?`,
      hints: [`If the goods cost 100, what is their transfer price?`],
      working: [{ title: 'Profit in the stock', text: `${r(stock)} × ${p} ÷ ${100 + p} = ${r(right)}` }],
      explanation: `The goods had cost ${r(cost)}. The ${r(right)} on top has not been earned from any customer yet.`,
      answer: right,
      errors: [
        err((stock * p) / 100, `Took ${p}% of the transfer price.`, `The ${p}% is on cost, and the transfer price is ${100 + p}% of cost.`, true),
        err((stock * q) / 100, 'Took the profit that the shop will add.', 'The stock is not valued at the selling price, so that profit is not in it.'),
        err(profitInStock(stock, q), 'Used the percentage of the shop.', 'The profit inside the stock is the one that the factory added.'),
        err((cost * p) / (100 + p), 'Took the profit out of the stock twice.', 'The transfer price is the figure to divide, not the cost.'),
        err(((stock * p) / (100 + p)) * (1 + q / 100), 'Worked from the selling price of the shop.', 'The stock is valued at the transfer price.'),
      ],
    };
  },
  check: (q) => {
    const stock = amounts(q)[0] ?? NaN;
    return stock - stock / (1 + (percents(q)[0] ?? NaN) / 100);
  },
});

const reserve = figureTemplate({
  id: 'A38.change-in-the-stock-provision',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = rng.pick([10, 20, 25]);
    const [a, b] = [rng.step(10_000, 80_000, 2000), rng.step(10_000, 80_000, 2000)];
    const [open, close] = [(a * (100 + p)) / 100, (b * (100 + p)) / 100];
    const [was, now] = [profitInStock(open, p), profitInStock(close, p)];
    if (Math.abs(a - b) < 14_000 || !whole(open, close, was, now)) return null;
    const right = Math.abs(now - was);
    const up = now > was;
    return {
      text: `Finished goods are transferred from the factory to the shop at factory cost plus ${p}%. The shop held goods of ${r(open)} on 1 April 2025 and of ${r(close)} on 31 March 2026, both at the transfer price. What amount is ${up ? 'charged' : 'credited'} in the Profit and Loss Account to adjust the provision for unrealised profit?`,
      conventions: ['A provision for the opening stock was brought forward.'],
      hints: ['Find the provision needed at each end. Only the change goes to the Profit and Loss Account.'],
      working: [
        { title: 'Provision brought forward', text: `${r(open)} × ${p} ÷ ${100 + p} = ${r(was)}` },
        { title: 'Provision needed now', text: `${r(close)} × ${p} ÷ ${100 + p} = ${r(now)}` },
        { title: up ? 'Charge' : 'Credit', text: `${r(Math.max(now, was))} − ${r(Math.min(now, was))} = ${r(right)}` },
      ],
      explanation: `The provision ${up ? 'rises' : 'falls'} by ${r(right)}, which is ${up ? 'charged against' : 'added to'} the profit.`,
      answer: right,
      errors: [
        err(now, 'Took the whole provision needed now.', 'A part of it was set up last year. Only the change belongs to this year.', true),
        err((Math.abs(close - open) * p) / 100, `Took ${p}% of the change in stock.`, `The ${p}% is on cost, and these stocks are at the transfer price.`),
        err(was, 'Took the provision brought forward.', 'It is the starting point. What is needed now decides the change.'),
        err((close * p) / 100, `Took ${p}% of the closing stock.`, 'That is worked on the wrong base, and it forgets the provision brought forward.'),
        err(now + was, 'Added the two provisions.', 'The new provision takes the place of the old one.'),
      ],
    };
  },
  check: (q) => {
    const [open = NaN, close = NaN] = amounts(q);
    const p = percents(q)[0] ?? NaN;
    return Math.abs(((close - open) * p) / (100 + p));
  },
});

const MAKER = { factory: 'Profit of the Manufacturing Account', gross: 'Gross profit of the Trading Account', spent: 'Office and selling expenses', was: 'Provision for unrealised profit on 1 April 2025', now: 'Provision for unrealised profit needed on 31 March 2026' } as const;

const maker = figureTemplate({
  id: 'A38.net-profit-of-a-maker',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = { factory: rng.step(30_000, 70_000, 1000), gross: rng.step(90_000, 1_60_000, 1000), spent: rng.step(50_000, 90_000, 1000), was: rng.step(2000, 14_000, 500), now: rng.step(2000, 14_000, 500) };
    if (Math.abs(p.was - p.now) < 2000) return null;
    const right = p.factory + p.gross - p.spent - p.now + p.was;
    if (right < 40_000) return null;
    return {
      text: `${pickPerson(rng)} transfers goods from the factory to the shop at cost plus a profit. What is the net profit for ${YEAR}?`,
      tables: [lines(MAKER, p)],
      hints: ['Two profits come in. What happens to the provision?'],
      working: [
        { title: 'Two profits', text: `${r(p.factory)} + ${r(p.gross)} = ${r(p.factory + p.gross)}` },
        { title: 'Change in the provision', text: p.now > p.was ? `${r(p.now)} − ${r(p.was)} = ${r(p.now - p.was)}, a charge` : `${r(p.was)} − ${r(p.now)} = ${r(p.was - p.now)}, a credit` },
        { title: 'Net profit', text: `${r(p.factory + p.gross)} − ${r(p.spent)} ${p.now > p.was ? '−' : '+'} ${r(Math.abs(p.now - p.was))} = ${r(right)}` },
      ],
      explanation: `The net profit is ${r(right)}. The factory’s profit counts, except for the part still inside unsold goods.`,
      answer: right,
      errors: [
        err(right + 2 * (p.now - p.was), 'Turned the change in the provision the wrong way round.', 'A higher provision is a charge, and a lower one a gain.', true),
        err(right - p.was, 'Charged the whole provision needed now.', 'A part of it was brought forward from last year.'),
        err(right + p.now - p.was, 'Left out the change in the provision.', 'The profit inside unsold goods has not been earned yet.'),
        err(right - p.factory, 'Left out the profit of the factory.', 'The Trading Account was charged with it, so it has to come in again.'),
        err(right + p.now, 'Added the old provision, and did not set up the new one.', 'The closing stock contains a profit too.'),
      ],
    };
  },
  check: (q) => val(q, MAKER.factory) + val(q, MAKER.gross) + val(q, MAKER.was) - val(q, MAKER.spent) - val(q, MAKER.now),
});

// ---------------------------------------------------------------- c8: errors and other finds

const pledge = figureTemplate({
  id: 'A38.stock-behind-an-overdraft',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const m = rng.pick([20, 25, 30, 40]);
    const right = rng.step(80_000, 3_00_000, 10_000);
    const od = (right * (100 - m)) / 100;
    if (!whole(od)) return null;
    return {
      text: `The closing stock of ${pickPerson(rng)} was not written down. The bank lends against this stock and keeps a margin of ${m}% of its value. The overdraft of ${r(od)} on 31 March 2026 is the most that the bank allows. What is the closing stock?`,
      conventions: ['The bank uses the value at which the stock stands in the accounts.'],
      hints: ['The overdraft is what is left of the stock after the margin.'],
      working: [{ title: 'Closing stock', text: `${r(od)} × 100 ÷ ${100 - m} = ${r(right)}` }],
      explanation: `The bank lends ${100 - m}% of the stock, so the stock is ${r(right)}.`,
      answer: right,
      errors: [
        err((od * (100 + m)) / 100, `Added ${m}% to the overdraft.`, 'The margin is a percentage of the stock, not of the overdraft.', true),
        err(od, 'Took the overdraft as the stock.', 'The bank keeps a margin and lends less than the stock is worth.'),
        err((od * (100 - m)) / 100, 'Took the margin off the overdraft.', 'The overdraft is already what is left after the margin.'),
        err((od * 100) / m, 'Divided by the margin.', `The margin is ${m}% of the stock, and the overdraft is the other ${100 - m}%.`),
        err((od * 100) / (100 - m) + od, 'Added the overdraft to the stock.', 'The overdraft is a part of the value of the stock, not something beside it.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) / (1 - (percents(q)[0] ?? NaN) / 100),
});

const exchange = figureTemplate({
  id: 'A38.machine-taken-in-exchange',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const book = rng.step(30_000, 70_000, 1000);
    const loss = rng.step(4000, 16_000, 1000);
    const cash = rng.step(20_000, 60_000, 1000);
    const price = book - loss + cash;
    const draft = rng.step(1_00_000, 2_00_000, 1000);
    const right = draft + cash - loss;
    if (cash === loss || cash === 2 * loss) return null;
    return {
      text: `${pickPerson(rng)} gave an old machine and ${r(cash)} by cheque for a new machine priced at ${r(price)}. The old one stood in the books at ${r(book)} on that day. The only entry made was the cheque, which was debited to Purchases. The draft accounts show a net profit of ${r(draft)}. What is the net profit after the exchange is entered correctly?`,
      conventions: ['Depreciation needs no change.'],
      hints: ['What did the dealer allow for the old machine? Compare it with the book value.'],
      working: [
        { title: 'Allowed for the old machine', text: `${r(price)} − ${r(cash)} = ${r(price - cash)}` },
        { title: 'Loss on the exchange', text: `${r(book)} − ${r(price - cash)} = ${r(loss)}` },
        { title: 'Net profit', text: `${r(draft)} + ${r(cash)} − ${r(loss)} = ${r(right)}` },
      ],
      explanation: `The cheque leaves Purchases, which adds ${r(cash)}. The loss of ${r(loss)} on the old machine comes in. The net profit is ${r(right)}.`,
      answer: right,
      errors: [
        err(draft + cash, 'Left out the loss on the old machine.', 'The dealer allowed less than its book value, and the difference is a loss of the year.', true),
        err(draft - loss, 'Left the cheque in Purchases.', 'It paid for a machine, which is an asset.'),
        err(draft + cash + loss, 'Added the loss.', 'Less was allowed than the book value, so the profit falls.'),
        err(draft - cash - loss, 'Deducted the cheque once more.', 'It was charged already, so taking it out raises the profit.'),
        err(draft + cash - book, 'Charged the whole book value of the old machine.', 'The dealer allowed something for it.'),
      ],
    };
  },
  check: (q) => {
    const [, price = NaN, book = NaN, draft = NaN] = amounts(q);
    return draft + price - book;
  },
});

const FOUND = { own: 'Goods taken by the proprietor for own use, not entered (cost)', price: 'Goods on approval with a customer, entered as sold (selling price)', cost: 'Cost of these goods on approval, not counted in the stock', bill: 'Supplier’s bill not entered, though the goods were counted in the stock', ahead: 'Insurance paid for the next year, charged in full' } as const;

const putRight = figureTemplate({
  id: 'A38.draft-profit-put-right',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(8000, 24_000, 1000);
    const p = { own: rng.step(3000, 12_000, 500), price: cost + rng.step(2000, 9000, 500), cost, bill: rng.step(6000, 26_000, 500), ahead: rng.step(1500, 8000, 500) };
    const draft = rng.step(90_000, 1_80_000, 1000);
    const right = draft + p.own - p.price + p.cost - p.bill + p.ahead;
    return {
      text: `The draft accounts of ${pickPerson(rng)} for ${YEAR} show a net profit of ${r(draft)}. The points below were then found. What is the correct net profit?`,
      tables: [lines(FOUND, p)],
      hints: ['Take the points one by one. Does each raise or lower the profit?'],
      working: [
        { title: 'Own use', text: `Purchases fall: + ${r(p.own)}` },
        { title: 'On approval', text: `Sales fall by ${r(p.price)} and stock rises by ${r(p.cost)}: − ${r(p.price - p.cost)}` },
        { title: 'Supplier’s bill', text: `Purchases rise: − ${r(p.bill)}` },
        { title: 'Prepaid insurance', text: `+ ${r(p.ahead)}` },
        { title: 'Net profit', text: `${r(draft)} + ${r(p.own)} − ${r(p.price - p.cost)} − ${r(p.bill)} + ${r(p.ahead)} = ${r(right)}` },
      ],
      explanation: `The correct net profit is ${r(right)}.`,
      answer: right,
      errors: [
        err(right - p.cost, 'Took the goods on approval out of sales, and did not add them to the stock.', 'They still belong to the business, so their cost is a part of the closing stock.', true),
        err(right - 2 * p.own, 'Deducted the goods for own use.', 'They leave purchases, which raises the profit, and join drawings.'),
        err(right + p.bill, 'Left out the supplier’s bill, as the goods were counted.', 'The stock is in the accounts, but the purchase is not.'),
        err(right + p.price - p.cost, 'Left the sale on approval as it was.', 'No sale is made until the customer accepts, so the profit has not been earned.'),
        err(right - 2 * p.ahead, 'Deducted the insurance for the next year.', 'It was charged too early, so it is taken out of the expenses.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + val(q, FOUND.own) + val(q, FOUND.cost) + val(q, FOUND.ahead) - val(q, FOUND.price) - val(q, FOUND.bill),
});

export const figureTemplates: Template[] = [countedLate, fire, ownUse, insurance, loan, bothProvisions, falseDebtors, twoManagers, fromCommission, factoryCost, inside, reserve, maker, pledge, exchange, putRight].map((t) => twoMarks(t));
