/**
 * K16 Target costing: the topic pack. From the price to the target cost, the gap and its two parts, a value index for
 * each part, ideas that close the gap, price and volume, and the years after the launch.
 */
import { toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { allowableFromReturn, valueParts } from '@/engine/strategic/targetCost';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K16';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Price first, cost last', oneLiner: 'The market sets the price, the owners set the profit, and cost must fit into what is left.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Working out the target cost', oneLiner: 'Take the traders’ shares and the profit wanted, before tax, off the price.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The gap and its two parts', oneLiner: 'Estimated cost less allowable cost: one part can be closed now, the other stays as a challenge.', links: ['c2', 'c4', 'c5'] },
  { id: 'c4', title: 'A value index for each part', oneLiner: 'Share in what buyers value ÷ share in cost: below 1 means look here first.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Closing the gap', oneLiner: 'Take up ideas that pay after their one-off cost and that buyers would not miss.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Price, volume and the target', oneLiner: 'A larger volume moves the target cost and the estimated cost at the same time.', links: ['c2', 'c5'] },
  { id: 'c7', title: 'People, steps and kaizen', oneLiner: 'A mixed team designs to the target; after the launch, small savings go on in every period.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Megh Umbrellas plans a folding umbrella that opens at the push of a button. */
export const UMBRELLA = {
  price: 600, units: 50_000, investment: 1_50_00_000, returnPct: 20,
  parts: ['Frame', 'Cloth', 'Handle and button', 'Sewing and case'],
  costs: [240, 150, 120, 90],
  wishes: ['Stands the wind', 'Keeps dry', 'Opens easily'],
  weights: [50, 30, 20],
  shares: [[70, 20, 0, 10], [10, 60, 0, 30], [30, 0, 60, 10]],
} as const;
export const ESTIMATE = UMBRELLA.costs.reduce((a: number, b) => a + b, 0);
export const TARGET = allowableFromReturn(UMBRELLA);
export const PARTS = valueParts(UMBRELLA.weights, UMBRELLA.shares, UMBRELLA.costs, TARGET);
/** Savings on a unit, with a tool for ₹ 10,00,000 spread over the 1,00,000 units of the whole life. */
export const SAVED = { button: 46 - 10_00_000 / 1_00_000, box: 9, cloth: 8 } as const;
export const LEFT = ESTIMATE - TARGET - SAVED.button - SAVED.box - SAVED.cloth;
/** A lower price: variable cost 480 a unit and fixed cost 60 lakh a year. */
export const gapAt = (price: number, units: number): number => 480 + 60_00_000 / units - (price - 30_00_000 / units);
const money = (x: number) => (x < 0 ? `−${toDecimals(-x, 2)}` : toDecimals(x, 2));

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A new survey of Megh Umbrellas gives “Opens easily” a weight of 40%, “Stands the wind” 40% and “Keeps dry” 20%. The costs stay as they are. What happens to the value index of the part “Handle and button”?',
    conventions: ['The part gives 60% of “Opens easily” and nothing of the other two. It takes 20% of the cost.'],
    hints: ['Find the new share of the part in the value.'],
    working: 'Share in value: 40% × 60% = 24%. Index: 24 ÷ 20 = 1.20.',
    explanation: 'It rises from 0.60 to 1.20. The same part, at the same cost, is now worth its money. The index depends on the buyers as much as on the factory.',
    choices: [
      ['It stays at 0.60, since the cost of the part has not changed', 'Looked at the cost only.', 'The share in value doubles from 12% to 24%.', 'key'],
      'It rises to 1.20, since the part now gives 24% of the value',
      ['It rises to 2.00, since the wish now has a weight of 40%', 'Gave the whole weight of the wish to this part.', 'The part gives 60% of this wish. The frame and the case give the rest.'],
      ['It falls to 0.30, since the weight of the wish has doubled', 'Divided the wrong way.', 'A larger share in value raises the index.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The new tool for the button of the umbrella costs ₹ 10,00,000 and saves ₹ 46 a unit. The sales head now fears that only 20,000 umbrellas will be sold in all. What follows for this idea?',
    hints: ['Spread the tool over the new number of units.'],
    working: '₹ 10,00,000 ÷ 20,000 = ₹ 50 a unit, more than the ₹ 46 saved.',
    explanation: 'The idea no longer pays. An idea with a cost that is paid once is only as good as the volume behind it.',
    choices: [
      ['It still pays, since it saves ₹ 46 on every unit', 'Left out the tool.', 'The tool now costs ₹ 50 a unit.', 'key'],
      ['It still pays, since the tool costs ₹ 10 a unit', 'Kept the old volume.', '₹ 10 holds only for 1,00,000 units.'],
      'It no longer pays, since the tool costs ₹ 50 a unit',
      ['It no longer pays, since buyers want an easy button', 'Gave a reason that does not apply.', 'The new button opens as easily as the old one.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Your budget works like this**',
      'You have ₹ 3,000 for a birthday party. You do not add up the cake, the food and the lights and then ask your purse to follow. You start with the ₹ 3,000 and plan a party that fits. **Target costing**, also called **price-led costing**, does the same with a product:',
      '',
      '**Target cost = price that buyers will pay − profit that the firm wants**',
      '',
      'Cost-plus pricing goes the other way: cost + profit = price. That works only for a firm whose buyers must take its price.',
      '',
      '**From the shelf to the factory.** Often the price is known in the shop. Go back one trader at a time. A **margin** is a part of the selling price. A **mark-up** is added to the buying price. Then take off the profit:',
      '- as a percentage of the price, or',
      '- as a **return on the money put in**, working capital included, spread over the units, or',
      '- if the return is wanted **after tax**: divide it by (1 − tax rate) first.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: an umbrella and its parts',
    md: [
      `Megh Umbrellas can sell 50,000 folding umbrellas a year at ${r(UMBRELLA.price)}. It puts in ₹ 1.5 crore and wants 20% a year: ₹ 30,00,000, or ₹ 60 on each. So the **allowable cost** is **${r(TARGET)}**. The first draft would cost ${r(ESTIMATE)}. This estimate is also called the **drifting cost**. The **gap** is ${r(ESTIMATE - TARGET)}.`,
      '',
      'Where to cut? Buyers gave weights to three wishes: stands the wind 50%, keeps dry 30%, opens easily 20%. Engineers judged how much each part does for each wish. The frame gives 70% of the first, 10% of the second and 30% of the third. Its share in the value is 0.5 × 70 + 0.3 × 10 + 0.2 × 30 = **44%**. It takes 40% of the cost. Its **value index** is 44 ÷ 40 = 1.10.',
      '',
      'The target of each part is its share in value × ₹ 540.',
    ].join('\n'),
    table: {
      caption: 'Value index and target of each part (₹)',
      head: ['Part', 'Cost now', 'Share in cost', 'Share in value', 'Index', 'Target', 'Cut'],
      rows: UMBRELLA.parts.map((p, i) => {
        const x = PARTS[i]!;
        return [p, String(UMBRELLA.costs[i]), `${x.costShare}%`, `${x.importance}%`, toDecimals(x.index, 2), money(x.target), money(x.cut)];
      }),
    },
  },
  {
    type: 'why',
    md: [
      '**Why not cut 10% everywhere?**',
      'It would be simple, and it would hurt. The frame and the cloth have an index above 1. They give buyers more than they cost. A cheaper frame would break in the first storm. The handle has an index of 0.60. It takes 20% of the cost and gives 12% of the value. Almost the whole gap sits there.',
      '',
      'The index is a pointer and not an order. A part may be needed by law. And a low index asks for a **better** way to do the job, not for a worse part.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Closing the gap of ₹ 60',
    steps: [
      { title: 'Collect ideas', md: 'Designers, buyers of parts, workers and suppliers sit together. They use **value engineering** (what must this part do, and what is the cheapest way?), a **tear-down** of rival products, and activity rates for overhead.' },
      { title: 'Test each idea twice', md: 'Does it pay after its one-off cost? Would buyers miss anything? A button with four pieces in place of nine saves ₹ 46 but needs a tool for ₹ 10,00,000. Over 1,00,000 umbrellas, the whole life, this is ₹ 10 each. Net saving: ₹ 36.' },
      { title: 'Add up', md: 'Plain box in place of a printed one: ₹ 9. One yearly contract for cloth: ₹ 8. Thinner ribs would save ₹ 20, but buyers would miss the strength, so they stay as they are. Total: 36 + 9 + 8 = ₹ 53.' },
      { title: 'Split what is left', md: `₹ ${LEFT} stays open. The team’s target at the launch, the **product-level target cost**, is ₹ 547. The ₹ ${LEFT} is the **strategic cost-reduction challenge**. If too much stayed open, the firm should not launch.` },
      { title: 'Go on after the launch', md: '**Kaizen costing** sets a small goal for each period, from the level just reached. Rivals push prices down year by year, so this is needed even when the target was met.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Volume can close a gap too**',
      `Of the ₹ 600, ₹ 480 is variable, and ₹ 60,00,000 a year is fixed. Suppose that a price of ₹ 570 would sell 75,000 umbrellas. The allowable cost becomes 570 − 40 = ₹ 530. The estimate becomes 480 + 80 = ₹ 560. The gap is now ₹ ${gapAt(570, 75_000)} and not ₹ 60. More units share the fixed cost and the profit.`,
      '',
      'Look out for a **step** in fixed cost and for the limit of the plant. A gap worked out for units that cannot be made means nothing.',
      '',
      '**A target can be put in minutes.** The shop floor does not work with rupees. If the price leaves ₹ 180 for labour and variable overhead, and an hour costs ₹ 120, the unit may take 90 minutes.',
      '',
      '**Only real savings count.** Overhead moved to another product, or the book value of an old machine, changes nothing for the firm.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The process, and where it can go wrong',
      head: ['Step', 'What is done', 'Usual trouble'],
      rows: [
        ['Study the market', 'Wishes of buyers, their weights, prices of rivals', 'Last year’s price is used'],
        ['Set price and volume', 'Both together, for the whole life', 'A volume that the plant cannot make'],
        ['Set the profit', 'From the plans of the firm and the money put in', 'Working capital or tax left out'],
        ['Estimate the draft', 'Parts, time and activities at today’s rates', 'Only material and labour are counted'],
        ['Close the gap', 'Mixed team, suppliers, one target for each part', 'Months of redesign while rivals launch'],
        ['Launch and go on', 'Standard costs to watch, kaizen to improve, service costs of the user', 'Savings that are shifted to the user'],
      ],
    },
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Target cost', 'Price that buyers will pay less the profit wanted.', '₹ 600 − ₹ 60 = ₹ 540.', 'Adding the profit to the cost.'),
  card('c1', 'Price-led costing', 'Another name for the idea of target costing: the price leads and the cost follows.', 'A ₹ 10 biscuit pack is baked to a cost.', 'Mixing it up with cost-plus pricing.'),
  card('c1', 'When does target costing fit?', 'Many rivals, a price set by the market, and a design that is still open. It fits services too.', 'A new phone, a hotel room, a health check.', 'Starting when moulds are ordered.'),
  card('c2', 'Target cost with a return on investment', 'Price − (investment × return) ÷ units. Working capital is a part of the investment.', '₹ 1.5 crore × 20% ÷ 50,000 = ₹ 60 a unit.', 'Taking the return as a percentage of sales.'),
  card('c2', 'Return wanted after tax', 'Divide the profit after tax by (1 − tax rate) and take the result off the price.', '₹ 75 after 25% tax needs ₹ 100 before it.', 'Adding 25% to the profit after tax.'),
  card('c2', 'Margin and mark-up on the way to the shop', 'A margin is a part of the selling price. A mark-up is added to the buying price.', 'Shop price ₹ 1,000, margin 30%: the shop pays ₹ 700.', 'Taking a mark-up off like a margin.'),
  card('c3', 'Cost gap', 'Estimated (drifting) cost of the draft less allowable cost.', '₹ 600 − ₹ 540 = ₹ 60, or 10% of the estimate.', 'Measuring it against the price.'),
  card('c3', 'Product-level target cost', 'Estimated cost less the cut that can be reached before the launch.', '₹ 600 − ₹ 53 = ₹ 547.', 'Taking it as equal to the allowable cost in every case.'),
  card('c3', 'Strategic cost-reduction challenge', 'The part of the gap that cannot be closed yet.', '₹ 547 − ₹ 540 = ₹ 7.', 'Forgetting it after the launch.'),
  card('c4', 'Share of a part in the value', 'Weight of each wish × share of the part in it, added up.', '50% × 70% + 30% × 10% + 20% × 30% = 44%.', 'Averaging the shares without the weights.'),
  card('c4', 'Value index of a part', 'Share in value ÷ share in cost. Below 1: look for savings here.', '12% ÷ 20% = 0.60.', 'Turning the fraction round.'),
  card('c4', 'Target cost of a part', 'Its share in the value × the target cost of the product.', '44% × ₹ 540 = ₹ 237.60.', 'Cutting all parts by the same percentage.'),
  card('c5', 'Two tests for a cost idea', 'It pays after its one-off cost, spread over the life units, and buyers would not miss what goes.', '₹ 46 − ₹ 10 = ₹ 36 net.', 'Counting the gross saving.'),
  card('c5', 'Value engineering', 'Ask what a part must do, then find the cheapest way to do it equally well.', 'Three clips in place of nine screws.', 'Making the part worse.'),
  card('c5', 'Tear-down', 'Taking a rival’s product apart to learn how it reaches its cost.', 'Counting the parts of a rival’s juicer.', 'Copying a part without asking what it does.'),
  card('c5', 'Target labour time', 'Money left for labour and variable overhead ÷ their cost for an hour.', '₹ 180 ÷ ₹ 120 = 1.5 hours.', 'Using the old wage after a pay deal.'),
  card('c6', 'Volume and the gap', 'More units lower the fixed cost and the profit that each must carry, so the gap shrinks.', 'At 75,000 units the gap is ₹ 30 and not ₹ 60.', 'Overlooking a step in fixed cost.'),
  card('c7', 'Kaizen costing', 'Small savings in every period on a product already in production.', '2% off labour cost each half-year.', 'Expecting it to do the work of a good design.'),
  card('c7', 'Team for a target cost', 'Sales, design, buying, production and cost accounting together, with suppliers.', 'A supplier names a cheaper shape for a cap.', 'Leaving the target to the accountant.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A streaming service can charge ₹ 200 a month. App stores keep 15% of this. The firm wants a profit of 20% of what it receives. What may one customer cost it in a month?',
    hints: ['What does the firm receive?'],
    working: '₹ 200 × 85% = ₹ 170. Less 20% of ₹ 170 = ₹ 34. Target cost: ₹ 136.',
    explanation: '₹ 136. Target costing serves for services as well.',
    choices: [
      ['₹ 130', 'Took 35% off the price at once.', 'The 20% is a share of the ₹ 170 received, not of the ₹ 200.', 'key'],
      '₹ 136',
      ['₹ 160', 'Left out the share of the app stores.', 'They keep ₹ 30 of the ₹ 200.'],
      ['₹ 170', 'Left out the profit.', 'This is what the firm receives.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The strap of a school bag gives 24% of the value and takes 16% of the cost. The logo plate gives 3% and takes 9%. The team has time for one of them. Which one, and why?',
    hints: ['Work out both indexes.'],
    working: 'Strap: 24 ÷ 16 = 1.50. Logo plate: 3 ÷ 9 = 0.33.',
    explanation: 'The logo plate, with an index of 0.33. It takes three times as much of the cost as it gives of the value.',
    choices: [
      ['The strap, as it costs more', 'Went by the size of the cost.', 'The strap gives one and a half times its share of the cost. It is money well spent.', 'key'],
      ['The strap, as its index is 1.50', 'Read the index the wrong way round.', 'Above 1 a part gives more than it takes.'],
      'The logo plate, as its index is 0.33',
      ['The logo plate, as its index is 3.00', 'Divided cost by value.', 'Value stands on top.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A stove sells at ₹ 2,000. The firm wants 15% of the price, and the estimate is ₹ 1,840. The team can take out ₹ 90 now. The other ₹ 50 can be won by kaizen within a year, in which 6,000 stoves will be sold evenly, while the cost falls evenly from the first to the last. How much profit is lost against the plan during that year?',
    conventions: ['At the start of the year the cost is ₹ 50 above the target, at the end it has reached it.'],
    hints: ['How far above the target is the cost on average during the year?'],
    working: 'Target cost ₹ 1,700. Estimate less ₹ 90 = ₹ 1,750. The excess falls from ₹ 50 to nil, on average ₹ 25. 6,000 × ₹ 25 = ₹ 1,50,000.',
    explanation: '₹ 1,50,000. An open gap at the launch has a price, and this price can be worked out before the launch is decided.',
    choices: [
      ['₹ 3,00,000', 'Took the whole ₹ 50 for each stove.', 'The excess falls evenly to nil, so on average it is ₹ 25.', 'key'],
      '₹ 1,50,000',
      ['₹ 5,40,000', 'Used the ₹ 90 that the team takes out.', 'That part is closed before the launch.'],
      ['₹ 8,40,000', 'Used the whole gap of ₹ 140.', 'Of this, ₹ 90 is closed before the launch, and the rest falls to nil.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A gap of ₹ 24 on a tiffin box can be closed by one of two tools. The product will sell between 30,000 and 1,60,000 units in its life. Tool P costs ₹ 6,00,000 and saves ₹ 30 a unit. Tool Q costs ₹ 18,00,000 and saves ₹ 42 a unit. From how many units on does Q save more than P in all?',
    hints: ['Q costs more once and saves more on each unit.'],
    working: 'Extra cost ₹ 12,00,000 ÷ extra saving ₹ 12 = 1,00,000 units.',
    explanation: 'From 1,00,000 units on. Below that P is better. P closes the gap of ₹ 24 net of its cost from 1,00,000 units (₹ 30 − ₹ 6), and so does Q (₹ 42 − ₹ 18). With fewer units neither does, and the plan needs further ideas.',
    choices: [
      ['42,857 units', 'Divided the cost of Q by its own saving.', 'That is where Q pays for itself. P has already saved ₹ 6,85,710 net by then.', 'key'],
      ['40,000 units', 'Divided the extra cost by the saving of P.', 'P saves ₹ 30 as well, so Q gains only the difference, ₹ 12, on each unit.'],
      '1,00,000 units',
      ['1,50,000 units', 'Divided the cost of Q by the extra saving.', 'P costs ₹ 6,00,000 as well, so only the extra ₹ 12,00,000 counts.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'At ₹ 500 a firm would sell 10,000 lunch bags, at ₹ 460 it would sell 16,000. It wants ₹ 8,00,000 a year from the product in both cases. By how much does the target cost of one bag change if it takes the lower price?',
    hints: ['The profit for one bag falls as well.'],
    working: 'At ₹ 500: 500 − 80 = ₹ 420. At ₹ 460: 460 − 50 = ₹ 410.',
    explanation: 'It falls by ₹ 10 only, although the price falls by ₹ 40. Each bag has to earn ₹ 30 less.',
    choices: [
      ['It falls by ₹ 40', 'Kept the profit of one bag at ₹ 80.', 'At 16,000 bags, ₹ 50 each gives the same total.', 'key'],
      'It falls by ₹ 10',
      ['It rises by ₹ 30', 'Looked at the profit and not at the price.', 'The price also falls, by ₹ 40.'],
      ['It falls by ₹ 70', 'Added the two changes.', 'The lower profit leaves more room for cost, so the two work against each other.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: start with the price'),
  cardsLevel(T, 2, 'Cards: targets, gaps and parts'),
  questionLevel(T, 3, 'recognition', 'Know the method', 10, 0.8, { templateIds: ['K16.true-idea-of-target-costing', 'K16.match-terms', 'K16.step-of-the-process', 'K16.tool-that-is-at-work'] }),
  questionLevel(T, 4, 'practice', 'First targets', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'From shelf to factory', 8, 0.7, { templateIds: ['K16.target-cost-behind-the-shop-price', 'K16.target-cost-for-a-profit-after-tax', 'K16.cut-asked-of-one-part', 'K16.target-and-the-part-left-open'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Parts and their value', 10, 0.7, { templateIds: ['K16.value-index-of-one-part', 'K16.cut-asked-of-one-part', 'K16.true-of-the-value-index', 'K16.gap-left-after-the-ideas'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Gaps, managers and kaizen', 10, 0.7, { templateIds: ['K16.gap-left-after-the-ideas', 'K16.cost-after-steps-of-kaizen', 'K16.where-the-manager-went-wrong', 'K16.three-statements-on-the-gap', 'K16.tf-people-and-steps'] }),
  questionLevel(T, 8, 'complex', 'Whole cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Target costing', definition: 'Designing a product so that its cost fits what the price leaves after the profit wanted.' },
  { term: 'Allowable cost', definition: 'The price that buyers will pay, less the profit wanted.' },
  { term: 'Drifting cost', definition: 'The estimated cost of the present draft. It changes with each change of the design.' },
  { term: 'Cost gap', definition: 'Drifting cost less allowable cost.' },
  { term: 'Product-level target cost', definition: 'The cost that the design team must reach at the launch.' },
  { term: 'Strategic cost-reduction challenge', definition: 'The part of the gap that cannot be closed before the launch.' },
  { term: 'Value index', definition: 'The share of a part in the value to buyers, divided by its share in the cost.' },
  { term: 'Value engineering', definition: 'The search for a cheaper way to give the same function while the design is open.' },
  { term: 'Tear-down', definition: 'Taking a rival’s product apart to study its parts and their cost.' },
  { term: 'Kaizen costing', definition: 'Lowering the cost of a running product by small goals in every period.' },
  { term: 'Cross-functional team', definition: 'A team with members from sales, design, buying, production and accounts.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Target costing',
    summary: 'From the price that buyers will pay to the cost a product may have; the gap and its two parts; a value index that shows where to cut; ideas tested by their one-off cost and by the wishes of buyers; the part that volume plays; and kaizen after the launch.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
