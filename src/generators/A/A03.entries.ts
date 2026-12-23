/**
 * A03 journal entries: opening a business, goods, expenses, choosing the account, compound
 * entries, discounts, goods not sold and bad debts.
 */
import type { EntryQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { readPrompt } from './A03.check';
import * as deal from './A03.deals';
import { entryTemplate, rupees, type Cast, type Spec } from './A03.shared';

function template(id: string, conceptId: string, difficulty: EntryQuestion['difficulty'], hints: string[], make: (rng: Rng, c: Cast) => Spec | null, version = 1) {
  return entryTemplate({ id, conceptId, difficulty, hints, make, read: readPrompt, fmt: rupees, version });
}

const amount = (rng: Rng) => rng.step(5000, 200000, 1000);

export const entryStartTemplate = template(
  'A03.entry-start-and-bank',
  'c5',
  'easy',
  ['Ask what came in and what went out, or who received and who gave.'],
  (rng, c) =>
    rng.pick([
      () => deal.capitalIn(rng.step(200000, 1500000, 50000)),
      () => deal.cashFromBank(rng.step(5000, 50000, 1000)),
      () => deal.loanIn(rng.step(100000, 800000, 50000), c.lender),
    ])(),
);

export const entryGoodsTemplate = template(
  'A03.entry-goods',
  'c5',
  'easy',
  ['Goods for resale go to Purchases A/c or Sales A/c.', 'Was the deal for money now, or on credit?'],
  (rng, c) =>
    rng.pick([
      () => deal.buyCash(amount(rng)),
      () => deal.buyCredit(amount(rng), c.supplier),
      () => deal.sellCheque(amount(rng)),
      () => deal.sellCredit(amount(rng), c.customer),
    ])(),
);

export const entryExpenseIncomeTemplate = template(
  'A03.entry-expense-income',
  'c5',
  'easy',
  ['Expenses are debited and incomes are credited.'],
  (rng, c) =>
    rng.pick([
      () => deal.payExpense(rng.pick(deal.EXPENSE_NAMES), rng.step(2000, 80000, 500), rng.bool()),
      () => deal.receiveIncome(rng.pick(['interest', 'commission'] as const), rng.step(2000, 80000, 500), rng.bool()),
      () => deal.receiveFromCustomer(amount(rng), c.customer),
      () => deal.payToSupplier(amount(rng), c.supplier),
    ])(),
);

export const entryWhichAccountTemplate = template(
  'A03.entry-which-account',
  'c5',
  'medium',
  ['The purpose of a payment decides the account, not its name.', 'Is it kept for use, kept for resale, or used up?'],
  (rng) =>
    rng.pick([
      () => deal.erectionWages(rng.step(2000, 40000, 500)),
      () => deal.ownerTax(rng.step(5000, 90000, 1000)),
      () => deal.routineRepairs(rng.step(1000, 30000, 500)),
      () => deal.buyComputer(rng.step(30000, 150000, 1000)),
      () => deal.tablesForResale(amount(rng)),
      () => deal.buyFurniture(amount(rng)),
    ])(),
);

export const entryCompoundTemplate = template(
  'A03.entry-compound',
  'c6',
  'medium',
  ['An entry can have several debits or credits, but both sides must add up to the same total.'],
  (rng) => {
    if (rng.bool()) return deal.rentAndSalaries(rng.step(5000, 60000, 1000), rng.step(10000, 90000, 1000));
    const total = rng.step(40000, 200000, 2000);
    return deal.salariesPartPaid(total, total - rng.step(4000, Math.floor(total / 2000) * 1000, 2000));
  },
  2,
);

export const entrySettlementTemplate = template(
  'A03.entry-settlement',
  'c6',
  'medium',
  ['The whole debt goes, so the personal account takes the amount owed, not the amount paid.', 'A discount given is a loss; a discount received is a gain.'],
  (rng, c) => {
    const owed = rng.step(20000, 300000, 1000);
    const paid = owed - rng.step(200, Math.min(5000, Math.floor(owed / 20)), 100);
    return rng.bool() ? deal.customerSettles(owed, paid, c.customer) : deal.supplierSettled(owed, paid, c.supplier);
  },
);

export const entryTradeDiscountTemplate = template(
  'A03.entry-trade-discount',
  'c6',
  'medium',
  ['Trade discount is taken off before the entry is made.', 'Only cash discount gets its own account.'],
  (rng, c) => {
    const list = rng.step(20000, 500000, 10000);
    const pct = rng.pick([5, 10, 15, 20]);
    return rng.pick([
      () => deal.buyAtTradeDiscount(list, pct, c.supplier),
      () => deal.sellAtTradeDiscount(list, pct, c.customer),
      () => deal.buyBothDiscounts(list, pct, rng.step(200, Math.max(200, Math.floor(list / 40)), 100)),
    ])();
  },
);

export const entryGoodsNotSoldTemplate = template(
  'A03.entry-goods-not-sold',
  'c6',
  'medium',
  ['Goods that leave without a sale leave at cost.', 'Who got the benefit: the owner, or possible customers?'],
  (rng) =>
    rng.pick([
      () => deal.goodsDrawn(rng.step(2000, 50000, 500)),
      () => deal.freeSamples(rng.step(2000, 30000, 500)),
      () => deal.cashDrawn(rng.step(2000, 50000, 500)),
    ])(),
  2,
);

export const entryBadDebtsTemplate = template(
  'A03.entry-bad-debts',
  'c6',
  'medium',
  ['A debt that cannot be collected is a loss.', 'Once written off, the customer’s account is closed.'],
  (rng, c) => {
    const owed = rng.step(10000, 200000, 1000);
    const paid = rng.step(1000, owed - 1000, 1000);
    return rng.pick([
      () => deal.debtLost(owed, c.customer),
      () => deal.debtPartLost(owed, paid, c.customer),
      () => deal.debtRecovered(owed, paid, c.customer),
    ])();
  },
  2,
);

export const entryTemplates: Template[] = [
  entryStartTemplate,
  entryGoodsTemplate,
  entryExpenseIncomeTemplate,
  entryWhichAccountTemplate,
  entryCompoundTemplate,
  entrySettlementTemplate,
  entryTradeDiscountTemplate,
  entryGoodsNotSoldTemplate,
  entryBadDebtsTemplate,
];
