/** R12 Raising foreign currency: the topic pack. Routes abroad, borrowing rules since 16 February 2026, all-in cost in rupees, bank loans and paper, convertible bonds, depository receipts, direct and portfolio investment. */
import { allInCost, averageLife, newShareCost, receiptIssue } from '@/engine/markets/foreignFunds';
import { formatRupees as r } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { receiptDrawing } from './R12.drawing';
import { BORROWING, INVESTMENT } from './R12.rules';

const T = 'R12';

const concepts: Concept[] = [
  { id: 'c1', title: 'Routes to money abroad', oneLiner: 'Debt, equity, or a debt that may become equity: income and control decide.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'External commercial borrowings', oneLiner: 'Who may borrow, how much, for how long and for what.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'All-in cost in rupees', oneLiner: 'Interest, fees and the exchange rate, brought into one rate.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Bank loans and short paper', oneLiner: 'Many banks behind one loan, or investors who buy notes for some months.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Convertible and exchangeable bonds', oneLiner: 'Low interest today for a right to shares later, and dollars to repay if nobody uses it.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Depository receipts', oneLiner: 'The shares stay with a custodian at home, and a paper on them is traded abroad.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'Size and cost of an issue abroad', oneLiner: 'Divide the need by what is left after costs, then by the price of a receipt.', links: ['c6'] },
  { id: 'c8', title: 'Direct and portfolio investment', oneLiner: 'Ten per cent of a listed company is the border. Unlisted is always direct.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** Loan of $ 10 million for two years at 6%, fee of 1%, dollar at 90, 92 and 94. */
export const LOAN = { received: 9.9, paid: [0.6, 10.6], rates: [90, 92, 94] } as const;
export const COST = allInCost(LOAN) ?? 0;
export const ISSUE = receiptIssue({ net: 30, costPct: 4, share: 625, discountPct: 10, sharesEach: 2, spot: 90 });
export const EQUITY = newShareCost(27, 562.5, 4, 8);
export const LIFE = averageLife([0, 10, 20, 20]);
const cr = (x: number) => `${r(x / 10, { paise: true })} crore`;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A hotel company borrows $ 50 million abroad. It repays 10 after two years, 20 after three and 20 after four. Is the average maturity long enough?',
    conventions: ['Go by the rules in force in December 2026.'],
    hints: ['Weigh each year by the sum repaid in it.'],
    working: '(10 × 2 + 20 × 3 + 20 × 4) ÷ 50 = 160 ÷ 50 = 3.2 years.',
    explanation: 'Yes. The average is 3.2 years, and three are needed. The first repayment after two years does no harm.',
    choices: [
      ['No, as the first part is repaid after two years', 'Looked at the first part only.', 'The rule speaks of the average.', 'key'],
      'Yes, as the average is 3.2 years',
      ['Yes, as the last part runs for four years', 'Took the last repayment for the average.', 'The answer is right by luck only. The average decides.'],
      ['No, as hotels need seven years', 'Took a rule that is not there.', 'Three years on average is the general rule.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Global depository receipts of an Indian company are traded in London in dollars. The rupee falls by 6%. The share price in Mumbai stays the same. What happens to the receipt?',
    hints: ['Whose shares stand behind the receipt, and in which currency are they priced?'],
    working: 'Price of the receipt = shares × price in rupees ÷ rupees per dollar. The last figure rises.',
    explanation: 'Its dollar price falls by about as much. The holder bears the exchange risk although the paper is quoted in dollars.',
    choices: [
      ['It stays the same, as it is quoted in dollars', 'Took the currency of the price for the currency of the worth.', 'Behind it are shares priced in rupees.', 'key'],
      ['It rises, as Indian exports get cheaper', 'Jumped to a later effect.', 'This could move the share price, but the question holds it fixed.'],
      ['The company must pay the difference', 'Took a receipt for a debt.', 'The company promises no value in dollars.'],
      'Its price in dollars falls',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three families of money from abroad**',
      '- **Debt:** external commercial borrowings, that is bank loans and bonds, and short paper. It has to be served whatever happens. Ownership stays as it is.',
      '- **Equity:** foreign direct investment, foreign portfolio investment and depository receipts. Nothing is repaid, but others share the profit and the votes.',
      '- **Between the two:** foreign currency convertible and exchangeable bonds.',
      '',
      '**Four questions lead to the route**',
      '- In which currency does the company earn? Debt in dollars fits income in dollars.',
      '- How much debt does it carry already?',
      '- For how long is the money needed?',
      '- May the owners’ part and say become smaller?',
      '',
      '**External commercial borrowings (ECB).** The rules were rewritten on 16 February 2026:',
      '- **Who borrows:** companies and other bodies set up or registered under an Act, but no individuals. **Who lends:** anyone resident outside India.',
      `- **How much:** until the company owes $ 1 billion abroad, or until all its debts, at home and abroad, reach ${BORROWING.timesNetWorth * 100}% of its net worth. The higher limit counts. Firms under a financial regulator are outside this limit.`,
      `- **How long:** ${BORROWING.averageYears} years on average. Manufacturers may go down to one year, up to $ ${BORROWING.manufacturers} million outstanding.`,
      '- **What for:** not for trading in land, chit funds, most farming and plantations, or dealing in shares, and not for lending to others for them. Taking over another company is allowed.',
      '- **Price:** in line with the market. The old ceiling for all loans is gone. Only for loans below three years on average, that of trade credits still holds.',
      `- **Papers:** a registration number from the Reserve Bank before the first dollar is drawn, and a return for each month in which money is drawn or paid, within ${BORROWING.reportDays} days after its end. Until 2026 a return was due every month.`,
      '- The loan may be in rupees too. Then the lender bears the exchange risk.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: what does a dollar loan cost in rupees?',
    md: [
      'A company borrows $ 10 million for two years at 6%, payable yearly. The bank holds back a fee of 1%. A dollar costs ₹ 90 today, and is expected to cost ₹ 92 after one year and ₹ 94 after two. A rupee loan would cost 9.5%.',
      '',
      `1. **Received:** 9.9 million × 90 = **${cr(891)}**`,
      `2. **Paid after one year:** 0.6 million × 92 = **${cr(55.2)}**`,
      `3. **Paid after two years:** 10.6 million × 94 = **${cr(996.4)}**`,
      `4. **All-in cost:** at 8% the payments are worth ${cr(55.2 / 1.08 + 996.4 / 1.08 ** 2)} today, at 9% ${cr(55.2 / 1.09 + 996.4 / 1.09 ** 2)}. The sum received lies between, at **${toDecimals(COST, 2)}%**.`,
      '',
      `This is less than 9.5%, so the dollar loan is cheaper **if the forecast holds**. A quick check: 6% interest, about 2.2% a year for the dollar and half a per cent a year for the fee make 8.7%, close to ${toDecimals(COST, 2)}%.`,
      '',
      'For one year without fees there is a short way: (1 + interest) × (1 + rise of the dollar) − 1. If the rupee gains, the rise is negative: with 6% and a dollar 2% cheaper, 1.06 × 0.98 − 1 = 3.88%. The rate at which both loans cost the same is today’s rate × (1 + rupee interest) ÷ (1 + dollar interest).',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Bank loans and paper**',
      '- **Syndicated loan:** a lead manager brings many banks together, and an agent bank runs the loan. The borrower pays the reference rate and a **margin** on what is drawn, a **commitment fee** on the rest, and an arrangement fee once.',
      '- **Euro commercial paper:** notes of some days or months, sold at a discount through dealers. No bank stands behind them.',
      '- **Note issuance facility:** the same notes, but banks promise for years to take what is not sold.',
      '',
      '**Convertible and exchangeable bonds**',
      '- A **foreign currency convertible bond (FCCB)** can be changed into new shares of the issuer. Price and exchange rate for this are fixed at the start: shares = face value × fixed rate ÷ conversion price.',
      '- A **foreign currency exchangeable bond (FCEB)** is changed into shares of **another** listed company of the group. The issuer holds them already, so no new shares arise.',
      '- The coupon is low, as the right is worth something. If the share does badly, nobody exchanges, and the company has to repay dollars, often just when they are dear.',
      '',
      '**Depository receipts.** An American (ADR) or a global depository receipt (GDR) stands for shares that a custodian keeps in India.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: receiptDrawing,
    alt: 'The company in India gives shares to a custodian in India. The custodian tells the depository abroad that the shares are there. The depository gives receipts to the investor abroad and gets dollars for them.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Kinds in the American market.** **Unsponsored** receipts come without an agreement with the company. Sponsored ones have three levels: **level I** is traded between dealers, **level II** is listed, **level III** brings new money from the public. A **private placement** goes to large institutions only.',
      '**Indian rules.** The shares behind receipts count towards the limit on foreign holdings, and new ones may not be sold below the lowest price that is allowed for a like issue at home.',
      '',
      '**Size and cost of an issue.** Need: $ 30 million. Issue costs: 4%. The share trades at ₹ 625 and is sold 10% lower, two shares to a receipt, with the dollar at ₹ 90. Exam sums give the discount. In practice the lowest price allowed sets a limit to it.',
      `- To be raised: 30 ÷ 0.96 = **$ ${ISSUE.gross} million**`,
      `- Price of a receipt: 625 × 90% × 2 ÷ 90 = **$ ${toDecimals(ISSUE.price, 2)}**`,
      `- Receipts: 31.25 ÷ 12.5 = **${ISSUE.receipts} million**, with ${ISSUE.shares} million shares behind them`,
      `- Next dividend ₹ 27, growth 8%: 27 ÷ (562.50 × 0.96) + 8% = **${toDecimals(EQUITY, 0)}%** cost of equity`,
      '',
      '**Direct or portfolio?**',
      `- **Foreign direct investment (FDI):** every foreign holding in an unlisted Indian company, and ${INVESTMENT.directFrom}% or more of a listed one, counted after the issue and with all convertible papers.`,
      `- **Foreign portfolio investment (FPI):** less than ${INVESTMENT.directFrom}% of a listed company.`,
      '- What was direct stays direct, even if the part later falls below the border.',
      '- Direct investors bring know-how, stay long and want a say. Portfolio investors bring money and can leave in a day.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is a foreign loan not cheap just because its rate is low?**',
      'Currencies with low interest tend to rise against those with high interest. In the long run much of the gap is eaten up. The part that is left is a reward for bearing risk, or it comes from better access to lenders. This is why an accountant compares **all-in cost** with all-in cost.',
      '',
      '**Why divide by 0.96 and not add 4%?** The managers take their part of the larger sum. 30 × 1.04 = 31.2 would leave 29.95 after costs, which is too little.',
      '',
      '**Why does the State ask for three years on average?** Short dollar debts must be renewed again and again. In a crisis nobody renews them, all borrowers buy dollars on the same day, and the rupee falls for everyone.',
      '',
      'How to cover the risk is taught in the topics “Transaction exposure: choosing the hedge” and “Currency futures, options and swaps”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Debt or equity from abroad?', 'Debt keeps ownership but has to be served in foreign currency. Equity is never repaid but shares profit and votes.', 'Income in dollars and few debts: a dollar loan. Heavy debts: receipts or a partner.', 'Choosing by the interest rate alone.'),
  card('c1', 'Natural hedge', 'Income and debt in the same currency, so that a move of the exchange rate hits both.', 'A software exporter serves a dollar loan from dollar bills.', 'Calling every dollar loan too risky, or every one cheap.'),
  card('c2', 'External commercial borrowing (ECB)', 'A loan or bond that a company in India owes to a lender abroad, under rules of the Reserve Bank.', 'A steel company borrows $ 80 million for five years from banks in Tokyo.', 'Counting a supplier’s credit of sixty days as an ECB.'),
  card('c2', 'How much may a company borrow abroad?', 'Up to $ 1 billion outstanding, or until all its debts reach 300% of net worth, whichever is higher.', 'Net worth ₹ 6,000 crore: all debts up to ₹ 18,000 crore.', 'Taking the lower of the two.'),
  card('c2', 'Average maturity of an ECB', 'Three years as a rule. Manufacturers: one year is enough, up to $ 150 million outstanding.', '10 after 2 years, 20 after 3, 20 after 4: 160 ÷ 50 = 3.2 years.', 'Taking the last repayment for the average.'),
  card('c2', 'What comes before the first dollar?', 'The loan registration number of the Reserve Bank, through the borrower’s bank. Then a return for each month with a drawing or a payment.', 'No number, no drawing.', 'Reporting repayments only. The drawing is reported too.'),
  card('c3', 'All-in cost of a foreign loan', 'The rate at which all rupee payments are worth the rupees received.', '6% interest, 1% fee, dollar from 90 to 94 in two years: 8.89%.', 'Comparing 6% with a rupee rate of 9.5%.'),
  card('c3', 'One-year cost when the dollar moves', '(1 + interest) × (1 + rise of the dollar) − 1. A fall counts as minus.', '1.06 × 1.03 − 1 = 9.18%, but 1.06 × 0.98 − 1 = 3.88%', 'Adding 6% and 3%. The interest gets dearer too.'),
  card('c3', 'At which rate do both loans cost the same?', 'Today’s rate × (1 + rupee interest) ÷ (1 + foreign interest)', '90 × 1.09 ÷ 1.06 = ₹ 92.55', 'Exchanging the two rates of interest.'),
  card('c4', 'Fees of a syndicated loan', 'Margin on the part drawn, commitment fee on the rest, arrangement fee once, agency fee every year.', '$ 60 million of 100 drawn: commitment fee on 40.', 'Paying the commitment fee on the whole loan.'),
  card('c4', 'Euro commercial paper or note issuance facility?', 'Both are short notes. Only behind the facility do banks promise to take what is not sold.', 'No buyers today: with paper there is no money, with the facility there is.', 'Thinking that dealers guarantee the sale.'),
  card('c5', 'FCCB and FCEB', 'Convertible: new shares of the issuer. Exchangeable: shares of another listed company, which the issuer holds.', 'A holding company sells an FCEB on shares of its cement company.', 'Expecting new shares from an exchangeable bond.'),
  card('c5', 'Danger of a convertible bond in dollars', 'If the share does badly, nobody exchanges, and the company must repay dollars.', 'Share at half the conversion price, dollar 15% dearer.', 'Counting the bond as equity from the first day.'),
  card('c6', 'Depository receipt', 'A paper traded abroad that stands for shares kept by a custodian at home.', 'One receipt for two shares, quoted at $ 12.50.', 'Thinking that the quote in dollars removes the exchange risk.'),
  card('c6', 'Levels of American receipts', 'I: traded between dealers. II: listed. III: listed, with new money from the public. Private placement: large institutions only.', 'New shares for the American public: level III.', 'Expecting new money from level II.'),
  card('c7', 'Number of receipts', 'Need ÷ (1 − cost) ÷ price of a receipt', '30 ÷ 0.96 ÷ 12.50 = 2.5 million', 'Adding the cost to the need: 30 × 1.04.'),
  card('c7', 'Cost of equity raised abroad', 'Next dividend ÷ net issue price + growth', '27 ÷ 540 + 8% = 13%', 'Taking the market price in place of what the company keeps.'),
  card('c8', 'FDI or FPI?', 'Unlisted: always direct. Listed: direct from 10%, counted after the issue.', '12 of 112 million shares: 10.7%, direct.', 'Dividing by the shares before the issue.'),
  card('c8', 'What a firm gets from each', 'Direct: money, know-how, a partner with a say. Portfolio: money and a market for its shares, but it can leave fast.', 'A joint plant; purchases by foreign funds on the exchange.', 'Thinking that both stay for years.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A dollar loan for one year costs 6%, a rupee loan 9%. The treasurer says: “We save 3%.” What is missing?',
    hints: ['With which money will the dollars be bought?'],
    working: 'At 6% and a dollar that gets 3% dearer: 1.06 × 1.03 − 1 = 9.18%.',
    explanation: 'The change of the exchange rate, and the fees. If the dollar gets 3% dearer, the saving is gone.',
    choices: [
      'The change of the dollar until repayment, and the fees',
      ['Nothing, as interest is the whole cost of a loan', 'Compared rates in two currencies.', 'The loan itself is repaid at another rate of exchange.', 'key'],
      ['The profit of the foreign bank', 'Looked at the wrong party.', 'It is already in the 6%.'],
      ['The inflation in the United States', 'Took a figure that does not enter the payments.', 'It may move the exchange rate, but the firm pays interest and loan at the rate of the day.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A company earns only rupees. It sells convertible bonds of $ 40 million at 1.5% interest when straight dollar bonds cost 6%. The finance director says: “Cheap money, and in five years it is equity anyway.” What is the best objection?',
    hints: ['What happens if the share does not rise?'],
    working: 'The right given to the holders has a price. If it is not used, $ 40 million fall due at the rate of that day.',
    explanation: 'The low coupon is paid with a right. If the share rises, old shareholders give shares away cheaply. If it does not, a debt in dollars falls due that the income in rupees does not cover.',
    choices: [
      ['1.5% is too high for a convertible bond', 'Argued about the coupon.', 'It is far below the rate of a straight bond.', 'key'],
      ['Convertible bonds may not be sold by companies with income in rupees', 'Invented a rule.', 'It is allowed, but risky.'],
      'The exchange is not certain, and without it the dollars must be found',
      ['After the exchange, the company would have to pay 6%', 'Took shares for a debt.', 'After the exchange there is no interest at all.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company needs ₹ 460 crore net. At home it can sell shares at ₹ 500 with costs of 2%, abroad by receipts at ₹ 480 a share with costs of 4%. How many more shares does the issue abroad need, roughly?',
    hints: ['What does the company keep for one share in each case?'],
    working: 'At home: 500 × 0.98 = 490, so 460 crore ÷ 490 = 93.9 lakh shares. Abroad: 480 × 0.96 = 460.80, so 99.8 lakh shares.',
    explanation: 'About 6 lakh more. This is the price for new investors. The old shareholders bear it, as their part becomes smaller.',
    choices: [
      ['About 4 lakh more', 'Compared the prices and left out the costs.', '460 ÷ 480 and 460 ÷ 500 give 95.8 and 92 lakh.', 'key'],
      ['About 2 lakh more', 'Compared the costs only.', 'The price per share is lower too.'],
      ['As many, as the need is the same', 'Overlooked what a share brings.', 'Each share brings about ₹ 29 less abroad.'],
      'About 6 lakh more',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A foreign fund holds 9.6% of a listed Indian company. The company buys back shares from others, and the part of the fund rises to 10.4%. Why does this matter?',
    conventions: ['Go by the rules in force in December 2026.'],
    hints: ['Where is the border, and was it crossed?'],
    working: '9.6% is below 10%, and 10.4% is above.',
    explanation: 'A portfolio investor has to stay below 10%. The fund must sell the excess or have its holding treated as direct investment, for which other rules hold.',
    choices: [
      ['It does not, as the fund bought nothing', 'Looked at the act and not at the part.', 'The part counts, however it came about.', 'key'],
      'The fund crosses the border for portfolio investors',
      ['The fund becomes a lender of the company', 'Mixed up shares and loans.', 'It remains a shareholder.'],
      ['The company must leave the stock exchange', 'Invented a rule.', 'A foreign holding of 10% has nothing to do with the listing.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company uses a note issuance facility for a plant that will run for five years. Its notes last three months. A director fears that this is short money for a long asset. What is the answer?',
    hints: ['What happens when nobody buys the notes?'],
    working: 'The banks have promised for five years to take unsold notes.',
    explanation: 'The promise of the banks makes the money safe for five years. What stays open is the interest, which changes with every new issue.',
    choices: [
      ['The director is right, as the notes end after three months', 'Overlooked the promise of the banks.', 'New notes replace the old ones, and the banks take what is left.', 'key'],
      ['There is no risk at all, as banks fix the interest for five years', 'Took a promise of money for a fixed rate.', 'The rate is set anew with each issue.'],
      'The money is safe for five years, the rate is not',
      ['The notes turn into shares after three months', 'Mixed them up with convertible bonds.', 'They are repaid from the next issue.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: debt, equity and the way between'),
  cardsLevel(T, 2, 'Cards: routes, rules and formulas'),
  questionLevel(T, 3, 'recognition', 'Which route is this?', 10, 0.8, { templateIds: ['R12.which-way-to-money-abroad', 'R12.direct-portfolio-or-borrowing', 'R12.match-words-of-a-syndicated-loan', 'R12.true-of-depository-receipts'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First sums: cost, payment, price', 10, 0.7, { templateIds: ['R12.cost-with-a-dearer-dollar', 'R12.rupees-for-a-yearly-payment', 'R12.price-of-one-receipt', 'R12.sum-to-be-raised-with-issue-costs', 'R12.shares-for-one-convertible-bond'] }),
  questionLevel(T, 5, 'guided', 'All-in cost and average maturity', 8, 0.7, { templateIds: ['R12.all-in-cost-with-a-fee', 'R12.dollar-at-which-both-loans-cost-the-same', 'R12.average-maturity-of-a-loan'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rules of borrowing and kinds of credit', 10, 0.7, { templateIds: ['R12.true-of-external-commercial-borrowings', 'R12.three-statements-on-external-commercial-borrowings', 'R12.which-kind-of-credit-is-this', 'R12.first-year-of-a-syndicated-loan', 'R12.yearly-cost-of-euro-commercial-paper'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Bonds, receipts and investors', 10, 0.7, { templateIds: ['R12.three-statements-on-convertible-bonds-abroad', 'R12.which-kind-of-american-receipt', 'R12.number-of-receipts-to-be-issued', 'R12.part-held-after-an-issue', 'R12.tf-foreign-investment-in-a-company'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'External commercial borrowing (ECB)', definition: 'A loan or bond that a company in India owes to a lender outside India, under the rules on borrowing of the Foreign Exchange Management Act.' },
  { term: 'Average maturity', definition: 'The repayments of a loan, each weighted with its time, divided by the loan.' },
  { term: 'Loan registration number', definition: 'The number that the Reserve Bank gives to an external commercial borrowing before money may be drawn.' },
  { term: 'All-in cost', definition: 'The yearly cost of a loan with interest, fees and changes of the exchange rate.' },
  { term: 'Grossing up', definition: 'A clause by which the borrower bears the tax on the interest, so that the lender gets the agreed rate in full.' },
  { term: 'Commitment fee', definition: 'A yearly fee on the part of a loan that the banks keep ready but the borrower has not drawn.' },
  { term: 'Lead manager', definition: 'The bank that agrees the terms of a syndicated loan or an issue and brings the others together.' },
  { term: 'Foreign currency convertible bond (FCCB)', definition: 'A bond in foreign currency that its holder may change into new shares of the issuer.' },
  { term: 'Foreign currency exchangeable bond (FCEB)', definition: 'A bond in foreign currency that its holder may change into shares of another listed company, which the issuer holds.' },
  { term: 'Conversion price', definition: 'The price of a share, fixed in the terms of a bond, at which the bond is changed into shares.' },
  { term: 'American depository receipt (ADR)', definition: 'A security traded in the United States that stands for shares of a foreign company kept in its home country.' },
  { term: 'Global depository receipt (GDR)', definition: 'A receipt on shares that is sold in more than one foreign market.' },
  { term: 'Indian depository receipt (IDR)', definition: 'A receipt in rupees, traded in India, on shares of a foreign company.' },
  { term: 'Custodian', definition: 'The bank that keeps the shares behind depository receipts.' },
  { term: 'Foreign direct investment (FDI)', definition: 'Foreign equity in an unlisted Indian company, or at least 10% of a listed one after the issue.' },
  { term: 'Foreign portfolio investment (FPI)', definition: 'Foreign holdings of less than 10% in a listed Indian company.' },
  { term: 'Automatic route', definition: 'The way of foreign direct investment for which no approval of the Government is needed beforehand.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M14',
    unitTitle: 'The international financial environment',
    title: 'Raising foreign currency: debt and equity routes',
    summary:
      'External commercial borrowings by the rules of 2026, the all-in cost of a foreign loan in rupees, syndicated loans and short paper, convertible and exchangeable bonds, depository receipts with the size and cost of an issue, and direct and portfolio investment, always with the question which route suits the firm.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
