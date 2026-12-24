/** U21 templates, third part: cash, balances with other banks and branches, deposits, bills and contingent liabilities (c7). */
import { RUPEES, rupees } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, figureTemplate, item, matchTemplate, scene, sceneTemplate, type Scene } from './U01.shared';
import { BANKS } from './U21.shared';

const HEADS = {
  cash: { label: 'Cash and balances with the Reserve Bank', means: 'This head holds notes and coins, and the money kept with the Reserve Bank.' },
  banks: { label: 'Balances with banks and money at call and short notice', means: 'This head holds accounts with other banks, and money lent in the market for up to 14 days.' },
  advances: { label: 'Advances', means: 'Advances are loans, cash credits, overdrafts and bills bought or discounted.' },
  contingent: { label: 'Contingent liabilities', means: 'Contingent liabilities are amounts that the bank has to pay only if something happens. They stand below the balance sheet.' },
} as const;
const heads = classifyTemplate({
  id: 'U21.where-does-it-stand',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: HEADS,
  ask: 'Under which head of a bank’s balance sheet, or below it, does the item stand?',
  hints: ['Is the money in the bank’s own hands, with another bank, with a customer, or not yet due from the bank at all?'],
  items: [
    item('Notes in the machine that pays out cash at the railway station', 'cash', 'banks', 'The notes belong to the bank until a customer takes them out.'),
    item('Money that the law makes the bank keep with the central bank of the country', 'cash', 'banks', 'The central bank of India is the Reserve Bank.'),
    item('Foreign notes in the strong room of a branch at an airport', 'cash', 'banks', 'Foreign notes are cash too. They are translated at the rate of the balance sheet date.'),
    item('Money in a current account with another bank in Nagpur', 'banks', 'cash', 'The other bank owes it.'),
    item('Money lent overnight to another bank in the market', 'banks', 'advances', 'It comes back within 14 days, so it is not shown as a loan to customers.'),
    item('Dollars in an account that the bank keeps with a bank in New York', 'banks', 'cash', 'It is an account with another bank, though outside India.'),
    item('A trader’s overdraft', 'advances', 'banks', 'A customer owes this money to the bank.'),
    item('A customer’s bill of three months that the bank has discounted', 'advances', 'contingent', 'The bank has paid out money and waits for the bill to be met.'),
    item('A loan to a farmer for a tractor', 'advances', 'banks', 'It is money lent to a customer.'),
    item('A guarantee that the bank gave to a port on behalf of an importer', 'contingent', 'advances', 'The bank pays only if the importer fails to do so.'),
    item('A letter of credit opened for a customer, under which nothing has been shipped yet', 'contingent', 'advances', 'The bank will have to pay when the seller presents the right papers.'),
    item('A claim of a former tenant against the bank, which the bank disputes before a court', 'contingent', 'advances', 'Whether anything has to be paid depends on the court.'),
  ],
});

const evidence = matchTemplate({
  id: 'U21.match-balance-and-evidence',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Match each balance of a bank with the evidence that suits it best.',
  heads: ['Balance', 'Evidence'],
  hints: ['Where is the thing, or the person, that can prove the balance?'],
  pairs: [
    ['Cash in the strong room', 'A count, at the year end or without notice, with all keys and cash books present'],
    ['Balance with the Reserve Bank', 'Its certificate of the balance, with a statement of the entries still open'],
    ['Outward bills sent for collection', 'The list of bills sent out, and the money that other places paid in after the year end'],
    ['Inward bills held for collection', 'A look at the bills themselves on the closing day'],
    ['Fixed deposits of customers', 'The list from the system, agreed with the ledger, and interest worked out again'],
    ['Guarantees given', 'The register of guarantees, copies of the letters, and the counter-promises of customers'],
    ['Premises owned by the bank', 'Title deeds, and the approval of additions and sales'],
    ['Refinance borrowed from a development bank', 'A letter from the lender on the balance, and the loan agreement'],
  ],
});

const KINDS = ['Demand drafts', 'Fund transfers', 'Clearing', 'Card payments'] as const;
const branches = figureTemplate({
  id: 'U21.provision-on-entries-between-branches',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rows = rng.shuffle(KINDS).map((k) => ({ k, dr: 10_000 * rng.int(8, 90), cr: 10_000 * rng.int(8, 90) }));
    const gaps = rows.map((r) => r.dr - r.cr);
    const plus = gaps.filter((g) => g > 0);
    if (plus.length < 2 || plus.length === 4 || gaps.some((g) => g === 0)) return null;
    const answer = plus.reduce((a, b) => a + b, 0);
    const [debits, net] = [rows.reduce((t, r) => t + r.dr, 0), gaps.reduce((a, b) => a + b, 0)];
    if (net <= 0) return null;
    const credits = -gaps.filter((g) => g < 0).reduce((a, b) => a + b, 0);
    if (new Set([answer, debits, net, credits, Math.max(...plus)]).size < 5) return null;
    return {
      text: `The accounts between the branches of ${rng.pick(BANKS)} still hold entries that nobody has matched for more than six months. Within one kind of transaction, debits and credits are set off. A net debit of one kind may not be set off against a net credit of another. A provision of 100% is needed on the net debits. What provision should the auditor expect?`,
      tables: [{ head: ['Kind of transaction', 'Debit entries', 'Credit entries'], rows: rows.map((r) => [r.k, rupees(r.dr), rupees(r.cr)]) }],
      conventions: ['No entry is older than five years.'],
      hints: ['Work out the net figure line by line.', 'What happens to a line with a net credit?'],
      working: [
        ...rows.map((r) => ({ title: r.k, text: `${rupees(r.dr)} − ${rupees(r.cr)}: ${r.dr > r.cr ? `net debit ${rupees(r.dr - r.cr)}` : `net credit ${rupees(r.cr - r.dr)}, no provision`}` })),
        { title: 'Provision', text: `${plus.map((x) => rupees(x)).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `The net debits add up to ${rupees(answer)}. An old debit may be money that has gone, so it is provided for in full.`,
      answer,
      errors: [
        err(net, 'Set off the net credits of one kind against the net debits of another.', 'Setting off is allowed only within one kind of transaction.', true),
        err(debits, 'Took all debit entries.', 'Within one kind, the credits are taken off first.'),
        err(credits, 'Provided for the net credits.', 'The danger lies in the debits: they stand for money that may never come back.'),
        err(Math.max(...plus), 'Provided only for the largest net debit.', 'Every kind with a net debit counts.'),
      ],
    };
  },
  check: (q) => q.prompt.tables![0]!.rows.reduce((t, r) => { const [d, c] = [r[1], r[2]].map((x) => Number(x!.replace(/[^\d]/g, ''))) as [number, number]; return t + Math.max(0, d - c); }, 0),
});

const CASES: Scene[] = [
  scene('A bank received a customer’s bill on 20 March to collect ₹ 8 lakh from a buyer in another town. On 22 March it credited the customer’s account. The buyer paid on 9 April. What should the auditor point out?', 'The credit came too early, as the money had not been collected', 'The bank acts only as an agent here. As a rule the customer is credited when the money has come in.', ['The credit came too late, as the bill was received on 20 March', 'Took the receipt of the paper for the receipt of money.', 'The buyer might have refused to pay.'], ['The bill should have been shown as an advance to the buyer', 'Took collection for lending.', 'The bank had lent nothing to the buyer.'], ['The credit is right, as the buyer did pay in the end', 'Judged with later knowledge.', 'On 22 March nobody could know that.']),
  scene('Deposits of a branch rose by ₹ 90 crore on 30 and 31 March and fell by ₹ 88 crore on 2 April. Several large borrowers had drawn on their limits and placed the money as deposits. What is this?', 'Window dressing, which makes the bank look larger at the year end', 'Loans and deposits were blown up by the same money for a few days.', ['A run on the bank, as deposits fell by ₹ 88 crore', 'Read only the last step.', 'The money had come in just two days before.'], ['A normal rise, as many customers save at the end of March', 'Looked for a harmless reason.', 'The money came from the bank’s own loans and left at once.'], ['An error of the system, which entered the deposits twice', 'Looked for an error without evidence.', 'The amounts were really paid in and out.']),
  scene('A bank has lent ₹ 40 crore of call money to one bank and borrowed ₹ 35 crore of call money from another. The accountant wants to show ₹ 5 crore as an asset. What is right?', 'Show ₹ 40 crore as an asset and ₹ 35 crore under borrowings', 'Claims and debts with different parties are not set off against each other.', ['Show ₹ 5 crore, as both amounts are call money', 'Set off a claim against a debt.', 'The two amounts are with different banks.'], ['Show ₹ 75 crore as an asset, as both are with banks', 'Added a debt to a claim.', 'What has been borrowed is owed by the bank.'], ['Show nothing, as call money is repaid within days', 'Left out what exists on the date.', 'On the balance sheet date both amounts are open.']),
  scene('In the statement that reconciles the account with a foreign bank, a debit of $ 50,000 has stood open for 28 months. The branch says it will clear itself. What does the auditor ask for?', 'An explanation, and a provision for the full amount', 'A debit open for more than two years is provided for at 100% under the Reserve Bank’s directions. Entries do not clear themselves.', ['A longer wait, until five years have passed', 'Mixed it up with another period.', 'Five years play a part for old credits between branches.'], ['A transfer of the amount to the profit of the year', 'Turned a likely loss into income.', 'It is a debit that may never come back.'], ['A new account with another foreign bank', 'Changed the bank and not the problem.', 'The open entry would remain.']),
  scene('On a surprise visit the auditor finds that the cash of a branch is short by ₹ 3 lakh. The cashier shows a slip: “Lent to the manager until Friday.” What is the right reaction?', 'Report the shortage at once, and count again with all vouchers', 'A private slip is no cash and no loan of the bank. It shows that joint custody has failed.', ['Accept the slip as cash, since the manager is known', 'Took a promise for money.', 'Cash is notes and coins.'], ['Wait until Friday, and count when the money is back', 'Gave time to cover it up.', 'The shortage exists today.'], ['Enter the slip as an advance to the manager', 'Dressed up the shortage.', 'Nobody sanctioned a loan.']),
  scene('The list of guarantees of a branch ends with no. 412. In the file of a customer the auditor finds a letter with guarantee no. 417. What does this suggest?', 'Guarantees are missing in the records, so the total is too low', 'The list has to be complete, since such promises do not show in the balance sheet itself. The auditor follows up the numbers.', ['The guarantees after no. 412 have all been cancelled', 'Assumed a harmless reason.', 'Cancelled numbers would still be on the list, marked as such.'], ['The customer has written the guarantee without the bank', 'Jumped to one of several reasons.', 'First the numbers and the copies have to be traced.'], ['The total is too high, as numbers were left out', 'Turned the effect round.', 'What is missing makes the total smaller.']),
  scene('Interest of ₹ 6 crore on fixed deposits has built up by 31 March but will be paid in June. The accountant wants to enter it in June. What does the auditor say?', 'It is a cost of this year, and a liability on 31 March', 'The bank has used the deposits until 31 March, so the interest up to that day belongs to the year.', ['It is a cost of the next year, when it is paid', 'Went by the date of payment.', 'Expenses belong to the time in which they arise.'], ['It is a contingent liability, as customers may withdraw', 'Took a certain debt for an uncertain one.', 'The interest is owed for the time that has passed.'], ['It is an advance to the customers until June', 'Took a debt for a claim.', 'The bank owes this amount.']),
  scene('A draft issued by the Patna branch was paid by the Surat branch. After eight weeks, the Surat branch has had no advice of this draft from Patna. What should have happened?', 'Surat should have asked Patna at once whether the draft is real', 'Without the advice the draft may be forged. The paying branch has to find out the reason without delay.', ['Surat should have paid the draft a second time', 'Doubled the danger.', 'It had been paid already.'], ['Surat should have entered the amount as its income', 'Turned a payment into income.', 'Surat has paid out money.'], ['Nothing, as drafts between branches need no advice', 'Dropped the control.', 'The advice proves to the paying branch that the draft is real.']),
  scene('Drafts of ₹ 3 crore that a bank sold to customers in the last week of March have not yet been presented for payment. The accountant asks whether they stand anywhere in the balance sheet. What is right?', 'They are a liability, shown under bills payable', 'The bank has the customers’ money and has promised to pay whoever presents the draft.', ['They are an asset, as the bank has got the money', 'Saw one side only.', 'The money is there, and so is the duty to pay the drafts.'], ['They are contingent, as they may never be presented', 'Took a certain promise for an uncertain one.', 'The bank has been paid and owes the amount.'], ['They are income, as customers have paid for them', 'Took the price of the draft for earnings.', 'Only the small charge for the service is income.']),
  scene('A bank took over a warehouse from a borrower who could not pay. It has let it to a trader for nine years and shows it under its own premises. What should the auditor ask?', 'Whether the bank may still hold it, and where it belongs', 'The Banking Regulation Act lets a bank keep property that it does not use only for a limited time. Until sale it stands apart from its own offices.', ['Whether the trader could open an account with the bank', 'Looked for new business.', 'The property and not the tenant is in question.'], ['Whether the rent could be paid in advance each year', 'Asked a small question.', 'It leaves the holding itself unexamined.'], ['Whether the bank could move one of its branches there', 'Gave business advice.', 'The auditor asks what the law allows and how it is shown.']),
  scene('In the dealing room of a bank, one dealer buys and sells currency, confirms the deals with the other banks, and enters them in the books. Profits have been high. What troubles the auditor?', 'Losses could be hidden, as nobody else sees the deals', 'Dealing, confirming and recording belong to separate people. One person with all three tasks can put a losing deal in a drawer.', ['Nothing, as high profits show that the dealer is able', 'Let the result silence the question.', 'The profits rest on the word of the dealer alone.'], ['The profits, as a bank may not deal in currency', 'Invented a ban.', 'Dealing in currency is normal business for a bank.'], ['The room, as dealers should sit close to the cash', 'Looked at the furniture.', 'The three tasks in one hand are the weakness.']),
  scene('A savings account had no transaction by its owner for four years. In February an address was changed, a new cheque book was sent out, and ₹ 6 lakh was drawn. What does the auditor test at once?', 'Who asked for the changes, and whether the owner knows', 'Forgotten accounts tempt insiders. The request, the signature and an answer from the owner at the old address show what happened.', ['Whether the interest for the four years was worked out right', 'Chose a smaller question.', 'The money of the owner may be gone.'], ['Whether the new cheque book has the right number of leaves', 'Looked at the paper.', 'Who holds the book matters more.'], ['Whether the owner wants to open a fixed deposit now', 'Tried to sell a product.', 'First it has to be known who drew the money.']),
];
const cases = sceneTemplate({ id: 'U21.balances-and-bills-in-cases', conceptId: 'c7', difficulty: 'complex', scenes: CASES, hints: ['What does the bank really have, and what does it owe, on 31 March?'] });

export const balanceTemplates = asTwoMarks(heads, evidence, branches, cases);
