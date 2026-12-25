/** V20 Valuing shares by free cash flow and multiples: the topic pack. Whose cash flow, which rate, from the firm to one share, multiples and their drivers, like firms, rights and bonus issues. */
import { equityFromFirm, flowToEquity, flowToFirm, justifiedBookMultiple, justifiedEarningsMultiple, lastingValue, presentWorth, priceAfterRights } from '@/engine/investment/firmValue';
import { roundTo, toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { bridgePicture, rightsPicture } from './V20.drawing';

const T = 'V20';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Free cash flow: to the firm, to equity', oneLiner: 'What is left after investment, and for whom?', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Discounting and the terminal value', oneLiner: 'Flow and rate must belong to the same people.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'From the firm to one share', oneLiner: 'Take off the claims of others, add spare assets, divide.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Price to earnings and its drivers', oneLiner: 'Payout ÷ (required return − growth).', links: ['c5', 'c7'] },
  { id: 'c5', title: 'Net assets, book value and sales', oneLiner: 'What a share owns, and when buyers pay more for it.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Value of the firm to EBITDA', oneLiner: 'A multiple that debt does not distort.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Like firms and weights', oneLiner: 'Same growth, same risk, same year, and a reason for each weight.', links: ['c4', 'c6'] },
  { id: 'c8', title: 'Rights and bonus issues', oneLiner: 'More shares, a lower price, and nobody richer.', links: ['c3', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Next year of Suvarna Pumps Ltd, in crore of rupees. */
const YEAR = { ebit: 200, tax: 25, depreciation: 40, capex: 80, workingCapital: 10 };
export const FIRM_FLOW = flowToFirm(YEAR);
export const EQUITY_FLOW = flowToEquity({ profit: (200 - 40) * 0.75, depreciation: 40, capex: 80, workingCapital: 10, borrowed: 30, repaid: 10 });
export const FLOWS = [FIRM_FLOW, 115, 130];
export const FACTORS = [0.893, 0.797, 0.712];
export const END = roundTo(lastingValue(130 * 1.05, 12, 5), 0);
export const FIRM = roundTo(presentWorth(FLOWS, END, FACTORS), 0);
export const CLAIMS = { debt: 450, cash: 60 };
export const EQUITY = equityFromFirm(FIRM, CLAIMS);
export const SHARES = 5;
/** Like firms trade at 7 times EBITDA. */
export const BY_MULTIPLE = equityFromFirm(7 * (YEAR.ebit + YEAR.depreciation), CLAIMS) / SHARES;
const num = (x: number): string => x.toLocaleString('en-IN');
const d2 = (x: number): string => toDecimals(x, 2);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A company has loans, a cost of equity of 15% and an average cost of capital of 11%. An analyst has worked out the cash that is left after investment, **before** interest and repayment of loans. Which step comes next?',
    hints: ['For whom is this cash?'],
    working: 'Cash before payments to lenders is the free cash flow to the firm. It goes with the average cost of capital, 11%.',
    explanation: 'The result is the value of the whole business. The loans come off afterwards.',
    choices: [
      ['Discount it at 15%, and the result is the value of the shares', 'Mixed a flow for all with a rate for shareholders.', 'Lenders have a share in this cash.', 'key'],
      'Discount it at 11%, then take off the loans',
      ['Discount it at 11%, and the result is the value of the shares', 'Forgot the claim of the lenders.', 'The value of the business serves them first.'],
      ['Discount it at 15%, then take off the loans', 'Used the rate of the shareholders.', 'The flow serves lenders as well, who ask for less.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A share trades at ₹ 300. The company offers one new share at ₹ 180 for every three held. A holder of 300 shares sells all the rights at their theoretical value. How much cash does this bring?',
    hints: ['Work out the price after the issue first.'],
    working: 'Price after the issue: (900 + 180) ÷ 4 = ₹ 270. One right: 300 − 270 = ₹ 30. 300 × 30 = ₹ 9,000.',
    explanation: 'The shares fall by ₹ 9,000 in all, and the sale brings ₹ 9,000. The holder is as rich as before.',
    choices: [
      ['₹ 36,000', 'Took 300 − 180 for the value of a right.', 'Three rights buy one share, and the price falls to ₹ 270.', 'key'],
      ['₹ 3,000', 'Counted one right for each new share.', 'Each of the 300 old shares carries one right.'],
      '₹ 9,000',
      ['₹ 12,000', 'Divided the gap of ₹ 120 by three.', 'The gap is spread over four shares: three old ones and the new one.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What could the company pay out?**',
      'A dividend shows what a company **does** pay. Free cash flow shows what it **could** pay once the business has had its new machines and stocks. There are two kinds, and each has its own rate:',
      '',
      '**Free cash flow to the firm** = profit before interest and tax × (1 − tax rate) + depreciation − new fixed assets − rise in working capital. It is there for lenders and shareholders. Discount it at the **average cost of capital**.',
      '',
      '**Free cash flow to equity** = profit after interest and tax + depreciation − new fixed assets − rise in working capital + new loans − loans repaid. It is there for shareholders alone. Discount it at the **cost of equity**.',
      '',
      'Forecast some years one by one. Then comes the **terminal value** at the end of the last year:',
      '- **By growth:** flow of the year after ÷ (rate − lasting growth).',
      '- **By a multiple:** EBITDA of the last year × the multiple at which such firms are sold.',
      '',
      'It is a value of that last year, so it has to be brought back. Growth for ever also needs investment for ever.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a share of Suvarna Pumps',
    md: [
      `Next year, Suvarna Pumps Ltd expects a profit before interest and tax of ₹ 200 crore, depreciation of ₹ 40 crore, new machines for ₹ 80 crore and ₹ 10 crore more working capital. Tax is 25%.`,
      '',
      `**1. Flow to the firm, year 1:** 200 × 0.75 + 40 − 80 − 10 = **₹ ${FIRM_FLOW} crore**. (With interest of ₹ 40 crore, new loans of ₹ 30 crore and repayments of ₹ 10 crore, the flow to equity is 120 + 40 − 80 − 10 + 20 = ₹ ${EQUITY_FLOW} crore.)`,
      `**2. Terminal value:** flows of ₹ 115 crore and ₹ 130 crore follow, then growth of 5%. At 12%: 130 × 1.05 ÷ 0.07 = **₹ ${num(END)} crore** at the end of year 3.`,
      `**3. Value of the business:** the table adds up to **₹ ${num(FIRM)} crore**.`,
      `**4. To one share:** ${num(FIRM)} − loans of ${CLAIMS.debt} + spare cash of ${CLAIMS.cash} = ₹ ${num(EQUITY)} crore. With 5 crore shares: **₹ ${d2(EQUITY / SHARES)}**.`,
      '',
      `**5. A second look:** like firms trade at 7 times EBITDA. 7 × (200 + 40) = ₹ 1,680 crore for the business, and (1,680 − 450 + 60) ÷ 5 = **₹ ${d2(BY_MULTIPLE)}** a share. The two estimates lie only ₹ ${d2(Math.abs(EQUITY / SHARES - BY_MULTIPLE))} apart. At a price of ₹ 300, the share would be priced above both of them.`,
    ].join('\n'),
    table: {
      caption: 'Value of the business (₹ crore)',
      head: ['Year', 'Flow or value', 'Factor at 12%', 'Present value'],
      rows: [
        ...FLOWS.map((f, i) => [String(i + 1), String(f), toDecimals(FACTORS[i] as number, 3), d2(f * (FACTORS[i] as number))]),
        ['End of 3', num(END), toDecimals(FACTORS[2] as number, 3), num(roundTo(END * (FACTORS[2] as number), 2))],
      ],
    },
  },
  {
    type: 'diagram',
    svg: bridgePicture({ firm: FIRM, ...CLAIMS }),
    alt: `Four blocks from left to right. The business is worth ${num(FIRM)} crore rupees. Loans of 450 crore come off. Spare cash of 60 crore is added. What is left is the equity of ${num(EQUITY)} crore.`,
  },
  {
    type: 'text',
    md: [
      '**Multiples: how does the market price like firms?**',
      'A multiple sets the price against one figure of the company. Behind each stands a formula for steady growth g and required return k:',
      '',
      '- **Price ÷ next year’s earnings** = payout ÷ (k − g).',
      '- **Price ÷ book value** = (return on equity − g) ÷ (k − g). It is above 1 only if the company earns more than k.',
      '- **Price ÷ next year’s sales** = margin × payout ÷ (k − g). It works for a firm with a loss, but margins must be alike.',
      '- **PEG ratio** = price-earnings ratio ÷ growth in per cent. The usual reading: the lower, the less you pay for growth, and below 1 the share may be priced low. In an exam, give this reading, then its limits: it leaves out risk and payout, and it trusts a forecast of growth.',
      '- **Value of the firm ÷ EBITDA**: the value of the firm is market value of the shares + loans − cash. Preference shares and outside owners of subsidiaries are added too. It suits firms with different debt. But EBITDA hides what new machines cost.',
      '',
      '**Four rules for like firms**',
      '- Look for like growth, risk and payout, and not only for the same trade.',
      '- Take special gains and losses out first. Leave out firms whose ratio makes no sense.',
      '- Multiple and figure must be of the **same year** and belong to the **same people**.',
      '- If you use several multiples, give each a weight and say why.',
      '',
      'Multiples only compare. If a whole trade is priced high, so is your result.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**When there is no market price: net assets, yield, and their average**',
      'For a company whose shares are not listed, exams often ask for three older measures:',
      '',
      '- **Net asset value** = (assets at current value − debts − preference capital) ÷ equity shares. It shows what a share would bring if the company were closed.',
      '- **Yield value** = earnings for each share ÷ normal rate of earnings, or level dividend ÷ normal rate of dividend. It shows what a share is worth while the business goes on. Use the figures of next year.',
      '- **Fair value** = the average of the two. It is a convention, useful for a settlement between owners.',
      '',
      'Say that net assets of ₹ 900 lakh belong to 5 lakh shares, each earns ₹ 36, and 15% is normal. Net asset value: ₹ 180. Yield value: 36 ÷ 0.15 = ₹ 240. Fair value: ₹ 210. The yield value is higher, as the assets earn 20%.',
      '',
      '**Partly paid shares:** a holder first gets back what has been paid on the share. The surplus is then divided as the question says, often equally among all equity shares. The articles may also give preference holders a part of it.',
      '',
      '**When the number of shares changes**',
      '**Rights issue:** holders may buy new shares below the market price. In theory, the price afterwards is',
      '(old shares × old price + new shares × issue price) ÷ all shares.',
      '**Value of a right** = old price − price afterwards. A holder can use the rights or sell them, and is as rich as before either way. Only a right that lapses is lost.',
      '**Bonus issue:** the same with an issue price of nil. Earnings, dividend and book value for each share fall in step, so the multiples stay as they were. Paper 11 has more on it in the topic on dividends.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: rightsPicture(),
    alt: 'A rights issue of one new share for four. Four old shares at 250 rupees and 200 rupees paid in make five shares at 240 rupees, 1,200 rupees in all.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why use two methods if one gives an answer?**',
      'Because they fail in different ways. Cash flows depend on **your** forecast. Move the lasting growth by a point, and the result jumps. Multiples depend on the **market’s** mood. In a boom, they call everything fair.',
      '',
      'If both lie close together, your confidence may grow a little. If they are far apart, do not average them at once. Ask which growth the multiple takes for granted, and whether you believe it. The gap is often the most useful part of the work.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Free cash flow to the firm', 'EBIT × (1 − tax) + depreciation − new fixed assets − rise in working capital.', '150 + 40 − 80 − 10 = ₹ 100 crore.', 'Taking off interest.'),
  card('c1', 'Free cash flow to equity', 'Profit after tax + depreciation − new fixed assets − rise in working capital + new loans − loans repaid.', '120 + 40 − 80 − 10 + 20 = ₹ 90 crore.', 'Leaving out the loans.'),
  card('c1', 'Growth has to be paid for', 'Part of the profit to put back = growth ÷ return on new capital.', '6% ÷ 24% = a quarter of the profit.', 'Letting profit grow for ever without investment.'),
  card('c2', 'Which rate for which flow?', 'Flow to the firm: average cost of capital. Flow to equity: cost of equity.', '11% and 15%.', 'Crossing the two pairs.'),
  card('c2', 'Terminal value by growth', 'Flow of the year after ÷ (rate − growth), at the end of the last forecast year.', '136.5 ÷ 0.07 = ₹ 1,950 crore.', 'Using the flow of the last year itself.'),
  card('c2', 'Terminal value by a multiple', 'EBITDA of the last year × multiple.', '210 × 9 = ₹ 1,890 crore.', 'Forgetting to bring it back to today.'),
  card('c3', 'From the firm to the equity', '− loans − preference shares − outside owners + spare cash + assets not needed.', '1,662 − 450 + 60 = ₹ 1,272 crore.', 'Dividing the value of the firm by the shares.'),
  card('c3', 'Debentures that will become shares', 'Do not take them off. Count the new shares.', '₹ 5,420 crore ÷ (12 + 2) crore shares.', 'Taking them off and counting the shares as well.'),
  card('c4', 'Justified price-earnings ratio', 'Payout ÷ (k − g), on next year’s earnings.', '0.60 ÷ (0.12 − 0.08) = 15.', 'Using it on last year’s earnings.'),
  card('c4', 'What raises the ratio?', 'Higher payout, higher growth, lower required return, the others unchanged.', 'k from 12% to 11%: 15 becomes 20.', 'Raising growth without lowering the payout. Growth has to be paid for.'),
  card('c4', 'PEG ratio', 'Price-earnings ratio ÷ growth in per cent. The usual reading: below 1, the share may be priced low for its growth.', '16 ÷ 18 = 0.89.', 'Taking the lowest PEG for a proof. Risk and payout are left out.'),
  card('c5', 'Justified price to book value', '(Return on equity − g) ÷ (k − g).', '(15 − 6) ÷ (12 − 6) = 1.5.', 'Taking g off below only.'),
  card('c5', 'Justified price to sales', 'Margin × payout ÷ (k − g).', '5% × 0.75 ÷ 0.08 = 0.47.', 'Comparing firms with different margins.'),
  card('c5', 'Net asset value of a share', '(Assets at current value − debts − preference capital) ÷ equity shares.', '₹ 900 lakh ÷ 5 lakh shares = ₹ 180.', 'Using old book values for land.'),
  card('c5', 'Yield value and fair value', 'Yield value: earnings for each share ÷ normal rate. Fair value: average of net asset value and yield value.', '36 ÷ 0.15 = ₹ 240; (180 + 240) ÷ 2 = ₹ 210.', 'Using the normal rate of earnings on the dividend.'),
  card('c6', 'Value of the firm', 'Market value of the shares + loans − cash.', '2,700 + 560 − 110 = ₹ 3,150 crore.', 'Adding the cash.'),
  card('c6', 'Why EBITDA with the whole firm?', 'It is earned before interest, for lenders and shareholders.', 'Two like firms, one with loans: same multiple, different share prices.', 'Dividing the value of the shares alone by EBITDA.'),
  card('c6', 'What does EBITDA hide?', 'The cost of new machines, tax and working capital.', 'A steel maker needs far more than a software house.', 'Taking it for free cash flow.'),
  card('c7', 'When are firms alike?', 'Same growth, risk, payout and way of booking, not only the same goods.', 'A drone maker is no yardstick for ploughs.', 'Averaging whatever is listed in the trade.'),
  card('c7', 'Weighted value', 'Sum of value × weight.', '532 × 0.60 + 275 × 0.25 + 352 × 0.15 = ₹ 440.75.', 'Choosing weights to reach a wanted price.'),
  card('c8', 'Price after a rights issue', '(Old shares × price + new shares × issue price) ÷ all shares.', '(4 × 250 + 200) ÷ 5 = ₹ 240.', 'Averaging the two prices without the numbers.'),
  card('c8', 'Value of a right', 'Price before − price after, for each old share.', '250 − 240 = ₹ 10.', 'Taking market price less issue price.'),
  card('c8', 'Bonus issue and multiples', 'Price, earnings and book value for each share fall in step. The multiples stay.', '₹ 800 and ₹ 40 become ₹ 400 and ₹ 20: 20 times both.', 'Halving the ratio.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A company reports a profit after tax of ₹ 90 crore, 30% more than last year. Depreciation is ₹ 25 crore. It spent ₹ 70 crore on new plant, debtors and stocks grew by ₹ 85 crore, and what it owes to suppliers grew by ₹ 15 crore. It took new loans of ₹ 60 crore. What is the free cash flow to equity, and what does it say?',
    hints: ['Working capital: debtors and stocks less what is owed to suppliers.'],
    working: 'Rise in working capital: 85 − 15 = 70. Flow: 90 + 25 − 70 − 70 + 60 = ₹ 35 crore.',
    explanation: 'It is ₹ 35 crore, and without the new loans it would be −₹ 25 crore. The profit is tied up in debtors and stocks. A reader should ask why they grew so much.',
    choices: [
      ['₹ 105 crore: the higher profit has brought cash', 'Left out the working capital.', 'Much of the profit is still owed by customers or lies in the store.', 'key'],
      ['₹ 5 crore: suppliers have taken nearly all of the cash', 'Added the rise in suppliers’ credit to the use of cash.', 'If the company pays its suppliers later, it keeps cash.'],
      '₹ 35 crore: it is above nil only because of new loans',
      ['−₹ 25 crore: nothing is left for shareholders', 'Left out the new loans.', 'They bring cash in this year, though it has to be repaid later.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A share trades at 25 times next year’s earnings. The company pays out 40%, and holders require 12%. Which steady growth does this ratio take for granted, and which return on kept money would that need?',
    hints: ['Solve payout ÷ (k − g) = 25 for g. Then use growth = part kept × return.'],
    working: 'k − g = 0.40 ÷ 25 = 1.6%, so g = 10.4%. Return = 10.4% ÷ 0.60 = 17.3%.',
    explanation: 'Growth of 10.4% for ever, with 17.3% on all new money. Few firms can keep this up. The market may expect some fast years, and then less.',
    choices: [
      ['Growth of 8%, with a return of 13.3%', 'Took the earnings yield, 1 ÷ 25 = 4%, off the required return.', 'Holders receive only 40% of the earnings, so the yield is 1.6%.', 'key'],
      'Growth of 10.4%, with a return of 17.3%',
      ['Growth of 10.4%, with a return of 26%', 'Divided by the part paid out.', 'Growth comes from the 60% that is kept.'],
      ['Growth of 9.6%, with a return of 16%', 'Used the part that is kept for the dividend yield.', '0.60 ÷ 25 = 2.4%. The dividend is the other 40%.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Two makers of tiles have an EBITDA of ₹ 200 crore each. Asha Tiles has no loans, Bina Tiles has loans of ₹ 800 crore. Both are worth 8 times EBITDA as whole firms, with 10 crore shares each and no spare cash. The multiple of the trade falls to 7. How far do the two shares fall?',
    hints: ['Work out the value of a share for both, before and after.'],
    working: 'Asha: 160 to 140, a fall of 12.5%. Bina: (1,600 − 800) ÷ 10 = 80 to (1,400 − 800) ÷ 10 = 60, a fall of 25%.',
    explanation: 'Both shares fall by ₹ 20. For Bina, this is a quarter of the value, as the loans do not shrink with the business.',
    choices: [
      ['Both by 12.5%, as both multiples fall by one eighth', 'Took the firm for the share.', 'The loans of Bina stay at ₹ 800 crore.', 'key'],
      ['Asha by 12.5%, Bina by 6.25%, as lenders bear half of the loss', 'Shared the loss with the lenders.', 'Lenders keep their full claim. Shareholders bear all of it.'],
      ['Asha by 25%, Bina by 12.5%, as loans steady the price', 'Turned the effect round.', 'Loans make the share swing more.'],
      'Asha by 12.5%, Bina by 25%, as its loans stay the same',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company earns 9% on equity and grows by 5%. Holders require 13%. The share trades at its book value of ₹ 200. What does the formula for steady growth say?',
    hints: ['Justified ratio of price to book value: (return on equity − g) ÷ (k − g).'],
    working: '(9 − 5) ÷ (13 − 5) = 0.5. Value: 200 × 0.5 = ₹ 100.',
    explanation: 'At ₹ 200, the share is priced above its estimated value of ₹ 100. Equity that earns less than holders require is worth less than it cost.',
    choices: [
      ['Value ₹ 200, as net assets are worth what the books say', 'Took book value for value.', 'This holds only if the company earns the 13% required.', 'key'],
      ['Value ₹ 138.46, as 9 ÷ 13 of book value', 'Left out the growth.', 'Growth comes off both rates.'],
      'Value ₹ 100, so the share is priced above it',
      ['Value ₹ 400, so the share is priced below it', 'Turned the ratio round.', 'A return below the required one gives a ratio below 1.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A report values a family firm at the price-earnings ratio of three listed giants of its trade, 24. The firm is small, sells to two customers, and its owner works without a salary. The report calls ₹ 24 lakh for each lakh of profit “the market’s own verdict”. What is the strongest objection?',
    hints: ['Compare risk, and look at how the profit came about.'],
    working: 'Risk is higher and the shares cannot be sold at once, so the ratio should be lower. The profit is too high, as a manager’s salary is missing.',
    explanation: 'Both the multiple and the profit are too high here, so the errors add up. A proper salary comes off first. Then a lower multiple is used, with a reason.',
    choices: [
      ['A multiple may never be used for a firm that is not listed', 'Made up a rule.', 'It may be used with care, if differences are allowed for.', 'key'],
      ['Three firms are too few, and thirty would have settled it', 'Asked for more of the wrong yardstick.', 'Thirty giants are no better a likeness than three.'],
      ['The ratio should have been worked out on sales, as profit can be shaped', 'Changed the figure and kept the fault.', 'Risk and size would still be ignored.'],
      'The firm is riskier, and its profit lacks the cost of a manager',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: cash, multiples and the way to one share'),
  cardsLevel(T, 2, 'Cards: flows, rates, multiples, rights'),
  questionLevel(T, 3, 'recognition', 'Whose cash, and which method?', 10, 0.8, { templateIds: ['V20.what-to-do-with-the-item', 'V20.match-the-term', 'V20.which-way-to-value'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From cash flow to a share', 8, 0.7, { templateIds: ['V20.free-cash-flow-to-the-firm', 'V20.free-cash-flow-to-equity', 'V20.terminal-value-of-the-firm', 'V20.value-of-a-share-from-the-firm', 'V20.share-value-from-a-firm-multiple'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Multiples and their drivers', 10, 0.7, { templateIds: ['V20.price-to-earnings-that-growth-justifies', 'V20.required-return-inside-the-ratio', 'V20.price-to-book-that-returns-justify', 'V20.price-to-sales-that-margins-justify', 'V20.average-of-net-assets-and-yield', 'V20.true-of-multiples'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 7, 'medium', 'Like firms and new shares', 10, 0.7, { templateIds: ['V20.weighted-value-from-three-multiples', 'V20.average-multiple-without-the-odd-firm', 'V20.price-after-a-rights-issue', 'V20.value-of-a-right', 'V20.loss-if-the-rights-lapse'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Hard cases and faulty reports', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Free cash flow to the firm', definition: 'Cash that a business leaves for its lenders and shareholders after tax and investment. Exams often write FCFF.' },
  { term: 'Free cash flow to equity', definition: 'Cash that is left for shareholders after tax, investment, interest and loans taken and repaid. Exams often write FCFE.' },
  { term: 'Terminal value (of a firm)', definition: 'The value, at the end of the last forecast year, of all cash flows that come later.' },
  { term: 'Enterprise value', definition: 'The value of the whole business: market value of the shares plus loans and other claims, less spare cash. Exams often write EV.' },
  { term: 'EBITDA', definition: 'Profit before interest, tax, depreciation and amortisation.' },
  { term: 'Justified multiple', definition: 'The multiple that follows from payout, growth and required return, in place of the one that the market shows.' },
  { term: 'PEG ratio', definition: 'Price-earnings ratio divided by the expected growth of earnings in per cent.' },
  { term: 'Price to sales ratio', definition: 'Price of a share divided by the sales for each share.' },
  { term: 'Net asset value of a share', definition: 'Assets at current value less all debts and preference capital, for each equity share.' },
  { term: 'Yield value of a share', definition: 'The price at which its expected earnings, or its level dividend, bring just the normal rate for such shares.' },
  { term: 'Fair value of a share (average)', definition: 'The plain average of net asset value and yield value. A convention for shares without a market price.' },
  { term: 'Comparable firms', definition: 'Companies with like growth, risk, payout and trade, whose multiples serve as a yardstick.' },
  { term: 'Theoretical price after a rights issue', definition: 'The average of old price and issue price, weighted by the numbers of old and new shares. It is also called the ex-rights price.' },
  { term: 'Value of a right', definition: 'The amount by which the price of an old share falls once it no longer carries the right to buy new shares.' },
  { term: 'Minority interest', definition: 'The part of a subsidiary that belongs to owners outside the group.' },
];

/** Figures printed on cards, for the test. */
export const ON_CARDS = { earnings: justifiedEarningsMultiple(60, 12, 8), cheaper: justifiedEarningsMultiple(60, 11, 8), book: justifiedBookMultiple(15, 12, 6), rights: priceAfterRights(250, 4, 1, 200) };

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M6',
    unitTitle: 'Equity and bond valuation and evaluation of performance',
    title: 'Valuing shares by free cash flow and multiples',
    summary: 'Free cash flow to the firm and to equity with the rate that belongs to each; the terminal value by growth or by a multiple; the way from the firm to one share; price to earnings, book value and sales, and what drives them; the value of the firm to EBITDA; net asset value, yield value and their average for shares without a market price; like firms and weights; and what rights and bonus issues do to a price.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
