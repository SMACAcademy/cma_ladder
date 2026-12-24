/**
 * K28 Planning and operating variances: the topic pack. The original and the revised standard, the parts of price, usage
 * and sales variances, when a standard may be revised, and who answers for which part.
 */
import { salesVariances } from '@/engine/costing/overheadSales';
import { formatRupees as r } from '@/engine/math/money';
import { planningOperating } from '@/engine/strategic/planningOperating';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K28';

const concepts: Concept[] = [
  { id: 'c1', title: 'Two standards in place of one', oneLiner: 'Planning is original less revised standard. Operating is revised standard less actual.', links: ['c2', 'c3', 'c5'] },
  { id: 'c2', title: 'Price and rate: market or buyer?', oneLiner: 'Measure the buyer against the market of the month, and the plan against it too.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Usage and efficiency', oneLiner: 'Split the quantity at the revised standard, and state at which price it is valued.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Sales: size, share and price', oneLiner: 'Market size and market price are planning parts. Share and own price are operating parts.', links: ['c1', 'c6'] },
  { id: 'c5', title: 'When a standard may be revised', oneLiner: 'For outside events and errors in the plan, never for poor work, and not by those who gain.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Who answers, and what to do', oneLiner: 'Operating parts go to the managers. Planning parts go to the planners, if they could be avoided.', links: ['c4', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Himgiri Racks, November: 1,000 racks. */
export const MADE = 1000;
export const STEEL = planningOperating({ quantity: 5 * MADE, price: 60 }, { quantity: 5.4 * MADE, price: 68 }, { quantity: 5500, price: 66 });
export const WAGES = planningOperating({ quantity: 2 * MADE, price: 90 }, { quantity: 2 * MADE, price: 96 }, { quantity: 2080, price: 97 });
/** Expected: a tenth of 12,000 racks. The market came to 9,000 only. */
const MARGIN = 650 - 5 * 60 - 2 * 90;
export const MARKET = { size: (9000 - 12_000) * 0.1 * MARGIN, share: (MADE - 900) * MARGIN };
export const VOLUME = salesVariances([{ budgeted: 1200, price: 650, sold: MADE, actualPrice: 650, cost: 480 }]).margin.volume;

const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const col = (x: number) => (x === 0 ? 'Nil' : `${n(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`);
const splitRow = (name: string, x: { planning: number; operating: number; total: number }) => [name, col(x.total), col(x.planning), col(x.operating)];
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In December Himgiri Racks bought 6,000 kg of steel at ₹ 63. The standard is still ₹ 60, and the market price was back at ₹ 60. What does the price variance say about the buyer now?',
    hints: ['Is there still a difference between the plan and the market?'],
    working: 'Planning part: (60 − 60) × 6,000 = nil. Operating part: (60 − 63) × 6,000 = ₹ 18,000 adverse.',
    explanation: 'The buyer paid ₹ 63 in a market of ₹ 60, so the whole ₹ 18,000 adverse is an operating variance. In November ₹ 66 was a good price. In December ₹ 63 is a poor one.',
    choices: [
      ['Buying was better, as ₹ 63 is less than ₹ 66', 'Compared two months with each other.', 'The market also fell, and by more than the price paid.', 'key'],
      'Buying was poor: the whole ₹ 18,000 is an operating variance',
      ['Nothing, as steel prices are beyond the buyer’s control', 'Took every price variance for a planning one.', 'The market price is, but the distance from it is not.'],
      ['Buying was as good as in November, with ₹ 11,000 favourable', 'Kept the revised price of November.', 'The revised price belongs to the month for which it was found.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The works manager of Himgiri Racks asks to revise the standard time as well: “The welding set broke down twice, so 2.1 hours would have been fair.” The set had not been serviced for a year. What should the controller answer?',
    hints: ['Could the firm have avoided the cause?'],
    working: 'The breakdowns come from a service that was left out. No outside event and no error in the plan is behind them.',
    explanation: 'No revision. The standard time was fair for a set in good order. The lost time stays an operating variance, and the person in charge of service explains it.',
    choices: [
      ['Revise it, as the workers could do nothing about it', 'Asked whether the workers could avoid it, and not whether the firm could.', 'The variance may go to another manager, but it is still one of operations.', 'key'],
      ['Revise it, as 2.1 hours were really needed', 'Took what happened as what is fair.', 'Then every result could be made the standard.'],
      'Refuse, as good service would have avoided the breakdowns',
      ['Refuse, as standards must never be revised for time', 'Made a rule that does not exist.', 'A new design or a new method may well change a standard time.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A buyer in trouble**',
      'The standard price of steel is ₹ 60 a kg. The buyer of Himgiri Racks paid ₹ 66, and the report shows a large adverse price variance. But the world price had gone up to ₹ 68. Was the buying bad, or was the plan out of date?',
      '',
      'The usual variance cannot say. So a second standard is put between the plan and the result:',
      '- The **original standard** (also called *ex ante*, “from before”) is the plan.',
      '- The **revised standard** (*ex post*, “from after”) is what would have been fair, seen with all that is known now.',
      '- **Planning variance** = original − revised standard. It shows how far the plan was from the facts.',
      '- **Operating variance** (or *operational* variance) = revised standard − actual. It shows how well people worked in the conditions that they met.',
      '',
      'Both standards are taken for the **output that was made**. If you compare the budget of 1,200 racks with the revised standard of 1,000, the change in output gets into the planning variance.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Himgiri Racks in November',
    md: [
      'The original standard of a rack is 5 kg of steel at ₹ 60 and 2 hours at ₹ 90. In November 1,000 racks were made from 5,500 kg at ₹ 66, in 2,080 hours at ₹ 97.',
      '',
      'After the month the controller finds three facts. The world price of steel was ₹ 68. A new safety rule asks for a stronger foot, so a rack needs 5.4 kg. And a wage agreement for the whole trade raised the rate to ₹ 96.',
      '',
      '**Steel, price:** planning (60 − 68) × 5,500, operating (68 − 66) × 5,500.',
      '**Steel, usage at the original price:** planning (5,000 − 5,400) × 60, operating (5,400 − 5,500) × 60.',
      '**Wages, rate:** planning (90 − 96) × 2,080, operating (96 − 97) × 2,080. **Efficiency:** the time was not revised, so all of (2,000 − 2,080) × 90 is operating.',
    ].join('\n'),
    table: {
      caption: 'Each variance and its two parts (₹)',
      head: ['Variance', 'As usual', 'Planning', 'Operating'],
      rows: [
        splitRow('Steel price', STEEL.price),
        splitRow('Steel usage', STEEL.usage),
        splitRow('Wage rate', WAGES.price),
        splitRow('Labour efficiency', WAGES.usage),
        splitRow('Total', { planning: STEEL.cost.planning + WAGES.cost.planning, operating: STEEL.cost.operating + WAGES.cost.operating, total: STEEL.cost.total + WAGES.cost.total }),
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What the table tells**',
      `Of the ${r(-(STEEL.cost.total + WAGES.cost.total))} that the month cost above the standard, ${r(-(STEEL.cost.planning + WAGES.cost.planning))} comes from the plan. The buyer did well: ${way(STEEL.price.operating)}. The works have two things to explain: ${n(100)} kg of steel too many, and 80 hours.`,
      '',
      '**State your custom for usage.** Here both parts of usage are valued at the **original** price, and the two parts of price are taken on the **actual** quantity. Then each pair adds up to the usual variance. Others value operating usage at the **revised** price: 100 kg × ₹ 68 = ₹ 6,800 adverse in place of ₹ 6,000. The planning price part is then taken on the revised quantity: 5,400 × ₹ 8 = ₹ 43,200 adverse in place of ₹ 44,000. The total is the same. Follow the question, and write down which custom you use.',
      '',
      `If only **one** planning variance is asked for steel, take original less revised standard cost: ₹ 3,00,000 − ₹ 3,67,200 = ₹ 67,200 adverse. That is the second custom. By the first one, the parts add up to ${r(-STEEL.cost.planning)} adverse. The ₹ 800 between them are the 100 extra kg × ₹ 8, and they move from the operating to the planning side.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Sales: the same idea**',
      `You know the market size and the market share variance from Sales variances: value and margin. They are a planning and an operating variance. Himgiri Racks had expected a market of 12,000 racks and a tenth of it, at a contribution of ₹ 170. The market came to 9,000 only, and ${n(MADE)} racks were sold.`,
      `- **Market size** (planning): (9,000 − 12,000) × 10% × ₹ 170 = ${way(MARKET.size)}.`,
      `- **Market share** (operating): (1,000 − 900) × ₹ 170 = ${way(MARKET.share)}.`,
      `- Together ${way(VOLUME)}: the sales volume variance. The office sold fewer racks than planned and still did well.`,
      '',
      'Some books value these two at the **selling price**, as parts of a sales value variance. If the question does not say so, use the margin: only the margin of a lost unit is lost.',
      '',
      'A **sales price variance** splits as well: the change of the usual market price is the planning part, and the distance between your price and the market price is the operating part.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'May the standard be revised?',
      head: ['Case', 'Revise?', 'Why'],
      rows: [
        ['New law, new tax, world price, exchange rate, trade agreement on wages', 'Yes', 'It comes from outside and hits every firm'],
        ['Error in the plan: a wrong list, a forgotten loss', 'Yes', 'But the planners have to explain it'],
        ['New design or new machines', 'Yes', 'The work is no longer the same'],
        ['Poor service, waste, a rush order that could be planned', 'No', 'It would hide what the variance should show'],
        ['Small swings around the average', 'No', 'The average already covers them'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'A fair revision in five steps',
    steps: [
      { title: 'Ask for proof', md: 'A published price, an index, a law, a drawing. The word of the manager is not enough.' },
      { title: 'Let someone else decide', md: 'The manager whose variance shrinks should not decide on it.' },
      { title: 'Revise in both directions', md: 'If prices fell for everybody, the standard comes down too. Luck is no merit.' },
      { title: 'Split the planning part', md: 'What could have been known when the plan was made is **avoidable**: ask the planners. The rest is not.' },
      { title: 'Use it for the next plan', md: 'A lasting change goes into the new standard. If not, the same planning variance comes back every month.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why go to all this trouble?**',
      'Because people learn from a report only if they believe it. A buyer who beats the market and is blamed for it will stop reading. A buyer who is praised when prices fall for everybody learns nothing either.',
      '',
      'There is a danger on the other side. The revised standard is found with hindsight, it takes work, and it is open to argument. If each bad month can be talked into a “planning error”, nobody answers for anything. So keep it for large and lasting changes with a cause outside the department.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Planning variance', 'Original standard cost − revised standard cost, both for the actual output.', '1,000 racks: ₹ 3,00,000 − ₹ 3,67,200 = ₹ 67,200 adverse.', 'Taking the original standard for the planned output.'),
  card('c1', 'Operating (operational) variance', 'Revised standard cost − actual cost. It measures people against the conditions of the time.', '₹ 3,67,200 − ₹ 3,63,000 = ₹ 4,200 favourable.', 'Measuring against the original standard.'),
  card('c1', 'Ex ante and ex post', 'Ex ante: the standard set before the period. Ex post: the standard as it should have been, seen afterwards.', 'Steel at ₹ 60 before, ₹ 68 after.', 'Mixing up the two.'),
  card('c2', 'Price variance in two parts', 'Planning: (original − revised price) × actual quantity. Operating: (revised − actual price) × actual quantity.', '(60 − 68) × 5,500 and (68 − 66) × 5,500.', 'Blaming the buyer for the first part.'),
  card('c2', 'Buying in a foreign currency', 'Revised price = standard price in the currency × the exchange rate of the month. The change of the rate is a planning part.', '$ 4 × ₹ 88 in place of $ 4 × ₹ 84: ₹ 16 a kg.', 'Charging the buyer with the exchange rate.'),
  card('c2', 'Revising by an index', 'Revised price = standard price × index now ÷ index when the standard was set.', '₹ 100 × 138 ÷ 120 = ₹ 115.', 'Reading 18 points as 18%.'),
  card('c3', 'Usage variance in two parts', 'Planning: (original − revised quantity) × original price. Operating: (revised − actual quantity) × original price.', '(5,000 − 5,400) × 60 and (5,400 − 5,500) × 60.', 'Using the original price in one part and the revised in the other without saying so.'),
  card('c3', 'The other custom for usage', 'Operating usage at the revised price. The planning price part is then taken on the revised quantity. The total is the same.', '100 kg × ₹ 68 in place of 100 × ₹ 60.', 'Not stating the custom.'),
  card('c3', 'Hours for new workers', 'Revised hours = standard hours ÷ expected efficiency.', '720 hours ÷ 90% = 800 hours.', 'Adding 10%: 792 hours.'),
  card('c4', 'Market size and market share', 'Market size is the planning part and market share the operating part of the sales volume variance.', 'Size ₹ 51,000 adverse, share ₹ 17,000 favourable.', 'Blaming the sales office for a smaller market.'),
  card('c4', 'Sales price in two parts', 'Planning: (market price − planned price) × units sold. Operating: (own price − market price) × units sold.', 'Planned 650, market 620, got 630: 30 adverse and 10 favourable a unit.', 'Using the units of the plan.'),
  card('c5', 'Good reasons to revise a standard', 'An outside event that lasts, a new design or method, or an error in the plan.', 'A new duty on imported pulp.', 'Revising for waste that the department could avoid.'),
  card('c5', 'Safeguards of a revision', 'Proof that can be checked, a decision by someone who does not gain, and revision in both directions.', 'The controller revises by the published index.', 'Leaving it to the manager who is judged.'),
  card('c5', 'Limits of the method', 'It uses hindsight, takes work, is open to argument, and may become an excuse.', 'Every poor month is called a “planning error”.', 'Taking the revised standard for a fact.'),
  card('c6', 'Avoidable planning variance', 'The part that comes from facts that were known, or could be known, when the plan was made. The planners explain it.', 'Forecasts said ₹ 64, and the plan used ₹ 60.', 'Calling every planning variance nobody’s fault.'),
  card('c6', 'What to do with a planning variance', 'Improve the forecast, put lasting changes into the next standard, and cover risks such as currency.', 'Fix the exchange rate for three months ahead.', 'Filing it, since “nobody can control it”.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A dairy sold 8% less ghee than planned. In the same year the whole market for ghee fell by 15%. What do the market size and the market share variance show?',
    hints: ['Which of the two compares the firm with its market?'],
    working: 'Market size: a smaller market than expected, so adverse. Market share: sales fell less than the market, so the share rose: favourable.',
    explanation: 'Market size is adverse and market share favourable. The market shrank, but the dairy held on better than its rivals.',
    choices: [
      ['Both adverse, as sales fell below the plan', 'Read both from the fall in sales.', 'The dairy lost less than the market, so its share grew.', 'key'],
      ['Size favourable, share adverse', 'Exchanged the two.', 'The size of the market is what fell.'],
      'Size adverse, share favourable',
      ['Neither, as both compare percentages', 'Took them for ratios without a value.', 'Both are units valued at the budgeted margin.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A buyer’s price variance was ₹ 40,000 favourable, and a bonus is due. Then the controller finds that the market price had fallen, which makes a planning variance of ₹ 55,000 favourable. What follows for the bonus?',
    hints: ['What is left for the buyer?'],
    working: 'Operating part = 40,000 − 55,000 = ₹ 15,000 adverse.',
    explanation: 'No bonus. Against the market of that time, the buyer paid ₹ 15,000 too much. The good figure came from the fall of the market.',
    choices: [
      ['The bonus rises, as both amounts are favourable', 'Added the planning part.', 'The ₹ 40,000 already holds it.', 'key'],
      ['The bonus stays, as ₹ 40,000 was saved in fact', 'Rewarded the luck of the market.', 'Everybody else saved as well, and more.'],
      ['The bonus is worked on ₹ 15,000 favourable', 'Left out the direction.', '40,000 − 55,000 is below nil: the operating part is adverse.'],
      'No bonus: the operating part is ₹ 15,000 adverse',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A report sets a budget of 300 units at ₹ 200 against a revised standard of 250 units at ₹ 220, and calls the ₹ 5,000 between them a favourable planning variance. 250 units were made. What is wrong?',
    hints: ['How many units should the original standard be worked for?'],
    working: 'Original standard for 250 units: 250 × 200 = ₹ 50,000. Revised: 250 × 220 = ₹ 55,000. Planning variance: ₹ 5,000 adverse.',
    explanation: 'The budget has to be moved to the 250 units that were made. Then the planning variance is ₹ 5,000 adverse: a unit should have cost ₹ 20 more than planned.',
    choices: [
      'The budget was not moved to 250 units: it is ₹ 5,000 adverse',
      ['The revised standard should be worked for 300 units: ₹ 6,000 adverse', 'Used the planned output for both.', 'The variance has to be for the units that were made.', 'key'],
      ['Nothing: a lower total cost is a favourable variance', 'Took fewer units for a saving.', '50 units that were not made are no saving in cost control.'],
      ['It should be compared with the actual cost, not the revised one', 'Mixed up planning and operating.', 'The actual cost belongs to the operating variance.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A firm revises a standard only if a manager asks for it. In a year 14 revisions were made, and 13 of them made an adverse operating variance smaller. The managing director is pleased with the good operating results. What is the best advice?',
    hints: ['Who asks for a revision, and when would nobody ask?'],
    working: 'Managers ask when a revision helps them. Changes that would show their results as luck are never brought up.',
    explanation: 'The operating results are too good to be true. Let the controller check all large price and method changes each month, in both directions, against outside proof.',
    choices: [
      ['Forbid all revisions, so that the reports are honest', 'Threw out the method with its abuse.', 'Then outdated standards would mislead again.', 'key'],
      ['Leave it, as 13 of 14 shows that the plan was too tight', 'Took the requests for a fair sample.', 'Nobody asks for a revision that makes the result worse.'],
      'Let the controller look for changes in both directions',
      ['Let managers revise by themselves, to save time', 'Gave the decision to those who gain by it.', 'That makes the fault worse.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Standard usage was 4 kg a unit at ₹ 50. A new machine should have cut it to 3.6 kg, and 1,000 units took 3,800 kg. The works manager points to the favourable usage variance and asks for praise. What do you say?',
    conventions: ['Usage is valued at the original price.'],
    hints: ['Split the usage variance at 3,600 kg.'],
    working: 'Usual: (4,000 − 3,800) × 50 = ₹ 10,000 F. Planning: (4,000 − 3,600) × 50 = ₹ 20,000 F. Operating: (3,600 − 3,800) × 50 = ₹ 10,000 A.',
    explanation: 'The machine should have saved ₹ 20,000, and only half of it was reached. So the works have ₹ 10,000 adverse to explain, not to be praised for.',
    choices: [
      ['Praise is due, as less was used than the standard', 'Measured the works against the time before the machine.', 'The machine makes the old standard far too loose.', 'key'],
      'No praise: ₹ 10,000 of the saving was not reached',
      ['No praise: the machine saved ₹ 10,000 and the works nothing', 'Gave the machine the whole usual variance.', 'The machine should have saved ₹ 20,000.'],
      ['Praise is due for half, as the machine did the other half', 'Split the usual variance by feeling.', 'The operating part is adverse, so nothing is left to praise.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a second standard'),
  cardsLevel(T, 2, 'Cards: planning and operating'),
  questionLevel(T, 3, 'recognition', 'Plan or work?', 10, 0.8, {
    templateIds: ['K28.which-part-is-it', 'K28.true-revising-a-standard', 'K28.may-the-standard-be-revised', 'K28.true-two-standards'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First splits', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Prices, rates and quantities', 8, 0.7, {
    templateIds: ['K28.cost-of-an-outdated-standard', 'K28.price-part-for-the-buyer', 'K28.usage-part-for-the-works', 'K28.a-new-rate-in-mid-month', 'K28.a-pace-for-new-workers'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What a fair price would have been', 10, 0.7, {
    templateIds: ['K28.a-new-rate-in-mid-month', 'K28.buying-in-dollars', 'K28.a-price-that-follows-an-index', 'K28.match-the-parts', 'K28.a-pace-for-new-workers'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Fair revisions and fair reports', 10, 0.7, {
    templateIds: ['K28.may-the-standard-be-revised', 'K28.true-two-standards', 'K28.tf-who-answers', 'K28.match-the-parts'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Original standard', definition: 'The standard set before the period; also called the ex ante standard.' },
  { term: 'Revised standard', definition: 'The standard that would have been fair, seen after the period; also called the ex post standard.' },
  { term: 'Planning variance', definition: 'Original standard cost less revised standard cost, for the output that was made.' },
  { term: 'Operating variance', definition: 'Revised standard cost less actual cost; also called the operational variance.' },
  { term: 'Avoidable planning variance', definition: 'The part of a planning variance that comes from facts that could have been known when the plan was made.' },
  { term: 'Hindsight', definition: 'Knowledge that comes only after the event.' },
  { term: 'Price index', definition: 'A figure that shows how the prices of a trade have moved since a base date.' },
  { term: 'Exchange rate', definition: 'The price of one currency in another, such as rupees for a dollar.' },
  { term: 'Market size variance', definition: 'The effect on the margin of a market that is larger or smaller than expected; the planning part of the sales volume variance.' },
  { term: 'Market share variance', definition: 'The effect on the margin of a share of the market that differs from the planned share; the operating part of the sales volume variance.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M5',
    unitTitle: 'Evaluating performance',
    title: 'Planning and operating variances',
    summary:
      'Original and revised standards, the planning and the operating part of price, rate, usage, efficiency and sales variances, both customs for valuing usage, currency and index changes, when a standard may be revised and by whom, and who answers for each part.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
