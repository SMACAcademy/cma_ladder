/** A74 word templates: the form, current and non-current, heads of liabilities and assets, share capital, the disclosures of 2021, and contingencies. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A73.shared';

// ---------------------------------------------------------------- c1: the form

const FORM: Fact[] = [
  fact('Equity and liabilities stand in the first part of the form, and assets in the second.', 'Assets stand in the first part of the form, and equity and liabilities in the second.', 'In Division I, part I is headed Equity and Liabilities.'),
  fact('Within assets, non-current assets come before current assets.', 'Within assets, current assets come before non-current assets.', 'The form runs from what stays longest to what turns into cash soonest.'),
  fact('Share application money pending allotment has a line of its own below shareholders’ funds.', 'Share application money pending allotment is a part of share capital.', 'The applicants are not members until shares are allotted.'),
  fact('Trade payables are split between micro and small enterprises and all others on the face of the Balance Sheet.', 'Trade payables are split between Indian and foreign suppliers on the face of the Balance Sheet.', 'The split shows whether the company owes money to the suppliers that a special Act protects.'),
  fact('Money received against share warrants is a part of shareholders’ funds.', 'Money received against share warrants is a current liability.', 'The form places it as the third item, after share capital and reserves and surplus.'),
  fact('Deferred tax liabilities are shown under non-current liabilities.', 'Deferred tax liabilities are shown under current liabilities, beside the provision for tax.', 'The form gives them a line between long-term borrowings and other long-term liabilities.'),
  fact('Capital work-in-progress is shown apart from property, plant and equipment in use.', 'Capital work-in-progress is included in inventories, beside work-in-progress.', 'It is an asset under construction for the company’s own use, and not stock.'),
  fact('A company may add a line where that helps readers to understand its position.', 'A company may not add any line to the prescribed form.', 'The Schedule sets the least that has to be shown on the face and in the notes.'),
  fact('Contingent liabilities are given in the notes and are not added into the total of the Balance Sheet.', 'Contingent liabilities are the last line inside the total of current liabilities.', 'They may never have to be paid, so they are only disclosed.'),
  fact('Preference shares are shown under share capital in Division I.', 'Preference shares are shown under long-term borrowings in Division I.', 'Each class of shares has its own details in the note on share capital, preference shares among them.'),
];
const form = twoMarks(factTemplate({ id: 'A74.true-the-form-of-the-balance-sheet', conceptId: 'c1', difficulty: 'easy', about: 'the Balance Sheet under Division I of Schedule III', facts: FORM, hints: ['Run through the form: shareholders’ funds, non-current liabilities, current liabilities, non-current assets, current assets.'] }));

const headMatch = twoMarks(
  matchTemplate({
    id: 'A74.match-head-and-item',
    conceptId: 'c1',
    difficulty: 'easy',
    intro: 'Match each head of the Balance Sheet under Division I with an item that it holds.',
    heads: ['Head', 'Item'],
    pairs: [
      ['Reserves and surplus', 'Capital Redemption Reserve'],
      ['Long-term borrowings', 'Debentures to be redeemed after four years'],
      ['Short-term borrowings', 'Bank overdraft'],
      ['Other current liabilities', 'Unclaimed dividend'],
      ['Short-term provisions', 'Tax of the year less advance tax'],
      ['Long-term loans and advances', 'Advance to the maker of a new boiler'],
      ['Other non-current assets', 'Security deposit with a water board'],
      ['Other current assets', 'Interest accrued on bonds held'],
      ['Intangible assets', 'Patent bought two years ago'],
      ['Non-current investments', 'Shares held to control another company'],
    ],
    hints: ['Settle the pair you are sure of first.'],
  }),
);

// ---------------------------------------------------------------- c2: current or not

type Four = 'ca' | 'nca' | 'cl' | 'ncl';
const FOUR = {
  ca: { label: 'Current asset', means: 'A current asset is realised or used up within the operating cycle or twelve months, is held for trading, or is free cash.' },
  nca: { label: 'Non-current asset', means: 'A non-current asset stays beyond the operating cycle and twelve months.' },
  cl: { label: 'Current liability', means: 'A current liability is due within the operating cycle or twelve months, or cannot be put off for twelve months.' },
  ncl: { label: 'Non-current liability', means: 'A non-current liability can be put off for at least twelve months after the reporting date.' },
} as const;
const FOUR_ITEMS: Item<Four>[] = [
  item('A piano maker keeps wood to dry for 20 months before use. Its operating cycle is 30 months.', 'ca', 'nca', 'The wood will be used within the operating cycle, though that takes more than twelve months.'),
  item('A steel dealer with a cycle of four months has agreed to wait 15 months for a customer’s payment.', 'nca', 'ca', 'The receipt lies beyond the operating cycle and beyond twelve months.'),
  item('A cement dealer has a cycle of four months. One customer will pay after nine months.', 'ca', 'nca', 'The money comes after the cycle but within twelve months, and either test is enough.'),
  item('A company has used a cash credit account for nine years. The bank can ask for the money at any time.', 'cl', 'ncl', 'The company has no right to put off repayment. How long the account has run does not matter.'),
  item('A bank deposit is pledged to the bank for a loan that runs for the next four years.', 'nca', 'ca', 'The money cannot be used for more than twelve months, so it is not free cash.'),
  item('Debentures issued nine years ago will be redeemed in five months.', 'cl', 'ncl', 'They are due within twelve months. The original term of ten years no longer matters.'),
  item('A ship builder with a cycle of two years owes a supplier of plates, payable after 16 months.', 'cl', 'ncl', 'The payable is settled within the operating cycle of the business.'),
  item('A company pays an advance for a boiler that arrives next month.', 'nca', 'ca', 'The advance becomes a boiler and not cash, so it is treated as non-current.'),
  item('A company has bought shares of a listed company to sell them within a few weeks.', 'ca', 'nca', 'They are held for trading.'),
  item('A company will pay gratuity to staff who are expected to retire six to ten years from now.', 'ncl', 'cl', 'The payments fall due long after twelve months.'),
  item('A company broke a main condition of a five-year loan in February. In April, before the accounts were approved, the bank called the loan back.', 'cl', 'ncl', 'Because of the breach the bank could demand the money on 31 March, and it has done so.'),
  item('A landlord company holds deposits of tenants whose leases run for five more years.', 'ncl', 'cl', 'The deposits are repaid only when the leases end.'),
  item('A shirt maker has shirts that may take 14 months to sell. Its cycle is ten months.', 'ca', 'nca', 'Finished goods are held for the purpose of being traded, so slow sale does not make them non-current.'),
  item('A company holds public deposits that are repayable after 30 months.', 'ncl', 'cl', 'It can put off the repayment for more than twelve months.'),
];
const fourWay = twoMarks(classifyTemplate({ id: 'A74.current-or-non-current', conceptId: 'c2', difficulty: 'easy', cats: FOUR, items: FOUR_ITEMS, ask: 'How is this classified in the Balance Sheet on 31 March?', hints: ['Is it owned or owed? Then compare the time with the operating cycle and with twelve months.'] }));

const CYCLE: Scene[] = [
  {
    stem: 'A company makes wine that matures for two years, and also bottles spring water, which it sells within a month. How does it decide which stocks are current?',
    correct: 'It applies the operating cycle of each business to the stocks of that business',
    wrong: [
      err('It applies the longer cycle to all its stocks', 'Stretched the wine cycle over the water.', 'The two businesses have different cycles, and each is judged by its own.', true),
      err('It applies twelve months to all its stocks', 'Forgot the operating cycle.', 'Twelve months is used where the cycle cannot be identified, or as a second test.'),
      err('It takes the average of the two cycles', 'Made up a cycle that no business has.', 'An average fits neither the wine nor the water.'),
    ],
    why: 'A company with several lines of business classifies the assets and liabilities of each by that line’s operating cycle.',
  },
  {
    stem: 'A new company cannot yet say how long its operating cycle is. What does it use?',
    correct: 'Twelve months',
    wrong: [
      err('The credit period that it allows', 'Took one part of the cycle for the whole.', 'The cycle runs from buying materials to collecting cash.', true),
      err('Six months', 'Guessed a shorter period.', 'The rule names twelve months where the cycle cannot be identified.'),
      err('The cycle of its largest competitor', 'Borrowed another company’s cycle.', 'The cycle has to be the company’s own.'),
    ],
    why: 'Where the normal operating cycle cannot be identified, it is taken to be twelve months.',
  },
  {
    stem: 'On 31 March a company owes a five-year loan. In January it broke a main condition, so the bank may demand the money at once. In April, before the accounts are approved, the bank agrees not to do so. Where does the loan go under Division I, apart from the instalments of the next year?',
    correct: 'Non-current, as the bank agreed before the accounts were approved',
    wrong: [
      err('Current, as the bank could demand the money on 31 March', 'Looked only at the position on 31 March.', 'In Division I a lender’s agreement given before the accounts are approved keeps the loan non-current.', true),
      err('Current, as every loan with a broken condition is current', 'Applied a rule without exceptions.', 'If the lender agrees in time not to demand payment, the loan stays non-current.'),
      err('Contingent liability, as the bank may still change its mind', 'Took a debt for a contingency.', 'The loan is owed. Only its due date was in question.'),
    ],
    why: 'For companies on the Accounting Standards, a loan is not made current by a breach if the lender agrees, after the reporting date and before approval, not to demand payment.',
  },
  {
    stem: 'A builder of bridges buys materials, works on a bridge for about 14 months, and collects the money two months later. How long is its operating cycle?',
    correct: 'About 16 months, from buying materials to collecting cash',
    wrong: [
      err('About 14 months, from buying materials to finishing the work', 'Stopped when the work was finished.', 'The cycle ends when the asset has become cash.', true),
      err('12 months, as a cycle cannot be longer than a year', 'Put a ceiling on the cycle.', 'A normal operating cycle can be longer than twelve months.'),
      err('About 2 months, from finishing the work to collecting cash', 'Took the credit period for the cycle.', 'The time of the work itself is a part of the cycle.'),
    ],
    why: 'The operating cycle is the time between acquiring assets for processing and realising them in cash.',
  },
  {
    stem: 'A company has two receivables: ₹ 5 lakh from a dealer due in 14 months, and ₹ 5 lakh lent to a transporter, repayable in 14 months. Its operating cycle is 15 months. Which of them is current?',
    correct: 'The dealer’s dues only',
    wrong: [
      err('Both, as each comes in within the operating cycle', 'Applied the cycle to a loan.', 'A loan is not part of the operating cycle. It is judged by twelve months.', true),
      err('Neither, as each comes in after twelve months', 'Forgot that the cycle is longer than a year.', 'Trade receivables realised within the operating cycle are current.'),
      err('The loan to the transporter only', 'Turned the two tests round.', 'The operating cycle covers trade receivables and not loans.'),
    ],
    why: 'Trade receivables belong to the operating cycle of 15 months. The loan does not, and it runs beyond twelve months.',
  },
  {
    stem: 'A company’s bank overdraft has been renewed every year for eight years, and the bank says that it expects to renew it again. The overdraft is repayable on demand. How is it classified?',
    correct: 'Current, as the company cannot refuse to pay when asked',
    wrong: [
      err('Non-current, as it has in fact been used for years', 'Judged by history in place of rights.', 'What counts is the company’s right to put off payment, and it has none.', true),
      err('Non-current, as the bank has said it will renew', 'Relied on an expectation.', 'An expectation gives no unconditional right to defer payment.'),
      err('Half current and half non-current', 'Split a loan that has one due date.', 'All of it can be called at any time.'),
    ],
    why: 'A liability is current unless the company has an unconditional right to put off settlement for at least twelve months.',
  },
  {
    stem: 'Convertible debentures will be redeemed in cash after three years, but the holders may ask for shares in exchange at any time from now. Does this right make them a current liability under Division I?',
    correct: 'No, as settlement in the company’s own shares does not affect the class',
    wrong: [
      err('Yes, as the holders may settle the debt within twelve months', 'Treated conversion as repayment.', 'The form says that settlement by an issue of equity instruments, at the holder’s option, does not change the classification.', true),
      err('Yes, as convertible debentures belong to share capital', 'Took them as shares already.', 'Until they are converted they are borrowings.'),
      err('Only for the part that the company expects to be converted', 'Split the liability by a forecast.', 'The option leaves the whole liability where its cash redemption puts it.'),
    ],
    why: 'No cash has to be paid within twelve months, and conversion into shares is left out of the test.',
  },
  {
    stem: 'A seed company has an operating cycle of eight months. A dealer’s dues will come in after eleven months. How are they classified?',
    correct: 'Current, as they come in within twelve months',
    wrong: [
      err('Non-current, as they come in after the operating cycle', 'Took the operating cycle as the only test.', 'An asset that is realised within twelve months is current as well.', true),
      err('Non-current, as all dues above eight months are long-term here', 'Used the cycle as a ceiling.', 'Any one of the tests is enough to make an asset current.'),
      err('Current as to eight months’ worth, and non-current as to the rest', 'Split one receipt.', 'The whole sum comes in on one date.'),
    ],
    why: 'An asset is current if it meets any one of the tests: the operating cycle, trading, twelve months, or free cash.',
  },
];
const cycle = twoMarks(sceneTemplate({ id: 'A74.operating-cycle-cases', conceptId: 'c2', difficulty: 'complex', scenes: CYCLE, hints: ['Name the test that applies: the operating cycle, twelve months, or the right to put off payment.'] }));

// ---------------------------------------------------------------- c4 and c5: heads of liabilities and assets

type Debt = 'long' | 'short' | 'other' | 'provision';
const DEBTS = {
  long: { label: 'Long-term borrowings', means: 'This head takes borrowed money that is due after twelve months.' },
  short: { label: 'Short-term borrowings', means: 'This head takes loans on demand, short loans, and the current maturities of long-term borrowings.' },
  other: { label: 'Other current liabilities', means: 'This head takes known sums, such as accrued interest and statutory dues, that are not borrowings or trade payables.' },
  provision: { label: 'Short-term provisions', means: 'This head takes liabilities due soon whose amount has to be estimated.' },
} as const;
const DEBT_ITEMS: Item<Debt>[] = [
  item('Instalments of a term loan due from the thirteenth month onwards', 'long', 'short', 'They are due after twelve months.'),
  item('Price of a machine payable over the next six years, for the part due after the first year', 'long', 'other', 'It is a deferred payment liability, which is listed under long-term borrowings.'),
  item('Debentures that mature in 2032', 'long', 'short', 'Bonds and debentures due after twelve months stand first in this head.'),
  item('Instalments of a term loan due within the next twelve months', 'short', 'other', 'Since April 2021, current maturities of long-term borrowings are disclosed under short-term borrowings.'),
  item('Overdraft with a bank', 'short', 'other', 'An overdraft is a loan repayable on demand.'),
  item('Six-year debentures that will be redeemed in seven months', 'short', 'long', 'They have become a current maturity of a long-term borrowing.'),
  item('Interest accrued but not due on debentures', 'other', 'short', 'Interest accrued, due or not, is listed among other current liabilities.'),
  item('Money paid by shareholders on calls that have not been made', 'other', 'long', 'Calls in advance are a liability until the call is made.'),
  item('Application money to be refunded to people who got no shares', 'other', 'short', 'Money due for refund on an issue is listed among other current liabilities.'),
  item('Tax deducted from salaries and not yet deposited', 'other', 'provision', 'Statutory dues are known sums, shown as other payables.'),
  item('Sum owed to the seller of a machine, payable in two months', 'other', 'short', 'It is not a borrowing, nor is it for goods or services of the normal business.'),
  item('Tax estimated for the year, less advance tax', 'provision', 'other', 'The final amount is known only on assessment.'),
  item('Expected cost of repairs under warranty during the next year', 'provision', 'other', 'The company has to estimate both the claims and their cost.'),
  item('Leave of employees that they are expected to encash next year', 'provision', 'other', 'It is an employee benefit that has to be estimated.'),
];
const debtHead = twoMarks(classifyTemplate({ id: 'A74.head-of-a-liability', conceptId: 'c4', difficulty: 'medium', cats: DEBTS, items: DEBT_ITEMS, ask: 'Under which head of the Balance Sheet does this go in Division I?', hints: ['Is it borrowed money? When is it due? Is the amount known?'] }));

type Hold = 'nca' | 'lla' | 'sla' | 'oca';
const HOLDS = {
  nca: { label: 'Other non-current assets', means: 'This head takes security deposits, long-term trade receivables and other assets that stay beyond a year.' },
  lla: { label: 'Long-term loans and advances', means: 'This head takes capital advances, and loans and advances to be recovered after a year.' },
  sla: { label: 'Short-term loans and advances', means: 'This head takes advances recoverable soon in cash, in kind or in services.' },
  oca: { label: 'Other current assets', means: 'This head takes current assets that fit no other head, such as interest accrued.' },
} as const;
const HOLD_ITEMS: Item<Hold>[] = [
  item('Security deposit with a gas company for the supply line', 'nca', 'lla', 'Security deposits were moved from long-term loans and advances to this head from April 2021.'),
  item('A customer’s dues on deferred credit, receivable after 30 months', 'nca', 'lla', 'Long-term trade receivables are the first item of this head.'),
  item('A bank deposit that matures after three years', 'nca', 'oca', 'It is not a cash equivalent and is not realised within twelve months.'),
  item('Advance to a builder for a new factory that will be ready in four months', 'lla', 'sla', 'A capital advance is non-current, whatever the date of completion.'),
  item('Loan to a subsidiary, repayable after five years', 'lla', 'nca', 'It is a loan to a related party that is recovered after a year.'),
  item('House loan to an employee, for the part repayable after next year', 'lla', 'sla', 'The part repayable within a year is short-term, and this is the rest.'),
  item('Fire insurance paid for the next twelve months', 'sla', 'oca', 'Prepaid expenses are advances recoverable in kind: here, in insurance cover.'),
  item('Advance to a supplier of cotton for next month’s deliveries', 'sla', 'lla', 'It turns into materials within the operating cycle.'),
  item('GST input credit to be used against next month’s tax', 'sla', 'oca', 'Tax credits and balances with tax authorities are advances recoverable soon.'),
  item('Festival advance to workers, to be deducted from the next six months’ wages', 'sla', 'lla', 'It is recovered within twelve months.'),
  item('Interest accrued on government bonds held', 'oca', 'sla', 'It is an income earned and not an advance paid.'),
  item('Work done for a customer that has not yet been billed', 'oca', 'sla', 'Unbilled revenue is the usual example of this head.'),
  item('Dividend declared by a subsidiary and not yet received', 'oca', 'sla', 'It is a sum earned and due soon, but no loan or advance was given.'),
];
const holdHead = twoMarks(classifyTemplate({ id: 'A74.head-of-an-asset', conceptId: 'c5', difficulty: 'medium', cats: HOLDS, items: HOLD_ITEMS, ask: 'Under which head of the Balance Sheet does this go in Division I?', hints: ['Was money paid ahead or lent, or was an income earned?', 'Then ask whether it comes back within twelve months.'] }));

// ---------------------------------------------------------------- c3: note on share capital

const CAPITAL: Fact[] = [
  fact('The note on share capital gives a reconciliation of the number of shares at the beginning and at the end of the year.', 'The note on share capital gives only the number of shares at the end of the year.', 'Readers see from it what was issued, bought back or forfeited in the year.'),
  fact('Shareholders who hold more than 5% of the shares are named with the number they hold.', 'Shareholders who hold more than 25% of the shares are the only ones named.', 'The limit in the Schedule is 5 per cent.'),
  fact('Calls unpaid by directors and officers are shown in the note on share capital.', 'Calls unpaid by directors and officers are left out of the notes, to protect their privacy.', 'The Schedule asks for the total of calls unpaid by directors and officers.'),
  fact('Bonus shares of the last five years are disclosed.', 'Bonus shares are disclosed only in the year of issue.', 'Bonus shares, shares issued for a consideration other than cash, and shares bought back are given for five years.'),
  fact('Shares held by promoters are listed with the percentage of change during the year.', 'Shares held by promoters are given as one total, without names.', 'Each promoter’s holding and its change are given. This was added from April 2021.'),
  fact('Authorised capital is stated in the note on share capital but is not added into the total.', 'Authorised capital is the figure carried to the face of the Balance Sheet.', 'The face shows what has been subscribed and paid up.'),
  fact('Each class of preference shares is shown separately in the note on share capital.', 'All classes of preference shares are shown as one figure in the note on share capital.', 'Different classes carry different rights to dividend and repayment.'),
  fact('A debit balance of Surplus is shown as a negative figure under Reserves and Surplus.', 'A debit balance of Surplus is shown as the last item of assets.', 'An accumulated loss is not an asset.'),
];
const capital = twoMarks(statementsTemplate({ id: 'A74.statements-on-share-capital', conceptId: 'c3', difficulty: 'medium', about: 'the notes on share capital and on reserves and surplus under Division I', facts: CAPITAL, hints: ['Think of what a person who wants to know who owns the company would look for.'] }));

// ---------------------------------------------------------------- c6: ageing, ratios and other information

const NEW: Fact[] = [
  fact('Trade receivables are aged from the due date of payment.', 'Trade receivables are aged from the date of the bill, even when a due date was agreed.', 'The date of the transaction is used only when no due date is specified.'),
  fact('Disputed receivables are shown on lines of their own in the ageing schedule.', 'Disputed receivables are left out of the ageing schedule.', 'The schedule has separate lines for undisputed and disputed sums, each good or doubtful.'),
  fact('Dues to micro and small enterprises have a line of their own in the ageing of trade payables.', 'Dues to micro and small enterprises need no ageing, as the face shows their total.', 'The payables schedule has lines for such enterprises, for others, and for disputed dues of each.'),
  fact('In the ageing of trade payables, the first period is less than one year.', 'In the ageing of trade payables, the first period is less than one month.', 'The periods are less than 1 year, 1 to 2 years, 2 to 3 years, and more than 3 years.'),
  fact('Capital work-in-progress has an ageing schedule, with suspended projects shown separately.', 'Capital work-in-progress needs no ageing schedule until it is finished.', 'It shows how long projects have been running, and which of them have stopped.'),
  fact('A ratio that changed by more than 25% from the year before is explained.', 'A ratio that changed by more than 5% from the year before is explained.', 'The limit in the Schedule is 25%, in either direction.'),
  fact('A company says so if it used a bank loan for something other than its stated purpose.', 'A company need not mention the use of a bank loan as long as interest is paid on time.', 'If the loan was not used for its specific purpose by the reporting date, the notes say where it went.'),
  fact('Differences between stock statements given to a bank and the books are disclosed.', 'Stock statements given to a bank are a private matter and are not mentioned in the notes.', 'This applies to borrowings secured on current assets, where material differences are explained.'),
  fact('Land whose title deed is not in the company’s name is listed with the reason.', 'Land whose title deed is not in the company’s name is left out of the Balance Sheet.', 'The land may still be the company’s asset. The notes say in whose name the deed stands, and why.'),
];
const disclosures = twoMarks(statementsTemplate({ id: 'A74.statements-on-ageing-and-ratios', conceptId: 'c6', difficulty: 'complex', about: 'the information that Division I has required since April 2021', facts: NEW, hints: ['Check the starting date, the limit or the length of the period in each statement.'] }));
const disclosuresTf = twoMarks(tfTemplate({ id: 'A74.tf-notes-to-the-balance-sheet', conceptId: 'c6', difficulty: 'easy', facts: [...NEW, ...CAPITAL.slice(0, 5)], hints: ['Would a lender or a shareholder want to know this?'] }));

// ---------------------------------------------------------------- c7: contingent liabilities, commitments and the proposed dividend

type Doubt = 'contingent' | 'commitment' | 'liability' | 'separate';
const DOUBTS = {
  contingent: { label: 'Contingent liability, in the notes', means: 'A contingent liability depends on an uncertain event, or cannot be recognised because payment is not probable.' },
  commitment: { label: 'Commitment, in the notes', means: 'A commitment is a payment for something that others have still to do or that has still to be called.' },
  liability: { label: 'Liability or provision, in the Balance Sheet', means: 'A sum that is owed, or that will probably have to be paid for a past event, is recognised.' },
  separate: { label: 'A disclosure of its own in the notes', means: 'Dividends proposed, and arrears of cumulative preference dividend, are given separately.' },
} as const;
const DOUBT_ITEMS: Item<Doubt>[] = [
  item('A supplier claims ₹ 9 lakh for goods that the company says it never got. Lawyers think that the company will probably win.', 'contingent', 'liability', 'The claim is not acknowledged as debt, and payment is possible but not probable.'),
  item('The company has guaranteed an overdraft of its associate, which is paying on time.', 'contingent', 'commitment', 'The company pays only if the associate fails to.'),
  item('A tax demand of ₹ 14 lakh is under appeal, and the company expects to succeed.', 'contingent', 'liability', 'The outcome is uncertain, and a payment is not thought probable.'),
  item('An order for machines worth ₹ 60 lakh has been placed. None has been delivered.', 'commitment', 'contingent', 'It is the estimated amount of a contract on capital account still to be carried out.'),
  item('The company holds partly paid shares, on which ₹ 4 a share can still be called.', 'commitment', 'contingent', 'The uncalled money is a liability on investments, listed among commitments.'),
  item('A contractor has still to build half of a warehouse under a signed contract.', 'commitment', 'liability', 'The company owes nothing for work that has not been done, but it is bound by the contract.'),
  item('A court has ordered the company to pay ₹ 5 lakh, and it will not appeal.', 'liability', 'contingent', 'The sum is certain and is owed.'),
  item('Goods sold with a one-year warranty will probably need repairs of about ₹ 3 lakh.', 'liability', 'contingent', 'The sales have been made, payment is probable, and the cost can be estimated.'),
  item('A guaranteed associate has gone into liquidation, and the lender has asked the company to pay.', 'liability', 'contingent', 'Payment has become probable, so a provision is made.'),
  item('In May the board recommends a final dividend of ₹ 2 a share for the year ended 31 March.', 'separate', 'liability', 'It was not declared by the reporting date. The notes give the total and the amount per share.'),
  item('Dividend on cumulative preference shares has not been paid for two years, as there were no profits.', 'separate', 'liability', 'No dividend was declared, so nothing is owed yet, but the arrears are disclosed.'),
];
const doubt = twoMarks(classifyTemplate({ id: 'A74.contingent-commitment-or-liability', conceptId: 'c7', difficulty: 'easy', cats: DOUBTS, items: DOUBT_ITEMS, ask: 'How does the company show this on 31 March?', hints: ['Is something owed already, only possible, or still to be supplied?'] }));

export const wordTemplates: Template[] = [form, headMatch, fourWay, cycle, debtHead, holdHead, capital, disclosures, disclosuresTf, doubt];
