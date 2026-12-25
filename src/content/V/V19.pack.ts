/** V19 Valuing shares by dividends: the topic pack. One holding period, level and growing dividends, stages, the H-model, and what a price takes for granted. */
import { constantGrowth, hModel, impliedGrowth, staged } from '@/engine/investment/dividendValue';
import { roundTo, toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { curvePicture, pathsPicture } from './V19.drawing';

const T = 'V19';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Value over a holding period', oneLiner: 'Dividends received plus the selling price, all brought back to today.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Level and steadily growing dividends', oneLiner: 'Next dividend ÷ (required return − growth).', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Growth from profit that is kept', oneLiner: 'Growth = part kept × return on it.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Reading a price backwards', oneLiner: 'Which return, or which growth, does the price contain?', links: ['c2', 'c8'] },
  { id: 'c5', title: 'Two and three stages', oneLiner: 'Fast years one by one, then a price for all the rest.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'The H-model', oneLiner: 'High growth that fades in a straight line.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'With or without dividend, and growth', oneLiner: 'Who gets the next payment? What part of the price is paid for growth?', links: ['c1', 'c3'] },
  { id: 'c8', title: 'When the model fails', oneLiner: 'Growth not below k, dividends that say nothing, rates that cannot last.', links: ['c4', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

const cents = (x: number): number => roundTo(x, 2);
export const FACTORS = [0.877, 0.769, 0.675];
/** Last dividend ₹ 5, growth of 20% for three years and 6% from then on, 14% required. */
export const KETTLES = staged(5, [20, 20, 20], 6, 14, FACTORS, cents);
export const SLOW = constantGrowth(5.3, 14, 6);
export const FADING = hModel(5, 20, 6, 3, 14);
export const ASSUMED = impliedGrowth(110, 5, 14);
const d2 = (x: number): string => toDecimals(x, 2);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A share has just paid ₹ 8. Dividends grow by 5% a year for ever, and holders require 13%. What is the share worth?',
    hints: ['Which dividend does a buyer of today receive first?'],
    working: 'Next dividend: 8 × 1.05 = ₹ 8.40. Value: 8.40 ÷ (0.13 − 0.05) = ₹ 105.',
    explanation: 'The share is worth ₹ 105. A buyer gets 8% as dividend yield and 5% as growth of the price, together the 13% required.',
    choices: [
      ['₹ 100', 'Used the dividend that has just been paid.', 'The formula needs the next one, ₹ 8.40.', 'key'],
      '₹ 105',
      ['₹ 64.62', 'Left the growth out of the rate.', '8.40 ÷ 0.13 would be right for a payment that never grows.'],
      ['₹ 110.25', 'Let the dividend grow for two years.', 'This is the value in a year from now.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Fast growth ends with year 3. The dividend of year 4 divided by (k − g) gives ₹ 200. How does this figure enter the value of today, at 12%?',
    conventions: ['Present value factors at 12%: 0.712 for year 3 and 0.636 for year 4.'],
    hints: ['The formula gives a value one year before the dividend that stands in it.'],
    working: 'The ₹ 200 are a price at the end of year 3: 200 × 0.712 = ₹ 142.40.',
    explanation: 'The factor of year 3 is right. The dividends of years 1 to 3 have to be added, each with its own factor.',
    choices: [
      ['With ₹ 127.20, as the dividend is one of year 4', 'Used the year of the dividend.', 'The formula itself goes back one year, to the end of year 3.', 'key'],
      ['With ₹ 200, as the formula gives a present value', 'Forgot to bring the price back.', 'It is a present value seen from the end of year 3.'],
      'With ₹ 142.40, as it is a price at the end of year 3',
      ['With ₹ 142.40, in place of all dividends', 'Left out the first three dividends.', 'The price of year 3 stands only for what comes after year 3.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A share is worth what it pays**',
      'Whoever holds a share for a while receives dividends and a selling price. Brought back to today at the **required return k**, they give the value:',
      '',
      '**Value = dividends × their factors + selling price × factor of the last year**',
      '',
      'The selling price is what the next holder pays for later dividends. That one also sells to somebody who looks at later dividends. In the end, only dividends are left.',
      '',
      '**Three simple cases**',
      '- **Level dividend:** value = dividend ÷ k. Exams call it the zero growth model. It fits a preference share without repayment.',
      '- **Steady growth g for ever:** value = next dividend ÷ (k − g). The next dividend is last dividend × (1 + g).',
      '- **Steady fall:** the same formula with a negative g.',
      '',
      '**Two conditions:** g must lie **below k**, and it must be a rate that can last. No company outgrows the whole economy for ever. In Paper 11, the topic on the cost of equity used the same formula to find k.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: curvePicture(),
    alt: 'Curve of the value of a share with a next dividend of 6 rupees and a required return of 14 per cent. Without growth it is worth about 43 rupees, with 4 per cent growth 60, with 8 per cent 100, with 10 per cent 150 and with 12 per cent 300. The curve gets steeper and steeper as growth nears 14 per cent.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Where growth comes from**',
      'A company grows out of its own profit if it keeps a part of it: **g = part kept × return on equity**. With 40% kept and a return of 15%, g = 6%. The price of this growth is the lower dividend.',
      '- Kept money earns **more than k**: keeping it raises the value.',
      '- It earns **exactly k**: the payout does not matter.',
      '- It earns **less than k**: growth lowers the value.',
      '',
      '**Value of growth opportunities** = price − next year’s earnings ÷ k. The second part is what the share would be worth if all earnings were paid out and never grew.',
      '',
      '**Reading a price backwards**',
      '- Return offered = next dividend ÷ price + g. Compare it with k.',
      '- Growth assumed = (price × k − last dividend) ÷ (price + last dividend). Ask whether it can be believed.',
      '',
      '**With or without dividend:** just before a payment, the price contains it. On the day from which buyers no longer receive it, the price should fall by about the same amount. The formula gives the price **without** the dividend that is being paid.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: pathsPicture(),
    alt: 'Three small charts of dividend growth over the years. Steady growth is a flat line at 6 per cent. Two stages: 20 per cent for some years, then a sudden step down to 6 per cent. H-model: a straight slope from 20 per cent down to 6 per cent, then flat.',
  },
  {
    type: 'example',
    title: 'Worked example: Meghna Kettles in two stages',
    md: [
      'Meghna Kettles Ltd has just paid ₹ 5 a share. Dividends should grow by 20% a year for three years and by 6% from then on. Holders require 14%.',
      '',
      `**1. The fast years:** the table gives three dividends and their present values, together ₹ ${d2(KETTLES.presentDividends)}.`,
      `**2. The price at the end of year 3:** dividend of year 4 = 8.64 × 1.06 = ₹ ${d2(KETTLES.next)}. Price = ${d2(KETTLES.next)} ÷ (0.14 − 0.06) = ₹ ${d2(KETTLES.later)}.`,
      `**3. Brought back over three years:** ${d2(KETTLES.later)} × 0.675 = ₹ ${d2(KETTLES.presentLater)}.`,
      `**4. Value today:** ${d2(KETTLES.presentDividends)} + ${d2(KETTLES.presentLater)} = **₹ ${d2(KETTLES.value)}**.`,
      '',
      `**If growth fades instead:** it falls evenly from 20% to 6% over six years. The H-model takes half of these years, H = 3: value = 5 × [1.06 + 3 × (0.20 − 0.06)] ÷ 0.08 = **₹ ${d2(FADING)}**. With 6% from the start, the share would be worth only ₹ ${d2(SLOW)}.`,
      '',
      `**Against the price:** the share trades at ₹ 110. This is above both estimates. As one steady rate, it would take a growth of ${toDecimals(ASSUMED, 1)}% for ever to justify it. Whoever finds the price fair must expect more than our forecast.`,
    ].join('\n'),
    table: {
      caption: 'Dividends of the fast years',
      head: ['Year', 'Dividend (₹)', 'Factor at 14%', 'Present value (₹)'],
      rows: KETTLES.dividends.map((d, i) => [String(i + 1), d2(d), toDecimals(FACTORS[i] as number, 3), d2(d * (FACTORS[i] as number))]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**More stages, and a late start**',
      '- **Three stages:** work out the dividends of the first two stages one by one. The formula takes over with the last one. In some questions, growth falls year by year in the middle stage. Then each of these years takes its own rate.',
      '- **No dividend yet:** if the first dividend comes in year 5, the formula gives a value at the end of **year 4**. Bring it back over four years.',
      '- **H-model:** value = last dividend × [(1 + lasting g) + H × (present g − lasting g)] ÷ (k − lasting g). H is **half** of the years in which growth falls.',
      '',
      '**When the model fails**',
      '- g is not below k. The formula then gives nonsense, often a figure below nil. Split the growth into stages.',
      '- The firm pays far less than it could, or buys back shares. Its dividend says little.',
      '- The dividend is paid from loans or from the sale of assets. It cannot last.',
      '- There is no dividend, and nobody can say when one will come.',
      '',
      'In such cases, free cash flow or multiples serve better. They come in the next topic. Always show the value for **several rates**: one point of growth can move it by a fifth or more.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does a rich forecast need a second look?**',
      'Look at the curve once more. From 0% to 4% growth, the value rises by ₹ 17. From 10% to 12% it rises by ₹ 150. Near the required return, the formula turns a small hope into a large price.',
      '',
      'That is how high prices are defended in good times: nobody has to lie, it is enough to add two points to g. So do it the other way round. Take the price, work out the growth in it, and ask in which year the firm would be larger than its whole market.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Value for one holding period', '(Dividend + selling price) ÷ (1 + k).', '(10 + 122) ÷ 1.10 = ₹ 120.', 'Leaving the dividend undiscounted.'),
  card('c1', 'Several years: which factor for the selling price?', 'The factor of the last year, the same as for the last dividend.', 'Sold after year 2: factor of year 2.', 'Going back one year more.'),
  card('c1', 'Why do only dividends count in the end?', 'Each selling price is what the next holder pays for later dividends.', 'The chain never ends.', 'Thinking that the model holds only for those who never sell.'),
  card('c2', 'Level dividend', 'Dividend ÷ k.', '9 ÷ 0.12 = ₹ 75.', 'Using it for a dividend that grows.'),
  card('c2', 'Steady growth', 'Next dividend ÷ (k − g), with g below k.', '8.40 ÷ (0.13 − 0.05) = ₹ 105.', 'Putting in the dividend that has just been paid.'),
  card('c2', 'Price in n years with steady growth', 'Price today × (1 + g)ⁿ.', '100 × 1.05² = ₹ 110.25.', 'Letting the price grow at k. A part of k is paid as dividend.'),
  card('c2', 'Dividends that shrink by 4% a year', 'Same formula, g = −4%: next dividend ÷ (k + 4%).', '4.80 ÷ (0.12 + 0.04) = ₹ 30.', 'Taking the minus sign away.'),
  card('c3', 'Growth from kept profit', 'Part kept × return on equity.', '40% × 15% = 6%.', 'Multiplying by the payout.'),
  card('c3', 'When does growth raise the value?', 'Only if kept money earns more than k.', 'Earns 9%, required 13%: growth costs value.', 'Taking growth for value.'),
  card('c4', 'Return that a price offers', 'Next dividend ÷ price + g.', '8.40 ÷ 120 + 5% = 12%.', 'Giving the dividend yield alone.'),
  card('c4', 'Growth that a price assumes', '(Price × k − last dividend) ÷ (price + last dividend).', '(105 × 0.13 − 8) ÷ 113 = 5%.', 'Subtracting the yield on the last dividend from k.'),
  card('c4', 'Price above or below the value?', 'Return offered below k: price above the estimate. Above k: price below it.', '12% offered, 13% required: priced above.', 'Turning the verdict round.'),
  card('c5', 'Two stages in four steps', 'Fast dividends; price at their end from the dividend after; bring both back; add.', 'Price of year 3 = dividend of year 4 ÷ (k − g).', 'Using the dividend of year 3.'),
  card('c5', 'First dividend in year 5', 'Formula gives the value at the end of year 4. Use the factor of year 4.', '12 ÷ 0.08 = ₹ 150 in year 4.', 'Going back five years.'),
  card('c6', 'H-model', 'Last dividend × [(1 + gL) + H × (gS − gL)] ÷ (k − gL).', '5 × [1.06 + 3 × 0.14] ÷ 0.08 = ₹ 92.50.', 'Using all the years for H. It is half of them.'),
  card('c6', 'H-model or two stages?', 'H-model: growth fades evenly. Two stages: growth ends with a step.', 'Patent ends on a day: two stages.', 'Using the H-model for a sudden stop.'),
  card('c7', 'Price with and without dividend', 'With = without + the dividend about to be paid.', '105 + 8 = ₹ 113.', 'Adding next year’s dividend.'),
  card('c7', 'Value of growth opportunities', 'Price − next year’s earnings ÷ k.', '200 − 18 ÷ 0.12 = ₹ 50.', 'Taking off dividend ÷ k.'),
  card('c8', 'Growth above the required return', 'The formula does not hold. Split the growth into stages.', '18% for four years, then 6%.', 'Reading the minus figure as a worthless share.'),
  card('c8', 'When do dividends say little?', 'Tiny payout, buy-backs, payment from loans, no payment in sight.', 'Earns ₹ 50, pays ₹ 2.', 'Valuing such a firm by its dividend all the same.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A firm paid ₹ 4 a share. An analyst expects growth of 16% for ever and requires 12%. The formula gives 4.64 ÷ (0.12 − 0.16) = −₹ 116. What follows?',
    hints: ['Which condition does the formula need?'],
    working: 'Growth of 16% for ever is above the required 12%. The formula does not hold.',
    explanation: 'The result says nothing about the share. No firm grows by 16% for ever. The fast years have to be valued one by one, with a modest rate after them.',
    choices: [
      ['The share is worthless, since no value can lie below nil', 'Read meaning into the figure.', 'Each dividend is above nil, so their sum cannot lie below it.', 'key'],
      ['The share is worth ₹ 116, as the sign has no meaning', 'Dropped the sign.', 'The figure as a whole has no meaning.'],
      ['The required return has to be raised until the value is above nil', 'Bent the input to the formula.', 'The required return follows from the risk. The endless growth is the mistake.'],
      'Nothing: growth has to be split into stages, with a lasting rate below 12%',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A company will earn ₹ 12 a share next year. It earns 10% on kept profit, and holders require 12%. The board can keep 60% or nothing. By how much does the value of a share differ?',
    conventions: ['Dividends come once a year, the first in one year.'],
    hints: ['Work out the value for both plans.'],
    working: 'Keeping 60%: dividend 4.80, growth 6%, value 4.80 ÷ 0.06 = ₹ 80. Keeping nothing: 12 ÷ 0.12 = ₹ 100.',
    explanation: 'With growth, the share is worth ₹ 20 less. Each rupee that is kept earns 10%, and holders could get 12% elsewhere.',
    choices: [
      ['Keeping 60% makes it worth ₹ 100 more', 'Took the whole earnings as dividend in the plan with growth.', '12 ÷ 0.06 = ₹ 200 would mean paying out and keeping the same money.', 'key'],
      'Keeping 60% makes it worth ₹ 20 less',
      ['Keeping 60% makes it worth ₹ 60 less', 'Left out the growth.', '4.80 ÷ 0.12 = ₹ 40 forgets that dividends grow by 6% a year.'],
      ['There is no difference, as profit belongs to holders either way', 'Forgot the return on kept money.', 'This would be true at a return of 12%.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A share trades at ₹ 218 and will pay ₹ 10 in two days. Dividends grow by 5% a year. Which return does the price offer to a buyer of today?',
    conventions: ['The two days need no discounting.'],
    hints: ['What does the buyer pay for the later dividends alone?'],
    working: 'Price without the dividend: 218 − 10 = ₹ 208. Next year’s dividend: 10.50. Return: 10.50 ÷ 208 + 5% = 10.05%.',
    explanation: 'About 10%. The ₹ 10 come back at once, so only ₹ 208 stay invested.',
    choices: [
      'About 10.0%, as ₹ 208 stay invested',
      ['About 9.8%, as ₹ 218 stay invested', 'Used the price with the dividend.', '₹ 10 of it come back within two days.', 'key'],
      ['About 5.0%, the dividend yield', 'Left out the growth of the price.', 'Later dividends and the price grow by 5% a year.'],
      ['About 9.6%, as the last dividend was ₹ 10', 'Used ₹ 10 for next year and the price of ₹ 218.', 'Next year pays ₹ 10.50, and ₹ 208 stay invested.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A report values a share at ₹ 520 in two stages. ₹ 468 of this comes from the price at the end of year 4, worked out with a lasting growth of 8% and a required return of 11%. With a lasting growth of 7%, about how much is left of these ₹ 468?',
    hints: ['Look at k − g before and after. The dividend of year 5 changes only a little.'],
    working: 'k − g rises from 3 to 4 points. Dividend of year 5: 1.07 in place of 1.08. 468 × 3 ÷ 4 × 1.07 ÷ 1.08 = ₹ 347.75.',
    explanation: 'About ₹ 348. One point less of lasting growth takes off a quarter of the later price. This is why the reader should see several rates.',
    choices: [
      ['About ₹ 464, one point of growth less', 'Took one per cent off, more or less.', 'The value goes with 1 ÷ (k − g), and this gap grows by a third.', 'key'],
      ['About ₹ 618, as k − g is larger now', 'Turned the effect round.', 'A larger gap gives a smaller value.'],
      'About ₹ 348, a quarter less',
      ['About ₹ 410, one eighth less', 'Compared 7% with 8%.', 'It is the gap to the required return that counts: 4 points against 3.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A share has just paid ₹ 10. Growth falls evenly from 15% to 5% over eight years. Holders require 13%. An assistant finds 10 × [1.05 + 8 × 0.10] ÷ 0.08 = ₹ 231.25 by the H-model. What is right?',
    hints: ['What does H stand for?'],
    working: 'H = 8 ÷ 2 = 4. 10 × [1.05 + 4 × 0.10] ÷ 0.08 = 14.50 ÷ 0.08 = ₹ 181.25.',
    explanation: 'The extra growth starts at 10 points and ends at nil. On average, it counts for half of the eight years.',
    choices: [
      ['₹ 231.25 is right, as growth falls over eight years', 'Used all the years.', 'H is half of the years in which growth falls.', 'key'],
      ['₹ 131.25, as only the lasting growth counts', 'Left out the extra growth.', '10 × 1.05 ÷ 0.08 is the value with 5% from the start.'],
      ['₹ 193.75, as growth starts at 15%', 'Put 1.15 into the steady part.', 'The steady part takes 1.05, the lasting rate.'],
      '₹ 181.25, as H is half of the eight years',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a share is worth what it pays'),
  cardsLevel(T, 2, 'Cards: formulas, conditions, traps'),
  questionLevel(T, 3, 'recognition', 'Which model fits?', 10, 0.8, { templateIds: ['V19.match-the-term', 'V19.which-model-fits', 'V19.value-of-a-level-dividend'] }),
  questionLevel(T, 4, 'practice', 'First values', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Growth, and where it comes from', 8, 0.7, { templateIds: ['V19.value-with-steady-growth', 'V19.price-some-years-on', 'V19.value-with-growth-from-kept-profit', 'V19.value-of-growth-opportunities', 'V19.true-of-the-model'], handwrittenIds: hwIds(T, 3) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Stages and fading growth', 10, 0.7, { templateIds: ['V19.price-at-the-end-of-fast-growth', 'V19.value-when-dividends-start-late', 'V19.value-by-the-h-model', 'V19.value-for-two-years', 'V19.value-in-two-stages'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'What does the price assume?', 10, 0.7, { templateIds: ['V19.return-that-the-price-offers', 'V19.growth-that-the-price-assumes', 'V19.return-by-the-h-model', 'V19.growth-in-the-multiple', 'V19.what-moves-the-value'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Hard cases and limits', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Dividend discount model', definition: 'A way to value a share by the present value of all dividends that it will pay. Exams often write DDM.' },
  { term: 'Required return on a share', definition: 'The yearly return that holders ask for the risk of a share. It serves as the discount rate.' },
  { term: 'Zero growth model', definition: 'Value of a share = dividend ÷ required return, for a dividend that stays the same for ever.' },
  { term: 'Constant growth model', definition: 'Value of a share = next dividend ÷ (required return − growth), for growth that lasts for ever and lies below the required return. It is also called the Gordon growth model.' },
  { term: 'Two-stage dividend model', definition: 'A valuation with high growth for some years and a lower lasting rate after a step down. The first stage is also called super-normal growth.' },
  { term: 'Three-stage dividend model', definition: 'A valuation with high growth, a stage of lower or falling growth in between, and a lasting rate.' },
  { term: 'H-model', definition: 'A formula for the value of a share whose growth falls in a straight line to a lasting rate. H is half of the years of the fall.' },
  { term: 'Terminal price (of a share)', definition: 'The price at the end of the years that are forecast one by one. It stands for all later dividends.' },
  { term: 'Implied growth rate', definition: 'The growth at which a model gives just the price at which a share trades.' },
  { term: 'Price with dividend', definition: 'The price at which the buyer still receives the next dividend, also called cum-dividend price.' },
  { term: 'Price without dividend', definition: 'The price from the day on which the next dividend goes to the seller, also called ex-dividend price.' },
  { term: 'Value of growth opportunities', definition: 'The part of a price that is paid for growth: price less next year’s earnings divided by the required return. Exams often write PVGO.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M6',
    unitTitle: 'Equity and bond valuation and evaluation of performance',
    title: 'Valuing shares by dividends',
    summary: 'What a share is worth by the dividends it will pay: over a holding period, level, growing at one rate, in two or three stages and by the H-model; growth from kept profit and the value of growth opportunities; the return and the growth that a price contains; prices with and without dividend; and when the model fails.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
