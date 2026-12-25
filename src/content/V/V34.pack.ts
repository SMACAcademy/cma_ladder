/**
 * V34 Levered and unlevered beta: the topic pack. Asset, equity and debt beta with and without tax, the beta of a project from
 * comparable firms, the beta after a change in debt, divisions and idle cash, and the discount rate that follows.
 */
import { afterBuyBack, assetBeta, blendedBeta, equityBeta } from '@/engine/investment/gearedBeta';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { gearedLine } from './V34.drawing';

const T = 'V34';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Asset, equity and debt beta', oneLiner: 'The asset beta is the average of equity beta and debt beta, weighted by value.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Debt and tax', oneLiner: 'Interest saves tax, so lasting debt counts with 1 − tax rate.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Beta from comparable firms', oneLiner: 'Clear each peer of its own debt, take the average, then put in the debt of the project.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The discount rate of a project', oneLiner: 'Project beta → rate for equity → average rate with the mix of the project.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Beta after a change in debt', oneLiner: 'Back to the asset beta first, then forward to the new mix.', links: ['c1', 'c2'] },
  { id: 'c6', title: 'Divisions and idle cash', oneLiner: 'The asset beta of a group is the average of its parts. Idle cash is a part with a beta of 0.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Which beta for which question?', oneLiner: 'The trade gives the asset beta, and the mix gives the rest.', links: ['c3', 'c6'] },
];

// ---------------------------------------------------------------- the worked figures

export const PEER = { beta: 1.35, debt: 40, equity: 60, tax: 0.25 };
export const TRADE = assetBeta(PEER.beta, PEER);
export const PROJECT = equityBeta(TRADE, { debt: 1, equity: 3, tax: 0.25 });
export const EQUITY_RATE = 6 + PROJECT * 8;
export const AVERAGE_RATE = 0.75 * EQUITY_RATE + 0.25 * 8 * 0.75;
export const BUY_BACK = afterBuyBack(120, 0.9, 40, 0.25);
export const GROUP = blendedBeta([{ value: 60, beta: 0.8 }, { value: 40, beta: 1.3 }]);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm has shares worth ₹ 30 crore with a beta of 1.2, and safe debt of ₹ 10 crore. There is no tax. What is its asset beta?',
    hints: ['The debt has a beta of 0.'],
    working: '1.2 × 30 ÷ 40 + 0 × 10 ÷ 40 = 0.9.',
    explanation: '0.9. Three quarters of the firm carry all of its market risk.',
    choices: [
      ['1.6', 'Put debt in instead of taking it out.', '1.2 × 40 ÷ 30. The asset beta lies below the equity beta.', 'key'],
      ['1.2', 'Gave the equity beta.', 'It would be right only without debt.'],
      '0.9',
      ['0.3', 'Weighed the shares with the part of the debt.', 'The shares are 30 of 40.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In the example, the project is paid for with equity alone after all. Which beta and which rate for equity fit now?',
    hints: ['How much risk from debt is left?'],
    working: 'Beta 0.9. Rate: 6% + 0.9 × 8% = 13.2%.',
    explanation: 'Without debt, the asset beta of the trade is the beta of the project: 13.2%.',
    choices: [
      ['1.35 and 16.8%', 'Used the listed firm as it stands.', 'Its beta holds its own debt.', 'key'],
      ['1.125 and 15%', 'Kept the old mix.', 'This was the beta with debt : equity of 1 : 3.'],
      ['0 and 6%', 'Took a firm without debt for a firm without risk.', 'The risk of the business remains.'],
      '0.9 and 13.2%',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three betas of one firm**',
      'The beta of a listed share holds two things: the risk of the **business**, and the extra risk that **debt** puts on the shareholders. For a project you want the first without the second.',
      '',
      '- **Asset beta** (unlevered beta, βu): market risk of the business alone.',
      '- **Equity beta** (levered beta, βe): market risk of the shares. This is what stock market figures show.',
      '- **Debt beta** (βd): market risk that lenders bear. For firms with a strong rating it is close to 0.',
      '',
      'Shareholders (E) and lenders (D) together own the whole business. So **without tax**:',
      '**βu = βe × E ÷ (E + D) + βd × D ÷ (E + D)**',
      '',
      '**With tax**, the state bears a part of the interest. A lasting debt then counts with D × (1 − t):',
      '**βu = [βe × E + βd × D × (1 − t)] ÷ [E + D × (1 − t)]**',
      'If the debt is safe (βd = 0), this becomes the short form of most exam questions:',
      '**βu = βe ÷ [1 + (1 − t) × D ÷ E]** and, turned round, **βe = βu × [1 + (1 − t) × D ÷ E]**',
      'D and E are **market** values. D ÷ E is debt to **equity**: a debt share of 40% means 40 ÷ 60.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a cable maker plans laundries',
    md: [
      'Vindhya Cables plans a chain of laundries. Its own average rate is 11%. The plan returns 12% a year for good. It will be paid for with debt and equity as 1 : 3. The one listed laundry firm has an equity beta of 1.35, debt of ₹ 40 crore and equity of ₹ 60 crore. Tax is 25%, the risk-free rate 6%, the market premium 8 points, and debt costs 8% before tax. The beta of debt is taken as 0.',
      '(Lenders ask 2 points more than the risk-free rate. Taken as pay for market risk, this would be a debt beta of 2 ÷ 8 = 0.25. The short form leaves it out and puts the 2 points down to costs and the chance of default. With it the average rate would be 13%, and the decision the same.)',
      '',
      '**1. Take out the debt of the peer:** 1.35 ÷ (1 + 0.75 × 40 ÷ 60) = 1.35 ÷ 1.5 = **0.9**.',
      '**2. Put in the debt of the project:** 0.9 × (1 + 0.75 × 1 ÷ 3) = 0.9 × 1.25 = **1.125**.',
      '**3. Rate for equity:** 6% + 1.125 × 8% = **15%**.',
      '**4. Average rate:** 0.75 × 15% + 0.25 × 8% × 0.75 = 11.25% + 1.5% = **12.75%**.',
      '',
      '**Decision:** refuse. 12% is less than 12.75%. With its own 11%, the firm would have accepted a plan that does not pay for its risk.',
    ].join('\n'),
    table: {
      caption: 'One trade, three mixes (asset beta 0.9, tax 25%)',
      head: ['Mix', 'Debt : equity', 'Equity beta', 'Rate for equity'],
      rows: [
        ['Without debt', '0', '0.9', '13.2%'],
        ['Project', '1 : 3', '**1.125**', '**15%**'],
        ['Listed peer', '2 : 3', '1.35', '16.8%'],
      ],
    },
  },
  { type: 'diagram', svg: gearedLine, alt: 'A line shows the beta of the shares against debt to equity. It starts at the asset beta of 0.9 without debt and rises to 1.125 for the project at 1 to 3, 1.35 for the peer at 2 to 3, and about 1.58 at 1 to 1. The part below 0.9 is the risk of the business, the part above it the risk from debt.' },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'If the firm changes its own debt',
    steps: [
      { title: 'Start', md: 'A firm without debt is worth ₹ 120 crore. Its beta is 0.9 and the tax rate 25%. It borrows ₹ 40 crore for good and buys back shares.' },
      { title: 'New value', md: 'The tax saved is worth 25% × 40 = ₹ 10 crore, as shown in “Modigliani and Miller approach”. The firm is worth ₹ 130 crore, and the equity 130 − 40 = **₹ 90 crore**.' },
      { title: 'New beta', md: '0.9 × (1 + 0.75 × 40 ÷ 90) = **1.2**. The business has not changed. The same risk sits on less equity.' },
      { title: 'If there is debt already', md: 'Never put new debt on top of an old equity beta. Go back to the asset beta with the old mix, then forward with the new one.' },
      { title: 'What it means', md: 'Earnings per share may rise, but shareholders now require more. Only the ₹ 10 crore of tax is a true gain.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Divisions and idle cash**',
      'A group is a portfolio of businesses. Its asset beta is the average of its divisions, weighted by value. Division A (60% of value, 0.8) and division B (40%, 1.3) give 0.6 × 0.8 + 0.4 × 1.3 = 1.0. If one figure is missing, solve for it, but **clear the equity beta of the group of debt first**.',
      'Each division needs its own hurdle rate. With one rate for all, the group takes risky plans too easily and turns down safe ones.',
      'Idle cash is a part with a beta of 0. If a debt-free firm holds 20% of its value in cash and its share has a beta of 1.0, the business has 1.0 ÷ 0.8 = 1.25.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does (1 − t) stand in the formula, and why do some leave it out?**',
      'It rests on one assumption: the debt is a **fixed, lasting sum**. Then the yearly tax saving is as safe as the debt and takes no part in the ups and downs of the business. Exam questions nearly always mean this.',
      'Many firms do not hold a fixed sum. They hold debt at a fixed **part of their value**, and borrow more when they grow. Then the tax saving rises and falls with the business and is just as risky. In that case the version **without** (1 − t) fits better. Follow the question. If it is silent and gives a tax rate, use (1 − t) and say so.',
      'Two more limits. A beta is an estimate, so use several peers if you can. And a peer with weak debt needs a debt beta above 0, or its asset beta comes out too low.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Asset beta', 'Market risk of the business, without any effect of debt. Also called unlevered beta.', 'Laundries: 0.9.', 'Reading it off the stock market figures.'),
  card('c1', 'Equity beta', 'Market risk of the shares: business risk and the risk from debt. Also called levered beta.', 'The laundry firm: 1.35.', 'Using it for a project with another mix.'),
  card('c1', 'Asset beta without tax', 'βe × E ÷ (E + D) + βd × D ÷ (E + D).', '1.2 × 30 ÷ 40 = 0.9 with safe debt.', 'Exchanging the weights.'),
  card('c1', 'Debt beta', 'Market risk that lenders bear. About 0 for a strong rating, above 0 for weak firms.', 'Bonds of an airline in trouble.', 'Reading a safe rating as a beta of 1.'),
  card('c2', 'Clearing an equity beta, with tax and safe debt', 'βu = βe ÷ [1 + (1 − t) × D ÷ E].', '1.35 ÷ 1.5 = 0.9.', 'Using t in place of 1 − t.'),
  card('c2', 'Putting debt in, with tax and safe debt', 'βe = βu × [1 + (1 − t) × D ÷ E].', '0.9 × 1.25 = 1.125.', 'Dividing the debt by the whole value.'),
  card('c2', 'Clearing with a debt beta above 0', '[βe × E + βd × D(1 − t)] ÷ [E + D(1 − t)].', 'Tax comes off the debt above and below the line.', 'Taking tax off in one place only.'),
  card('c2', 'When does the factor (1 − t) fit?', 'If debt is a fixed, lasting sum. For debt at a fixed part of value, many leave it out.', 'Most exam questions mean the first.', 'Leaving it out without a word.'),
  card('c3', 'Pure play method', 'Clear listed firms of one trade of their debt, take the average, and put in the debt of the project.', '1.35 → 0.9 → 1.125.', 'Averaging before clearing.'),
  card('c3', 'Whose tax rate and debt?', 'For clearing, those of the peer. For putting debt in, those of the project.', 'Peer 40 : 60, project 1 : 3.', 'Using one mix for both steps.'),
  card('c3', 'What makes a good peer?', 'It works in the trade of the project and in little else, and its shares are traded every day.', 'A listed firm with laundries only.', 'Choosing by size or fame.'),
  card('c4', 'From project beta to average rate', 'Risk-free rate + βe × premium; then weigh with debt after tax.', '0.75 × 15% + 0.25 × 6% = 12.75%.', 'Mixing the beta of one mix with the weights of another.'),
  card('c4', 'Project without debt', 'Use the asset beta of the trade.', '6% + 0.9 × 8% = 13.2%.', 'Leaving the debt of the peer in.'),
  card('c5', 'Beta after a further loan', 'Old equity beta → asset beta → new equity beta.', 'No tax: 1.5 × 100 ÷ 120 = 1.25, then × 120 ÷ 70.', 'Gearing up an equity beta that has debt in it.'),
  card('c5', 'Equity after a buy-back with lasting debt', 'Old value + t × D − D.', '120 + 10 − 40 = ₹ 90 crore.', 'Forgetting the value of the tax saving.'),
  card('c5', 'Which debt fits a highest beta?', 'D ÷ E = (βe ÷ βu − 1) ÷ (1 − t).', '(1.35 ÷ 0.9 − 1) ÷ 0.75 = 0.667.', 'Forgetting to take 1 off.'),
  card('c5', 'Earnings per share rise after a buy-back. Is the share worth more?', 'Not by that alone: beta and the required return rise too. Only the tax saving is a gain.', 'Without tax the price stays.', 'Keeping the old ratio of price to earnings.'),
  card('c6', 'Asset beta of a group', 'Average of the divisions, weighted by value.', '0.6 × 0.8 + 0.4 × 1.3 = 1.0.', 'Weighing by sales or by number.'),
  card('c6', 'Idle cash and beta', 'Without debt: beta of the business = beta of the share ÷ part of the business in value.', '1.0 ÷ 0.8 = 1.25.', 'Multiplying by that part.'),
  card('c6', 'Missing beta of a division', '(Asset beta of group − w × known beta) ÷ (1 − w).', '(1.0 − 0.48) ÷ 0.4 = 1.3.', 'Starting from the equity beta of the group.'),
  card('c7', 'One hurdle rate for all divisions?', 'It favours risky divisions and starves the safe ones.', 'Hotels grow, tea shrinks.', 'Calling it fair because it is simple.'),
  card('c7', 'Trade or firm: what sets the beta of a project?', 'The trade sets the asset beta, the mix of the project the rest. The firm that invests plays no part.', 'A cable maker plans laundries: use laundries.', 'Using the beta of the investing firm.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Debt makes up 50% of the value of a firm. Its asset beta is 0.8 and the tax rate is 25%. The debt is safe and lasting. What is its equity beta?',
    hints: ['What is debt ÷ equity here?'],
    working: 'D ÷ E = 50 ÷ 50 = 1. 0.8 × (1 + 0.75 × 1) = 1.4.',
    explanation: '1.4. Half and half means a ratio of 1 and not of 0.5.',
    choices: [
      ['1.1', 'Put 50% in for debt ÷ equity.', '0.8 × (1 + 0.75 × 0.5) uses debt ÷ whole value.', 'key'],
      '1.4',
      ['1.6', 'Left out the tax.', 'Debt counts with 0.75.'],
      ['1.0', 'Used the tax rate in place of 1 − tax rate.', '0.8 × 1.25 gives debt far too little weight.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm with debt issues new shares and repays all of its debt. The business does not change. What happens to its asset beta and to its equity beta?',
    hints: ['Which of the two holds the effect of debt?'],
    working: 'βu depends on the business only. βe falls to βu when D = 0.',
    explanation: 'The asset beta stays. The equity beta falls until both are equal.',
    choices: [
      ['Both fall', 'Took the asset beta for a figure that depends on debt.', 'It measures the business alone.', 'key'],
      ['The asset beta rises and the equity beta stays', 'Exchanged the roles.', 'The shares feel the change and the business does not.'],
      ['Both stay, as the business does not change', 'Forgot the risk from debt.', 'The same risk is now spread over more equity.'],
      'The asset beta stays, and the equity beta falls to it',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A debt-free firm has a beta of 0.9. A quarter of its value is cash in treasury bills. It pays all of this cash out as a dividend. What is the beta of its shares afterwards?',
    hints: ['What was the beta of the business all along?'],
    working: 'Business: 0.9 ÷ 0.75 = 1.2. After the dividend, only the business is left.',
    explanation: '1.2. The calm quarter is gone, so each rupee in the share is more risky.',
    choices: [
      '1.2',
      ['0.9', 'Took the beta of a share as fixed.', 'The mix behind the share has changed.', 'key'],
      ['0.675', 'Took a quarter off.', 'Without cash, the share becomes riskier and not calmer.'],
      ['1.125', 'Added a quarter.', '0.9 × 1.25. The way back from 0.75 is a division.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Two plans, both paid for with equity. Plan X: asset beta 0.6, return 11.5%. Plan Y: asset beta 1.5, return 16.5%. The debt-free firm has a beta of 1.0. The risk-free rate is 6% and the premium 8 points. Which plans should be accepted?',
    hints: ['Find a rate for each plan.'],
    working: 'X: 6 + 0.6 × 8 = 10.8%, and 11.5% is more. Y: 6 + 1.5 × 8 = 18%, and 16.5% is less.',
    explanation: 'X only. The rate of the firm, 14%, would have led to just the opposite.',
    choices: [
      ['Y only', 'Used the 14% of the firm for both.', 'Each plan has its own risk.', 'key'],
      ['Both', 'Compared the returns with the risk-free rate or with a low rate for both.', 'Y needs 18%.'],
      'X only',
      ['Neither', 'Used the rate of the riskier plan for both.', 'X has to earn 10.8% only.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A peer has an equity beta of 1.3 and an equal sum of debt and equity. The debt beta is 0.2 and the tax rate 25%. An analyst uses the short formula with a debt beta of 0. How far off is the asset beta?',
    hints: ['Work out both versions with E = 100 and D × (1 − t) = 75.'],
    working: 'Full: (1.3 × 100 + 0.2 × 75) ÷ 175 = 145 ÷ 175 = 0.829. Short: 130 ÷ 175 = 0.743. Gap: 15 ÷ 175 = 0.086.',
    explanation: 'It is about 0.09 too low, because the risk that lenders bear is left out.',
    choices: [
      ['About 0.09 too high', 'Turned the sign round.', 'A term above nil is left out, so the result is too low.', 'key'],
      ['About 0.2 too low', 'Took the full debt beta for the gap.', 'It counts with its weight of 75 ÷ 175 only.'],
      ['Not at all, as tax cancels the debt beta', 'Mixed up two effects.', 'Tax makes the weight of debt smaller but not nil.'],
      'About 0.09 too low',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: beta with and without debt'),
  cardsLevel(T, 2, 'Cards: three betas and their formulas'),
  questionLevel(T, 3, 'recognition', 'Which beta, which term?', 10, 0.8, { templateIds: ['V34.match-terms-of-geared-beta', 'V34.true-of-debt-tax-and-beta', 'V34.which-beta-is-meant'] }),
  questionLevel(T, 4, 'practice', 'Debt in, debt out', 10, 0.7, { templateIds: ['V34.asset-beta-without-tax', 'V34.equity-beta-with-tax', 'V34.debt-free-beta-of-a-peer', 'V34.beta-of-the-business-behind-idle-cash'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'From a peer to a project', 8, 0.7, { templateIds: ['V34.asset-beta-with-tax-and-risky-debt', 'V34.peer-beta-to-project-beta', 'V34.rate-for-a-project-without-debt'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'More debt, more beta', 10, 0.7, { templateIds: ['V34.equity-beta-after-a-buy-back', 'V34.debt-behind-a-beta', 'V34.tf-changes-in-debt'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'medium', 'Peers and wrong betas', 10, 0.7, { templateIds: ['V34.three-statements-on-comparable-firms', 'V34.points-lost-by-the-wrong-beta', 'V34.peer-beta-to-project-beta', 'V34.rate-for-a-project-without-debt'] }),
  questionLevel(T, 8, 'complex', 'Divisions, buy-backs and rates', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Asset beta (unlevered beta)', definition: 'The market risk of a business alone, without the effect of debt.' },
  { term: 'Equity beta (levered beta)', definition: 'The market risk of the shares of a firm: business risk and the risk from debt.' },
  { term: 'Debt beta', definition: 'The market risk that lenders bear. It is close to 0 for firms with a strong rating.' },
  { term: 'Business risk', definition: 'Swings in operating profit that come from the trade and from fixed costs.' },
  { term: 'Financial risk', definition: 'The extra swings that debt puts on shareholders.' },
  { term: 'Pure play firm', definition: 'A listed firm that works in one trade only, so that its beta shows the risk of that trade.' },
  { term: 'Ungearing', definition: 'Taking the effect of debt out of an equity beta. Also called unlevering.' },
  { term: 'Regearing', definition: 'Putting the debt of a project or a firm into an asset beta. Also called relevering.' },
  { term: 'Hurdle rate', definition: 'The least return that a division or a plan has to earn.' },
  { term: 'Tax shield', definition: 'The tax that is saved because interest lowers taxable profit.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M9',
    unitTitle: 'Asset pricing theories',
    title: 'Levered and unlevered beta',
    summary: 'Asset, equity and debt beta with and without tax. The beta of a project from comparable firms, the beta of a share after a change in debt, betas of divisions and of a business behind idle cash, and the discount rate that follows from them.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
