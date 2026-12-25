/**
 * F27 Financing working capital: the topic pack. Forms of bank credit, the working capital gap, the three Tandon methods,
 * the turnover method, how banks set limits today, commercial paper with its cost, and credit for exporters.
 * Sizes, shares, ratings and days that the Reserve Bank may change are printed with their date (December 2026).
 */
import { toDecimals } from '@/engine/math/round';
import { paperCost, tandon } from '@/engine/finance/workingCapital';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F27';

const concepts: Concept[] = [
  { id: 'c1', title: 'Forms of bank credit', oneLiner: 'Cash credit, loans and discounted bills bring money. Letters of credit and guarantees bring a promise.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'The gap and the core', oneLiner: 'Gap = current assets − other current liabilities. The core is the part that is always there.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The three Tandon methods', oneLiner: 'Long-term funds bring 25% of the gap, 25% of current assets, or the core and 25% of the rest.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Turnover method and lending today', oneLiner: 'Small firms: a share of expected sales. Others: the bank’s own policy, often with a loan part.', links: ['c3', 'c1'] },
  { id: 'c5', title: 'What commercial paper costs', oneLiner: '(Face value − net receipt) ÷ net receipt, turned into a rate for a year.', links: ['c6', 'c1'] },
  { id: 'c6', title: 'Who issues commercial paper, and how', oneLiner: 'Sound, rated borrowers issue it at a discount, without security, for up to a year.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'Credit for exporters', oneLiner: 'Before shipment: packing credit. After shipment: money against the bill.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked example, in lakh

export const CA = 400;
export const OCL = 120;
export const CORE = 80;
export const LIMITS = tandon(CA, OCL, CORE);
export const FACE = 2_00_00_000;
export const NET = 1_95_00_000;
export const PAPER = paperCost(NET, FACE, 120, 360);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const ratio = (bank: number) => toDecimals(CA / (OCL + bank), 2);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Suppliers of Rangit Looms Ltd give more credit, and creditors rise from ₹ 90 lakh to ₹ 110 lakh. Current assets stay at ₹ 400 lakh. What does the second method now allow, in place of ₹ 180 lakh?',
    hints: ['75% of current assets does not change.', 'Other current liabilities are now ₹ 140 lakh.'],
    working: '75% × 400 − (110 + 30) = 300 − 140 = ₹ 160 lakh.',
    explanation: 'It allows ₹ 160 lakh. Each rupee more from suppliers is a rupee less from the bank.',
    choices: [
      ['₹ 165 lakh', 'Took off only 75% of the rise.', 'That happens in the first method. In the second, other current liabilities come off in full.', 'key'],
      ['₹ 200 lakh', 'Added the rise.', 'Suppliers now finance more, so less is left for the bank.'],
      ['₹ 180 lakh', 'Looked at the current assets only.', 'The other current liabilities have risen by ₹ 20 lakh.'],
      '₹ 160 lakh',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the example of the paper, the rating agency asks for ₹ 1,00,000 more. The net receipt falls to ₹ 1,94,00,000. What does the paper cost a year now?',
    hints: ['What is paid for the use of ₹ 194 lakh over 120 days?'],
    working: '(200 − 194) ÷ 194 = 3.093% for 120 days. × 360 ÷ 120 = 9.3% a year.',
    explanation: 'It costs 9.3% a year instead of 7.7%. A cost of half a percent of the face value weighs three times as much on a yearly count.',
    choices: [
      ['9.0%', 'Divided by the face value.', 'The company has the use of ₹ 1,94,00,000 only.', 'key'],
      '9.3%',
      ['3.1%', 'Stopped at the cost for 120 days.', 'The rate is asked for a year.'],
      ['8.2%', 'Added the half percent once.', 'The cost comes for 120 days, so over a year it counts three times.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What a bank can do for working capital**',
      'Rangit Looms Ltd weaves cloth. Its bank may help in two ways. Some facilities bring **money**:',
      '- **Cash credit** and **overdraft**: draw and repay as needed, up to a limit. Interest runs on the amount in use.',
      '- **Working capital loan**: a fixed sum for a fixed time.',
      '- **Bill discounting**: the bank pays a customer’s bill before its date and keeps the interest.',
      '',
      'Others bring only a **promise** by the bank. With a **letter of credit** it pays a seller when the documents are in order. With a **guarantee** it pays only if its customer fails.',
      'A bank rarely lends the full value of stocks and debtors. It keeps a **margin**. The value of the month’s good stocks and debtors, less the margins, is the **drawing power**. A company may draw up to its drawing power or its limit, whichever is lower.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**How much should the bank finance?**',
      'Suppliers and unpaid expenses already finance a part of the current assets. What is left is the **working capital gap**:',
      '**Gap = current assets − current liabilities other than bank borrowing**',
      'Bank borrowing is not taken off, as the question is how much of it there should be. Some current assets are there in every month of the year: these are **core current assets**. They need long-term money.',
      'In the 1970s, a committee led by P. L. Tandon proposed three ways to share the gap between the bank and long-term funds. The most that the bank may lend is called **maximum permissible bank finance**.',
      'Two other committees belong to the story. The Dehejia committee of 1968 found that cash credit was often used to pay for fixed assets. The Chore committee of 1979 asked for the second Tandon method, and for separate limits for the busy and the quiet season. Borrowing above the ceiling became a **working capital term loan**, repaid in instalments.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three answers to one question',
    md: [
      `Rangit Looms Ltd has stocks of ₹ 200 lakh, debtors of ₹ 160 lakh and cash of ₹ 40 lakh: current assets of ₹ ${CA} lakh. Creditors are ₹ 90 lakh and expenses outstanding ₹ 30 lakh: other current liabilities of ₹ ${OCL} lakh. Core current assets are ₹ ${CORE} lakh. The gap is ₹ ${CA - OCL} lakh.`,
      `- **First method**: 75% × (${CA} − ${OCL}) = **₹ ${LIMITS[0]} lakh**.`,
      `- **Second method**: 75% × ${CA} − ${OCL} = **₹ ${LIMITS[1]} lakh**.`,
      `- **Third method**: 75% × (${CA} − ${CORE}) − ${OCL} = **₹ ${LIMITS[2]} lakh**.`,
      'Each method asks more of long-term funds than the one before. If present borrowing is above the ceiling, the excess was usually turned into a loan to be repaid over some years.',
    ].join('\n'),
    table: {
      caption: 'Who finances the current assets? (₹ in lakh)',
      head: ['Source', 'First', 'Second', 'Third'],
      rows: [
        ['Other current liabilities', String(OCL), String(OCL), String(OCL)],
        ['Bank', ...LIMITS.map(String)],
        ['Long-term funds', ...LIMITS.map((x) => String(CA - OCL - x))],
        ['Current assets', String(CA), String(CA), String(CA)],
        ['Current ratio', ...LIMITS.map(ratio)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The turnover method, and lending today**',
      'A small firm may not have good records of stocks and debtors. For such firms the need is taken as a quarter of **expected sales**. The firm brings at least a twentieth of those sales itself, and the bank the rest, which is a fifth. The Reserve Bank’s guidance gives small units at least this fifth, up to a credit limit of **₹ 5 crore** (its published answers of July 2025). The method comes from a committee led by P. R. Nayak. If the firm’s cycle is longer than the method assumes, the bank may study the case and lend more.',
      'For other borrowers, the Reserve Bank **no longer prescribes a method**. Each bank follows a policy approved by its own board. It may use the Tandon methods, the turnover method, or a cash budget. But the ideas remain: the gap, a fair share of long-term funds, and care that a bank does not finance a permanent need with short money.',
      'Large borrowers must take a part of their limit as a **loan**, and only the rest as cash credit. As in December 2026, the rule applies to fund-based working capital limits of **₹ 150 crore** or more, and the loan has to be at least **60%**. Export credit and limits for bills on home sales are left out before the split. Such figures change, so look them up before you advise anyone.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Commercial paper: borrowing without a bank',
    steps: [
      { title: 'What it is', md: 'An unsecured promise to repay a fixed sum within a year at most, sold to investors **at a discount**. Banks, mutual funds and companies with spare cash buy it.' },
      { title: 'Who may issue it', md: 'Companies, finance companies, and trusts that hold property or infrastructure. Co-operative societies, limited liability partnerships and other bodies need a net worth of at least ₹ 100 crore. Bank loans of the issuer must be in good order. The rules as in December 2026: a **credit rating** of at least A3, a life of **7 days to 1 year**, and units of **₹ 5 lakh** or its multiples. A bank acts as **issuing and paying agent**. Nobody may underwrite the issue.' },
      { title: 'What comes in', md: `Rangit Looms Ltd sells paper with a face value of ${r(FACE)} for 120 days at ₹ 98 for every ₹ 100. That brings ₹ 1,96,00,000. Rating, agent and stamp duty cost ₹ 1,00,000. Net receipt: **${r(NET)}**.` },
      { title: 'What it costs', md: `(200 − 195) ÷ 195 = 2.564% for 120 days. For a year: 2.564% × 360 ÷ 120 = **${toDecimals(PAPER, 1)}%**. Divide by the net receipt, as this is the money that the company can use.` },
      { title: 'What to weigh', md: 'It is often cheaper than a bank and needs no security. But it is open only to strong names, it dries up when markets are nervous, and it has to be repaid on its date. A sound issuer keeps an unused bank limit behind it.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Credit for exporters**',
      'An export order takes months: buy, make, pack, ship, and wait for the buyer. Banks finance both halves.',
      '- **Before shipment: packing credit.** A loan against a firm order or a letter of credit, to buy and make the goods. It is meant to be repaid from the export bill, not from local sales.',
      '- **After shipment: money against the bill.** The bank **buys** a bill payable at sight, **discounts** a bill due later, or only **collects** it and lends a part meanwhile. It may also lend against duty drawback and other sums due from the government.',
      '',
      'Such credit may be in rupees or in a foreign currency. The exporter has to bring the money home within **nine months** of shipment, or **twelve months** if the sale is invoiced or settled in rupees (rules in force from 1 October 2026, as in December 2026). The bank may give more time for a good reason. The period has been changed several times, so check it for each case. Insurance against buyers who do not pay is available too.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why should a bank not finance the whole gap?**',
      'If it did, the owners would have nothing at stake in the stocks and debtors, and every loss on them would fall on the bank. A share of long-term funds is a cushion for the lender. It helps the company as well. When a bank cuts its limits in a bad year, the core of the business still stands on money that nobody can call back next month.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Cash credit', 'The company draws and repays up to a limit, against stocks and debtors. Interest runs on the amount in use.', 'A limit of ₹ 80 lakh, with ₹ 50 lakh drawn: interest on ₹ 50 lakh.', 'Taking interest on the whole limit.'),
  card('c1', 'Drawing power', 'Good stocks and debtors of the month, less the bank’s margins. The lower of this and the limit may be drawn.', 'Stocks of ₹ 100 lakh with a margin of 25%: ₹ 75 lakh.', 'Counting stocks that suppliers have not been paid for.'),
  card('c1', 'Letter of credit or bank guarantee?', 'Letter of credit: the bank pays when the documents are in order. Guarantee: it pays only if its customer fails.', 'An import, and a tender.', 'Taking either for a loan of money.'),
  card('c2', 'Working capital gap', 'Current assets − current liabilities other than bank borrowing.', '₹ 400 lakh − ₹ 120 lakh = ₹ 280 lakh.', 'Taking off bank borrowing. That gives net working capital.'),
  card('c2', 'Core current assets', 'The level of current assets that is there in every month of the year.', 'A mill whose stocks never fall below ₹ 80 lakh.', 'Financing the core with money that can be called back next month.'),
  card('c3', 'First Tandon method', '75% × (current assets − other current liabilities).', '75% × 280 = ₹ 210 lakh.', 'Taking 75% of current assets here.'),
  card('c3', 'Second Tandon method', '75% × current assets − other current liabilities. The current ratio is then about 1.33.', '300 − 120 = ₹ 180 lakh.', 'Taking 75% of the gap.'),
  card('c3', 'Third Tandon method', '75% × (current assets − core) − other current liabilities.', '75% × 320 − 120 = ₹ 120 lakh.', 'Taking off the core after the 75%.'),
  card('c4', 'Turnover method', 'Need: a quarter of expected sales. The firm brings at least a twentieth of sales, the bank up to a fifth.', 'Sales of ₹ 200 lakh: need ₹ 50 lakh, bank ₹ 40 lakh.', 'Using last year’s sales.'),
  card('c4', 'Does a bank still have to use the Tandon methods?', 'No. Each bank follows its own approved policy. The ideas are still in use.', 'A bank may work from the borrower’s cash budget.', 'Quoting the ceiling as a rule of law today.'),
  card('c4', 'Loan part for large borrowers', 'With fund-based working capital limits of ₹ 150 crore or more, at least 60% has to be a loan (as in December 2026).', 'Limits of ₹ 200 crore: a loan of ₹ 120 crore or more.', 'Taking 60% only of the part above ₹ 150 crore.'),
  card('c5', 'Yearly cost of commercial paper', '(Face value − net receipt) ÷ net receipt × days of the year ÷ days of the paper.', '5 ÷ 195 × 360 ÷ 120 = 7.7%.', 'Dividing by the face value, or leaving out the issue costs.'),
  card('c6', 'Commercial paper', 'An unsecured promise to repay within a year at most, sold at a discount by a sound, rated borrower.', 'A company raises ₹ 50 crore for 90 days.', 'Taking it for a bond with a coupon.'),
  card('c6', 'Limits set for commercial paper', 'Life of 7 days to 1 year, units of ₹ 5 lakh or multiples, a rating of A3 or better, no underwriting (as in December 2026).', 'A paper of ₹ 25 lakh for 91 days.', 'Quoting old figures of 15 or 91 days as the least.'),
  card('c6', 'Issuing and paying agent', 'A bank that checks the papers of an issue and makes the payments.', 'It repays the investors on the due date with the issuer’s money.', 'Thinking that the agent guarantees the paper.'),
  card('c7', 'Packing credit', 'A loan before shipment, against an export order or a letter of credit.', 'Buying yarn for cloth ordered from Oman.', 'Repaying it from local sales. It is tied to the export.'),
  card('c7', 'When must export money come home?', 'Within nine months of shipment, or twelve if invoiced or settled in rupees (as in December 2026). The bank may extend the time.', 'Shipped on 10 November 2026 in dollars: by 10 August 2027.', 'Quoting the 15 months of an earlier rule.'),
  card('c7', 'Credit after shipment', 'The bank buys, discounts or collects the export bill, or lends against sums due from the government.', 'A 90-day bill discounted on the day the ship sails.', 'Calling it packing credit.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company has current assets of ₹ 90 lakh, creditors of ₹ 25 lakh and a bank overdraft of ₹ 30 lakh. Which figure is its working capital gap?',
    hints: ['What is the gap meant to show?'],
    working: '₹ 90 lakh − ₹ 25 lakh = ₹ 65 lakh. The overdraft is one of the ways to fill it.',
    explanation: 'The gap is ₹ 65 lakh. The bank fills ₹ 30 lakh of it at present, and long-term funds ₹ 35 lakh.',
    choices: [
      ['₹ 35 lakh', 'Took off the overdraft too.', 'That is net working capital. The gap is measured before bank finance.', 'key'],
      ['₹ 60 lakh', 'Took off the overdraft and left the creditors.', 'Creditors finance current assets, so they come off.'],
      '₹ 65 lakh',
      ['₹ 90 lakh', 'Gave the current assets.', 'Creditors already finance ₹ 25 lakh of them.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Current assets are ₹ 200 lakh, and other current liabilities ₹ 80 lakh. The company borrows all that the second method allows. It then pays ₹ 20 lakh to its creditors from fresh bank borrowing. Is it still within the ceiling?',
    hints: ['Work out the ceiling before and after.', 'What happens to other current liabilities?'],
    working: 'Before: 150 − 80 = ₹ 70 lakh. After: 150 − 60 = ₹ 90 lakh. Borrowing rises from ₹ 70 lakh to ₹ 90 lakh.',
    explanation: 'Yes, just within it. The ceiling rises by the same ₹ 20 lakh, as less comes from suppliers.',
    choices: [
      ['No, as it had already borrowed the maximum', 'Took the ceiling as fixed.', 'The ceiling moves with other current liabilities.', 'key'],
      'Yes, as the ceiling rises by ₹ 20 lakh as well',
      ['No, as the ceiling falls by ₹ 20 lakh', 'Moved the ceiling the wrong way.', 'With less from suppliers, more is left for the bank.'],
      ['Yes, as payments to creditors do not count', 'Found the right word for a wrong reason.', 'They do count: both the borrowing and the ceiling change.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A firm wants a limit by the turnover method. It forecasts sales of ₹ 5 crore, but sold goods for only ₹ 1.8 crore last year, and its tax returns show the same. What will a careful bank do?',
    hints: ['On which figure does the whole method rest?'],
    working: 'The limit is a share of expected sales. If the forecast is too high, so is the limit.',
    explanation: 'It asks for reasons for the jump and takes a sales figure that it can believe.',
    choices: [
      ['Grant a fifth of ₹ 5 crore, as the method says', 'Applied the method without a look at the figure.', 'The forecast has to be believable.', 'key'],
      ['Refuse, as the method works on past sales only', 'Took the method for one about the past.', 'It uses expected sales, but they need support.'],
      ['Grant a fifth of the assets of the firm instead', 'Changed the base.', 'The method knows no share of assets.'],
      'Ask for proof, and use a sales figure it can believe',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Paper A runs for 60 days and Paper B for 180 days. Both give investors a yield of 7% a year. The issue costs are the same small sum for each issue. Which has the higher yearly cost for the company?',
    hints: ['Over how many days are the issue costs spread?'],
    working: 'The yield is the same. The costs of A are spread over 60 days, and those of B over 180, so they weigh three times as much on A.',
    explanation: 'Paper A. If the money is needed for longer, its costs come again with every new issue.',
    choices: [
      ['Paper B, as interest runs for longer', 'Compared sums, not yearly rates.', 'The question is about the cost a year.', 'key'],
      'Paper A, as its costs are spread over fewer days',
      ['Neither, as the yield is the same for both', 'Left out the issue costs.', 'The yield is what investors get. The company pays more than that.'],
      ['Paper B, as investors take more risk with it', 'Added a risk that is already in the yield.', 'Both yields are given as 7%.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An exporter of leather bags has a firm order and needs money for hides today. The ship will sail in two months, and the buyer will pay three months after that. Which chain of finance fits?',
    hints: ['Which credit comes before shipment, and which after?'],
    working: 'Two months before shipment: packing credit. Three months after it: a bill that the bank discounts. The bill pays off the packing credit.',
    explanation: 'Packing credit first. On shipment, the bank discounts the bill and recovers the packing credit from it.',
    choices: [
      ['Packing credit for all five months', 'Stretched one credit over both halves.', 'Packing credit ends with shipment, when the bill takes over.', 'key'],
      ['A discounted bill today, then packing credit', 'Turned the order round.', 'There is no bill before the goods are shipped.'],
      'Packing credit now, then a discounted bill that repays it',
      ['A bank guarantee now, then a letter of credit', 'Took promises for money.', 'The exporter needs cash to buy hides.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: who pays for the gap?'),
  cardsLevel(T, 2, 'Cards: banks, paper and exports'),
  questionLevel(T, 3, 'recognition', 'Tell the facilities apart', 10, 0.8, { templateIds: ['F27.which-bank-facility', 'F27.which-export-credit', 'F27.true-bank-finance', 'F27.tf-bank-finance'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Gap and methods, step by step', 8, 0.7, { templateIds: ['F27.working-capital-gap', 'F27.first-tandon-method', 'F27.second-tandon-method', 'F27.finance-by-turnover'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Limits and what they cost', 10, 0.7, {
    templateIds: ['F27.drawing-power', 'F27.cash-credit-against-a-loan', 'F27.interest-with-a-loan-part', 'F27.third-tandon-method', 'F27.borrowing-above-the-ceiling'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Paper and exports', 10, 0.7, {
    templateIds: ['F27.discount-on-commercial-paper', 'F27.yearly-cost-of-paper', 'F27.match-parts-of-a-paper-issue', 'F27.rupees-from-an-export-bill', 'F27.interest-on-packing-credit'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Cash credit', definition: 'A running account from which a company draws up to a limit, against stocks and debtors.' },
  { term: 'Drawing power', definition: 'The amount that the stocks and debtors of the month support, after the bank’s margins.' },
  { term: 'Margin', definition: 'The part of the value of a security that a bank does not finance.' },
  { term: 'Working capital gap', definition: 'Current assets less current liabilities other than bank borrowing.' },
  { term: 'Core current assets', definition: 'The level of current assets that a business holds all year round.' },
  { term: 'Maximum permissible bank finance', definition: 'The most that a bank may lend for working capital by one of the Tandon methods.' },
  { term: 'Working capital term loan', definition: 'A loan, repaid in instalments, into which borrowing above the permitted ceiling is turned.' },
  { term: 'Turnover method', definition: 'A way to set the limit of a small borrower as a share of expected sales.' },
  { term: 'Commercial paper', definition: 'An unsecured short-term promise to pay, issued at a discount by a rated borrower.' },
  { term: 'Issuing and paying agent', definition: 'The bank that checks an issue of commercial paper and handles its payments.' },
  { term: 'Packing credit', definition: 'Credit given to an exporter before shipment, to buy, make and pack the goods.' },
  { term: 'Post-shipment credit', definition: 'Credit given to an exporter from shipment until the buyer’s money arrives.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M6',
    unitTitle: 'Working capital management',
    title: 'Financing working capital: bank limits, commercial paper and exports',
    summary:
      'Forms of bank credit and drawing power, the working capital gap and core current assets, bank finance by the three Tandon methods and by turnover, how banks set limits today, the price and yearly cost of commercial paper, and credit for exporters before and after shipment.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
