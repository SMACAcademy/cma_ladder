/** U14 templates, first part: assertions about income and expenses (c1), revenue (c2), cut-off and the time of a sale under AS 9 (c3). */
import type { McqQuestion } from '@/content/types';
import { RUPEES, money, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

const K = 1_000;

// ---------------------------------------------------------------- c1

export const CLAIMS = {
  real: { label: 'Occurrence: it really happened', means: 'Occurrence asks whether a recorded item took place and concerns the client.' },
  complete: { label: 'Completeness: nothing is missing', means: 'Completeness asks whether something that took place is absent from the books.' },
  accurate: { label: 'Accuracy: the amount is right', means: 'Accuracy asks whether quantities, prices, rates and sums were worked out properly.' },
  cutoff: { label: 'Cut-off: the year is right', means: 'Cut-off asks whether the item was recorded in the year to which it belongs.' },
  account: { label: 'Classification: the account is right', means: 'Classification asks whether the item was recorded under the proper heading.' },
} as const;

const meanings = matchTemplate({
  id: 'U14.match-assertions',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each error with the assertion that it breaks.',
  heads: ['Error', 'Assertion'],
  hints: ['Is the item false, missing, wrong in amount, in the wrong year, or in the wrong account?'],
  pairs: [
    ['A sale to a customer who does not exist', 'Occurrence'],
    ['Goods were delivered, but never invoiced', 'Completeness'],
    ['An invoice was worked out at an old price', 'Accuracy'],
    ['A sale of April was entered in March', 'Cut-off'],
    ['Interest received was entered as sales', 'Classification'],
  ],
});

const whichClaim = classifyTemplate({
  id: 'U14.which-assertion-is-tested',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: CLAIMS,
  ask: 'Which assertion does this test mainly serve?',
  hints: ['Ask what the test would bring to light: something false, missing, miscalculated, in the wrong year or in the wrong account.'],
  items: [
    item('The auditor picks sales from the ledger and looks for the customer’s order and the signed delivery note.', 'real', 'complete', 'The test starts from the books and asks for proof.'),
    item('The auditor picks wages from the payroll and looks for the person at the place of work.', 'real', 'accurate', 'Invented workers would come to light.'),
    item('The auditor picks travel claims from the ledger and asks for tickets and the purpose of the trip.', 'real', 'account', 'The trip may never have taken place, or may have been private.'),
    item('The auditor picks delivery notes of the whole year and looks for the sales invoice of each.', 'complete', 'real', 'The test starts from the papers and finds deliveries that were not billed.'),
    item('The auditor looks for missing numbers in the row of sales invoices.', 'complete', 'accurate', 'A gap may stand for a sale that was left out.'),
    item('The auditor compares a list of all rented properties with the rents recorded.', 'complete', 'cutoff', 'A property without rent shows income that may be missing.'),
    item('The auditor compares prices on invoices with the approved price list and adds up the totals.', 'accurate', 'real', 'The sale is not in doubt. Its amount is tested.'),
    item('The auditor recalculates overtime from the hours and the agreed rates.', 'accurate', 'complete', 'The amount is tested.'),
    item('The auditor compares the last delivery notes of March and the first of April with the dates in the sales ledger.', 'cutoff', 'account', 'Deliveries around the year end are followed to the right year.'),
    item('The auditor checks to which months the insurance premium belongs.', 'cutoff', 'real', 'A part of the premium may belong to the next year.'),
    item('The auditor reads the repairs account to find machines that were bought.', 'account', 'cutoff', 'A machine is an asset and no repair.'),
    item('The auditor checks whether the gain on selling old land was included in revenue from operations.', 'account', 'accurate', 'The gain is real, but it is no sale of the business.'),
  ],
});

const direction = classifyTemplate({
  id: 'U14.which-way-to-test',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    books: { label: 'Go from entries in the ledger to the papers', means: 'From the ledger to the papers: this finds entries without proof, that is, false entries.' },
    papers: { label: 'Go from the papers to the ledger', means: 'From the papers to the ledger: this finds things that happened and were not recorded.' },
    sums: { label: 'Work out the amounts again', means: 'Working out again finds wrong rates, prices and totals of items that are real.' },
    dates: { label: 'Compare the dates around the year end', means: 'Dates around 31 March show items that were entered a few days too early or too late.' },
  },
  ask: 'Which test finds this error best?',
  hints: ['Something false stands in the ledger. Something missing does not.'],
  items: [
    item('Sales to invented customers, spread over the year', 'books', 'papers', 'The false sale is in the ledger, and no delivery note can be found.'),
    item('Goods sent out in September for which no invoice was ever made', 'papers', 'books', 'The delivery note exists, but the ledger is silent.'),
    item('Payments for repairs that were never made', 'books', 'papers', 'The expense is in the ledger, and no job report can be found.'),
    item('Purchases of July that were never entered', 'papers', 'books', 'Goods received notes lead to the missing purchases.'),
    item('Wages for people who do not work there', 'books', 'sums', 'The names are in the payroll, and no appointment letter or attendance can be found.'),
    item('Scrap that was sold for cash in August and never recorded', 'papers', 'books', 'Gate passes and weighing slips lead to the missing sales.'),
    item('Invented fees to a consultant', 'books', 'papers', 'The fee is in the ledger, and no report or contract can be found.'),
    item('Commission worked out at 3% in place of 2%', 'sums', 'dates', 'The commission is real. Its rate is wrong.'),
    item('A slip in the total of the wages of June', 'sums', 'papers', 'The names are right. The addition is wrong.'),
    item('Sales of 2 April that were entered on 31 March', 'dates', 'sums', 'The sale is real, but belongs to the next year.'),
    item('Goods received on 30 March whose purchase was entered on 3 April', 'dates', 'sums', 'The purchase is in the books, but a few days too late.'),
  ],
});

// ---------------------------------------------------------------- c2

const REVENUE: Fact[] = [
  fact('A company that wants a loan is tempted to show too much revenue.', 'A company that wants a loan is tempted to show too little revenue.', 'A higher profit impresses the bank. So the auditor looks hard for false sales.'),
  fact('SA 240 asks the auditor to presume a risk of fraud in revenue.', 'SA 240 asks the auditor to presume that revenue is free of fraud.', 'If the auditor thinks that the presumption does not fit the client, the reasons are written down.'),
  fact('A signed delivery note is stronger evidence of a sale than a copy of the invoice.', 'A copy of the invoice is stronger evidence of a sale than a signed delivery note.', 'The customer has signed the note. The client alone writes the invoice.'),
  fact('GST collected from customers is not a part of the revenue.', 'GST collected from customers is a part of the revenue.', 'It is collected for the government and is owed to it.'),
  fact('Credit notes issued in April can show that sales of March were not real.', 'Credit notes issued in April have no bearing on sales of March.', 'Sales made up for the year end are often taken back quietly in the new year.'),
  fact('A credit note needs the approval of someone who does not receive money from customers.', 'A credit note is best approved by the person who receives money from customers.', 'Otherwise a payment could be kept and hidden behind a credit note.'),
  fact('Sales to related parties are tested for their price and their disclosure.', 'Sales to related parties need no test, since both sides know each other.', 'Prices may be unusual, and AS 18 asks for disclosure.'),
  fact('Trade discount is taken off before the sale is recorded.', 'Trade discount is recorded as income of the seller.', 'Revenue is what the customer has agreed to pay.'),
];
const revenueTrue = factTemplate({ id: 'U14.true-of-revenue', conceptId: 'c2', difficulty: 'easy', about: 'the audit of revenue', facts: REVENUE, hints: ['Who gains if sales look higher? Who gains if they look lower?'] });
const revenueTf = tfTemplate({ id: 'U14.tf-revenue', conceptId: 'c2', difficulty: 'easy', facts: REVENUE, hints: ['Ask where the evidence comes from.'] });
const revenueStatements = statementsTemplate({ id: 'U14.statements-on-revenue', conceptId: 'c2', difficulty: 'complex', about: 'the audit of revenue', facts: REVENUE, hints: ['Test each statement for the danger behind it.'] });

const SALES: Scene[] = [
  scene('A restaurant’s takings are paid in cash. The owner pays tax on the profit and wants it low. Which danger comes first?', 'That sales are left out', 'The wish decides the danger. Cash that is never recorded lowers the profit and the tax.', ['That sales are invented', 'Turned the wish round.', 'An owner who wants a low profit does not invent sales.'], ['That sales are entered twice', 'Turned the wish round.', 'This would raise the profit.'], ['That sales are in the wrong account', 'Looked at a smaller danger.', 'It would leave the profit as it is.']),
  scene('Sales managers get a bonus if sales reach ₹ 10 crore. The ledger shows ₹ 10.02 crore, with six large invoices on 31 March. What does the auditor test first?', 'Whether the goods of the six left before 31 March', 'The bonus is a reason to bring sales forward. Transport papers show when the goods left.', ['Whether the managers have already received their bonus', 'Looked at the result of the target.', 'The sales are in doubt, and they come first.'], ['Whether the six invoices were added up correctly', 'Tested accuracy.', 'The danger lies in the date and in the reality of the sales.'], ['Whether sales in the next year will reach the target', 'Looked into the future.', 'The accounts of this year are audited.']),
  scene('Dispatch notes run from 4001 to 4900. Notes 4417 to 4420 are missing. No one can explain it. What may be wrong?', 'Goods may have left without an invoice', 'Numbers without gaps are a control over completeness. A gap has to be explained.', ['Sales may have been entered at too high a price', 'Moved to accuracy.', 'A missing note says nothing about the price.'], ['Goods may have been bought without an order', 'Moved to purchases.', 'Dispatch notes concern goods that go out.'], ['Invoices may have been sent to a wrong address', 'Looked for a small slip.', 'The notes themselves are missing.']),
  scene('A dealer bought goods for ₹ 60 lakh on 28 March. A side letter says that the dealer may return everything until June without giving a reason. What does the auditor think of the sale?', 'The risk has not passed, so it is no sale of March yet', 'Under AS 9 the significant risks and rewards must pass. A free right to return everything, with no way to estimate the returns, stops that.', ['It is a sale, as an invoice and a delivery note exist', 'Trusted the papers alone.', 'The side letter takes back what the papers say.'], ['It is a sale, if the dealer has a good reputation', 'Answered another question.', 'Reputation helps with payment, not with the risk of a return.'], ['It is a loan from the dealer to the company', 'Read a loan into it.', 'The dealer has lent no money.']),
  scene('A company sells old machines for ₹ 12 lakh and records the money as revenue from operations. The total profit is right. Does it matter?', 'Yes, as ordinary sales seem to have grown', 'Revenue from operations and other income are separate headings in Schedule III. Only the gain or loss on the machines belongs in the result.', ['No, as the money has really been received', 'Looked at occurrence only.', 'The heading is wrong, though the money came in.'], ['No, as the total profit does not change', 'Looked at the total only.', 'The heading tells readers where a profit comes from.'], ['Yes, as machines may never be sold by a company', 'Invented a ban.', 'The sale is allowed. Its heading is wrong.']),
  scene('The auditor of a school compares the number of pupils, class by class, with the fees recorded. What makes this a strong test of completeness?', 'The number of pupils comes from outside the accounts', 'Class lists are kept by teachers. Pupils without fees in the books point to missing income.', ['The fees are taken from the same ledger twice', 'Compared the ledger with itself.', 'The strength lies in the independent list.'], ['The test shows that every pupil will pay in time', 'Took it for a test of value.', 'It shows what should have been billed.'], ['The number of pupils is approved by the parents', 'Invented an approval.', 'The class list comes from the school.']),
  scene('Export sales are recorded at the invoice amount in dollars, times the rate of the day of payment. What does the auditor correct under AS 11?', 'The sale is recorded at the rate of the day of the sale', 'What the rate does later is an exchange difference and no revenue.', ['The sale is recorded at the rate of 1 April of the year', 'Chose the start of the year.', 'The day of the transaction decides.'], ['The sale is recorded only when the money has arrived', 'Moved to a cash basis.', 'The sale took place earlier.'], ['The sale is recorded in dollars in the balance sheet', 'Left the currency as it was.', 'The accounts are in rupees.']),
  scene('Which pair of figures would tell an auditor most about whether a cinema has recorded all its ticket sales?', 'Seats sold according to the booking system, and ticket income', 'The booking system counts seats and is kept apart from the cash. Differences point to missing income.', ['Income from tickets this month, and in the month before', 'Compared the ledger with itself.', 'If money is always kept back, both months look alike.'], ['Income from tickets, and the wages of the ticket sellers', 'Chose a weak link.', 'Wages hardly change with the number of guests.'], ['Seats in the hall, and the rent paid for the building', 'Chose two figures without a link to sales.', 'Neither shows how many tickets were sold.']),
  scene('Goods sold on 28 March for ₹ 9 lakh came back on 6 April as faulty. The credit note is dated April, and the sale stands in the books of March. What does the auditor say?', 'The sale of March has to be taken back', 'The goods were faulty when they were sold. The return in April only shows what was already so on 31 March, and AS 4 asks for a correction.', ['The return belongs to April, as the credit note does', 'Went by the date of the paper.', 'The fault was there in March.'], ['The sale stays, and the loss is shown as a repair', 'Changed the name of the matter.', 'The customer owes nothing for goods that went back.'], ['The sale stays, as goods may come back at any time', 'Shrugged at a known return.', 'This return is known before the accounts are approved.']),
  scene('Goods with a list price of ₹ 10 lakh were sold to a dealer with a trade discount of 15%. The client recorded sales of ₹ 10 lakh and a discount of ₹ 1.50 lakh as an expense. What is right?', 'Sales of ₹ 8.50 lakh, and no expense for the discount', 'A trade discount is taken off before the invoice is made. Only the price that was agreed is revenue.', ['Sales of ₹ 10 lakh, and an expense of ₹ 1.50 lakh', 'Left the entry of the client as it was.', 'It makes sales and expenses both too high.'], ['Sales of ₹ 11.50 lakh, and an expense of ₹ 1.50 lakh', 'Added the discount to the price.', 'The dealer pays less than the list price, not more.'], ['Sales of ₹ 8.50 lakh, and an expense of ₹ 1.50 lakh', 'Took the discount off twice.', 'It has already lowered the sales.']),
  scene('Revenue from operations includes ₹ 36 lakh of GST that was charged to customers. The expenses include the payment of this GST to the state. The profit is right. What does the auditor object to?', 'Revenue and expenses are both too high by ₹ 36 lakh', 'The company collects GST for the state. The amount is a liability until it is paid, and no revenue.', ['Nothing, as the profit of the year is right', 'Looked at the profit only.', 'Readers judge the size of a business by its revenue.'], ['Revenue is too low, as GST belongs to the price', 'Turned the error round.', 'The part for the state is not earned by the company.'], ['The payment of GST has to be shown as an asset', 'Moved the payment to the wrong side.', 'It settles a debt to the state.']),
  scene('A company holds shares in a mill. On 12 May 2026 the members of the mill declared a dividend for the year to 31 March 2026. The company recorded its share of ₹ 7 lakh as income of March. What is right under AS 9?', 'It is income of the year 2026-27', 'A dividend is income once the right to receive it exists. This right arose when the members declared it in May.', ['It is income of 2025-26, as the mill earned it then', 'Went by the profit of the mill.', 'Before May the company had no claim.'], ['It is income of the year in which the shares were bought', 'Went by the purchase.', 'The date of purchase gives no claim to this dividend.'], ['It is no income at all, but a part of the cost of the shares', 'Took it for a return of the price.', 'This holds only for profits from before the purchase.']),
];
const sales = sceneTemplate({ id: 'U14.revenue-cases', conceptId: 'c2', difficulty: 'medium', scenes: SALES, hints: ['What would someone at this client want the figures to show?'] });

// ---------------------------------------------------------------- c3

const when = classifyTemplate({
  id: 'U14.sale-of-this-year-or-not',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    now: { label: 'Record revenue in the year to 31 March', means: 'Under AS 9 a sale is recorded when the significant risks and rewards have passed to the buyer, and a service when it is performed.' },
    stock: { label: 'No revenue yet: the goods stay in the seller’s stock', means: 'Goods stay in the stock of the seller as long as the seller keeps the significant risks and rewards.' },
    owed: { label: 'No revenue yet: show the money as a liability', means: 'Money received before the goods or the service are given is owed to the customer until then.' },
    none: { label: 'No entry at all by 31 March', means: 'No entry is made if by 31 March no right has arisen and no goods or money have moved.' },
  },
  ask: 'How should this stand in the accounts of the year to 31 March under AS 9?',
  hints: ['By 31 March: has the risk in the goods passed, or has the service been given? Has money come in?'],
  items: [
    item('Goods were handed over to a customer on 29 March. The invoice was written on 3 April.', 'now', 'stock', 'The delivery decides, not the date of the invoice.'),
    item('Goods were invoiced on 30 March. They left the seller’s store on 5 April, as the seller had no truck free.', 'stock', 'now', 'The seller still had the goods and the risk on 31 March.'),
    item('Goods were sent to an agent on consignment. The agent had sold none by 31 March.', 'stock', 'now', 'An agent holds goods of the sender. A sale needs an outside buyer.'),
    item('An agent sold consigned goods on 27 March and reported it on 6 April.', 'now', 'stock', 'The sale to the outside buyer took place in March.'),
    item('Goods were sent on approval on 20 March. By 31 March the customer had not answered, and the time to answer was still running.', 'stock', 'now', 'The customer has accepted nothing yet.'),
    item('Goods sent on approval were accepted by the customer in writing on 26 March.', 'now', 'stock', 'With the acceptance the sale is complete.'),
    item('An advance was received on 15 March for goods that will be made in May.', 'owed', 'now', 'Money alone makes no sale.'),
    item('A magazine received a yearly subscription on 31 March. The first issue appears in April.', 'owed', 'now', 'The issues have not been delivered yet.'),
    item('A trainer was paid on 25 March for a course that takes place in June.', 'owed', 'now', 'The service has not been given yet.'),
    item('A one-off repair was finished on 30 March. The customer pays in May.', 'now', 'none', 'The service was performed in March.'),
    item('Interest for January to March on a loan given is received on 10 April.', 'now', 'none', 'Interest is earned with time.'),
    item('Another company, whose shares are held, declared a dividend on 25 April.', 'none', 'now', 'The right to a dividend arises when it is declared.'),
    item('A customer ordered goods on 30 March. They will be bought, delivered and paid in May.', 'none', 'now', 'An order alone is no sale.'),
  ],
});

const RECORDED = 'Revenue in the draft accounts';
const EARLY = ['Invoiced on 31 March, handed over to the customer on 4 April', 'Sent on approval in March, accepted by the customer in April', 'Advance for a delivery in May, entered as a sale'] as const;
const LATE = ['Handed over to the customer on 30 March, invoiced and entered in April', 'Sold by an agent on 28 March, entered in April'] as const;
const TAX = 'GST on sales of March, entered as revenue';
const revenueRight = figureTemplate({
  id: 'U14.revenue-put-right',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [e, l] = [rng.pick(EARLY), rng.pick(LATE)];
    const [r, a, b, t] = [rng.int(60, 140) * 50 * K, rng.int(20, 95) * K, rng.int(20, 95) * K, rng.int(10, 60) * K];
    if (new Set([a, b, t]).size < 3 || a - b === t || b - a === t || Math.abs(a - b) < 5 * K || a + t === b) return null;
    const answer = r - a + b - t;
    const errors = [
      err(r - a - t, `Left out “${l}”.`, 'What was sold by 31 March belongs to the year, whenever it was entered.', true),
      ...rng.shuffle([err(r - a + b, 'Left the GST in the revenue.', 'GST is collected for the government.'), err(r + b - t, `Left “${e}” in the revenue.`, 'By 31 March this was no sale.'), err(r + a - b - t, 'Exchanged the two years.', 'Sales of April are taken out, and sales of March are put in.')]).slice(0, 2),
    ];
    if (new Set([answer, ...errors.map((x) => Number(x.value))]).size < 4) return null;
    return {
      text: `The auditor of ${rng.pick(COMPANIES)} Ltd. finds three errors in the revenue of the year ended 31 March 2026. Which revenue is right under AS 9?`,
      tables: [money([[RECORDED, r], ...rng.shuffle([[e, a], [l, b], [TAX, t]] as [string, number][])], ['Point', '₹'])],
      conventions: ['The amounts of the sales are without GST. Risk passes to the customer when the goods are handed over.'],
      hints: ['Which amount is too early, which is too late, and which is no revenue at all?'],
      working: [
        { title: 'Too early', text: `Take off ${rupees(a)}.` },
        { title: 'Too late', text: `Add ${rupees(b)}.` },
        { title: 'GST', text: `Take off ${rupees(t)}.` },
        { title: 'Revenue', text: `${rupees(r)} − ${rupees(a)} + ${rupees(b)} − ${rupees(t)} = ${rupees(answer)}.` },
      ],
      explanation: `The right revenue is ${rupees(answer)}.`,
      answer,
      errors,
    };
  },
  check: (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => {
    const v = val(q, r[0] as string);
    return s + (r[0] === RECORDED || LATE.some((x) => x === r[0]) ? v : -v);
  }, 0),
});

export const incomeTemplates = asTwoMarks(meanings, whichClaim, direction, revenueTrue, revenueTf, revenueStatements, sales, when, revenueRight);
