/**
 * C17 word templates: one set of books (c1), what must be settled first (c2), entries with real
 * accounts (c3), analysis through control accounts (c4), final accounts (c5), and the comparison
 * with separate books (c6). Every bank is our own.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';

const ONE_SET = 'The firm keeps integrated accounts.';

// ---------------------------------------------------------------- c1

const WHAT_FACTS: Fact[] = [
  fact('Integrated accounts give one profit for the whole firm.', 'Integrated accounts give a costing profit and a financial profit.', 'There is one Profit and Loss Account.'),
  fact('Integrated accounts include cash, debtors and creditors.', 'Integrated accounts leave out cash, debtors and creditors.', 'They serve the accountant as well as the cost office.'),
  fact('Integrated accounts need no General Ledger Adjustment Account.', 'Integrated accounts are held together by a General Ledger Adjustment Account.', 'The real accounts of suppliers, bank and owners are there.'),
  fact('With integrated accounts the cost of each job can still be found.', 'With integrated accounts the cost of a job can no longer be found.', 'The ledgers for stores, jobs and finished goods are kept as before.'),
  fact('Integrated accounts record each transaction once, for both purposes.', 'Integrated accounts record each transaction twice, in two ledgers.', 'One entry serves the cost office and the accountant.'),
  fact('A balance sheet can be prepared from integrated accounts.', 'A balance sheet cannot be prepared from integrated accounts.', 'Assets, liabilities and capital are in the same books.'),
  fact('Integrated accounts work by double entry.', 'Integrated accounts work by single entry.', 'Every debit has its credit in the same set of books.'),
];

const trueWhat = factTemplate({
  id: 'C17.true-integrated-accounts', conceptId: 'c1', difficulty: 'easy', about: 'integrated accounts', facts: WHAT_FACTS,
  hints: ['Which accounts are found in books that serve both the cost office and the accountant?'],
});

const tfWhat = tfTemplate({ id: 'C17.tf-one-set-of-books', conceptId: 'c1', difficulty: 'easy', facts: WHAT_FACTS, hints: ['One set of books serves two readers. What must be in it?'] });

// ---------------------------------------------------------------- c2

const FIRST_FACTS: Fact[] = [
  fact('The management decides how far the two sets of books are joined.', 'The books must always be joined completely or not at all.', 'Some firms join them up to prime cost or factory cost only.'),
  fact('A coding system must serve both the accountant and the cost office.', 'A coding system is needed by the cost office only.', 'One code has to lead an entry to the right account for both purposes.'),
  fact('A routine is needed for outstanding and prepaid expenses.', 'Outstanding and prepaid expenses can be left to the end of the year.', 'Monthly costs would be wrong without them.'),
  fact('The accounts staff and the cost staff must work closely together.', 'The accounts staff and the cost staff must use separate vouchers.', 'Both rely on the same papers and the same entries.'),
  fact('Vouchers must carry the details that cost analysis needs.', 'Vouchers need to show the total amount only.', 'Without a job or department on the voucher the cost cannot be placed.'),
  fact('With partial integration some reconciliation may still be needed.', 'With partial integration there is never anything to reconcile.', 'Beyond the point where the books are joined, two records remain.'),
  fact('Control accounts are kept in an integrated ledger.', 'Control accounts are given up when accounts are integrated.', 'They link the main ledger to the details of stores, jobs and finished goods.'),
];

const trueFirst = factTemplate({
  id: 'C17.true-conditions', conceptId: 'c2', difficulty: 'easy', about: 'preparing a firm for integrated accounts', facts: FIRST_FACTS,
  hints: ['What would go wrong on the first day if this were not settled?'],
});

const threeFirst = statementsTemplate({
  id: 'C17.three-statements-conditions', conceptId: 'c2', difficulty: 'complex', about: 'setting up integrated accounts', facts: [...FIRST_FACTS, ...WHAT_FACTS.slice(2, 5)],
  hints: ['Take each one alone. Would the monthly cost of a job be right?'],
});

// ---------------------------------------------------------------- c3: entries

const debited = classifyTemplate<'stores' | 'wip' | 'overhead' | 'creditors'>({
  id: 'C17.account-debited',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    stores: { label: 'Stores Ledger Control', means: 'Stores Ledger Control is debited when material enters the store.' },
    wip: { label: 'Work-in-Progress Control', means: 'Work-in-Progress Control is debited with what is charged to jobs.' },
    overhead: { label: 'Production Overhead Control', means: 'Production Overhead Control is debited with indirect costs of the factory.' },
    creditors: { label: 'Creditors', means: 'Creditors are debited when less is owed to suppliers.' },
  },
  ask: 'Which account is debited?',
  conventions: [ONE_SET],
  hints: ['Where has the value gone?'],
  items: [
    item('Yarn is bought on credit and taken into the store.', 'stores', 'creditors', 'The store holds more; the supplier is credited.'),
    item('Yarn is bought by cheque and taken into the store.', 'stores', 'wip', 'The store holds more; the bank is credited.'),
    item('Yarn left over from a job comes back to the store.', 'stores', 'wip', 'The store holds more, and the job costs less.'),
    item('A special dye is bought on credit and sent straight to a job.', 'wip', 'stores', 'It never enters the store.'),
    item('Yarn is issued from the store to a job.', 'wip', 'stores', 'The job bears the cost now.'),
    item('Overheads are absorbed by jobs at a rate.', 'wip', 'overhead', 'The jobs bear them; the overhead account is credited.'),
    item('Wages of weavers are charged to their jobs.', 'wip', 'overhead', 'They are direct wages.'),
    item('Oil is issued from the store for the looms.', 'overhead', 'wip', 'Oil for the looms cannot be traced to one job.'),
    item('The electricity bill of the factory is received.', 'overhead', 'creditors', 'It is an indirect cost; the supplier of electricity is credited.'),
    item('Depreciation of the looms is recorded.', 'overhead', 'wip', 'It is an indirect cost of the factory.'),
    item('Faulty yarn is sent back to the supplier, who had not been paid.', 'creditors', 'stores', 'Less is owed; the store is credited.'),
    item('A supplier of yarn is paid by cheque.', 'creditors', 'stores', 'Less is owed; the bank is credited.'),
  ],
});

const credited = classifyTemplate<'bank' | 'creditors' | 'depreciation' | 'stores'>({
  id: 'C17.account-credited',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    bank: { label: 'Bank', means: 'Bank is credited when money is paid by cheque or transfer.' },
    creditors: { label: 'Creditors', means: 'Creditors are credited when something is received and still has to be paid for.' },
    depreciation: { label: 'Provision for Depreciation', means: 'Provision for Depreciation is credited when machines lose value by use.' },
    stores: { label: 'Stores Ledger Control', means: 'Stores Ledger Control is credited when material leaves the store.' },
  },
  ask: 'Which account is credited?',
  conventions: [ONE_SET, 'Depreciation is collected in a provision account. Creditors include those for expenses.'],
  hints: ['In separate cost books several of these would share one credit. Here each has its own.'],
  items: [
    item('Wages of the month are transferred to the workers’ bank accounts.', 'bank', 'creditors', 'Money has left the bank.'),
    item('Oil is bought for the factory by debit card.', 'bank', 'stores', 'Money has left the bank.'),
    item('A supplier is paid by cheque for clay bought last month.', 'bank', 'creditors', 'The debt was recorded when the clay was bought; now it is paid.'),
    item('Clay is bought on thirty days’ credit.', 'creditors', 'bank', 'Nothing is paid yet.'),
    item('The repair of a kiln is billed but not yet paid.', 'creditors', 'bank', 'The cost belongs to the month, and the workshop has to be paid.'),
    item('Special glaze is bought on credit for one job.', 'creditors', 'stores', 'The glaze never enters the store, and the supplier has to be paid.'),
    item('The monthly charge for the wear of the kilns is recorded.', 'depreciation', 'bank', 'No money is paid; the kilns are worth less.'),
    item('A machine-hour charge for wear of the presses is booked as an overhead.', 'depreciation', 'creditors', 'Nobody is owed anything; the presses are worth less.'),
    item('Clay is issued to a job.', 'stores', 'creditors', 'The clay leaves the store for the job.'),
    item('Oil is issued from the store for the kilns.', 'stores', 'bank', 'The oil leaves the store and becomes an overhead.'),
    item('Broken clay blocks are sent back to a supplier who had not been paid.', 'stores', 'creditors', 'The clay leaves the store; the supplier is debited.'),
  ],
});

const matchEntry = matchTemplate({
  id: 'C17.match-event-and-entry',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'The firm keeps integrated accounts. Match each event with its entry.',
  heads: ['Event', 'Entry'],
  pairs: [
    ['Goods sold on credit', 'Debtors Dr. To Sales'],
    ['Customers pay', 'Bank Dr. To Debtors'],
    ['Suppliers are paid', 'Creditors Dr. To Bank'],
    ['Material bought on credit', 'Stores Ledger Control Dr. To Creditors'],
    ['Wages paid', 'Wages Control Dr. To Bank'],
    ['Depreciation of machines', 'Production Overhead Control Dr. To Provision for Depreciation'],
    ['Jobs completed', 'Finished Goods Control Dr. To Work-in-Progress Control'],
    ['Finished goods sold, at cost', 'Cost of Sales Dr. To Finished Goods Control'],
    ['Interest on a loan paid', 'Profit and Loss Dr. To Bank'],
  ],
  hints: ['For each event ask what has come in, and where it came from.'],
});

// ---------------------------------------------------------------- c4: analysis

const THIRD_FACTS: Fact[] = [
  fact('Control accounts collect the period’s costs before they are analysed.', 'Control accounts are opened only after the costs have been analysed.', 'They take the first entry, from the voucher.'),
  fact('By the third-entry method the daily cost analysis stays outside the main ledger.', 'By the third-entry method each voucher’s analysis is posted to the main ledger.', 'Only the totals of the period reach the main ledger.'),
  fact('At the end of the period, totals pass from control accounts to work in progress.', 'At the end of the period, totals pass from work in progress to the creditors.', 'The jobs bear the costs that were collected.'),
  fact('Outstanding wages are debited to Wages Control in the month they belong to.', 'Outstanding wages are debited to Wages Control in the month they are paid.', 'The jobs of the month must bear all the wages of the month.'),
  fact('Prepaid rent is taken out of the overheads of the month.', 'Prepaid rent stays in the overheads of the month.', 'It belongs to a later month, and it is an asset until then.'),
  fact('Wages for building the firm’s own machine are debited to the asset.', 'Wages for building the firm’s own machine are debited to production overheads.', 'They are part of the cost of the machine.'),
  fact('Wages Control is closed when wages have been analysed.', 'Wages Control keeps a balance equal to the direct wages.', 'Direct wages go to jobs and indirect wages to overheads.'),
  fact('The two usual ways of integrating accounts are the double entry and the third entry method.', 'The two usual ways of integrating accounts are the double entry and the single entry method.', 'They differ in where the analysis of costs is made: in the ledger, or on sheets beside it.'),
];

const trueThird = factTemplate({
  id: 'C17.true-analysis-of-costs', conceptId: 'c4', difficulty: 'medium', about: 'the analysis of costs in integrated accounts', facts: THIRD_FACTS,
  hints: ['First the voucher, then the control account, then the job.'],
});

// ---------------------------------------------------------------- c5: final accounts

const place = classifyTemplate<'asset' | 'owed' | 'profit' | 'none'>({
  id: 'C17.place-in-the-final-accounts',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    asset: { label: 'Among the assets', means: 'Assets are what the firm owns, is owed, or has paid for in advance.' },
    owed: { label: 'Among capital and liabilities', means: 'This side shows what the firm owes, to outsiders and to its owners.' },
    profit: { label: 'In the Profit and Loss Account', means: 'The Profit and Loss Account holds the incomes and charges of the year.' },
    none: { label: 'Nowhere, as its balance is nil', means: 'An account that only passes costs on is closed at the end of the period.' },
  },
  ask: 'Where is this shown at the end of the year?',
  conventions: [ONE_SET],
  hints: ['Does the account have a balance on the last day? If so, is it owned or owed?'],
  items: [
    item('The balance of Work-in-Progress Control.', 'asset', 'none', 'Unfinished jobs are a stock.'),
    item('The balance of Stores Ledger Control.', 'asset', 'profit', 'Material in the store is a stock.'),
    item('Rent paid for the next quarter.', 'asset', 'profit', 'It is a prepaid expense.'),
    item('The amount customers still have to pay.', 'asset', 'owed', 'Debtors owe it to the firm.'),
    item('Wages earned in March but paid in April.', 'owed', 'profit', 'They are outstanding, so the firm owes them.'),
    item('The amount due to suppliers of material.', 'owed', 'asset', 'Creditors have still to be paid.'),
    item('The balance of the owner’s capital.', 'owed', 'asset', 'The firm owes it to its owner.'),
    item('Interest paid on a loan during the year.', 'profit', 'owed', 'It is a charge of the year.'),
    item('Under-absorbed overheads written off at the end of the year.', 'profit', 'asset', 'They are a charge against the profit of the year.'),
    item('The total of Cost of Sales.', 'profit', 'none', 'It is set against the sales of the year.'),
    item('Wages Control, after all the wages are analysed and none are outstanding.', 'none', 'owed', 'All of it has gone to jobs and overheads.'),
    item('Production Overhead Control, when overheads absorbed equal those incurred.', 'none', 'asset', 'Its two sides are equal.'),
  ],
});

// ---------------------------------------------------------------- c6: comparison

const which = classifyTemplate<'separate' | 'joined' | 'both' | 'neither'>({
  id: 'C17.which-system',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    separate: { label: 'In separate cost books only', means: 'Separate cost books need one account for the outside world, and their profit has to be reconciled.' },
    joined: { label: 'In integrated accounts only', means: 'Integrated accounts also hold the real accounts of bank, customers, suppliers and owners.' },
    both: { label: 'In both of them', means: 'Both follow cost from the store to the goods sold.' },
    neither: { label: 'In neither of them', means: 'Neither system keeps an account for something that is not a transaction or a cost of the firm.' },
  },
  ask: 'A firm chooses between separate cost books and fully integrated accounts. In which ledger is this account found?',
  hints: ['Is the account about the factory, about the outside world, or a stand-in for the outside world?'],
  items: [
    item('General Ledger Adjustment.', 'separate', 'joined', 'Integrated accounts do not need a stand-in.'),
    item('Cost Ledger Control, standing in for the financial books.', 'separate', 'both', 'It is another name for General Ledger Adjustment.'),
    item('Notional rent, charged for comparison with other factories.', 'separate', 'joined', 'Integrated accounts record what is really paid or owed.'),
    item('Bank.', 'joined', 'both', 'Separate cost books leave money to the accountant.'),
    item('Creditors.', 'joined', 'both', 'Separate cost books leave suppliers to the accountant.'),
    item('Share capital.', 'joined', 'separate', 'Separate cost books leave the owners to the accountant.'),
    item('Debtors.', 'joined', 'separate', 'Separate cost books leave customers to the accountant.'),
    item('Work-in-Progress Control.', 'both', 'separate', 'Both systems follow the cost of jobs.'),
    item('Stores Ledger Control.', 'both', 'separate', 'Both systems keep a store.'),
    item('Production Overhead Control.', 'both', 'separate', 'Both systems compare overheads incurred with those absorbed.'),
    item('Finished Goods Control.', 'both', 'joined', 'Both systems follow goods until they are sold.'),
    item('A customer’s own stock of goods.', 'neither', 'joined', 'It belongs to another firm.'),
    item('Private savings of the works manager.', 'neither', 'joined', 'They are not a matter of the firm.'),
  ],
});

const COMPARE_FACTS: Fact[] = [
  fact('Integrated accounts save the work of a reconciliation.', 'Integrated accounts add the work of a reconciliation.', 'One set of books has one profit.'),
  fact('Integrated accounts cut out entries made twice.', 'Integrated accounts double the number of entries.', 'Purchases, wages and expenses are entered once.'),
  fact('Income tax and interest are in the books of an integrated system.', 'Income tax and interest are left out of the books of an integrated system.', 'The books serve the accountant as well.'),
  fact('Material bought on credit is credited to the supplier in integrated accounts.', 'Material bought on credit is credited to General Ledger Adjustment in integrated accounts.', 'The supplier has an account in the same books.'),
  fact('The issue of material to a job has the same entry in both systems.', 'The issue of material to a job has no entry in integrated accounts.', 'Only entries that touch the outside world change.'),
  fact('Payment to a supplier has no entry in separate cost books.', 'Payment to a supplier has an entry in separate cost books.', 'The cost was recorded when the material came in; paying the debt changes no cost.'),
  fact('Integrated accounts ask for staff who know both kinds of work.', 'Integrated accounts can be run without any knowledge of costing.', 'The same entry has to be right for both purposes.'),
];

const trueCompare = factTemplate({
  id: 'C17.true-comparison', conceptId: 'c6', difficulty: 'medium', about: 'integrated accounts compared with separate cost books', facts: COMPARE_FACTS,
  hints: ['Does the event touch the outside world, or only the inside of the factory?'],
});

const threeCompare = statementsTemplate({
  id: 'C17.three-statements-comparison', conceptId: 'c6', difficulty: 'complex', about: 'integrated accounts and separate cost books', facts: [...COMPARE_FACTS, ...THIRD_FACTS.slice(3, 7)],
  hints: ['Write the entry for each event in both systems, then compare.'],
});

export const wordTemplates: Template[] = [
  ...[trueWhat, trueFirst, threeFirst, debited, credited, matchEntry, trueThird, place, which, trueCompare, threeCompare].map((t) => twoMarks(t)),
  tfWhat,
];
