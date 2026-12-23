/** A26 theory: kinds of debts, the entries, recoveries, the two provisions and their place in the final accounts. */
import type { Template } from '../api';
import { je, topicKit, type Category, type Item, type Point } from './A25.shared';

const { points, pairs, classify } = topicKit('A26');

// ---------------------------------------------------------------- c1: good, bad or doubtful

type Act = 'none' | 'provide' | 'off' | 'gain';
const ACTIONS: Record<Act, Category> = {
  none: { label: 'Leave it in debtors, with no special step', is: 'a good debt' },
  provide: { label: 'Keep it in debtors and provide for it', is: 'a doubtful debt' },
  off: { label: 'Write it off as a bad debt', is: 'a bad debt' },
  gain: { label: 'Record a bad debt recovered', is: 'money received for a debt written off earlier' },
};
const debts: Item<Act>[] = [
  { text: '{A} has always paid {F} within the month and has just confirmed the balance due.', cat: 'none', near: 'provide', because: 'There is no reason to doubt payment, so it is a good debt.' },
  { text: '{A}’s balance with {F} is due next week, and {A} has never missed a date.', cat: 'none', near: 'provide', because: 'The debt is not even overdue and payment is expected in full: a good debt.' },
  { text: '{A} has missed two dates for payment to {F} and says business is slow, but is still trading.', cat: 'provide', near: 'off', because: 'Payment is uncertain but not lost, so the debt is doubtful and is provided for.' },
  { text: '{F} hears that {A}, a customer, is in a dispute with the bank and may not be able to pay.', cat: 'provide', near: 'off', because: 'The loss is likely but not certain, so the debt is doubtful.' },
  { text: '{A} questions part of a bill from {F}, and nobody can yet say how much will be paid.', cat: 'provide', near: 'none', because: 'The amount that will come in is uncertain, so the debt is doubtful.' },
  { text: 'A court has closed the insolvency case of {A} with nothing left for {F}, a creditor.', cat: 'off', near: 'provide', because: 'It is now certain that nothing will be received: a bad debt.' },
  { text: '{A} has left the country, the address is false, and {F} has given up every hope of payment.', cat: 'off', near: 'provide', because: 'The debt cannot be collected, so it is a bad debt.' },
  { text: '{F} agrees in writing to give up the last part of the balance of {A}, who cannot pay it.', cat: 'off', near: 'provide', because: 'The right to collect that part is gone, so it is a bad debt.' },
  { text: '{A}, whose balance {F} wrote off two years ago, sends a cheque for part of it.', cat: 'gain', near: 'none', because: 'The debt left the books two years ago, so the receipt is a bad debt recovered.' },
  { text: 'The family of {A} pays {F} a balance that had been written off as lost last year.', cat: 'gain', near: 'none', because: 'Money for a debt already written off is a recovery, whoever pays it.' },
];
const debtTreatment = classify({
  name: 'debt-treatment', concept: 'c1', difficulty: 'easy', hint: 'Is the loss certain, only possible, or not expected at all?',
  ask: 'What should the seller do in its books now?', cats: ACTIONS, items: debts,
});

const naturePoints: Point[] = [
  { right: 'It is made for a loss that is likely but not yet certain.', wrong: 'It is made for a loss that is already certain.', slip: 'Mixed up a provision with a bad debt.', why: 'A certain loss is a bad debt and is written off; a provision covers debts that may turn bad.' },
  { right: 'It is a charge that is made even in a year of loss.', wrong: 'It is made only in a year that ends in profit.', slip: 'Mixed up a provision with a reserve.', why: 'A provision is a charge against profit, needed whether the year ends in profit or loss.' },
  { right: 'It follows the idea of prudence.', wrong: 'It goes against the idea of prudence.', slip: 'Turned the idea of prudence round.', why: 'Prudence asks a business to allow for likely losses and not to count gains too early.' },
  { right: 'It leaves each customer’s account as it was.', wrong: 'It reduces each customer’s account by a percentage.', slip: 'Credited customers with the provision.', why: 'The provision has its own account; a customer’s balance changes only when a debt is written off or paid.' },
  { right: 'It has a credit balance.', wrong: 'It has a debit balance.', slip: 'Took the provision for an expense account.', why: 'The charge is debited to the Profit and Loss Account and credited to the provision.' },
  { right: 'It matches a likely loss with the year of the sale.', wrong: 'It moves a likely loss to the year the customer fails.', slip: 'Forgot the matching idea.', why: 'The credit sale raised this year’s profit, so its likely loss is charged this year as well.' },
  { right: 'It involves no payment of cash.', wrong: 'It is a sum of cash set aside in the bank.', slip: 'Took a book entry for a fund.', why: 'Making a provision is an entry in the books; no money moves.' },
  { right: 'It is an estimate, often a percentage of debtors.', wrong: 'It is an exact figure, known when it is made.', slip: 'Took an estimate for a fact.', why: 'Nobody knows which debts will fail, so past experience is used to estimate the amount.' },
];
const provisionNature = points({ name: 'provision-nature', concept: 'c1', difficulty: 'easy', hint: 'Doubtful is not the same as bad.', about: 'a provision for doubtful debts', bank: naturePoints, find: 'right' });

// ---------------------------------------------------------------- c2: entries

type Entry = 'off' | 'close' | 'meet' | 'create' | 'reduce' | 'recover';
const DEBTOR = 'Customer’s A/c';
const ENTRIES: Record<Entry, Category> = {
  off: { label: je('Bad Debts A/c', DEBTOR), is: 'the writing off of a customer’s balance' },
  close: { label: je('Profit and Loss A/c', 'Bad Debts A/c'), is: 'the transfer of bad debts to profit' },
  meet: { label: je('Provision for Doubtful Debts A/c', 'Bad Debts A/c'), is: 'the charging of bad debts to the provision' },
  create: { label: je('Profit and Loss A/c', 'Provision for Doubtful Debts A/c'), is: 'the making or raising of a provision' },
  reduce: { label: je('Provision for Doubtful Debts A/c', 'Profit and Loss A/c'), is: 'the release of a provision no longer needed' },
  recover: { label: je('Bank A/c', 'Bad Debts Recovered A/c'), is: 'the recovery of a debt written off earlier' },
};
const events: Item<Entry>[] = [
  { text: '{F} learns that {A}, a customer, can pay nothing, and removes the balance from its books.', cat: 'off', near: 'create', because: 'The loss goes to Bad Debts Account and the customer’s account is closed by a credit.' },
  { text: 'After the trial balance, {F} decides that the balance of {A} is lost and writes it off.', cat: 'off', near: 'meet', because: 'A further bad debt is written off like any other: the customer is credited and Bad Debts Account debited.' },
  { text: '{F} keeps no provision. At the year end it closes its Bad Debts Account.', cat: 'close', near: 'off', because: 'With no provision, the bad debts of the year are charged to profit.' },
  { text: '{F} charges bad debts straight to profit. It now transfers the balance of its Bad Debts Account.', cat: 'close', near: 'meet', because: 'When bad debts go straight to profit, the Profit and Loss Account is debited and Bad Debts Account credited.' },
  { text: '{F} meets its bad debts out of the provision made last year. It now transfers the balance of its Bad Debts Account.', cat: 'meet', near: 'close', because: 'The provision was made for this purpose, so it is debited in place of the Profit and Loss Account.' },
  { text: '{F} starts business this year and, at the year end, makes a provision for debts that may fail.', cat: 'create', near: 'off', because: 'A provision is a charge on profit, held in its own account; no customer is credited.' },
  { text: 'The provision of {F} has to rise because debtors have grown.', cat: 'create', near: 'reduce', because: 'The increase is charged to profit and credited to the provision.' },
  { text: 'The provision of {F} is larger than it needs, and the excess is given back.', cat: 'reduce', near: 'create', because: 'The provision is debited to bring it down, and profit gets the excess.' },
  { text: '{F} has fewer debtors than last year, so part of its provision is no longer required.', cat: 'reduce', near: 'create', because: 'The part not required leaves the provision by a debit and goes to profit.' },
  { text: '{A}, whose balance {F} wrote off last year, now pays by cheque.', cat: 'recover', near: 'off', because: 'The customer’s account is already closed, so the receipt is credited to Bad Debts Recovered Account.' },
  { text: '{F} receives money through the bank from a customer whose debt was written off three years ago.', cat: 'recover', near: 'reduce', because: 'Money for a debt written off earlier is a gain of this year, shown as bad debts recovered.' },
];
const whichEntry = classify({ name: 'which-entry', concept: 'c2', difficulty: 'medium', hint: 'Which account is closed, raised or lowered?', ask: 'Which entry is passed?', cats: ENTRIES, items: events });

const writeOffPoints: Point[] = [
  { right: 'It reduces sundry debtors.', wrong: 'It leaves sundry debtors as they were.', slip: 'Forgot the customer’s side of the entry.', why: 'The customer’s account is credited, so total debtors fall.' },
  { right: 'It is a loss of the year in which the debt is found to be bad.', wrong: 'It is always a loss of the year in which the goods were sold.', slip: 'Went back to the year of sale.', why: 'The loss is recorded when it becomes certain; last year’s accounts are not reopened.' },
  { right: 'It is recorded with a debit to Bad Debts Account.', wrong: 'It is recorded with a debit to the customer’s account.', slip: 'Debited the customer.', why: 'A debit would raise what the customer owes; the customer is credited and the loss is debited.' },
  { right: 'It may be for a part of what a customer owes.', wrong: 'It must be for the whole of what a customer owes.', slip: 'Thought a debt is lost whole or not at all.', why: 'A customer may pay part; only the part that cannot be collected is written off.' },
  { right: 'It does not change the figure of sales.', wrong: 'It is deducted from the figure of sales.', slip: 'Treated a bad debt as a sales return.', why: 'The sale did take place; failing to collect is a separate loss.' },
  { right: 'If it is already in the trial balance, debtors there are net of it.', wrong: 'If it is already in the trial balance, it is deducted from debtors again.', slip: 'Deducted the same bad debt twice.', why: 'The entry that put it in the trial balance had already credited the customer.' },
  { right: 'If found after the trial balance, it affects two places in the final accounts.', wrong: 'If found after the trial balance, it affects the Balance Sheet alone.', slip: 'Left the loss out of the Profit and Loss Account.', why: 'A further bad debt is charged to profit and taken off sundry debtors.' },
  { right: 'It is needed even when the customer is an old friend of the business.', wrong: 'It is needed only when the customer asks for it.', slip: 'Thought the customer’s request decides it.', why: 'What matters is whether the debt can be collected, not who the customer is.' },
];
const writeOff = points({ name: 'write-off-points', concept: 'c2', difficulty: 'easy', hint: 'Think of the two sides of the entry.', about: 'writing off a bad debt', bank: writeOffPoints, find: 'wrong' });

// ---------------------------------------------------------------- c3: size of the provision

const sizePoints: Point[] = [
  { right: 'Further bad debts are taken off debtors before the percentage is applied.', wrong: 'The percentage is applied to debtors before further bad debts are taken off.', slip: 'Provided for debts already written off.', why: 'A debt written off cannot also be doubtful, so it is removed first.' },
  { right: 'Bad debts already in the trial balance are not taken off debtors again.', wrong: 'Bad debts in the trial balance are taken off debtors once more.', slip: 'Deducted the same bad debts twice.', why: 'Debtors in the trial balance are already net of them.' },
  { right: 'A higher percentage makes this year’s profit smaller.', wrong: 'A higher percentage makes this year’s profit larger.', slip: 'Treated the provision as income.', why: 'The provision is a charge, so a larger one leaves less profit.' },
  { right: 'If debtors rise and the rate is the same, the provision rises.', wrong: 'If debtors rise and the rate is the same, the provision stays put.', slip: 'Took the provision for a fixed sum.', why: 'The provision is a percentage of debtors, so it moves with them.' },
  { right: 'When there is an opening provision, only the change goes to profit.', wrong: 'When there is an opening provision, the full new amount goes to profit.', slip: 'Charged the same provision twice.', why: 'The opening balance was charged in earlier years; the change brings it to the level needed.' },
  { right: 'If the opening provision is more than is needed, profit is credited.', wrong: 'If the opening provision is more than is needed, profit is debited.', slip: 'Treated a fall in the provision as a charge.', why: 'The excess is released from the provision to the Profit and Loss Account.' },
  { right: 'It is worked on debtors, not on the total sales of the year, when a rate on debtors is fixed.', wrong: 'It is worked on the total sales of the year, even when a rate on debtors is fixed.', slip: 'Used sales as the base.', why: 'The provision is for debts still to be collected at the year end, and the rate is stated on them.' },
  { right: 'The net charge is the same whether bad debts go to profit or to the provision.', wrong: 'The net charge is smaller when bad debts are met out of the provision.', slip: 'Thought the way of recording changes the loss.', why: 'If the provision meets the bad debts, profit must refill it by the same amount.' },
];
const provisionPairs = pairs({ name: 'provision-pairs', concept: 'c3', difficulty: 'complex', hint: 'Test each statement by itself, with small figures if it helps.', about: 'the amount of a provision for doubtful debts', bank: sizePoints });

// ---------------------------------------------------------------- c5: discount

const discountPoints: Point[] = [
  { right: 'It is worked after the provision for doubtful debts is taken off.', wrong: 'It is worked before the provision for doubtful debts is taken off.', slip: 'Used the wrong order.', why: 'Only customers who are expected to pay can earn a discount for paying in time.' },
  { right: 'It is made for discount that may be allowed next year on this year’s debtors.', wrong: 'It is made for discount that has already been allowed this year.', slip: 'Mixed up the provision with discount allowed.', why: 'Discount already allowed is an expense in the books; the provision looks ahead.' },
  { right: 'It is deducted from debtors in the Balance Sheet.', wrong: 'It is added to debtors in the Balance Sheet.', slip: 'Added an expected fall to the asset.', why: 'Debtors are shown at what is likely to be received.' },
  { right: 'It is a charge in the Profit and Loss Account when first made.', wrong: 'It is a gain in the Profit and Loss Account when first made.', slip: 'Took a discount to customers for a gain.', why: 'The discount will be the seller’s loss, so profit is charged.' },
  { right: 'It is for cash discount, given for paying in time.', wrong: 'It is for trade discount, given on the list price.', slip: 'Mixed up the two kinds of discount.', why: 'Trade discount is taken off before the sale is recorded, so nothing is left to provide for.' },
  { right: 'Further bad debts are taken off debtors before it is worked.', wrong: 'Further bad debts are left in debtors when it is worked.', slip: 'Expected a discount on a dead debt.', why: 'A debt written off will bring neither payment nor discount.' },
  { right: 'It is smaller than the same rate on total debtors when some debts are doubtful.', wrong: 'It is equal to the same rate on total debtors when some debts are doubtful.', slip: 'Used total debtors as the base.', why: 'Bad and doubtful debts come off first, so the base is smaller.' },
  { right: 'Its opening balance is set against the amount needed this year.', wrong: 'Its opening balance is ignored when this year’s need is found.', slip: 'Charged the whole provision again.', why: 'As with doubtful debts, only the change is taken to profit.' },
];
const discount = points({ name: 'discount-provision-points', concept: 'c5', difficulty: 'medium', hint: 'Who earns a cash discount: a customer who pays, or one who does not?', about: 'a provision for discount on debtors', bank: discountPoints, find: 'right' });

const creditorsPoints: Point[] = [
  { right: 'It is a gain, credited to the Profit and Loss Account when first made.', wrong: 'It is a loss, debited to the Profit and Loss Account when first made.', slip: 'Took it for the provision on debtors.', why: 'Suppliers will accept less than they are owed, and that saving is the buyer’s gain.' },
  { right: 'It is deducted from sundry creditors in the Balance Sheet.', wrong: 'It is added to sundry creditors in the Balance Sheet.', slip: 'Made the business owe more because of a discount.', why: 'The business expects to pay its suppliers less than the full amount.' },
  { right: 'Its account has a debit balance.', wrong: 'Its account has a credit balance.', slip: 'Gave it the balance of a provision on debtors.', why: 'It reduces a liability, so its balance is on the debit side; a provision that reduces debtors has a credit balance.' },
  { right: 'It is for discount that suppliers are expected to allow.', wrong: 'It is for discount that customers are expected to claim.', slip: 'Mixed up suppliers and customers.', why: 'Creditors are the suppliers to whom the business owes money.' },
  { right: 'It is for discount on amounts still unpaid at the year end.', wrong: 'It is for discount already received during the year.', slip: 'Mixed up the provision with discount received.', why: 'Discount already received is an income in the books; the provision looks ahead to payments still to be made.' },
  { right: 'No provision for doubtful debts is taken off before it is worked.', wrong: 'A provision for doubtful debts is taken off before it is worked.', slip: 'Copied the order used for debtors.', why: 'Doubtful debts are about customers who may not pay; they have nothing to do with what is owed to suppliers.' },
];

const creditorsDiscount = points({ name: 'creditors-discount-points', concept: 'c5', difficulty: 'medium', hint: 'If suppliers allow a discount, does the business pay more or less?', about: 'a provision for discount on creditors', bank: creditorsPoints, find: 'right' });

// ---------------------------------------------------------------- c6: recovery

const recoveryPoints: Point[] = [
  { right: 'It is a gain of the year in which the money comes in.', wrong: 'It is a correction to the profit of the year of the write-off.', slip: 'Reopened last year’s accounts.', why: 'The write-off was right on the facts then known; the receipt belongs to this year.' },
  { right: 'It is credited to Bad Debts Recovered Account.', wrong: 'It is credited to the account of the customer who pays.', slip: 'Credited a customer whose account is closed.', why: 'The customer’s balance was removed when it was written off.' },
  { right: 'It leaves the present sundry debtors unchanged.', wrong: 'It reduces the present sundry debtors.', slip: 'Took a recovery for a normal collection.', why: 'The debt is no longer among the debtors, so paying it cannot reduce them.' },
  { right: 'It appears on the credit side of the Profit and Loss Account.', wrong: 'It appears on the debit side of the Profit and Loss Account.', slip: 'Treated a gain as a loss.', why: 'It is a gain, and gains are credited.' },
  { right: 'It may be for a part of the debt that was written off.', wrong: 'It counts only if the whole debt written off is paid.', slip: 'Thought part payment does not count.', why: 'Whatever is received for a debt written off is a recovery.' },
  { right: 'It increases the bank or cash balance.', wrong: 'It has no effect on the bank or cash balance.', slip: 'Took a recovery for a mere book entry.', why: 'Money is received, unlike the making or release of a provision.' },
  { right: 'It is different from releasing a provision that is not needed.', wrong: 'It is another name for releasing a provision that is not needed.', slip: 'Mixed up a receipt with a release.', why: 'A recovery brings in money for a debt written off; a release is a book entry for an estimate that was too high.' },
  { right: 'It does not reduce the amount on which this year’s provision is worked.', wrong: 'It is taken off debtors before this year’s provision is worked.', slip: 'Took the recovery off debtors.', why: 'Present debtors never included the debt, so nothing is taken off.' },
];
const recovery = points({ name: 'recovery-points', concept: 'c6', difficulty: 'easy', hint: 'Was the customer still among the debtors when the money came in?', about: 'the recovery of a bad debt written off in an earlier year', bank: recoveryPoints, find: 'right' });

// ---------------------------------------------------------------- c7: final accounts

type Place = 'dr' | 'cr' | 'less' | 'liab';
const PLACES: Record<Place, Category> = {
  dr: { label: 'Debit side of the Profit and Loss Account', is: 'a loss or charge of the year' },
  cr: { label: 'Credit side of the Profit and Loss Account', is: 'a gain of the year' },
  less: { label: 'Deducted from sundry debtors in the Balance Sheet', is: 'a balance that lowers the value of debtors' },
  liab: { label: 'Liabilities side of the Balance Sheet', is: 'an amount owed to somebody' },
};
const placeItems: Item<Place>[] = [
  { text: 'Item: Bad debts in the trial balance of {F}, which keeps no provision', cat: 'dr', near: 'less', because: 'They are a loss of the year. They have already been taken out of debtors, so they are not deducted again.' },
  { text: 'Item: Discount allowed to customers of {F}, shown in the trial balance', cat: 'dr', near: 'less', because: 'It is an expense of the year, already taken out of the customers’ balances.' },
  { text: 'Item: The increase that {F} makes this year in its provision for doubtful debts', cat: 'dr', near: 'liab', because: 'An increase in the provision is a charge on this year’s profit.' },
  { text: 'Item: The amount by which the opening provision for doubtful debts of {F} is more than it needs', cat: 'cr', near: 'dr', because: 'The part no longer needed goes back to profit.' },
  { text: 'Item: Bad debts recovered by {F} from a customer written off last year', cat: 'cr', near: 'less', because: 'The receipt is a gain of this year and has no link with present debtors.' },
  { text: 'Item: The amount by which {F} lowers its provision for discount on debtors', cat: 'cr', near: 'less', because: 'A provision no longer needed is released to profit.' },
  { text: 'Item: The closing balance of the provision for doubtful debts of {F}', cat: 'less', near: 'liab', because: 'It shows the part of the debtors that may not be collected, so it is deducted from them.' },
  { text: 'Item: The closing balance of the provision for discount on debtors of {F}', cat: 'less', near: 'liab', because: 'It shows the discount customers may take, so it is deducted from debtors.' },
];
const whereShown = classify({ name: 'where-shown', concept: 'c7', difficulty: 'easy', hint: 'Is it a loss, a gain, or a balance that lowers an asset?', ask: 'Where does this item appear in the final accounts?', cats: PLACES, items: placeItems });

type Effect = 'down' | 'up' | 'gain' | 'same';
const EFFECTS: Record<Effect, Category> = {
  down: { label: 'Profit falls and net debtors fall', is: 'a fresh loss on debtors' },
  up: { label: 'Profit rises and net debtors rise', is: 'the release of a provision' },
  gain: { label: 'Profit rises and net debtors do not change', is: 'a gain with no link to present debtors' },
  same: { label: 'Neither profit nor net debtors changes', is: 'a loss that was provided for in full' },
};
const effects: Item<Effect>[] = [
  { text: '{F} keeps no provision and writes off the balance of {A}, who cannot pay.', cat: 'down', near: 'same', because: 'The loss is charged to profit and the balance leaves debtors.' },
  { text: '{F} raises its provision for doubtful debts from 3% to 5% of the same debtors.', cat: 'down', near: 'gain', because: 'The rise is charged to profit, and a larger provision is deducted from debtors.' },
  { text: '{F} makes a provision for discount on debtors for the first time.', cat: 'down', near: 'same', because: 'The new provision is charged to profit and deducted from debtors.' },
  { text: '{F} makes its first provision for doubtful debts at the year end.', cat: 'down', near: 'same', because: 'Making a provision charges profit, and the provision is deducted from debtors.' },
  { text: '{F} lowers its provision for doubtful debts from 6% to 4% of the same debtors.', cat: 'up', near: 'down', because: 'The part released is credited to profit, and less is deducted from debtors.' },
  { text: '{F} finds that no provision for discount on debtors is needed any longer and cancels it.', cat: 'up', near: 'gain', because: 'The provision goes back to profit and is no longer deducted from debtors.' },
  { text: '{A}, written off by {F} last year, pays part of the old balance.', cat: 'gain', near: 'up', because: 'The receipt adds to profit and to the bank; the debt is not in present debtors.' },
  { text: '{F} receives money for a debt it wrote off two years ago.', cat: 'gain', near: 'up', because: 'Profit and the bank balance rise, while present debtors stay as they are.' },
  { text: '{F} had provided in full for the balance of {A}. It now writes the balance off against that provision and needs no other provision.', cat: 'same', near: 'down', because: 'Debtors and the provision fall by the same amount, so the net figure stays. Profit bore the loss when the provision was made.' },
];
const effectOnAccounts = classify({
  name: 'effect-on-accounts', concept: 'c7', difficulty: 'medium', hint: 'Net debtors are debtors less provisions. Follow both sides of the entry.',
  ask: 'What is the effect of this entry on profit and on net debtors?', cats: EFFECTS, items: effects, conventions: ['Net debtors means sundry debtors less the provisions on them.'],
});

const finalPoints: Point[] = [
  { right: 'Bad debts in the trial balance are not deducted from debtors again.', wrong: 'Bad debts in the trial balance are deducted from debtors again.', slip: 'Deducted them from debtors a second time.', why: 'Debtors in the trial balance are already net of them.' },
  { right: 'Further bad debts are shown in both the Profit and Loss Account and the Balance Sheet.', wrong: 'Further bad debts are shown in the Profit and Loss Account alone.', slip: 'Forgot to reduce the debtors.', why: 'An adjustment after the trial balance needs both its effects: a loss and lower debtors.' },
  { right: 'The provision deducted from debtors is the closing one.', wrong: 'The provision deducted from debtors is the opening one.', slip: 'Used the old provision.', why: 'By the year end the balance has been brought to the new level.' },
  { right: 'The provision for doubtful debts is deducted before the provision for discount.', wrong: 'The provision for discount is deducted before the provision for doubtful debts.', slip: 'Reversed the order of the provisions.', why: 'Discount is expected only from debtors who will pay, so doubtful debts come off first.' },
  { right: 'A fall in the provision appears on the credit side of the Profit and Loss Account.', wrong: 'A fall in the provision appears on the debit side of the Profit and Loss Account.', slip: 'Treated a release as a charge.', why: 'The part no longer needed goes back to profit.' },
  { right: 'Bad debts recovered are not deducted from sundry debtors.', wrong: 'Bad debts recovered are deducted from sundry debtors.', slip: 'Took a recovery for a normal collection.', why: 'The customer left the debtors when the debt was written off.' },
  { right: 'If no provision is made, debtors may be shown at more than they will bring.', wrong: 'If no provision is made, debtors are shown at less than they will bring.', slip: 'Reversed the effect of leaving out a provision.', why: 'Some debts may fail, so the full figure is too high.' },
  { right: 'An opening provision in the trial balance has a credit balance.', wrong: 'An opening provision in the trial balance has a debit balance.', slip: 'Took the provision for a loss of this year.', why: 'It was credited when profit was charged in an earlier year.' },
];
const finalPairs = pairs({ name: 'final-accounts-pairs', concept: 'c7', difficulty: 'complex', hint: 'Test each statement by itself before you look at the options.', about: 'bad debts and provisions in the final accounts', bank: finalPoints });

export const theoryTemplates: Template[] = [debtTreatment, provisionNature, writeOff, whichEntry, provisionPairs, discount, creditorsDiscount, recovery, whereShown, effectOnAccounts, finalPairs] as Template[];
