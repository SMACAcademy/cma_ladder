/**
 * F12 Financial scores: the topic pack. Why ratios are joined into one figure, Altman's score in three versions with
 * its zones, the eight indices of Beneish and the direction of the cut-off, Piotroski's nine points, and their limits.
 */
import { toDecimals } from '@/engine/math/round';
import { ALTMAN, BENEISH, altmanScore, beneishScore } from '@/engine/finance/statements';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F12';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why ratios are joined into a score', oneLiner: 'One ratio can mislead. A tested mix of ratios answers one question.', links: ['c2', 'c5', 'c7'] },
  { id: 'c2', title: 'Altman’s original Z-score', oneLiner: 'Five weighted ratios for listed manufacturers, one of them from the market.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'The two later versions', oneLiner: 'One for unlisted manufacturers, and one with four ratios for other firms.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Zones and their limits', oneLiner: 'Safe, grey or distress. Each version has its own limits.', links: ['c2', 'c3', 'c8'] },
  { id: 'c5', title: 'The eight figures of Beneish', oneLiner: 'Signs that profit may have been managed, mostly this year against last year.', links: ['c6'] },
  { id: 'c6', title: 'The M-score and its cut-off', oneLiner: 'A score above −1.78 is the warning.', links: ['c5', 'c8'] },
  { id: 'c7', title: 'Piotroski’s nine points', oneLiner: 'Four for profitability, three for funding, two for efficiency.', links: ['c1', 'c8'] },
  { id: 'c8', title: 'How far to trust a score', oneLiner: 'A score starts the questions. It does not end them.', links: ['c4', 'c6', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Figures of Tapi Ltd in lakh of rupees. Used by the lesson and worked again by the test. */
export const TAPI = { assets: 500, working: 75, retained: 100, pbit: 60, market: 360, liabilities: 300, sales: 600 } as const;
const R = { x1: TAPI.working / TAPI.assets, x2: TAPI.retained / TAPI.assets, x3: TAPI.pbit / TAPI.assets, x4: TAPI.market / TAPI.liabilities, x5: TAPI.sales / TAPI.assets };
export const Z = altmanScore('public', R);
/** A firm in which nothing changed and profit equals cash. */
export const FLAT = beneishScore({ dsri: 1, gmi: 1, aqi: 1, sgi: 1, depi: 1, sgai: 1, tata: 0, lvgi: 1 });
const f2 = (x: number) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 2)}`;
const w = ALTMAN.public.weights;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A listed cement maker has a Z-score of 2.4 in Altman’s original model. How should this be read?',
    hints: ['The limits are 1.81 and 2.99.'],
    working: '2.4 lies between 1.81 and 2.99.',
    explanation: 'In the grey zone the model gives no clear answer, so other evidence is needed.',
    choices: [
      ['The company is safe, as the score is far above nil', 'Used nil as the limit.', 'The safe zone begins above 2.99.', 'key'],
      ['The company will fail, as the score is below 2.99', 'Took the grey zone for the distress zone.', 'The distress zone lies below 1.81, and even there failure is not certain.'],
      'The company is in the grey zone, so look at more evidence',
      ['The score has no meaning for a maker of cement', 'Took a manufacturer for a firm outside the model.', 'A listed manufacturer is what the model was built for.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Three companies have M-scores of −2.9, −1.9 and −1.2. Which of them gives a warning at a cut-off of −1.78?',
    hints: ['Put the four figures on a line, from the smallest to the largest.'],
    working: '−2.9 < −1.9 < −1.78 < −1.2.',
    explanation: 'Only −1.2 is greater than −1.78.',
    choices: [
      ['The one with −2.9', 'Took the figure farthest from nil for the worst.', 'A smaller score is the better one here.', 'key'],
      ['The ones with −2.9 and −1.9', 'Read the cut-off the wrong way round.', 'These two lie below the cut-off.'],
      'The one with −1.2',
      ['None of them, as all are below nil', 'Used nil as the cut-off.', 'The cut-off is −1.78.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Many ratios, one question**',
      'A doctor does not judge a patient by the pulse alone. Several readings are taken together. With companies it is the same: one good ratio can hide three bad ones. A **score** joins several figures with fixed weights and answers one question. Three scores are well known:',
      '- **Altman’s Z-score**: how close is the firm to financial distress? High is good.',
      '- **Beneish’s M-score**: how likely is it that profit was managed? High is bad.',
      '- **Piotroski’s F-score**: in how many of nine ways is the firm sound or getting better? High is good.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Altman’s model in three versions',
      head: ['Weight of', 'Listed manufacturer', 'Unlisted manufacturer', 'Other firms'],
      rows: [
        ['Working capital ÷ total assets', String(w[0]), '0.717', '6.56'],
        ['Retained earnings ÷ total assets', String(w[1]), '0.847', '3.26'],
        ['Profit before interest and tax ÷ total assets', String(w[2]), '3.107', '6.72'],
        ['Equity ÷ total liabilities', `${w[3]}, at **market** value`, '0.420, at **book** value', '1.05, at **book** value'],
        ['Sales ÷ total assets', '1.0 (0.999 in the first paper)', '0.998', 'Left out'],
        ['Distress zone', 'Below 1.81', 'Below 1.23', 'Below 1.10'],
        ['Safe zone', 'Above 2.99', 'Above 2.90', 'Above 2.60'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: Tapi Ltd, a listed maker of engines',
    md: `In lakh of rupees: total assets ${TAPI.assets}, working capital ${TAPI.working}, retained earnings ${TAPI.retained}, profit before interest and tax ${TAPI.pbit}, market value of equity ${TAPI.market}, total liabilities ${TAPI.liabilities}, sales ${TAPI.sales}. The original model fits.`,
    table: {
      caption: 'Z-score of Tapi Ltd',
      head: ['Ratio', 'Value', 'Weight', 'Product'],
      rows: [
        ['Working capital ÷ total assets', f2(R.x1), '1.2', f2(1.2 * R.x1)],
        ['Retained earnings ÷ total assets', f2(R.x2), '1.4', f2(1.4 * R.x2)],
        ['Profit before interest and tax ÷ total assets', f2(R.x3), '3.3', toDecimals(3.3 * R.x3, 3)],
        ['Market value of equity ÷ total liabilities', f2(R.x4), '0.6', f2(0.6 * R.x4)],
        ['Sales ÷ total assets', f2(R.x5), '1.0', f2(R.x5)],
        ['**Z-score**', '—', '—', `**${f2(Z)}**, grey zone`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Beneish’s M-score: eight figures',
    steps: [
      { title: 'Receivables, weight 0.92', md: 'Debtors ÷ sales, this year over last year. Above 1: debtors grew faster than sales.' },
      { title: 'Gross margin, weight 0.528', md: '**Last** year’s margin over this year’s. Above 1: the margin got worse.' },
      { title: 'Asset quality, weight 0.404', md: 'Share of assets that are neither current nor plant, this year over last year. Above 1: costs may have been turned into assets.' },
      { title: 'Sales growth, weight 0.892', md: 'This year’s sales over last year’s. Growth is not guilt, but it brings pressure.' },
      { title: 'Depreciation, weight 0.115', md: '**Last** year’s rate over this year’s. Above 1: assets are written off more slowly.' },
      { title: 'Selling and office expenses, weight −0.172', md: 'Their share of sales, this year over last year.' },
      { title: 'Accruals, weight 4.679', md: '(Profit from continuing business − operating cash) ÷ total assets. A high figure means that profit rests on book entries.' },
      { title: 'Leverage, weight −0.327', md: 'Debt ÷ total assets, this year over last year. Debt here is long-term debt **and** current liabilities.' },
      { title: 'Add up', md: `Add the weighted figures to **−4.84**. A firm in which nothing changed, and whose profit is all cash, scores ${f2(FLAT)}. A score **above −1.78** is a warning.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Piotroski’s nine points: each earns 1 or 0',
      head: ['Group', 'The point is earned if'],
      rows: [
        ['Profitability', 'Net profit ÷ opening total assets is positive'],
        ['Profitability', 'Operating cash ÷ opening total assets is positive'],
        ['Profitability', 'The return on assets is higher than last year'],
        ['Profitability', 'Operating cash is larger than net profit'],
        ['Funding and liquidity', 'Long-term debt ÷ average total assets is **lower** than last year'],
        ['Funding and liquidity', 'The current ratio is higher than last year'],
        ['Funding and liquidity', 'No new equity shares were issued'],
        ['Efficiency', 'The gross margin is higher than last year'],
        ['Efficiency', 'Sales ÷ opening total assets are higher than last year'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why is a score never the last word?**',
      '- **It was built on certain firms.** Altman’s and Beneish’s models leave out banks and other financial firms. Use the version that fits.',
      '- **It speaks of likelihood.** Sound firms can land in the distress zone, and honest firms can score above −1.78.',
      '- **It is only as good as the accounts.** If profit was dressed up, the Z-score and the F-score are wrong as well.',
      '- **It looks back.** A new order, a strike or a court case is not in it.',
      '- **It hides the reason.** Two firms with the same score can have quite different troubles. Go back to the ratios.',
      '',
      '**The bands of the F-score.** Here a score of 8 or 9 is strong, and one of 0 to 2 is weak. The first study called only 0 and 1 weak, so write down the band that you use.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Three scores, three questions', 'Z: close to failure? M: profit managed? F: sound and getting better?', 'High is good for Z and F, and bad for M.', 'Reading a high M-score as strength.'),
  card('c2', 'Weights of the original Z-score', '1.2 working capital, 1.4 retained earnings, 3.3 profit before interest and tax, 0.6 market value of equity, 1.0 sales.', 'Tapi Ltd: 0.18 + 0.28 + 0.396 + 0.72 + 1.20 = 2.78.', 'Exchanging 1.4 and 3.3.'),
  card('c2', 'What does equity stand on in the Z-score?', 'Total liabilities. The other four ratios stand on total assets.', '360 ÷ 300 = 1.20.', 'Dividing by total assets.'),
  card('c2', 'Which profit is in the Z-score?', 'Profit before interest and tax.', '60 ÷ 500 = 0.12.', 'Using profit after tax.'),
  card('c3', 'Unlisted manufacturer: what changes?', 'Book value of equity in place of market value, new weights, and limits of 1.23 and 2.90.', 'A family firm that makes bicycles.', 'Keeping the limits of 1.81 and 2.99.'),
  card('c3', 'Firm that is not a manufacturer: what changes?', 'Four ratios without sales, book value of equity, and limits of 1.10 and 2.60.', 'A chain of clinics.', 'Adding the sales ratio.'),
  card('c4', 'Zones of the original model', 'Below 1.81 distress. From 1.81 to 2.99 grey. Above 2.99 safe.', '2.78 is grey.', 'Calling the grey zone safe.'),
  card('c4', 'Score back to one ratio', 'Change in the ratio = change in the score ÷ weight.', 'Up by 0.33 through profit: ratio up by 0.10.', 'Multiplying by the weight.'),
  card('c5', 'Receivables above 1', 'Debtors grew faster than sales. Sales may have been booked too early.', '0.12 ÷ 0.10 = 1.20.', 'Comparing debtors without sales.'),
  card('c5', 'Two figures with last year on top', 'Gross margin and depreciation. So above 1 is a warning in them too.', 'Margin 40% to 32%: 1.25.', 'Putting this year on top.'),
  card('c5', 'Total accruals ÷ total assets', '(Profit from continuing business − operating cash) ÷ total assets.', '(60 − 25) ÷ 500 = 0.07.', 'Adding the cash.'),
  card('c6', 'Cut-off of the M-score', 'Above −1.78 is a warning.', '−1.50 warns, and −2.50 does not.', 'Reading −2.50 as the worse score.'),
  card('c7', 'Groups of the F-score', 'Profitability 4, funding and liquidity 3, efficiency 2.', '3 + 2 + 2 = 7.', 'Counting the gross margin in the first group.'),
  card('c7', 'Two points earned by “less” or “none”', 'Less long-term debt, and no new equity shares.', 'Debt from 24% to 20%: 1 point.', 'Giving a point for more debt.'),
  card('c7', 'Return on assets in the F-score', 'Net profit ÷ total assets at the start of the year. It must rise. A larger profit in rupees is not enough.', '9% to 7%: 0 points.', 'Comparing profits in rupees.'),
  card('c8', 'Warning, not proof', 'Scores speak of likelihood, on past accounts, for the kind of firm on which they were built.', 'Fast growth can lift an honest firm above −1.78.', 'Accusing a company because of its score.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A listed manufacturer with steady profits and good reserves pays off short-term creditors of ₹ 20 lakh out of cash. Its total assets were ₹ 200 lakh, working capital ₹ 40 lakh, and total liabilities ₹ 100 lakh. What happens to its Z-score in the original model?',
    hints: ['Which figures below the line get smaller?'],
    working: 'Working capital stays at ₹ 40 lakh. Total assets fall to ₹ 180 lakh and total liabilities to ₹ 80 lakh. All five ratios rise.',
    explanation: 'All figures above the line stay the same and are positive, and both bases shrink. So the score rises, though the business has not changed.',
    choices: [
      ['It falls, as the company has less cash', 'Looked at cash only.', 'Working capital has not changed, as creditors fell too.', 'key'],
      ['It stays, as working capital is the same', 'Looked at one ratio, and only at its upper part.', 'The bases below the line have changed.'],
      'It rises, as assets and liabilities both shrink',
      ['It rises, as working capital becomes larger', 'Took off the creditors and forgot the cash.', 'Both fell by ₹ 20 lakh.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'To reach its target, a company books ₹ 50 lakh of next year’s sales on 31 March. The goods are still in its store and counted in its stock. Which figures of Beneish’s model rise because of this?',
    hints: ['What happens to debtors, sales, profit and cash?'],
    working: 'Debtors rise by the full ₹ 50 lakh, far more in proportion than sales. Profit rises and cash does not, so accruals rise. Sales growth rises as well.',
    explanation: 'The entry leaves its mark in three figures at once. This is why the model looks at several signs together.',
    choices: [
      ['Sales growth only', 'Saw one side of the entry.', 'The other side is a debtor, and no cash came in.', 'key'],
      ['Gross margin and depreciation', 'Named figures that this entry does not push up.', 'Sales without any cost make the margin better, so its index falls.'],
      ['Leverage and asset quality', 'Named figures about loans and soft assets.', 'Neither loans nor soft assets grow through this entry.'],
      'Receivables, sales growth and accruals',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Net profit rose from ₹ 18 lakh to ₹ 20 lakh. Total assets were ₹ 150 lakh at the start of last year and ₹ 200 lakh at the start of this year. Operating cash this year was ₹ 15 lakh. How many of the four points for profitability are earned?',
    conventions: ['Piotroski’s method is used, with total assets at the start of each year.'],
    hints: ['Work out the return on assets of both years.'],
    working: 'Return: 18 ÷ 150 = 12%, then 20 ÷ 200 = 10%. Positive profit 1, positive cash 1, better return 0, cash above profit 0.',
    explanation: 'Profit rose in rupees, but the assets grew faster.',
    choices: [
      ['3 points', 'Gave a point for the higher profit in rupees.', 'The sign asks for a higher return on assets.', 'key'],
      '2 points',
      ['4 points', 'Gave every point.', 'The return fell, and cash is below profit.'],
      ['1 point', 'Gave no point for positive cash.', 'Cash of ₹ 15 lakh is positive, though it is less than profit.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Why does Altman’s version for firms that are not manufacturers leave out sales ÷ total assets?',
    hints: ['Compare a wholesale trader with a hotel.'],
    working: 'A trader may sell six times its assets in a year, and a hotel half of them. Both can be equally sound.',
    explanation: 'The ratio would measure the trade and not the health of the firm.',
    choices: [
      ['Because such firms do not have any sales', 'Took sales for sales of goods only.', 'Fees and fares are revenue too.', 'key'],
      ['Because their sales are not audited', 'Made up a reason.', 'Their accounts are audited like all others.'],
      ['Because sales do not matter for their survival', 'Went too far.', 'Sales matter. But their size beside the assets says little across trades.'],
      'Because this ratio differs too much from trade to trade',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A company has an F-score of 8, a Z-score in the safe zone and an M-score of −1.1. What should an analyst do first?',
    hints: ['On what do the first two scores rest?'],
    working: '−1.1 is above −1.78. If profit was managed, the figures behind the two other scores are doubtful as well.',
    explanation: 'The three scores use the same accounts. A doubt about the accounts is a doubt about all of them.',
    choices: [
      ['Rely on the two good scores, as they outvote the third', 'Counted votes.', 'The three scores answer different questions.', 'key'],
      'Look into sales, debtors and accruals, as the accounts are in doubt',
      ['Reject the accounts, as the M-score has shown them to be false', 'Took a warning for a proof.', 'There may be an honest reason, such as fast growth.'],
      ['Take the average of the three scores to get a balanced view', 'Averaged figures on three different scales.', 'Such an average means nothing.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: many ratios, one question'),
  cardsLevel(T, 2, 'Cards: weights, limits and signs'),
  questionLevel(T, 3, 'recognition', 'Which score, which sign?', 10, 0.8, {
    templateIds: ['F12.which-score', 'F12.match-the-index-of-beneish', 'F12.group-of-the-sign', 'F12.tf-scores'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 4, 'practice', 'One step', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Z-score, step by step', 8, 0.7, {
    templateIds: ['F12.z-from-five-ratios', 'F12.z-from-the-accounts', 'F12.zone-of-a-score', 'F12.which-version-of-altman'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Versions and zones', 10, 0.7, {
    templateIds: ['F12.z-of-an-unlisted-manufacturer', 'F12.true-altman', 'F12.z-of-a-service-firm', 'F12.which-version-of-altman'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 7, 'medium', 'Beneish and Piotroski', 10, 0.7, {
    templateIds: ['F12.days-sales-in-receivables-index', 'F12.gross-margin-index', 'F12.true-beneish', 'F12.points-for-profitability'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Financial distress', definition: 'A state in which a firm has trouble paying its debts when they fall due.' },
  { term: 'Z-score', definition: 'Altman’s weighted sum of ratios that shows how close a firm is to distress.' },
  { term: 'Grey zone', definition: 'The range between the two limits of a Z-score, in which the model gives no clear answer.' },
  { term: 'Multiple discriminant analysis', definition: 'A statistical method that finds the mix of figures which best separates two groups.' },
  { term: 'M-score', definition: 'Beneish’s weighted sum of eight figures that shows how likely it is that profit was managed.' },
  { term: 'Earnings management', definition: 'The use of accounting choices or false entries to show the profit that managers want to show.' },
  { term: 'Accruals', definition: 'The part of the profit that rests on book entries and has not come in as cash.' },
  { term: 'F-score', definition: 'Piotroski’s count of nine signs of financial strength, from 0 to 9.' },
  { term: 'Cut-off', definition: 'The value of a score at which its reading changes.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M3',
    unitTitle: 'Tools for financial analyses',
    title: 'Financial scores: Altman, Beneish and Piotroski',
    summary:
      'Three scores that join ratios into one figure: Altman’s Z-score in its three versions with weights and zones, Beneish’s M-score with its eight figures and the direction of its cut-off, Piotroski’s F-score with its nine points, which firms each of them fits, and how far a score may be trusted.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});

/** Weights printed in the lesson, for the test. */
export const PRINTED = BENEISH;
