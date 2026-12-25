/**
 * R01 Financial risks, their management and value at risk: the topic pack. Kinds of risk, steps and responses, limits and
 * controls, value at risk by the normal and the historical method, its limits, and the expected loss of a loan.
 */
import { averageBeyond, expectedLoss, historicalVar, normalVar, overDays, together } from '@/engine/markets/riskMeasures';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { curveOfADay } from './R01.drawing';

const T = 'R01';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Kinds of financial risk', oneLiner: 'A price moves, a partner fails, cash is short, or the work itself goes wrong.', links: ['c2'] },
  { id: 'c2', title: 'Steps and responses', oneLiner: 'Find, measure, choose: avoid, reduce, transfer or accept. Then watch and start again.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Limits and controls', oneLiner: 'Trading and booking in different hands, and limits that somebody else checks.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Value at risk: meaning and normal method', oneLiner: 'Value × standard deviation × z value: passed only on 1 or 5 days of 100.', links: ['c5', 'c7'] },
  { id: 'c5', title: 'More days and more positions', oneLiner: 'The root of time for days, the correlation for positions.', links: ['c4'] },
  { id: 'c6', title: 'The historical method', oneLiner: 'Order the past results and read off the border.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'What value at risk does not say', oneLiner: 'It marks where the bad days begin, and not how bad they get.', links: ['c4', 'c6'] },
  { id: 'c8', title: 'Expected loss of a loan', oneLiner: 'Sum owed × chance of default × part that is lost.', links: ['c1'] },
];

// ---------------------------------------------------------------- the worked figures

export const SHARES = { value: 200, spread: 1.5 } as const;
export const GOLD = { value: 100, spread: 1 } as const;
export const LINK = 0.2;
export const VAR = {
  shares: normalVar(SHARES.value, SHARES.spread, 1.65),
  strict: normalVar(SHARES.value, SHARES.spread, 2.33),
  gold: normalVar(GOLD.value, GOLD.spread, 1.65),
  both: together(normalVar(SHARES.value, SHARES.spread, 1.65), normalVar(GOLD.value, GOLD.spread, 1.65), LINK),
  nineDays: overDays(normalVar(SHARES.value, SHARES.spread, 1.65), 9),
};
/** The seven worst of 100 days, in ₹ lakh. */
export const WORST = [9.1, 7.4, 6.2, 5.8, 5.1, 4.8, 4.2] as const;
export const LIST = { border: historicalVar(WORST.map((x) => -x), 5), beyond: averageBeyond(WORST.map((x) => -x), 5) };
export const LOAN = expectedLoss(50_00_000, 2, 40);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The value at risk of a portfolio for one day at 99% is ₹ 6 lakh. What does this say?',
    hints: ['Is it the worst case, or the border to the worst cases?'],
    working: '99% of the days end better than a loss of ₹ 6 lakh. On about 1 day of 100, the loss is larger.',
    explanation: 'The figure is a border with a chance attached. It is not the largest possible loss.',
    choices: [
      ['The portfolio cannot lose more than ₹ 6 lakh in a day', 'Took the border for the worst case.', 'On about one day in 100 it will.', 'key'],
      ['The portfolio loses ₹ 6 lakh on 99% of the days', 'Tied the level to the loss itself.', '99% is the share of days that end better.'],
      'The loss should be above ₹ 6 lakh on about one day in a hundred',
      ['The average loss on a bad day is ₹ 6 lakh', 'Took the border for the average beyond it.', 'The average beyond it is larger.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'easy',
    text: 'A bank lends ₹ 80 lakh. The chance of default is 3%, and a quarter of the sum would come back. How large is the expected loss?',
    conventions: ['Leave out interest.'],
    hints: ['What part is lost?'],
    working: 'Lost on default: 75%. ₹ 80 lakh × 3% × 75% = ₹ 1.8 lakh.',
    explanation: '₹ 1.8 lakh on average. The loan itself will lose either nothing or ₹ 60 lakh.',
    choices: [
      ['₹ 2.4 lakh', 'Let the whole loan be lost.', 'A quarter of it comes back.', 'key'],
      ['₹ 0.6 lakh', 'Took the part that comes back.', 'The loss is the other three quarters.'],
      ['₹ 60 lakh', 'Gave the loss in the case of default.', 'This case comes with a chance of 3%.'],
      '₹ 1.8 lakh',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What can go wrong?**',
      '- **Market risk:** a price, an interest rate or an exchange rate moves against you.',
      '- **Credit risk:** a partner does not pay, or its rating falls. Many loans to one trade are a **concentration risk**.',
      '- **Liquidity risk:** you are short of cash on the day (**funding**), or you find no buyer at a fair price (**market**).',
      '- **Operational risk:** people, systems or procedures fail, or an event outside stops the work.',
      '- **Legal and other risks:** a contract does not hold, a rule changes, a state stops payments, or a good name is lost.',
      'They hang together. If a partner fails (credit), your own cash may be short (liquidity), and you must sell at a bad price (market).',
      '',
      '**Risk or uncertainty?** With risk, the chances can be estimated. With uncertainty, not even they are known.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Risk management is a circle',
    steps: [
      { title: 'Set the aim', md: 'The board decides how much loss the firm can and will bear. This depends on its profit, cash and capital.' },
      { title: 'Find the risks', md: 'Go through products, partners, currencies and procedures. A risk that nobody sees gets no limit.' },
      { title: 'Measure and rank', md: 'How likely, and how large? A rare loss that would end the firm comes before a frequent small one.' },
      { title: 'Choose a response', md: '**Avoid** it: give the business up. **Reduce** it: controls, spreading, credit limits. **Transfer** it: insurance, guarantee, hedge with a bank or on an exchange. **Accept** it: bear it knowingly, perhaps with a reserve.' },
      { title: 'Carry it out', md: 'Limits for size, for value at risk, for each partner and for losses (stop-loss). Whoever trades must not confirm and book the trades. Prices for valuing come from outside the desk.' },
      { title: 'Watch', md: 'Report breaches, even if they ended with a gain. New products and markets bring new risks, so go back to step two.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: value at risk by the normal method',
    md: [
      '**Value at risk (VaR)** is the loss that is not exceeded with a given probability (the **confidence level**) over a given time.',
      'A desk holds shares worth ₹ 200 lakh. Their daily return has a standard deviation of 1.5%, and its average is taken as nil. For losses on one side, 95% belongs to z = 1.65, and 99% to z = 2.33.',
      '**1. One day at 95%:** 200 × 1.5% × 1.65 = **₹ 4.95 lakh**. At 99%: 200 × 1.5% × 2.33 = ₹ 6.99 lakh.',
      '**2. Several days:** multiply by the **root of time**. For 9 days: 4.95 × √9 = **₹ 14.85 lakh**, and not nine times as much, as good and bad days partly cancel out.',
      '**3. A second position:** gold worth ₹ 100 lakh with a spread of 1% has 100 × 1% × 1.65 = ₹ 1.65 lakh. The correlation is +0.2.',
      'Together: √(4.95² + 1.65² + 2 × 0.2 × 4.95 × 1.65) = √30.49 = **₹ 5.52 lakh**. This is less than the sum of ₹ 6.60 lakh.',
      '**4. A whole year:** now the expected return counts. Shares worth ₹ 100 lakh with an expected return of 12% and a standard deviation of 20%: 100 × (1.65 × 20% − 12%) = **₹ 21 lakh**.',
      '**5. A bond fund:** the yield moves, and the modified duration turns this into a price. ₹ 600 lakh, duration 5, daily standard deviation of the yield 0.1 points: 600 × 5 × 0.1% × 1.65 = **₹ 4.95 lakh**.',
    ].join('\n'),
  },
  { type: 'diagram', svg: curveOfADay, alt: 'Bell-shaped curve of the results of one day. A dashed line at a loss of ₹ 4.95 lakh marks the value at risk. The shaded end to its left holds 5% of the days, the part to its right 95%.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the historical method',
    md: [
      'Take today’s portfolio and work out what it would have gained or lost on each of the last 100 days. No curve is assumed. Put the losses in order.',
      '**Value at risk at 95%:** 5% of 100 days are 5 days. Five losses are larger than the sixth, so it is **₹ 4.8 lakh**.',
      '**Average beyond it (expected shortfall):** (9.1 + 7.4 + 6.2 + 5.8 + 5.1) ÷ 5 = **₹ 6.72 lakh**. It tells how bad the bad days are.',
      'Some books read off the fifth loss instead. So a question should say which one it wants.',
    ].join('\n'),
    table: {
      caption: 'The seven worst of 100 days, in ₹ lakh',
      head: ['Rank', 'Loss', 'Meaning'],
      rows: [['1', '9.1', 'Worst day'], ['2', '7.4', 'Beyond the border'], ['3', '6.2', 'Beyond the border'], ['4', '5.8', 'Beyond the border'], ['5', '5.1', 'Beyond the border'], ['**6**', '**4.8**', '**Value at risk at 95%**'], ['7', '4.2', 'Within the border']],
    },
  },
  {
    type: 'text',
    md: [
      '**Expected loss of a loan**',
      'Expected loss = **exposure at default** × **probability of default** × **loss given default**.',
      'A loan of ₹ 50 lakh with a chance of default of 2% and a loss of 40% on default: 50,00,000 × 2% × 40% = **₹ 40,000** a year.',
      '- The exposure is what will be owed on the day of failure. Firms in trouble often use up their credit lines first.',
      '- Security lowers the loss given default, after the costs of selling it.',
      '- Expected losses of several loans simply add up. They are a cost and belong in the interest rate. For losses **above** the average, a bank holds capital.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is one figure not enough?**',
      'Think of a road with a sign: “Beyond this point the slope gets steep.” The sign does not tell whether a ditch or a gorge follows. Value at risk is such a sign.',
      '- Large moves come more often than the normal curve suggests, and correlations climb in a crisis, just when spreading is needed.',
      '- The past may have been calm. A list of calm days knows no storm.',
      '- The portfolio is taken as fixed. Assets that take weeks to sell need a longer time than one day.',
      'So good firms set other tools beside it. **Stress tests** ask what an extreme case would cost. The **expected shortfall** averages the bad days. **Back-testing** counts how often the loss passed the figure: at 99%, about 5 times in 500 days are fair, and 14 times are not.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Market risk', 'Loss from moves of prices, interest rates or exchange rates.', 'Yields rise, and long bonds fall.', 'Calling every loss a market risk.'),
  card('c1', 'Credit risk', 'Loss because a partner does not pay or its rating falls.', 'A customer fails with ₹ 60 lakh unpaid.', 'Forgetting settlement and concentration risk.'),
  card('c1', 'Two kinds of liquidity risk', 'Funding: short of cash on the day. Market: no buyer at a fair price.', 'Rich in land, no money for wages.', '“A solvent firm cannot run out of cash.”'),
  card('c1', 'Operational risk', 'Loss from people, systems and procedures that fail, or from events outside.', 'A sale typed with one nought too many.', 'Taking a loss by fraud for market risk.'),
  card('c1', 'Risk or uncertainty?', 'Risk: chances can be estimated. Uncertainty: not even the chances are known.', 'A die against a product nobody has ever sold.', 'Using both words for the same thing.'),
  card('c2', 'Four responses to a risk', 'Avoid, reduce, transfer, accept.', 'Give up, fit fire doors, insure, bear.', 'Taking insurance for a way to make fire less likely.'),
  card('c2', 'Steps of risk management', 'Aim, find, measure and rank, choose, carry out, watch. Then again.', 'A first loan in yen: a new risk, back to step two.', 'Doing it once.'),
  card('c2', 'Which risk comes first?', 'The one with the worst mix of chance and size. Losses that could end the firm lead the list.', 'Boiler: ₹ 6 crore once in 20 years. Tools: ₹ 1 lakh a year.', 'Ranking by chance alone.'),
  card('c3', 'Separation of duties', 'Whoever trades does not confirm, book or value the trades.', 'Hidden losses come to light at once.', 'Trusting good profits.'),
  card('c3', 'Limits of a trading desk', 'Size of positions, value at risk, loss (stop-loss), and sum due from each partner.', 'If spreads fall, a VaR limit alone lets positions grow.', 'One limit for everything.'),
  card('c4', 'Value at risk', 'Loss that is not exceeded with a given probability over a given time.', '₹ 5 lakh, one day, 95%: a larger loss on about 1 day in 20.', 'Calling it the largest possible loss.'),
  card('c4', 'Normal method for a short time', 'Value × standard deviation × z.', '200 × 1.5% × 1.65 = ₹ 4.95 lakh.', 'Multiplying by 95%.'),
  card('c4', 'z values for one side', '95%: 1.65. 99%: 2.33. More exactly 1.645 and 2.326. Use the value given.', 'For 95% on both sides it would be 1.96.', 'Using 1.96 for losses only.'),
  card('c4', 'Value at risk for a year with an expected return', 'Value × (z × standard deviation − expected return).', '100 × (1.65 × 20% − 12%) = 21.', 'Adding the expected return to the loss.'),
  card('c5', 'From one day to n days', 'Multiply by √n. It needs unrelated days, a steady spread and an unchanged portfolio.', '4.95 × √9 = 14.85.', 'Multiplying by n.'),
  card('c5', 'Value at risk of two positions', '√(A² + B² + 2 × correlation × A × B).', '4.95 and 1.65 with +0.2: 5.52.', 'Adding them up. That holds only for +1.'),
  card('c5', 'Value at risk of a bond fund', 'Value × modified duration × standard deviation of the yield change × z.', '600 × 5 × 0.1% × 1.65 = 4.95.', 'Forgetting the duration.'),
  card('c6', 'Historical method', 'Revalue today’s portfolio with past moves, order the results, read off the border.', '95% of 100 days: five losses are larger.', 'Taking the largest loss.'),
  card('c6', 'Normal or historical method?', 'Normal: quick, but assumes the bell curve. Historical: no curve, but knows only what is in the list.', 'Options: better by revaluing many cases.', 'Taking one of them as always right.'),
  card('c7', 'Expected shortfall', 'Average of the losses beyond the value at risk.', '(9.1 + 7.4 + 6.2 + 5.8 + 5.1) ÷ 5 = 6.72.', 'Counting the border itself.'),
  card('c7', 'Stress test', 'What would an extreme but possible case cost? No chance is attached.', 'Shares −35%, yields +3 points.', 'Dropping it because the case “never happens”.'),
  card('c7', 'Back-testing', 'Count the days beyond the figure and compare with the level.', '99% over 500 days: about 5.', 'Calling one such day a failure of the method.'),
  card('c8', 'Expected loss', 'Exposure at default × probability of default × loss given default.', '50,00,000 × 2% × 40% = ₹ 40,000.', 'Using the part that comes back.'),
  card('c8', 'Why hold capital if the expected loss is in the interest?', 'The rate pays for the average. Capital is for years that are worse than the average.', 'Firms of one trade fail in the same year.', 'Taking the average for the worst case.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm has sold goods for ₹ 2 crore, payable in 60 days. The customer is sound, but the firm needs ₹ 1.5 crore for its own bills in 20 days and has no credit line. Which risk is this first of all?',
    hints: ['Who fails to pay here, and when?'],
    working: 'The customer will pay, but too late. The firm may miss its own bills although it is owed more than it owes.',
    explanation: 'Funding liquidity risk: the money comes in after it is needed.',
    choices: [
      ['Credit risk', 'Looked at the customer.', 'The customer is sound and will pay.', 'key'],
      'Liquidity risk',
      ['Market risk', 'Looked for a moving price.', 'No price or rate is at work here.'],
      ['Operational risk', 'Took poor planning for a failed procedure.', 'The danger lies in the dates of the cash flows.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A report gives a value at risk of ₹ 3.3 lakh for one day at 95%. What is it at 99%, by the normal method with an average of nil?',
    conventions: ['z values for losses on one side: 1.65 for 95% and 2.33 for 99%.'],
    hints: ['How large is one standard deviation?'],
    working: 'One standard deviation: 3.3 ÷ 1.65 = ₹ 2 lakh. At 99%: 2 × 2.33 = ₹ 4.66 lakh.',
    explanation: '₹ 4.66 lakh. The figure of one level can be turned into that of another by the z values.',
    choices: [
      ['₹ 3.44 lakh', 'Multiplied by 99 ÷ 95.', 'The levels are no factors. The z values are.', 'key'],
      ['₹ 7.69 lakh', 'Multiplied by 2.33 without dividing by 1.65.', 'The figure given already holds the factor of 95%.'],
      '₹ 4.66 lakh',
      ['₹ 2.34 lakh', 'Turned the ratio round.', 'A higher level needs a larger figure.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A dealer owns shares with a value at risk of ₹ 10 lakh. Which second position, each with a value at risk of ₹ 6 lakh alone, lowers the figure of the whole the most?',
    conventions: ['Same day and level for all. Results follow the normal curve. The dealer would own the second position.'],
    hints: ['Put each correlation into √(A² + B² + 2 × correlation × A × B).'],
    working: 'With −0.6: √(100 + 36 − 72) = √64 = 8. With 0: √136 = 11.7. With +0.4: √184 = 13.6. With −0.2: √112 = 10.6.',
    explanation: 'Only the link of −0.6 brings the whole below ₹ 10 lakh. A slightly negative link still adds to the risk here.',
    choices: [
      ['One with a correlation of −0.2', 'Took any minus sign for enough.', '√(100 + 36 − 24) = ₹ 10.6 lakh is more than before.', 'key'],
      ['One with a correlation of 0', 'Took unrelated for harmless.', 'It gives √136 = ₹ 11.7 lakh.'],
      ['One with a correlation of +0.4', 'Thought that a mild link offsets.', 'It gives √184 = ₹ 13.6 lakh.'],
      'One with a correlation of −0.6',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Two funds report the same value at risk of ₹ 10 lakh for one day at 95%, read off 100 days. Fund A’s five worst days: 11, 11, 12, 12, 14. Fund B’s: 11, 15, 24, 40, 60 (₹ lakh). What should the board conclude?',
    hints: ['Average the days beyond the border.'],
    working: 'A: 60 ÷ 5 = ₹ 12 lakh. B: 150 ÷ 5 = ₹ 30 lakh.',
    explanation: 'The border is the same, but beyond it B loses two and a half times as much on average.',
    choices: [
      ['Both carry the same risk, as the figure is the same', 'Stopped at the border.', 'The figure says nothing about what lies beyond.', 'key'],
      'B is riskier, as its average loss beyond the border is ₹ 30 lakh against ₹ 12 lakh',
      ['One of the figures must be wrong', 'Took different ends for an error.', 'In both lists, five of 100 days are worse than ₹ 10 lakh.'],
      ['A is riskier, as its bad days lie closer together', 'Read closeness as danger.', 'Its bad days end just beyond the border.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A bank can lend ₹ 1 crore to one firm, or ₹ 1 lakh each to 100 firms of different trades and regions. The chance of default is 2% and the loss given default 50% in every case. What differs?',
    hints: ['Work out the average loss of both. Then think of the bad year.'],
    working: 'Both: ₹ 1 crore × 2% × 50% = ₹ 1 lakh on average. The single loan loses ₹ 0 or ₹ 50 lakh. The hundred loans lose between nil and ₹ 2.5 lakh in nearly all years.',
    explanation: 'The average is the same, but the spread around it is far smaller with many unrelated loans. So less capital is needed.',
    choices: [
      ['The expected loss, which is a hundred times smaller with many loans', 'Let spreading lower the average.', 'Each small loan has the same chance, and the averages add up.', 'key'],
      ['Nothing, as the expected loss is the same', 'Looked at the average alone.', 'With one loan, ₹ 50 lakh may be gone at one blow.'],
      'Not the expected loss, but how far the actual loss may stray from it',
      ['The chance of default, as small firms never fail', 'Changed a figure that was given.', 'It is 2% in every case.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: how much can we lose?'),
  cardsLevel(T, 2, 'Cards: risks, responses and measures'),
  questionLevel(T, 3, 'recognition', 'Kinds of risk, responses and terms', 10, 0.8, { templateIds: ['R01.which-kind-of-risk', 'R01.which-response-is-this', 'R01.match-the-term', 'R01.true-of-limits-and-controls'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['R01.value-at-risk-of-one-day', 'R01.expected-loss-of-a-loan', 'R01.how-many-days-beyond-the-limit'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'More days, more positions', 8, 0.7, { templateIds: ['R01.from-one-day-to-several', 'R01.one-day-from-a-yearly-spread', 'R01.two-positions-together'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What the figure says', 10, 0.7, { templateIds: ['R01.exact-meaning-of-value-at-risk', 'R01.three-statements-on-its-limits', 'R01.which-method-is-this', 'R01.tf-kinds-of-risk'] }),
  questionLevel(T, 7, 'medium', 'Past results and loans', 8, 0.7, { templateIds: ['R01.value-at-risk-from-past-results', 'R01.expected-loss-with-security', 'R01.expected-loss-of-three-loans', 'R01.cheapest-response-on-average'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Limits, controls and decisions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Market risk', definition: 'The risk of loss from moves of prices, interest rates or exchange rates.' },
  { term: 'Credit risk', definition: 'The risk that a partner does not pay in full and on time, or that its rating falls.' },
  { term: 'Settlement risk', definition: 'The risk that one side has paid or delivered and the other does not.' },
  { term: 'Concentration risk', definition: 'The risk from many claims on one debtor, or on debtors who may fail for the same reason.' },
  { term: 'Funding liquidity risk', definition: 'The risk that a firm cannot pay its debts on the day they fall due.' },
  { term: 'Market liquidity risk', definition: 'The risk that an asset cannot be sold quickly at a fair price.' },
  { term: 'Operational risk', definition: 'The risk of loss from people, systems or procedures that fail, or from events outside the firm.' },
  { term: 'Value at risk (VaR)', definition: 'The loss that is not exceeded with a given probability over a given time.' },
  { term: 'Confidence level', definition: 'The share of all cases, such as 95% or 99%, in which the loss stays within the value at risk.' },
  { term: 'Historical method', definition: 'Value at risk read off the ordered results that today’s portfolio would have had on past days.' },
  { term: 'Expected shortfall', definition: 'The average loss in the cases that are worse than the value at risk.' },
  { term: 'Stress test', definition: 'The loss that an extreme but possible case would bring, without a probability attached.' },
  { term: 'Back-testing', definition: 'A comparison of past values at risk with the results that followed, counting how often the loss was larger.' },
  { term: 'Exposure at default', definition: 'The sum that a debtor will owe on the day of failure.' },
  { term: 'Loss given default', definition: 'The part of the exposure that is lost if the debtor fails, after security and costs.' },
  { term: 'Expected loss', definition: 'Exposure at default × probability of default × loss given default: the average loss of a loan.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M12',
    unitTitle: 'Risks in the financial market',
    title: 'Financial risks, their management and value at risk',
    summary: 'Market, credit, liquidity, operational and other risks, the steps of risk management and the four responses, limits and controls, value at risk by the normal and the historical method, for several days and two positions, its exact meaning and limits, and the expected loss of a loan.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
