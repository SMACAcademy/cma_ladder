/**
 * F29 Capital structure theories: the topic pack. Two companies that differ only in their debt are valued by each
 * theory in turn.
 */
import { toDecimals } from '@/engine/math/round';
import { averageCost, leveredEquityCost, valueWithDebt } from '@/engine/finance/capital';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F29';

const concepts: Concept[] = [
  { id: 'c1', title: 'Does the mix change the value?', oneLiner: 'Value = equity + debt. A lower overall cost makes the same profit worth more.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'Net income approach', oneLiner: 'Both costs are fixed, so every loan lowers the overall cost and adds value.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Net operating income approach', oneLiner: 'The overall cost is fixed. Dearer equity uses up the gain from cheap debt.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Traditional view', oneLiner: 'Some debt helps and too much hurts, so there is a best range in between.', links: ['c2', 'c3', 'c8'] },
  { id: 'c5', title: 'Modigliani and Miller without tax', oneLiner: 'Value comes from what the assets earn, and not from how the claims are cut.', links: ['c3', 'c6', 'c7'] },
  { id: 'c6', title: 'Arbitrage', oneLiner: 'Investors sell the dearer company and buy its like, until both have the same value.', links: ['c5'] },
  { id: 'c7', title: 'Modigliani and Miller with tax', oneLiner: 'Interest saves tax. Permanent debt adds tax rate × debt to the value.', links: ['c5', 'c8'] },
  { id: 'c8', title: 'Trade-off, pecking order and signals', oneLiner: 'Tax saved against the cost of trouble; kept profit first; what an issue tells investors.', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- the worked example, in lakhs of rupees

export const EX = { profit: 18, k: 15, debt: 40, kd: 9, tax: 25, part: 10 } as const;
const interest = (EX.debt * EX.kd) / 100;
const niEquity = ((EX.profit - interest) * 100) / EX.k;
const plain = (EX.profit * 100) / EX.k;
const taxedPlain = (EX.profit * (100 - EX.tax)) / EX.k;
export const VIEW = [
  { debt: 0, kd: 0, ke: 15 },
  { debt: 20, kd: 8, ke: 15.5 },
  { debt: 40, kd: 8.5, ke: 17.5 },
  { debt: 60, kd: 11, ke: 23 },
] as const;
export const FIGURES = {
  ni: { equity: niEquity, value: niEquity + EX.debt, k0: (EX.profit * 100) / (niEquity + EX.debt) },
  noi: { value: plain, equity: plain - EX.debt, ke: ((EX.profit - interest) * 100) / (plain - EX.debt) },
  mm: leveredEquityCost(EX.k, EX.kd, EX.debt, plain - EX.debt),
  view: VIEW.map((v) => averageCost([{ amount: v.debt, cost: v.kd }, { amount: 100 - v.debt, cost: v.ke }])),
  freed: ((niEquity + EX.debt - plain) * EX.part) / 100,
  tax: {
    plain: taxedPlain,
    value: valueWithDebt(taxedPlain, EX.debt, EX.tax),
    ke: leveredEquityCost(EX.k, EX.kd, EX.debt, valueWithDebt(taxedPlain, EX.debt, EX.tax) - EX.debt, EX.tax),
    k0: (EX.profit * (100 - EX.tax)) / valueWithDebt(taxedPlain, EX.debt, EX.tax),
  },
} as const;
const F = FIGURES;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Geared Ltd in the example raises its debt from ₹ 40 lakh to ₹ 60 lakh at 9% and buys back shares with it. By the net operating income approach, what happens to its cost of equity?',
    conventions: ['There is no tax. Operating profit and the overall cost of 15% stay the same.'],
    hints: ['What is the equity worth after the change, and what is left for it each year?'],
    working: 'Value of the company: ₹ 120 lakh. Equity: ₹ 60 lakh. Left after interest: 18 − 5.4 = ₹ 12.6 lakh. 12.6 ÷ 60 = 21%.',
    explanation: 'It rises from 18% to 21%. Debt is now as large as equity, so the premium is the whole gap of 15% − 9% = 6%.',
    choices: [
      ['It stays at 18%, as the profit is the same', 'Took the cost of equity as fixed.', 'That is the net income approach. Here the overall cost is fixed.', 'key'],
      'It rises to 21%, as shareholders bear more risk',
      ['It falls to 15%, as cheap debt replaces equity', 'Gave the overall cost.', 'The overall cost is 15% before and after.'],
      ['It rises to 27%, as debt has gone up by half', 'Raised the rate in step with debt.', 'Only the premium grows with debt ÷ equity.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the case with tax at 25%, by how much does the value of the company go up if it takes a further ₹ 20 lakh of permanent debt to buy back shares?',
    hints: ['What part of each rupee of debt is saved in tax for ever?'],
    working: 'Tax rate × added debt = 25% × ₹ 20 lakh = ₹ 5 lakh. The value goes from ₹ 100 lakh to ₹ 105 lakh.',
    explanation: 'By ₹ 5 lakh. The interest rate does not matter here, because the saving is discounted at that same rate.',
    choices: [
      ['By ₹ 20 lakh, which is the whole of the debt', 'Added the debt itself.', 'The debt replaces equity. Only the tax saved is new value.', 'key'],
      ['By ₹ 0.45 lakh, which is a year’s tax saved', 'Counted one year only.', 'The saving of 25% × ₹ 1.8 lakh comes every year.'],
      'By ₹ 5 lakh, which is the tax rate × the debt',
      ['Not at all, as the mix makes no difference', 'Gave the case without tax.', 'With tax on companies, interest saves tax and dividends do not.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The question**',
      'A company earns ₹ 18 lakh a year from its assets. It can be financed by equity alone, or by equity and debt. The assets stay the same. **Can the company become worth more just by changing the mix?**',
      '',
      'Each theory gives its own answer. They all start from the same simple picture:',
      '- The profit before interest is the same every year, and all of it is paid out.',
      '- Debt is raised to buy back shares, or the other way round. So only the mix changes, and not the assets.',
      '- Value of the company = value of equity + value of debt.',
      '- Overall cost of capital = yearly operating profit ÷ value of the company, as long as there is no tax.',
      '',
      'The profit is fixed. So a lower overall cost and a higher value are one and the same thing.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two approaches, two answers',
    md: [
      'Plain Ltd and Geared Ltd each earn an operating profit of ₹ 18 lakh. Plain Ltd has no debt. Its cost of equity is 15%, so it is worth 18 ÷ 15% = ₹ 120 lakh. Geared Ltd has debt of ₹ 40 lakh at 9%. There is no tax.',
      '',
      `**Net income approach.** Shareholders of Geared Ltd still ask 15%. They get 18 − 3.6 = ₹ 14.4 lakh. Equity is worth 14.4 ÷ 15% = ₹ ${F.ni.equity} lakh. With the debt, the company is worth **₹ ${F.ni.value} lakh**. The overall cost is 18 ÷ 136 = **${toDecimals(F.ni.k0, 2)}%**.`,
      '',
      `**Net operating income approach.** The overall cost stays at 15%. So the company is worth **₹ ${F.noi.value} lakh**, just like Plain Ltd. Equity is what is left: 120 − 40 = ₹ ${F.noi.equity} lakh. Its cost is 14.4 ÷ 80 = **${F.noi.ke}%**.`,
    ].join('\n'),
    table: {
      caption: 'Geared Ltd by the two approaches (₹ lakh)',
      head: ['Particulars', 'Net income', 'Net operating income'],
      rows: [
        ['What is held fixed', 'Cost of equity, 15%', 'Overall cost, 15%'],
        ['Operating profit', '18.0', '18.0'],
        ['Less: Interest', '3.6', '3.6'],
        ['Left for equity', '14.4', '14.4'],
        ['Value of equity', String(F.ni.equity), String(F.noi.equity)],
        ['Value of debt', '40', '40'],
        ['Value of the company', String(F.ni.value), String(F.noi.value)],
        ['Cost of equity', '15%', `${F.noi.ke}%`],
        ['Overall cost', `${toDecimals(F.ni.k0, 2)}%`, '15%'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The traditional view stands in between**',
      'Up to a point, lenders and shareholders hardly mind some debt. So the overall cost falls. Later shareholders grow uneasy, and the gain is used up. In the end lenders grow uneasy too, and the overall cost rises. The curve looks like a saucer, and the best mix lies at its bottom.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The traditional view: an example',
      head: ['Debt as a part of funds', 'Cost of debt', 'Cost of equity', 'Overall cost'],
      rows: VIEW.map((v, i) => [`${v.debt}%`, v.debt === 0 ? '—' : `${v.kd}%`, `${v.ke}%`, `${toDecimals(F.view[i] as number, 1)}%`]),
    },
  },
  {
    type: 'steps',
    title: 'Modigliani and Miller: the proof by arbitrage',
    steps: [
      { title: 'Suppose the values differ', md: 'Say Geared Ltd is worth ₹ 136 lakh, with equity at ₹ 96 lakh, and Plain Ltd is worth ₹ 120 lakh. An investor owns 10% of the shares of Geared Ltd, worth ₹ 9.6 lakh. The income is 10% × 14.4 = ₹ 1.44 lakh.' },
      { title: 'Sell, and borrow in person', md: 'The investor sells the shares for ₹ 9.6 lakh, and borrows 10% of the debt of Geared Ltd, ₹ 4 lakh, at the same 9%. This personal loan is called **home-made leverage**. It keeps the risk as it was.' },
      { title: 'Buy the cheaper company', md: 'For ₹ 12 lakh the investor buys 10% of Plain Ltd. The income is 10% × 18 = ₹ 1.8 lakh, less interest of ₹ 0.36 lakh. That is ₹ 1.44 lakh, as before.' },
      { title: 'Count the gain', md: `Money in: 9.6 + 4 = ₹ 13.6 lakh. Money out: ₹ 12 lakh. So **₹ ${toDecimals(F.freed, 1)} lakh** is left over, for the same income and the same risk.` },
      { title: 'The gap closes', md: 'Others do the same. Shares of Geared Ltd fall and those of Plain Ltd rise, until both companies are worth the same. If Plain Ltd were the dearer one, investors would move the other way: they would sell it and buy both shares and debt of Geared Ltd.' },
      { title: 'What this means for the cost of equity', md: `Cost of equity = overall cost + (overall cost − cost of debt) × debt ÷ equity = 15% + (15% − 9%) × 40 ÷ 80 = **${F.mm}%**.` },
    ],
  },
  {
    type: 'text',
    md: [
      '**Now bring in tax on companies**',
      'Interest is allowed for tax, and dividends are not. Let tax be 25%.',
      `- Without debt: 18 × 75% ÷ 15% = ₹ ${F.tax.plain} lakh.`,
      `- With permanent debt of ₹ 40 lakh, add tax rate × debt = ₹ 10 lakh. The value is **₹ ${F.tax.value} lakh**.`,
      `- Equity is worth 100 − 40 = ₹ 60 lakh. Its cost is 15% + 6% × 40 ÷ 60 × 75% = **${F.tax.ke}%**.`,
      `- The overall cost after tax is 13.5 ÷ 100 = **${F.tax.k0}%**, below 15%.`,
      '',
      'Taken to its end, this would call for almost nothing but debt. Real companies do not go that far, for the proof leaves things out. A person cannot borrow as cheaply as a company. Dealing costs money. And heavy debt brings costs of its own.',
      '',
      '**Three ideas closer to real life**',
      '- **Trade-off theory.** Debt saves tax, but it also brings the danger of **financial distress**: lost customers, forced sales, legal costs. The best level is where one more loan costs as much as it saves. Companies with safe, solid assets can carry more.',
      '- **Pecking order theory.** Companies use kept profit first, then debt, and new shares last. They have no target mix. This explains why many very profitable companies owe little.',
      '- **Signalling.** Managers know more than investors. New shares make investors suspect that the price is high. A promise to pay interest shows trust in future cash flows.',
      '',
      '**What a board looks for in a sound mix**',
      '- **Return**: use debt as long as it adds to what the shareholders earn.',
      '- **Safety**: interest and repayments must be met even in a weak year.',
      '- **Flexibility**: keep some power to borrow for a later need.',
      '- **Control**: lenders have no votes, and new shareholders have.',
      '- **Timing and cost of issue**: shares sell well in a strong market, and small issues are dear.',
      '- **The need and the law**: a lasting need calls for lasting funds, and limits set by law or by lenders must be kept.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why can the mix not create value in a world without tax?**',
      'Cut a cake into two pieces or into eight. It is the same cake. The assets earn ₹ 18 lakh, whoever gets the money. Lenders take a safe piece, and shareholders take the risky rest. If the safe piece is larger, the rest is riskier, and it is worth less per rupee of income.',
      'Tax changes this, because the tax office takes a piece too. With more interest its piece is smaller, and more is left for lenders and shareholders together. So the gain is not made by debt. It is taken from the tax office.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Value of a company', 'Market value of equity + market value of debt.', '₹ 80 lakh + ₹ 40 lakh = ₹ 120 lakh.', 'Taking the debt off.'),
  card('c1', 'Business risk and financial risk', 'Business risk comes from the trade. Financial risk is what debt adds for the shareholders.', 'Two mills with the same trade: only the one with loans has financial risk.', 'Saying that debt changes the business risk.'),
  card('c2', 'Net income approach: what is fixed?', 'The cost of debt and the cost of equity. So the overall cost falls with each loan.', '15% and 9%: 13.24% with ₹ 40 lakh of debt.', 'Holding the overall cost fixed.'),
  card('c2', 'Net income approach: value', '(Operating profit − interest) ÷ cost of equity + debt.', '14.4 ÷ 15% + 40 = ₹ 136 lakh.', 'Forgetting to add the debt.'),
  card('c3', 'Net operating income approach: value', 'Operating profit ÷ overall cost. Equity = this value − debt.', '18 ÷ 15% = ₹ 120 lakh, of which equity ₹ 80 lakh.', 'Taking the interest off first.'),
  card('c3', 'Net operating income approach: cost of equity', '(Operating profit − interest) ÷ value of equity. It rises with debt.', '14.4 ÷ 80 = 18%.', 'Keeping it at 15%.'),
  card('c4', 'Traditional view', 'The overall cost first falls, then stays level, and in the end rises as debt grows.', '15%, 14%, 13.9% and 15.8% at 0%, 20%, 40% and 60% of debt.', 'Seeing no best mix.'),
  card('c5', 'Modigliani and Miller, without tax', 'Two companies with the same business risk and profit are worth the same, whatever their mix.', 'Both are worth ₹ 120 lakh.', 'Thinking that they deny the risk of debt.'),
  card('c5', 'Cost of equity by Modigliani and Miller', 'Overall cost + (overall cost − cost of debt) × debt ÷ equity.', '15% + 6% × 40 ÷ 80 = 18%.', 'Using debt ÷ total value.'),
  card('c5', 'Main assumptions of Modigliani and Miller', 'Free dealing without cost, equal knowledge, the same borrowing rate for all, all profit paid out and no tax.', 'If a person pays 14% and a company 9%, the proof fails.', 'Leaving out the borrowing rate.'),
  card('c6', 'Arbitrage, when the company with debt is dearer', 'Sell its shares, borrow in person, and buy shares of the company without debt.', 'Same income of ₹ 1.44 lakh, and ₹ 1.6 lakh left over.', 'Leaving out the personal loan.'),
  card('c6', 'Arbitrage, when the company without debt is dearer', 'Sell its shares, and buy shares and debt of the other company in the same proportion.', '10% of its shares and 10% of its debt.', 'Buying only the shares.'),
  card('c7', 'Value with debt, when there is tax', 'Value without debt + tax rate × permanent debt.', '₹ 90 lakh + 25% × ₹ 40 lakh = ₹ 100 lakh.', 'Adding the whole debt.'),
  card('c7', 'Cost of equity with tax', 'All-equity cost + (all-equity cost − cost of debt) × debt ÷ equity × (1 − tax rate).', '15% + 6% × 40 ÷ 60 × 75% = 18%.', 'Leaving out the tax factor.'),
  card('c8', 'Trade-off theory', 'Borrow until the added cost of distress equals the added saving of tax.', 'A power company can carry much debt, and a software company little.', 'Counting only the tax.'),
  card('c8', 'Pecking order', 'Kept profit, then debt, and new shares last. There is no target mix.', 'Needs ₹ 90 crore, keeps ₹ 40 crore: it borrows before it issues shares.', 'Putting shares before debt.'),
  card('c8', 'What makes a mix of funds sound?', 'It adds to return, leaves the company safe in weak years, keeps room to borrow, and does not upset control.', 'Steady sales allow more debt than uneven sales.', 'Looking at the lowest cost alone.'),
  card('c8', 'What does an issue of new shares signal?', 'Often that managers find the price high, so the price tends to fall.', 'A drop of a few per cent on the day of the news.', 'Reading every issue as a sign of growth.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company issues debentures of ₹ 2 crore and uses the money to buy back its own shares. Which of these changes at once, in the picture that the theories use?',
    hints: ['Where did the money go?'],
    working: 'The money goes from lenders to those who sell their shares. No asset is bought or sold.',
    explanation: 'Only the mix of funds. That is how the theories set apart the effect of debt from the effect of growth.',
    choices: [
      ['The assets of the company', 'Thought that the money stays in the company.', 'It is paid to the shareholders who sell.', 'key'],
      ['The operating profit', 'Mixed up interest and operations.', 'Interest comes after operating profit.'],
      'The mix of debt and equity',
      ['The business risk', 'Mixed up two kinds of risk.', 'The trade is the same. It is the financial risk that grows.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'By Modigliani and Miller, without tax, a company moves from no debt to half debt. A shareholder says: “My expected return has gone up, so I am better off.” What is the best reply?',
    hints: ['What else has gone up?'],
    working: 'The expected return on the shares rises, but so does the return that investors ask for, as the shares are riskier. The two match.',
    explanation: 'The higher return only pays for higher risk. The value of the shares held is no greater than before.',
    choices: [
      ['Yes, for a higher return is a gain in any case', 'Looked at return and not at risk.', 'A riskier share must offer more, just to be worth the same.', 'key'],
      'No, for the higher return just pays for more risk',
      ['No, for the expected return does not go up', 'Denied the rise in return.', 'The cost of equity does rise with debt ÷ equity.'],
      ['Yes, for debt has lowered the overall cost', 'Used the net income approach.', 'Here the overall cost does not move.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Geared Ltd is worth ₹ 130 lakh, of which ₹ 50 lakh is debt at 8%. Plain Ltd, with the same profit and risk, is worth ₹ 120 lakh. An investor owns 5% of the shares of Geared Ltd and switches, with a personal loan. How much cash is left, for the same income?',
    conventions: ['There are no taxes and no dealing costs, and the investor can borrow at 8%.'],
    hints: ['What are 5% of the shares worth? What is 5% of the debt?'],
    working: 'Sale: 5% × ₹ 80 lakh = ₹ 4 lakh. Loan: 5% × ₹ 50 lakh = ₹ 2.5 lakh. Cost of 5% of Plain Ltd: ₹ 6 lakh. Left: 6.5 − 6 = ₹ 0.5 lakh.',
    explanation: '₹ 50,000. It is 5% of the gap of ₹ 10 lakh between the two companies.',
    choices: [
      ['₹ 10,00,000', 'Gave the whole gap in value.', 'The investor holds only 5% of it.', 'key'],
      '₹ 50,000',
      ['₹ 2,50,000', 'Gave the personal loan.', 'The loan is used up in buying the new shares.'],
      ['₹ 20,000', 'Gave the yearly interest on the personal loan.', 'It is paid out of the higher income from Plain Ltd.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Which company can carry the most debt by the trade-off theory?',
    hints: ['Who saves the most tax, and who loses the least in a crisis?'],
    working: 'Steady profit means that tax is saved every year. Pipelines keep their worth even if the owner changes.',
    explanation: 'The gas pipeline company. It has steady profit to set the interest against, and assets that hold their value.',
    choices: [
      ['A new drug maker that still earns no profit', 'Looked for the need for money, and not for the power to borrow.', 'It has no tax to save, and its value lies in research.', 'key'],
      ['An advertising firm with a few star designers', 'Overlooked what would be left in a crisis.', 'The designers can walk out at any time.'],
      ['A dealer in fashion goods with uneven sales', 'Overlooked the swings in profit.', 'In a bad season there may be nothing to pay the interest from.'],
      'A gas pipeline company with long contracts',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'With tax at 25%, a company without debt is worth ₹ 300 lakh. What permanent debt, used to buy back shares, would raise its value to ₹ 325 lakh by Modigliani and Miller?',
    hints: ['Tax rate × debt must give the rise.'],
    working: 'Rise wanted: ₹ 25 lakh. 25% of the debt must be ₹ 25 lakh, so the debt is ₹ 100 lakh.',
    explanation: '₹ 100 lakh. Of the new value of ₹ 325 lakh, lenders hold ₹ 100 lakh and shareholders ₹ 225 lakh. With the ₹ 100 lakh paid out to them, shareholders have ₹ 325 lakh in all.',
    choices: [
      ['₹ 25 lakh', 'Took the rise itself as the debt.', 'Each rupee of debt adds only 25 paise.', 'key'],
      '₹ 100 lakh',
      ['₹ 33 lakh', 'Divided by 75%.', 'The value added is the tax saved, which is 25% of the debt.'],
      ['₹ 325 lakh', 'Took the whole value as debt.', 'That much debt would add over ₹ 80 lakh.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: can the mix of funds create value?'),
  cardsLevel(T, 2, 'Cards: theories, formulas and assumptions'),
  questionLevel(T, 3, 'recognition', 'Which theory says so?', 10, 0.8, {
    templateIds: ['F29.true-statements-on-the-mix', 'F29.which-view-is-this', 'F29.match-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['F29.value-by-the-net-income-approach', 'F29.value-of-equity-by-the-operating-income-approach', 'F29.new-shares-by-the-pecking-order'],
  }),
  questionLevel(T, 5, 'guided', 'Costs that move and costs that do not', 8, 0.7, {
    templateIds: ['F29.overall-cost-by-the-net-income-approach', 'F29.cost-of-equity-by-the-operating-income-approach', 'F29.cost-of-equity-by-modigliani-and-miller'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Tax, distress and the order of sources', 10, 0.7, {
    templateIds: ['F29.value-with-debt-and-tax', 'F29.best-debt-by-the-trade-off', 'F29.three-statements-on-modigliani-and-miller', 'F29.tf-debt-in-real-life'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Arbitrage step by step', 8, 0.7, {
    templateIds: ['F29.arbitrage-in-the-other-direction', 'F29.cash-freed-by-arbitrage', 'F29.added-income-from-arbitrage'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Capital structure', definition: 'The mix of debt, preference shares and equity that finances a company.' },
  { term: 'Net operating income', definition: 'Profit before interest and tax; also called EBIT or operating profit.' },
  { term: 'Net income', definition: 'What is left for equity shareholders after interest, and after tax where there is any.' },
  { term: 'Overall cost of capital', definition: 'The return that all the funds together must earn; also called the overall capitalisation rate.' },
  { term: 'Capitalisation rate', definition: 'The rate by which a level yearly income is divided to find its value.' },
  { term: 'Arbitrage', definition: 'Selling something where it is dear and buying its like where it is cheap, until the prices meet.' },
  { term: 'Home-made leverage', definition: 'Borrowing by an investor in person, in place of borrowing by the company.' },
  { term: 'Tax shield', definition: 'The tax saved because interest is allowed as an expense.' },
  { term: 'Financial distress', definition: 'A state in which a company can hardly meet its debts, with all the losses that this brings.' },
  { term: 'Trade-off theory', definition: 'The idea that the best debt balances tax saved against the expected cost of distress.' },
  { term: 'Pecking order theory', definition: 'The idea that companies use kept profit first, then debt, and new shares last.' },
  { term: 'Signalling', definition: 'What investors read into a decision of managers, who know more than they do.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M7',
    unitTitle: 'Financing decision of a firm',
    title: 'Capital structure theories',
    summary:
      'Whether the mix of debt and equity can change the value of a company: the net income, net operating income and traditional views, Modigliani and Miller without and with tax, arbitrage worked step by step, and the trade-off, pecking order and signalling ideas.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
