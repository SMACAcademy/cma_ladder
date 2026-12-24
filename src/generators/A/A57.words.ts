/** A57 word templates: the agreement, interest, entries in the buyer's books, the methods compared, the seller's books, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A57.shared';

const AGREEMENT_FACTS: Fact[] = [
  fact('Under hire purchase the buyer gets the goods at once and becomes the owner with the last payment.', 'Under hire purchase the buyer gets the goods and becomes their owner on the day of delivery.', 'Until all is paid, the seller keeps the ownership as security.'),
  fact('Hire purchase price is the cash price plus the total interest.', 'Hire purchase price is the cash price less the down payment.', 'The buyer pays for the goods and also for the time taken to pay.'),
  fact('A hire purchase buyer who gives up the goods is freed from later instalments.', 'A hire purchase buyer who gives up the goods gets back the instalments already paid.', 'The payments made so far count as hire for the use of the goods.'),
  fact('Before the last instalment, a hire purchase buyer may not sell or pledge the goods.', 'Before the last instalment, a hire purchase buyer may sell the goods but not pledge them.', 'No one can sell or pledge what belongs to somebody else.'),
  fact('If a hire purchase buyer stops paying, the seller can take the goods back.', 'If a hire purchase buyer stops paying, the seller can only sue for the price.', 'The goods still belong to the seller. That is the main safeguard of this kind of sale.'),
  fact('The down payment contains no interest.', 'The down payment contains interest for the first year.', 'It is made on delivery, when no time has passed.'),
  fact('AS 19 counts a hire purchase agreement as a kind of lease.', 'AS 19 leaves hire purchase agreements out of its meaning of a lease.', 'Its definition covers the hire of an asset that the hirer can come to own on agreed terms.'),
];
const agreementFacts = factTemplate({ id: 'A57.true-the-agreement', conceptId: 'c1', difficulty: 'easy', about: 'hire purchase', facts: AGREEMENT_FACTS, hints: ['Who has the goods, and who owns them?'] });

const termMatch = matchTemplate({
  id: 'A57.match-term-and-meaning',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term of hire purchase with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Cash price', 'What the goods cost if they are paid for at once'],
    ['Hire purchase price', 'All that the buyer pays under the agreement'],
    ['Down payment', 'The sum paid on delivery'],
    ['Repossession', 'Taking the goods back when the buyer does not pay'],
    ['Interest Suspense Account', 'Holds interest of later years until it falls due'],
    ['Asset accrual method', 'Records the asset bit by bit, as its cash price is paid'],
    ['Credit purchase method', 'Records the whole cash price of the asset on delivery'],
    ['Hirer', 'The buyer, who has the goods but does not own them yet'],
  ],
  hints: ['Two of the terms are ways of recording the asset. How do they differ?'],
});

type Entry = 'asset' | 'interest' | 'pay' | 'wear';
const entries = classifyTemplate<Entry>({
  id: 'A57.entry-in-the-buyers-books',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    asset: { label: 'Debit the asset, credit the seller', chosen: 'Chose to debit the asset and credit the seller.', means: 'This entry records the goods and the debt at cash price, once, on delivery.' },
    interest: { label: 'Debit Interest, credit the seller', chosen: 'Chose to debit Interest and credit the seller.', means: 'This entry records what a period of credit has cost.' },
    pay: { label: 'Debit the seller, credit Bank', chosen: 'Chose to debit the seller and credit Bank.', means: 'This entry is for money that leaves the bank.' },
    wear: { label: 'Debit Depreciation, credit the asset', chosen: 'Chose to debit Depreciation and credit the asset.', means: 'This entry spreads the cost of the asset over its life.' },
  },
  ask: 'The buyer uses the credit purchase method, with interest recorded as it falls due. What is the entry?',
  hints: ['Has money moved? Has time passed? Have goods come in?'],
  items: [
    item('A machine is delivered under a hire purchase agreement.', 'asset', 'pay', 'The buyer now uses the machine and owes its cash price.'),
    item('On signing a hire purchase agreement, a van comes into use. No money has been paid yet.', 'asset', 'interest', 'The van is recorded at cash price, though the ownership passes later.'),
    item('The first day brings a cheque to the seller, as agreed, when the machine is handed over.', 'pay', 'asset', 'The down payment reduces what is owed to the seller.'),
    item('The first yearly instalment is paid. The interest for the year has already been recorded.', 'pay', 'interest', 'The whole instalment reduces the seller’s account, as the interest was credited to it before.'),
    item('The last instalment is paid, and the machine now belongs to the buyer.', 'pay', 'asset', 'The machine was recorded on delivery. The last payment only clears the debt.'),
    item('A year has passed since delivery. A charge is due to the seller for the credit given.', 'interest', 'pay', 'The cost of credit is an expense, and it adds to the debt.'),
    item('At the end of the second year the cash price still owed has cost the buyer another year of credit.', 'interest', 'asset', 'The charge for time is an expense and not a part of the cost of the asset.'),
    item('The machine has worked for a year, and a part of its life is used up.', 'wear', 'interest', 'The wear is an expense of the year, however the machine was paid for.'),
    item('A machine half paid for is a year older at the end of the accounting year.', 'wear', 'pay', 'Depreciation does not wait until the machine is paid for.'),
    item('The buyer pays an instalment one week early, on a day after the year’s interest was recorded.', 'pay', 'interest', 'Money leaves the bank and the debt falls.'),
  ],
});

const INTEREST_FACTS: Fact[] = [
  fact('Interest in an instalment is worked on the cash price owed since the last payment.', 'Interest in an instalment is worked on the hire purchase price owed since the last payment.', 'The hire purchase price already includes interest, and interest is not charged on it again.'),
  fact('With equal instalments and one rate, each instalment pays off more cash price than the one before.', 'With equal instalments and one rate, each instalment pays off the same cash price.', 'Interest falls as the debt falls, so more of the same sum is left for the cash price.'),
  fact('A larger down payment lowers the total interest if the rate and the time to pay stay the same.', 'A larger down payment raises the total interest if the rate and the time to pay stay the same.', 'Less of the cash price is owed from the first day.'),
  fact('If equal parts of the cash price are paid each year, the instalments fall from year to year.', 'If equal parts of the cash price are paid each year, the instalments are equal too.', 'Each instalment is one part plus interest, and the interest gets smaller.'),
  fact('To work back from an instalment to the cash price, start with the last instalment.', 'To work back from an instalment to the cash price, start with the first instalment.', 'Only for the last one is the debt behind it known: it brings the balance to nil.'),
  fact('Without a rate, total interest can be shared in the ratio of the hire purchase price outstanding.', 'Without a rate, total interest can be shared in the ratio of the down payment and the instalments.', 'The share of a year should follow what was still to be paid in that year. The down payment bears no interest.'),
  fact('An instalment smaller than the year’s interest leaves the buyer owing more than before.', 'An instalment smaller than the year’s interest still pays off a part of the cash price.', 'The interest that is not paid is added to the debt.'),
];
const interestFacts = factTemplate({ id: 'A57.true-interest', conceptId: 'c2', difficulty: 'medium', about: 'interest in hire purchase instalments', facts: INTEREST_FACTS, hints: ['Interest follows what is owed.'] });

const METHOD_FACTS: Fact[] = [
  fact('The credit purchase method shows the whole cash price of the asset from the first day.', 'The credit purchase method shows the asset only when the last instalment is paid.', 'It treats the deal as a purchase on credit, with a debt for what is unpaid.'),
  fact('Under the asset accrual method the Asset Account grows with each instalment.', 'Under the asset accrual method the Asset Account is complete on delivery.', 'The cash price in each payment is added as it is paid.'),
  fact('Interest charged to Profit and Loss is the same under the credit purchase and the asset accrual methods.', 'Interest charged to Profit and Loss is higher under the asset accrual method than under the credit purchase method.', 'The method changes how the asset is recorded. It does not change what the credit costs.'),
  fact('The asset accrual method does not show the cash price of later instalments as a debt.', 'The asset accrual method shows the cash price of all later instalments as a debt.', 'It records asset and payment together, so the unpaid part is on neither side of the Balance Sheet.'),
  fact('Under the interest suspense method the seller is credited with the hire purchase price on delivery.', 'Under the interest suspense method the seller is credited with the down payment on delivery.', 'The asset is debited with the cash price and Interest Suspense with the total interest.'),
  fact('In the Balance Sheet, the balance of Interest Suspense is deducted from the debt to the seller.', 'In the Balance Sheet, the balance of Interest Suspense is added to the value of the asset.', 'It is interest for later years. It is not owed yet, and it is not part of the cost of the asset.'),
  fact('For a finance lease under AS 19, asset and debt are both recorded at the start, as in the credit purchase method.', 'For a finance lease under AS 19, the asset is recorded as it is paid for, as in the asset accrual method.', 'AS 19 looks at substance. The buyer has the use of the whole asset and owes the whole price.'),
];
const methodStatements = statementsTemplate({ id: 'A57.statements-on-the-methods', conceptId: 'c6', difficulty: 'medium', about: 'the ways of recording an asset bought on hire purchase', facts: METHOD_FACTS, hints: ['What stands in the Balance Sheet on the day of delivery under each method?'] });

const SELLER_FACTS: Fact[] = [
  fact('A seller that treats hire purchase as a credit sale records the sale at cash price.', 'A seller that treats hire purchase as a credit sale records the sale at the down payment.', 'The goods have gone to the buyer, who owes the whole price. Interest is earned later.'),
  fact('Interest in later instalments is not income of the year of sale.', 'Interest in later instalments is income of the year of sale.', 'Interest is earned as time passes.'),
  fact('The buyer’s depreciation is not entered in the seller’s books.', 'The buyer’s depreciation is entered in the seller’s books until the last instalment.', 'The seller has recorded a sale and now holds a debt, not a machine in use.'),
  fact('At the end of the year, interest earned since the last instalment is recorded by the seller although it is not yet due.', 'At the end of the year, interest earned since the last instalment is left out by the seller because it is not yet due.', 'Income is recorded when it is earned. The date of the instalment decides only when it is paid.'),
  fact('An instalment received is credited in full to the buyer’s account when interest has been debited to it.', 'An instalment received is credited to the buyer’s account without its interest when interest has been debited to it.', 'The account was debited with the interest first, so the whole receipt reduces the balance.'),
  fact('The seller’s asset for later instalments is the cash price still owed.', 'The seller’s asset for later instalments is the total of those instalments.', 'The interest in them has still to be earned.'),
];
const sellerFacts = factTemplate({ id: 'A57.true-the-sellers-books', conceptId: 'c7', difficulty: 'medium', about: 'the books of a seller on hire purchase', facts: SELLER_FACTS, hints: ['What has been earned on the day of the sale, and what only with time?'] });

const BACK_FACTS: Fact[] = [
  fact('The cash price can be found from the down payment, the instalments and the rate of interest.', 'The cash price cannot be found unless the seller states it.', 'Taking the interest out of each instalment, from the last to the first, leaves the cash price.'),
  fact('A balance with 10% interest added is divided by 1.10 to find the balance alone.', 'A balance with 10% interest added is multiplied by 0.90 to find the balance alone.', 'The sum is 110% of the balance.'),
  fact('The present value of an annuity gives the cash price only when the instalments are equal.', 'The present value of an annuity gives the cash price whatever the instalments are.', 'One factor can serve for all the instalments only if they are the same.'),
  fact('If 20% of the cash price is paid on delivery, the instalments pay off the other 80% and the interest.', 'If 20% of the cash price is paid on delivery, the instalments pay off the whole cash price and the interest.', 'The deposit is part of the cash price, so only the rest is left to pay.'),
  fact('Cash price and total interest together make the hire purchase price.', 'Down payment and total interest together make the hire purchase price.', 'Everything the buyer pays is either for the goods or for the credit.'),
];
const backTf = tfTemplate({ id: 'A57.tf-cash-price', conceptId: 'c3', difficulty: 'easy', facts: BACK_FACTS, hints: ['Try it with a debt of ₹ 100.'] });

const SCENES: Scene[] = [
  {
    stem: 'A buyer pays for a machine over three years on hire purchase. The machine will last ten years. The book-keeper debits the machine with the hire purchase price, depreciates it over ten years, and records no interest. What is the effect on the profit of the first year?',
    correct: 'Too high, as interest is spread over ten years and not three',
    wrong: [
      err('Too low, as depreciation is worked on a larger cost', 'Saw one half of the error.', 'Depreciation is a little higher, but a whole year of interest is missing.', true),
      err('None, as the interest is charged through depreciation', 'Overlooked the years to which the interest belongs.', 'The interest arises in three years. Depreciation would spread it over ten.'),
      err('Too high, as the down payment has not been charged', 'Took the down payment for an expense.', 'It is part of the cost of the machine.'),
    ],
    why: 'Interest belongs to the three years of the debt, most of it to the first. As depreciation, only a tenth of it reaches the first year.',
  },
  {
    stem: 'A small company treats each hire purchase instalment as hire of the machine and charges it to Profit and Loss. No asset is recorded. The machine will last much longer than the agreement. What is wrong with its Balance Sheet?',
    correct: 'An asset in use and the debt for it are both missing',
    wrong: [
      err('Nothing, as the machine is owned by the seller', 'Followed ownership in place of substance.', 'The company uses the machine for its life and must pay the price. AS 19 looks at that.', true),
      err('Only the debt is missing, as the machine is not owned', 'Thought that an asset has to be owned to be recorded.', 'In a finance lease the asset is recorded along with the debt.'),
      err('Only the asset is missing, as the debt is not yet due', 'Left out a debt because it is payable later.', 'The price of the machine is owed from the day of delivery.'),
    ],
    why: 'In substance the company has bought a machine and borrowed the price. AS 19 asks for both to be recorded.',
  },
  {
    stem: 'Two buyers take like machines at the same cash price, down payment and rate of interest, and both clear the debt in three years. The first pays larger sums early. The second pays larger sums late. Who pays more interest?',
    correct: 'The second, as more of the price is owed for longer',
    wrong: [
      err('The first, as larger instalments contain more interest', 'Tied the interest to the size of the instalment.', 'Interest depends on what is owed, not on what is paid.', true),
      err('Neither, as the cash price and the rate are the same', 'Left out the time for which the money is owed.', 'The balances differ from the end of the first year.'),
      err('The first, as interest is highest in the early years', 'Looked at when the interest falls and not at how much there is.', 'Paying early makes the later balances smaller.'),
    ],
    why: 'The first year’s interest is the same for both. After that, the buyer who has paid less owes more and pays more interest.',
  },
  {
    stem: 'A seller receives four equal instalments. The accountant takes a quarter of the total interest as income each year. How does this differ from interest worked on the balance owed?',
    correct: 'Too little income is shown in the first year, and too much in the last',
    wrong: [
      err('Too much income is shown in the first year, and too little in the last', 'Turned the pattern of interest round.', 'The balance owed is largest at the start, so most interest is earned then.', true),
      err('Income is right in each year, as the instalments are equal', 'Took equal instalments as equal interest.', 'The interest in them falls as the debt falls.'),
      err('Total income over the four years is too small', 'Mixed up the total with its spread.', 'The total is the same. Only the years differ.'),
    ],
    why: 'On the balance owed, interest starts high and falls each year. An equal share is below it at first and above it at the end.',
  },
  {
    stem: 'An instalment is due on 31 March, the last day of the buyer’s accounting year, but it is paid on 5 April. How should the buyer deal with it on 31 March?',
    correct: 'Charge the year’s interest, and leave it in the debt to the seller',
    wrong: [
      err('Charge no interest until the instalment has been paid', 'Recorded the expense on payment.', 'The credit of the year has been used, whether it is paid for or not.', true),
      err('Charge the whole instalment and show it as owed', 'Took the instalment as an expense.', 'Only the interest in it is an expense. The rest pays for the machine.'),
      err('Charge the year’s interest, and add it to the machine', 'Added a cost of borrowing to the asset.', 'The machine is in use, and interest on its price is an expense.'),
    ],
    why: 'Interest accrues with time. The seller’s account then shows the interest and the cash price in the instalment as owed.',
  },
  {
    stem: 'A buyer under the interest suspense method forgets to move the first year’s interest out of the Interest Suspense Account. What are the effects at the end of the year?',
    correct: 'Profit is too high, and the net debt to the seller is too low',
    wrong: [
      err('Profit is too high, and the net debt to the seller is too high', 'Got the effect on the debt wrong.', 'The suspense balance is deducted from the debt, and it is too large.', true),
      err('Profit is too low, and the net debt to the seller is too low', 'Got the effect on profit wrong.', 'An expense has been left out.'),
      err('Profit is right, and only the asset is too high', 'Thought that interest is part of the asset.', 'The asset stands at cash price under this method.'),
    ],
    why: 'The expense is missing from Profit and Loss. The account that is deducted from the debt still holds interest that has fallen due.',
  },
  {
    stem: 'Two companies take like machines on the same hire purchase terms. One uses the credit purchase method, the other the asset accrual method. Both work depreciation on the full cash price. How do their accounts differ after a year?',
    correct: 'Profits agree, but the first shows a larger asset and a larger debt',
    wrong: [
      err('The first shows less profit, as it records the whole asset', 'Expected a larger asset to cost more in the year.', 'Interest and depreciation are the same for both.', true),
      err('The second shows less debt, and so more net assets', 'Looked at one side of the Balance Sheet.', 'Its asset is smaller by the same sum as its debt.'),
      err('The accounts agree, as the terms are the same', 'Overlooked what each method records.', 'The second leaves the unpaid cash price out on both sides.'),
    ],
    why: 'The unpaid cash price is an asset and a debt in the first company and appears nowhere in the second. Interest and depreciation do not differ.',
  },
  {
    stem: 'Halfway through a hire purchase agreement, the buyer offers the machine to a bank as security for a loan. The bank asks for proof of ownership. What is the position?',
    correct: 'The machine belongs to the seller, so the buyer cannot pledge it',
    wrong: [
      err('The buyer owns the half that has been paid for', 'Thought that ownership passes bit by bit.', 'It passes in one step, with the last payment.', true),
      err('The buyer owns the machine, as it stands in the buyer’s books', 'Took a book entry as proof of ownership.', 'The books show the substance of the deal. The law still leaves ownership with the seller.'),
      err('The buyer owns the machine if no instalment is overdue', 'Tied ownership to paying on time.', 'Paying on time gives the right to keep and use it, not to own it yet.'),
    ],
    why: 'The buyer may record the machine as an asset, but ownership passes only with the last instalment.',
  },
];
const scenes = sceneTemplate({ id: 'A57.judge-the-case', conceptId: 'c5', difficulty: 'complex', scenes: SCENES, hints: ['Ask three things: what is owned, what is owed, and which year bears the interest.'] });

export const wordTemplates: Template[] = [agreementFacts, termMatch, entries, interestFacts, methodStatements, sellerFacts, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(backTf)];
