/**
 * F30 Leverage and EBIT-EPS analysis: the topic pack. One company shows all three degrees, and then compares three
 * ways of paying for an expansion.
 */
import { toDecimals } from '@/engine/math/round';
import { earningsPerShare, financialBreakEven, financialLeverage, indifferenceEbit, operatingLeverage } from '@/engine/finance/capital';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F30';

const concepts: Concept[] = [
  { id: 'c1', title: 'From sales down to earnings per share', oneLiner: 'Two sets of fixed charges stand between sales and the shareholder.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Operating leverage', oneLiner: 'Contribution ÷ EBIT. Fixed operating cost makes profit swing more than sales.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Financial leverage', oneLiner: 'EBIT ÷ profit left for equity before tax. Interest and preference dividend enlarge the swing.', links: ['c1', 'c4', 'c6'] },
  { id: 'c4', title: 'Combined leverage', oneLiner: 'The first degree × the second: from sales straight to earnings per share.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Reading a degree', oneLiner: 'It holds at one level only, grows near break-even, and is negative in a loss.', links: ['c2', 'c3'] },
  { id: 'c6', title: 'Does debt help the shareholders?', oneLiner: 'Yes, while the money earns more than it costs. Below the financial break-even nothing is left.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Earnings per share and the indifference point', oneLiner: 'The operating profit at which two plans give the same earnings per share.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'From earnings to the choice of a plan', oneLiner: 'Price per share, the swing in profit and the room for more debt count too.', links: ['c7', 'c4'] },
];

// ---------------------------------------------------------------- the worked example, in lakhs of rupees

export const FIRM = { sales: 100, variable: 60, fixed: 20, interest: 4, tax: 25, shares: 2 } as const;
const contribution = FIRM.sales - FIRM.variable;
const ebit = contribution - FIRM.fixed;
/** The expansion: ₹ 40 lakh by 1 lakh shares at ₹ 40, by a loan at 10%, or by 10% preference shares. */
export const PLANS = {
  shares: { interest: 4, preference: 0, shares: 3 },
  loan: { interest: 8, preference: 0, shares: 2 },
  preference: { interest: 4, preference: 4, shares: 2 },
} as const;
export const EXPECTED = 28;
const eps = (e: number, p: keyof typeof PLANS) => earningsPerShare(e, PLANS[p], FIRM.tax);
export const FIGURES = {
  o: operatingLeverage(contribution, FIRM.fixed),
  f: financialLeverage(ebit, FIRM.interest),
  now: earningsPerShare(ebit, { interest: 4, preference: 0, shares: 2 }, FIRM.tax),
  up: earningsPerShare(contribution * 1.1 - FIRM.fixed, { interest: 4, preference: 0, shares: 2 }, FIRM.tax),
  eps: { shares: eps(EXPECTED, 'shares'), loan: eps(EXPECTED, 'loan'), preference: eps(EXPECTED, 'preference') },
  loanPoint: indifferenceEbit(PLANS.shares, PLANS.loan, FIRM.tax),
  preferencePoint: indifferenceEbit(PLANS.shares, PLANS.preference, FIRM.tax),
  breakEven: financialBreakEven(4, 4, FIRM.tax),
} as const;
const F = FIGURES;
const m = (n: number) => toDecimals(n, 2);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Sales of the company in the example fall by 15%. What happens to its profit before interest and tax?',
    conventions: ['Selling prices, variable cost of a unit and fixed cost do not change.'],
    hints: ['The degree works downwards in the same way.'],
    working: 'Operating leverage is 2, so profit falls by 15% × 2 = 30%, from ₹ 20 lakh to ₹ 14 lakh. Check: contribution of ₹ 34 lakh less ₹ 20 lakh.',
    explanation: 'It falls by 30%. The fixed cost of ₹ 20 lakh stays, whatever happens to sales.',
    choices: [
      ['It falls by 15%', 'Let profit move in step with sales.', 'Contribution moves in step with sales, but fixed cost does not.', 'key'],
      'It falls by 30%',
      ['It falls by 37.5%', 'Used the combined degree.', 'That is the fall in earnings per share, after interest.'],
      ['It falls by 7.5%', 'Divided by the degree.', 'Leverage enlarges a change.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the example, what do shareholders earn per share under each plan if the profit before interest and tax is ₹ 16 lakh?',
    hints: ['What is special about ₹ 16 lakh?'],
    working: 'New shares: (16 − 4) × 75% ÷ 3 = ₹ 3. Loan: (16 − 8) × 75% ÷ 2 = ₹ 3. Preference shares: ((16 − 4) × 75% − 4) ÷ 2 = ₹ 2.50.',
    explanation: 'New shares and loan both give ₹ 3, for this is their point of indifference. Preference shares give ₹ 2.50, as their dividend saves no tax.',
    choices: [
      ['₹ 3 under all of the three plans', 'Took one point for all pairs of plans.', 'Each pair has its own point. For new shares and preference shares it is ₹ 20 lakh.', 'key'],
      ['Nothing under any of the three plans', 'Took the point for a break-even.', 'The plans break even at far lower profits.'],
      ['₹ 3 with the loan, and ₹ 2 with new shares', 'Forgot the lower interest if shares are issued.', 'Profit after tax is ₹ 9 lakh there, for 3 lakh shares.'],
      '₹ 3 with new shares or loan, and less with preference',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why does profit move more than sales?**',
      'A small push on a long lever lifts a heavy stone. Fixed charges do the same to profit. If sales rise and some costs stay still, the extra contribution all goes to profit. If sales fall, the costs still have to be paid.',
      '',
      'There are two sets of fixed charges:',
      '- **Fixed operating cost**, such as rent, salaries and depreciation. It stands between contribution and operating profit. The effect is **operating leverage**.',
      '- **Fixed cost of finance**, such as interest and preference dividend. It stands between operating profit and what is left for equity shares. The effect is **financial leverage**.',
      '',
      'The operating profit in the middle is called **EBIT**: earnings before interest and tax. The figure at the end is **EPS**: earnings per share.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three degrees, and a rise of 10% in sales',
    md: [
      'Sona Lamps Ltd has 2 lakh equity shares and no preference shares. Tax is 25%.',
      '',
      `**Operating leverage** = contribution ÷ EBIT = 40 ÷ 20 = **${m(F.o)}**.`,
      `**Financial leverage** = EBIT ÷ profit before tax = 20 ÷ 16 = **${m(F.f)}**.`,
      `**Combined leverage** = 2 × 1.25 = **${m(F.o * F.f)}**, or 40 ÷ 16.`,
      '',
      `Now sales rise by 10%. EBIT rises by 10% × 2 = 20%, and earnings per share by 20% × 1.25 = 25%, from ₹ ${m(F.now)} to ₹ ${m(F.up)}. The table shows the same, line by line.`,
    ].join('\n'),
    table: {
      caption: 'Sona Lamps Ltd (₹ lakh)',
      head: ['Particulars', 'Now', 'Sales up by 10%', 'Change'],
      rows: [
        ['Sales', '100', '110', '10%'],
        ['Less: Variable cost', '60', '66', '10%'],
        ['Contribution', '40', '44', '10%'],
        ['Less: Fixed operating cost', '20', '20', 'Nil'],
        ['EBIT', '20', '24', '20%'],
        ['Less: Interest', '4', '4', 'Nil'],
        ['Profit before tax', '16', '20', '25%'],
        ['Less: Tax at 25%', '4', '5', '25%'],
        ['For equity shares', '12', '15', '25%'],
        ['Earnings per share', `₹ ${m(F.now)}`, `₹ ${m(F.up)}`, '25%'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Three things to know about a degree**',
      '- **It holds at one level.** At sales of ₹ 100 lakh the operating leverage is 2. At ₹ 110 lakh it is 44 ÷ 24 = 1.83. The further a company is above break-even, the lower its degree.',
      '- **It shows the margin of safety.** Sales can fall by 100% ÷ 2 = 50% before the operating profit is gone.',
      '- **It is negative in a loss.** If contribution is ₹ 15 lakh and fixed cost ₹ 20 lakh, the degree is 15 ÷ (−5) = −3. This does not mean that sales do harm. A rise of 1% in sales makes the loss 3% smaller.',
      '',
      '**Preference shares** need one more step. Their dividend is paid after tax, so it uses up more profit before tax than its own amount. With tax at 25%, a dividend of ₹ 3 lakh needs 3 ÷ 75% = ₹ 4 lakh.',
      'Financial leverage = EBIT ÷ (EBIT − interest − preference dividend ÷ (1 − tax rate)).',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: shares, loan or preference shares?',
    steps: [
      { title: 'The three plans', md: 'Sona Lamps Ltd needs ₹ 40 lakh. It can issue 1 lakh equity shares at ₹ 40, take a loan at 10%, or issue 10% preference shares. After the expansion it expects an EBIT of ₹ 28 lakh.' },
      { title: 'Earnings per share at the expected EBIT', md: `New shares: (28 − 4) × 75% ÷ 3 = **₹ ${m(F.eps.shares)}**. Loan: (28 − 8) × 75% ÷ 2 = **₹ ${m(F.eps.loan)}**. Preference shares: ((28 − 4) × 75% − 4) ÷ 2 = **₹ ${m(F.eps.preference)}**.` },
      { title: 'Point of indifference: shares and loan', md: `Set the two equal: (EBIT − 4) ÷ 3 = (EBIT − 8) ÷ 2. Tax drops out. EBIT = **₹ ${F.loanPoint} lakh**. Above it the loan is ahead, and below it the new shares are.` },
      { title: 'Point of indifference: shares and preference shares', md: `The dividend of ₹ 4 lakh needs 4 ÷ 75% = ₹ 5.33 lakh before tax. (EBIT − 4) ÷ 3 = (EBIT − 4 − 5.33) ÷ 2 gives EBIT = **₹ ${F.preferencePoint} lakh**.` },
      { title: 'Loan and preference shares never meet', md: `Both plans have 2 lakh equity shares. At 10% each, interest saves tax and the dividend does not. So the loan is ahead at every EBIT at which the company pays tax.` },
      { title: 'Look at the price as well', md: 'Suppose the market pays 12 times earnings if shares are issued, but only 9 times with the loan. The price is then 6 × 12 = **₹ 72** against 7.50 × 9 = **₹ 67.50**. Higher earnings per share do not always mean a higher price.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does debt help in one year and hurt in another?**',
      'A lender takes a fixed sum, in good years and bad. So the shareholders keep all that borrowed money earns above its interest, and they make up all that it earns below.',
      '',
      'If capital earns 15% and a loan costs 10%, each ₹ 100 of loan leaves ₹ 5 for the shareholders. If capital earns only 7%, each ₹ 100 takes ₹ 3 from them. The use of fixed-charge money to lift the return on equity is called **trading on equity**.',
      '',
      'So the question is never only “How much more per share?” It is also “How sure is the profit?” A company whose sales swing widely, or whose fixed operating cost is high, does well to keep its debt low.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'EBIT', 'Earnings before interest and tax: contribution less fixed operating cost.', 'Contribution ₹ 40 lakh − fixed cost ₹ 20 lakh = ₹ 20 lakh.', 'Taking interest off before calling it EBIT.'),
  card('c1', 'Earnings per share', '((EBIT − interest) × (1 − tax rate) − preference dividend) ÷ number of equity shares.', '((20 − 4) × 75% − 0) ÷ 2 lakh shares = ₹ 6.', 'Taking the preference dividend off before tax.'),
  card('c2', 'Degree of operating leverage', 'Contribution ÷ EBIT.', '40 ÷ 20 = 2: sales up by 1%, EBIT up by 2%.', 'Putting sales on top.'),
  card('c2', 'Margin of safety from the degree', '100% ÷ degree of operating leverage.', 'Degree 2.5: sales can fall by 40%.', 'Taking this for the break-even sales.'),
  card('c3', 'Degree of financial leverage', 'EBIT ÷ (EBIT − interest − preference dividend ÷ (1 − tax rate)).', '20 ÷ (20 − 4) = 1.25.', 'Using the profit after tax below the line.'),
  card('c3', 'A preference dividend, before tax', 'Dividend ÷ (1 − tax rate).', '₹ 3 lakh at 25% tax: ₹ 4 lakh.', 'Treating it like interest.'),
  card('c4', 'Degree of combined leverage', 'Operating degree × financial degree, or contribution ÷ profit before tax if there are no preference shares.', '2 × 1.25 = 2.5.', 'Adding the two degrees.'),
  card('c4', 'What does combined leverage link?', 'A change in sales with the change in earnings per share.', 'Sales up by 10% at 2.5: earnings per share up by 25%.', 'Using it for the change in EBIT.'),
  card('c5', 'A negative degree of operating leverage', 'The company makes an operating loss. More sales make the loss smaller.', 'Contribution 15, fixed cost 20: 15 ÷ (−5) = −3.', 'Reading it as “more sales, less profit”.'),
  card('c5', 'How does the degree change as sales grow?', 'It falls towards 1.', '2 at sales of ₹ 100 lakh, and 1.83 at ₹ 110 lakh.', 'Using one degree at every level.'),
  card('c6', 'Trading on equity', 'Using money with a fixed charge to lift the return to equity shareholders. It works if the money earns more than it costs.', 'Earns 15%, costs 10%: 5% is left for equity.', 'Thinking that it always helps.'),
  card('c6', 'Financial break-even point', 'Interest + preference dividend ÷ (1 − tax rate). At this EBIT, earnings per share are nil.', '4 + 3 ÷ 75% = ₹ 8 lakh.', 'Adding the dividend as it stands.'),
  card('c7', 'Point of indifference', 'The EBIT at which two plans give the same earnings per share.', '(EBIT − 4) ÷ 3 = (EBIT − 8) ÷ 2: ₹ 16 lakh.', 'Taking it for a point without profit.'),
  card('c7', 'Which plan is ahead above the point of indifference?', 'The one with the larger fixed charge and fewer shares.', 'At ₹ 28 lakh: loan ₹ 7.50, new shares ₹ 6.', 'Choosing the loan below the point.'),
  card('c8', 'Price of a share under a plan', 'Earnings per share × price-earnings ratio.', '₹ 7.50 × 9 = ₹ 67.50, but ₹ 6 × 12 = ₹ 72.', 'Choosing by earnings per share alone.'),
  card('c8', 'High operating leverage: how much debt?', 'Little. The two degrees multiply, and earnings would swing too widely.', '4 × 1.2 = 4.8, but 4 × 3 = 12.', 'Thinking that the two offset one another.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which change makes earnings per share swing more widely with sales, although profit at the present level of sales stays the same?',
    hints: ['Which cost will still be there if sales drop?'],
    working: 'A fixed salary has to be paid at any level of sales. A commission falls when sales fall.',
    explanation: 'Fixed cost in place of variable cost. Profit is the same today, but it now rises and falls faster.',
    choices: [
      ['A fixed salary gives way to a sales commission', 'Turned the effect round.', 'Commission is variable, so it softens the swing.', 'key'],
      ['Each share of ₹ 10 is split into two of ₹ 5', 'Took a change in number for a change in risk.', 'Earnings per share halve, but they swing by the same percentage.'],
      'A sales commission gives way to a fixed salary',
      ['A loan is repaid out of an issue of equity shares', 'Took less interest for more leverage.', 'With less interest, the swing gets smaller.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The operating leverage of a company is 4 at sales of ₹ 60 lakh. What is it at sales of ₹ 90 lakh?',
    conventions: ['Selling price, variable cost of a unit and fixed cost do not change.'],
    hints: ['Give the profit at ₹ 60 lakh any value, such as 1. What are contribution and fixed cost then?'],
    working: 'Let EBIT be 1. Contribution is 4 and fixed cost 3. At 1.5 times the sales, contribution is 6 and EBIT 3. The degree is 6 ÷ 3 = 2.',
    explanation: 'It is 2. Fixed cost is now spread over more contribution, so the lever is shorter.',
    choices: [
      ['4.00, as fixed cost has not changed', 'Took the degree as the same at all levels.', 'The profit has changed, and the degree with it.', 'key'],
      ['6.00, as sales are 1.5 times as high', 'Raised the degree with sales.', 'It falls as the company moves away from break-even.'],
      ['2.67, as the degree falls with sales', 'Divided 4 by 1.5.', 'The degree does not fall in simple proportion. Work out contribution and profit.'],
      '2.00, as profit is 3 times what it was',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company has EBIT of ₹ 12 lakh, interest of ₹ 5 lakh, a preference dividend of ₹ 4.2 lakh and tax at 30%. What is left for the equity shareholders?',
    hints: ['Work down line by line.'],
    working: 'Profit before tax: 12 − 5 = ₹ 7 lakh. After tax: ₹ 4.9 lakh. After the preference dividend: ₹ 0.7 lakh. Check: break-even is 5 + 4.2 ÷ 70% = ₹ 11 lakh, and 70% of the ₹ 1 lakh above it is ₹ 0.7 lakh.',
    explanation: '₹ 0.7 lakh. EBIT is only ₹ 1 lakh above the financial break-even point of ₹ 11 lakh.',
    choices: [
      ['₹ 1.96 lakh', 'Took the preference dividend off before tax.', 'It is paid out of profit after tax.', 'key'],
      '₹ 0.70 lakh',
      ['₹ 2.80 lakh', 'Left out the tax.', 'Tax at 30% is due on the ₹ 7 lakh.'],
      ['₹ 4.90 lakh', 'Stopped at the profit after tax.', 'Preference shareholders are paid first.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company compares a loan at 9% with preference shares at 9% for the same sum. It pays tax at 30% and makes good profits. Where is the point of indifference between the two?',
    hints: ['How many equity shares are there under each plan?'],
    working: 'The number of equity shares is the same. The loan costs 9% × 70% = 6.3% after tax, and the preference shares cost 9%. The gap is the same at every profit on which tax is paid.',
    explanation: 'There is none. The two lines run side by side, and the loan is always ahead by the tax it saves.',
    choices: [
      ['At the EBIT that just covers the 9%', 'Took a break-even point for a crossing.', 'At that profit the loan leaves nothing. The preference dividend needs even more.', 'key'],
      'Nowhere, as the loan is ahead throughout',
      ['Everywhere, as both of them cost 9%', 'Left out the tax.', 'Interest saves tax and the dividend does not.'],
      ['At 9% ÷ 70%, which is an EBIT of 12.9%', 'Raised the dividend, and stopped there.', 'This is the profit before tax that the dividend needs, and not a point at which both plans are level.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Plan A gives earnings of ₹ 10 a share, and Plan B gives ₹ 9 with less debt. The price-earnings ratio is 9 under Plan A. What ratio must the market give under Plan B for its share price to be at least as high?',
    hints: ['Work out the price under Plan A first.'],
    working: 'Price under Plan A: 10 × 9 = ₹ 90. Plan B: 90 ÷ 9 = 10.',
    explanation: 'At least 10. One extra year’s earnings in the multiple makes up for ₹ 1 less per share.',
    choices: [
      ['9 times, the same as under Plan A', 'Compared the multiples and not the prices.', 'At 9 times, Plan B gives a price of only ₹ 81.', 'key'],
      ['8.1 times, which is a tenth lower', 'Lowered the multiple with the earnings.', 'Lower earnings need a higher multiple to reach the same price.'],
      '10 times, as 9 × 10 gives a price of ₹ 90',
      ['11 times, as Plan A has a lead of ₹ 1', 'Added the gap in earnings to the multiple twice.', 'At 11 times, the price would be ₹ 99.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: two levers between sales and shareholders'),
  cardsLevel(T, 2, 'Cards: degrees, break-even and indifference'),
  questionLevel(T, 3, 'recognition', 'Which lever is it?', 10, 0.8, {
    templateIds: ['F30.true-statements-on-leverage', 'F30.which-leverage-goes-up', 'F30.match-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['F30.earnings-per-share-from-operating-profit', 'F30.degree-of-operating-leverage', 'F30.degree-of-financial-leverage'],
  }),
  questionLevel(T, 5, 'guided', 'Both levers, and preference shares', 8, 0.7, {
    templateIds: ['F30.degree-of-combined-leverage', 'F30.financial-leverage-with-preference-shares', 'F30.financial-break-even'],
    handwrittenIds: hwIds(T, 3),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What the degrees tell', 10, 0.7, {
    templateIds: ['F30.break-even-sales-from-operating-leverage', 'F30.change-in-earnings-from-a-change-in-sales', 'F30.fall-in-sales-that-wipes-out-earnings', 'F30.negative-operating-leverage', 'F30.three-statements-on-the-degrees'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Loan or shares?', 8, 0.7, {
    templateIds: ['F30.does-the-loan-help-equity', 'F30.indifference-point-of-shares-and-loan', 'F30.tf-earnings-and-plans', 'F30.plan-with-the-higher-earnings-per-share'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Leverage', definition: 'The effect of fixed charges, which make profit move by a larger percentage than sales; also called gearing for the financial kind.' },
  { term: 'EBIT', definition: 'Earnings before interest and tax: the profit from operations.' },
  { term: 'EPS', definition: 'Earnings per share: profit left for equity shareholders ÷ number of equity shares.' },
  { term: 'Degree of operating leverage', definition: 'Percentage change in EBIT for a change of 1% in sales, at a stated level of sales.' },
  { term: 'Degree of financial leverage', definition: 'Percentage change in EPS for a change of 1% in EBIT, at a stated level of EBIT.' },
  { term: 'Degree of combined leverage', definition: 'Percentage change in EPS for a change of 1% in sales; also called total leverage.' },
  { term: 'Trading on equity', definition: 'The use of funds with a fixed charge to raise the return to equity shareholders.' },
  { term: 'Financial break-even point', definition: 'The EBIT at which nothing is left for equity shareholders.' },
  { term: 'Point of indifference', definition: 'The EBIT at which two plans of finance give the same EPS.' },
  { term: 'Price-earnings ratio', definition: 'Market price of a share ÷ earnings per share.' },
  { term: 'Business risk', definition: 'The risk that operating profit varies, because of the trade and its fixed operating cost.' },
  { term: 'Financial risk', definition: 'The added risk to shareholders that comes from debt and preference shares.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M7',
    unitTitle: 'Financing decision of a firm',
    title: 'Leverage and EBIT-EPS analysis',
    summary:
      'Operating, financial and combined leverage at a stated level, what high and negative degrees mean, the financial break-even point, earnings per share under plans with shares, loans and preference shares, the point of indifference between them, and the step from earnings to the price of a share.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
