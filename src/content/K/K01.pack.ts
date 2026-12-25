/**
 * K01 Strategic cost management across the value chain: the topic pack. The idea and its stages, the three pillars, drivers
 * of structure and of execution, two chains side by side, links, and the price of something special.
 */
import { formatRupees as r } from '@/engine/math/money';
import { idleCost } from '@/engine/strategic/costChain';
import { cardMaker, type WrittenQuestion } from '../C/costing.helpers';
import { definePack } from '../pack';
import { checksOf, theoryLadder, writtenOf } from '../S/S01.kit';
import type { Concept, LessonBlock, Question } from '../types';
import { causesPicture, type Cause } from './K01.drawing';

const T = 'K01';

const concepts: Concept[] = [
  { id: 'c1', title: 'What strategic cost management is', oneLiner: 'Cost figures help to choose a strategy, explain it, carry it out and check it.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Three pillars', oneLiner: 'Where does the firm stand, what causes its cost, and where does value arise?', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Cost drivers of structure', oneLiner: 'Scale, scope, experience, technology, complexity: settled by early choices.', links: ['c4', 'c2'] },
  { id: 'c4', title: 'Cost drivers of execution', oneLiner: 'People, quality, use of plant, layout, design, links: settled by daily work.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Two chains side by side', oneLiner: 'Put both on one footing, find the gap by activity, then ask for its cause.', links: ['c2', 'c4'] },
  { id: 'c6', title: 'Links in the chain', oneLiner: 'A rupee more in one activity can save two in another, or at a partner.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Cheap, special, or both', oneLiner: 'Something special pays if the extra price beats the extra cost and the lost sales.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** A kettle of the firm and one of its rival, activity by activity, as each firm reports it. */
export const KETTLE = {
  own: [360, 290, 60, 50, 40],
  rival: [410, 170, 65, 60, 15],
  element: { material: 30, work: 50, price: 90 },
  fixed: 120,
  use: 50,
  rivalUse: 75,
} as const;
export const IDLE = idleCost(KETTLE.fixed, KETTLE.use, KETTLE.rivalUse);
const at = (xs: readonly number[], i: number) => xs[i] as number;
export const PARTS = at(KETTLE.own, 0) - KETTLE.element.material - (at(KETTLE.rival, 0) - KETTLE.element.price);
export const MAKING = at(KETTLE.own, 1) - KETTLE.element.work - at(KETTLE.rival, 1);
export const CAUSES: readonly Cause[] = [
  { name: 'Other parts', gap: PARTS },
  { name: 'Heating element', gap: KETTLE.element.material + KETTLE.element.work - KETTLE.element.price },
  { name: 'Making: idle plant', gap: IDLE },
  { name: 'Making: the rest', gap: MAKING - IDLE },
  { name: 'Delivery', gap: at(KETTLE.own, 2) - at(KETTLE.rival, 2) },
  { name: 'Selling', gap: at(KETTLE.own, 3) - at(KETTLE.rival, 3) },
  { name: 'Service', gap: at(KETTLE.own, 4) - at(KETTLE.rival, 4) },
];
export const GAP = CAUSES.reduce((s, c) => s + c.gap, 0);

const n = (x: number) => (x < 0 ? '−' : '') + r(Math.abs(x)).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The kettle maker has a plant for 1,00,000 kettles a year and makes 50,000. Its head wants a plant for 2,00,000, “because size lowers the unit cost”. What do you answer?',
    hints: ['Is the present plant too small, or too empty?'],
    working: 'Half of the present plant stands idle. The fixed cost of a unit falls with the units made, and a larger plant adds none.',
    explanation: 'Scale is a driver of structure, and use of capacity a driver of execution. The gap here comes from use. Orders are missing, not machines.',
    choices: [
      ['Yes, as a larger plant always has a lower unit cost', 'Took size for output.', 'With 50,000 kettles, still more plant would stand idle.', 'key'],
      ['Yes, but only if the workers agree', 'Raised another point.', 'Their consent would not fill the plant.'],
      'No, first fill the plant that is already there',
      ['No, as size has no effect on the unit cost', 'Denied the driver.', 'Size helps where the output is there to use it.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Of the ₹ 40 that service costs for a kettle, ₹ 30 goes back to a weak switch. A supplier offers a better switch for ₹ 6 more. It would cut the service cost of ₹ 30 to ₹ 10. The buyer of the firm says no: “My task is to keep the price of parts low.” What does this refusal cost a year, at 50,000 kettles?',
    hints: ['What is saved in service for each kettle, and what is paid for it?'],
    working: '(₹ 30 − ₹ 10 − ₹ 6) × 50,000 = ₹ 7,00,000.',
    explanation: 'The buyer saves ₹ 6 in one activity and lets ₹ 20 arise in another. Seen over the chain, the refusal costs ₹ 14 a kettle, or ₹ 7,00,000 a year.',
    choices: [
      '₹ 7,00,000',
      ['Nothing, as the refusal saves ₹ 3,00,000', 'Looked at the price of the switch alone.', 'Service costs ₹ 20 more for each kettle because of it.', 'key'],
      ['₹ 10,00,000', 'Left out the higher price of the switch.', 'The better switch costs ₹ 6 more.'],
      ['₹ 12,00,000', 'Took the whole ₹ 30 as saved.', '₹ 10 of service cost remains.'],
    ],
  },
];
const lessonQs = checksOf(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**More than keeping to a budget**',
      'A firm can keep to its budget every month and still lose to a rival. The budget asks: did we spend what we planned? **Strategic cost management** asks a larger question: does the way we spend money give us a lead that lasts?',
      '',
      'Cost figures serve a strategy at four stages:',
      '- **Forming** it: which way to win can we afford?',
      '- **Communicating** it: what does the chosen way ask of each person?',
      '- **Implementing** it: which steps carry it out at the best cost?',
      '- **Controlling** it: do the results come as the strategy promised?',
      '',
      '**Three pillars** carry the work:',
      '- **Strategic positioning.** Where do we stand in the trade, and do we want to win by low cost or by something special? The answer decides which figures matter most.',
      '- **Cost driver analysis.** What makes our cost high or low? Volume is only one cause of many.',
      '- **Value chain analysis.** What does each activity cost, from the supplier to the user, and what is it worth to the buyer?',
      '',
      'Buyers pay a price, and the activities cost money. The **margin** is the value that the firm captures, less the cost of creating it.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Two kinds of cost drivers',
      head: ['Kind', 'Driver', 'The question to ask'],
      rows: [
        ['Structure', 'Scale', 'How large a plant do we build?'],
        ['Structure', 'Scope', 'How many stages of the chain do we do ourselves?'],
        ['Structure', 'Experience', 'How much have we made up to now?'],
        ['Structure', 'Technology', 'Which process do we choose for each stage?'],
        ['Structure', 'Complexity', 'How wide a range do we offer?'],
        ['Execution', 'Involvement of the work force', 'Do people help to improve their work?'],
        ['Execution', 'Management of quality', 'How few mistakes do we make?'],
        ['Execution', 'Use of capacity', 'How full does the plant run?'],
        ['Execution', 'Layout of the plant', 'How short are the ways?'],
        ['Execution', 'Design of the product', 'How easy is it to make?'],
        ['Execution', 'Links with suppliers and buyers', 'Does our work fit theirs?'],
      ],
    },
  },
  {
    type: 'text',
    md: 'Drivers of **structure** are choices about what the firm is to be. More is not always better: a plant can be too large, and a range too wide. Drivers of **execution** show how well the firm runs what it has. More of them is nearly always better.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Why does our kettle cost ₹ 80 more?',
    md: [
      'A firm makes a kettle for ₹ 800. Its rival needs ₹ 720. The costs in rupees for one kettle:',
      '',
      `Buying and storing parts: ${KETTLE.own[0]} against ${KETTLE.rival[0]}. Making: ${KETTLE.own[1]} against ${KETTLE.rival[1]}. Delivery: ${KETTLE.own[2]} against ${KETTLE.rival[2]}. Selling: ${KETTLE.own[3]} against ${KETTLE.rival[3]}. Service: ${KETTLE.own[4]} against ${KETTLE.rival[4]}.`,
      '',
      '**1. One footing.** The firm makes the heating element itself, with material of ₹ 30 and work of ₹ 50. The rival buys it for ₹ 90, which stands under parts. So the element gets a line of its own: ₹ 80 against ₹ 90. What is left are parts of ₹ 330 against ₹ 320, and making of ₹ 240 against ₹ 170.',
      '',
      `**2. The gap by activity.** Making costs ₹ ${MAKING} more and service ₹ 25. In the element, in delivery and in selling the firm is the cheaper one.`,
      '',
      `**3. The cause.** In the making of the firm there is fixed cost of ₹ ${KETTLE.fixed} a kettle at ${KETTLE.use}% use of the plant. The plant of the rival runs at ${KETTLE.rivalUse}%. At that use, the ₹ ${KETTLE.fixed} would be ₹ 120 × 50 ÷ 75 = ₹ 80. So ₹ ${n(IDLE)} of the gap is idle plant, a matter of **execution**.`,
      '',
      `The other ₹ ${n(MAKING - IDLE)} go back to a range of 24 models. The rival has 6. This is **complexity**, a driver of **structure**.`,
      '',
      '**4. What to do.** Fill the plant, drop slow models, and look into service. A cut of the same percentage in each line would hurt the firm where it is already the better one.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: causesPicture(CAUSES, GAP),
    alt: `Bars show in rupees a kettle where the firm is dearer or cheaper than its rival. ${CAUSES.map((c) => `${c.name} ${n(c.gap)}`).join(', ')}. The whole gap is ${GAP}.`,
  },
  {
    type: 'text',
    md: [
      '**Links: look beyond one activity**',
      'Activities hang together. Better parts cost more in buying and save repairs later. A cut in one place can raise the cost of another by more. So a saving counts only if it is a saving for the **whole chain**.',
      '',
      'The chain does not end at the gate. Supplier, maker, dealer and user form a longer chain, the **value system**. If a supplier takes on extra work that saves the maker money, the supplier must first get its own extra cost back. Then the **net gain** can be shared. Without a share, no partner looks for the next saving.',
      '',
      '**Cheap, special, or both**',
      'A firm wins by **cost leadership** if it has the lowest cost for a product that buyers accept. It wins by **differentiation** if buyers pay more for something special than this costs. Here three figures decide: the extra price, the extra cost, and the buyers who leave because of the higher price.',
      '',
      '**Value innovation** tries both at once. It drops and reduces what buyers hardly need, and it raises and creates what they do. The first two moves lower the cost, and the last two raise the value.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: '**Why split a gap by its cause?** Because each cause needs another cure and another person. Idle plant needs orders. Too many models need a decision on the range. Mistakes need better work. A gap from experience may not close for years, so the firm must win in another way. A plain “we are 10% too dear” tells nobody what to do, and mostly ends in an equal cut that harms the strong parts together with the weak ones.',
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'What does strategic cost management ask that a budget does not?', 'Whether the way a firm spends money gives it a **lead that lasts** over its rivals.', 'A brick maker keeps to its budget. Its rival has a unit cost 12% lower all the same.', 'Taking “within budget” for “strong against rivals”.'),
  card('c1', 'At which four stages do cost figures serve a strategy?', '**Forming, communicating, implementing** and **controlling** it.', 'A dairy compares two ways to win: this is forming. It sends four key costs to its depots: this is communicating.', 'Using cost figures only at the end, to check.'),
  card('c2', 'Name the three pillars of strategic cost management.', '**Positioning** in the trade, analysis of **cost drivers**, and analysis of the **value chain**.', 'Where do we stand? What causes our cost? Where does value arise?', 'Counting budgets and variances among them. These are tools of control.'),
  card('c2', 'Why do a cost leader and a firm with a special product watch different figures?', 'The cost leader lives from the **whole unit cost**. The other lives from the gap between the **extra price** and the **extra cost** of what is special.', 'A maker of plain nails watches paise a kg. A maker of carved doors watches what buyers pay for the carving.', 'Believing that a firm with a special product need not know its costs.'),
  card('c3', 'Name the five cost drivers of structure.', '**Scale, scope, experience, technology, complexity.** They follow from early choices about what the firm is to be.', 'How large a kiln? Do we dig our own clay? Which process? How many kinds of tile?', 'Thinking that more is always better. A range can be too wide.'),
  card('c3', 'Scale or scope: what is the difference?', '**Scale** is the size of one stage. **Scope** is the number of stages that the firm does itself.', 'A dairy builds a larger churn: scale. It buys lorries to deliver its butter itself: scope.', 'Calling each kind of growth “scale”.'),
  card('c3', 'How can a wide range cost money when total output stays the same?', 'By **complexity**: more set-ups, small lots, drawings, orders and old stock.', 'Two lamp makers sell 50,000 lamps each. One has 8 models, and the other 90.', 'Looking for the cause in volume, which is equal.'),
  card('c4', 'Name the six cost drivers of execution.', '**Involvement** of the work force, management of **quality**, **use of capacity**, **layout**, **design** of the product, and **links** with suppliers and buyers.', 'Two bakeries of the same size and range differ in burnt loaves, idle ovens and long ways.', 'Waiting for a new plant when the old one is badly run.'),
  card('c4', 'How do you find the part of a gap that comes from idle plant?', 'Fixed cost of a unit − fixed cost of a unit × **own use ÷ rival’s use**.', 'Fixed cost ₹ 90 a unit at 60% use, rival at 80%: 90 − 90 × 60 ÷ 80 = ₹ 22.50.', 'Letting the variable cost fall with the use of the plant too.'),
  card('c5', 'Two firms report costs by activity. What comes before any comparison?', '**One footing.** Work that one firm buys ready-made stands in its material. Give such work a line of its own.', 'A bicycle maker makes its wheels, and its rival buys them. Compare the rest first, and then the wheels.', 'Calling the workers of a firm slow because it does more stages.'),
  card('c5', 'Why must percentages of two cost sheets be turned into rupees?', 'They are shares of **two different totals**. The same rupees make a smaller share of a larger cost.', '20% of ₹ 900 is ₹ 180. 24% of ₹ 700 is ₹ 168. The smaller share is the larger sum.', 'Looking for the largest gap between the percentages.'),
  card('c5', 'How can the unit cost of a rival be estimated?', 'From its **price and profit margin** in published accounts, from common suppliers, and from the product itself.', 'Sales of ₹ 5 crore for 1,00,000 units with 10% profit: a unit costs ₹ 500 × 90% = ₹ 450.', 'Using the firm’s own cost as the base when the gap is asked for as a percentage of the rival’s.'),
  card('c6', 'What is a link in the value chain?', 'The way in which one activity changes the **cost or value of another**.', 'A stronger box costs ₹ 2 more and saves ₹ 7 of broken plates.', 'Judging each department by its own cost alone.'),
  card('c6', 'A supplier takes on extra work that saves the buyer money. How is the new price found?', 'Old price + the **extra cost** of the supplier + the supplier’s **share of the net gain**.', 'Price ₹ 50, extra cost ₹ 4, saving ₹ 10. The net gain of ₹ 6 is halved: 50 + 4 + 3 = ₹ 57.', 'Sharing the saving before the extra cost is paid.'),
  card('c7', 'When does something special pay?', 'When the extra contribution of the units that are still sold beats the **contribution of the buyers who leave** and the extra fixed cost.', 'Contribution ₹ 40 on 1,000 units is ₹ 40,000. With 900 units at ₹ 50 it is ₹ 45,000.', 'Comparing extra price and extra cost only, and forgetting the lost buyers.'),
  card('c7', 'Name the four moves of value innovation.', '**Drop** and **reduce** lower the cost. **Raise** and **create** add value.', 'A hotel for lorry drivers drops the restaurant, reduces the size of rooms, raises the safety of parking, and creates a night check of brakes.', 'Only adding new things. Without the first two moves the cost just rises.'),
  card('c7', 'What protects a cost leader in a price war?', 'The price can fall to the cost of the rivals, and the leader **still earns**.', 'Costs of ₹ 90 and ₹ 100: at a price of ₹ 100 one earns ₹ 10, and the other nothing.', 'Thinking that a cost leader has to sell below everybody else. It may keep the usual price and a larger margin.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A paper mill asks three questions. (1) Do we win by a low price or by special paper? (2) How far does the cost of a tonne depend on the number of kinds we make? (3) What do pulp, making, transport and service cost, and what is each worth to the printer? In which order do these stand for the three pillars?',
    hints: ['Place in the trade, cause of cost, steps up to the user.'],
    working: '(1) asks how to win, (2) asks for a cause, (3) goes through the steps.',
    explanation: 'Question 1 is strategic positioning, question 2 is cost driver analysis, and question 3 is value chain analysis.',
    choices: [
      ['Cost drivers, value chain, positioning', 'Moved each one a step on.', 'The first question asks how the mill wants to win. That is positioning.', 'key'],
      ['Positioning, value chain, cost drivers', 'Mixed up the last two.', 'The number of kinds is a cause of cost, and pulp to service are the steps.'],
      ['Value chain, cost drivers, positioning', 'Turned the order round.', 'The third question goes through the steps, and this is the value chain.'],
      'Positioning, cost drivers, value chain',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A maker of plain steel buckets finds that a bucket costs ₹ 210, and that of a rival ₹ 190. Of its own cost, ₹ 48 is fixed at 60% use of the plant. The plant of the rival runs at 80%. The firm’s head wants to cut each cost by 10%. What is the best comment?',
    hints: ['How much fixed cost would a bucket bear at 80%?'],
    working: '₹ 48 × 60 ÷ 80 = ₹ 36, so ₹ 12 of the gap of ₹ 20 is idle plant.',
    explanation: 'More than half of the gap is idle plant. It goes away with orders. An equal cut touches good and bad alike and leaves the plant as empty as before.',
    choices: [
      'Most of the gap is idle plant, so orders come first',
      ['The cut is right, as 10% of ₹ 210 closes the gap', 'Checked the sum and not the cause.', '₹ 21 looks enough, but the cause of the gap stays, and good activities are cut as well.', 'key'],
      ['All of the gap is idle plant, so nothing else counts', 'Went too far.', '₹ 12 of the ₹ 20 is idle plant. ₹ 8 are still to be explained.'],
      ['The gap does not matter, as buckets are plain', 'Turned the case round.', 'Plain goods are bought by price, so the cost matters most.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A maker of tables sells 5,000 a year with a contribution of ₹ 600 each. An oiled top would cost ₹ 200 more for each table. At a price ₹ 350 higher, the firm would sell 4,000. The plant that is set free has no other use. What should it do?',
    hints: ['Compare the total contribution before and after.'],
    working: 'Now: 5,000 × ₹ 600 = ₹ 30,00,000. Then: 4,000 × (₹ 600 + ₹ 350 − ₹ 200) = ₹ 30,00,000.',
    explanation: 'Each table earns ₹ 150 more, but 1,000 tables with ₹ 600 are lost. The two are equal, so the plan brings nothing. Each buyer more who leaves would make it a loss.',
    choices: [
      ['Offer it, as each table earns ₹ 150 more', 'Forgot the tables that are no longer sold.', '1,000 tables fewer cost ₹ 6,00,000 of contribution, as much as the others gain.', 'key'],
      'Not offer it: it gains nothing and carries a risk',
      ['Not offer it, as each table earns ₹ 200 less', 'Left out the higher price.', 'The price rises by ₹ 350, more than the extra cost.'],
      ['Offer it, as the total contribution rises by ₹ 8,00,000', 'Left out the extra cost of the oiled top.', 'With it, the total contribution is ₹ 30,00,000 before and after.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A soap maker stops packing its soap in outer boxes and saves ₹ 4 for a dozen. The dealers now need ₹ 3 more of work for a dozen, and ₹ 2 worth of soap is damaged at their shops. The dealers bear both. What is true for the chain up to the user?',
    hints: ['Add up what changes for all firms together.'],
    working: '+ ₹ 3 + ₹ 2 − ₹ 4 = ₹ 1 more for a dozen.',
    explanation: 'The cost of the chain has risen by ₹ 1 a dozen. The maker has passed on ₹ 5 to save ₹ 4. The dealers will ask for a better margin or sell other soap.',
    choices: [
      ['It has saved ₹ 4 for a dozen', 'Looked at the maker alone.', 'The dealers bear ₹ 5 more, and they belong to the chain.', 'key'],
      ['It has saved ₹ 1 for a dozen', 'Left out the damaged soap.', 'The work of ₹ 3 and the damage of ₹ 2 both count.'],
      ['It costs ₹ 5 more for a dozen', 'Left out the saving of the maker.', 'The outer boxes are really saved.'],
      'It costs ₹ 1 more for a dozen',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Two makers of cane chairs have the same size, the same tools, the same range and the same materials. In one, 9 chairs in 100 must be mended before they are sold, and a chair travels 400 metres between the benches. In the other, it is 2 chairs and 90 metres. Which drivers explain the gap in cost?',
    hints: ['Was the difference settled by an early choice, or by the way the work is run?'],
    working: 'Mended chairs: quality. Long ways: layout. Both are drivers of execution.',
    explanation: 'Structure is the same in both firms. Management of quality and layout make the difference, and the dearer firm can improve both without a new plant.',
    choices: [
      ['Scale and technology', 'Named drivers that are equal.', 'Both firms have the same size and tools.', 'key'],
      ['Quality and complexity', 'Took one right and one wrong.', 'The range is the same, so complexity explains nothing.'],
      'Quality and layout',
      ['Use of capacity and layout', 'Read an idle plant into the case.', 'The case names mended chairs and long ways, and no idle plant.'],
    ],
  },
];
const handwritten = writtenOf(T, written).map(twoMarks);

const ladder = theoryLadder(T, {
  lesson: 'why does our product cost more?',
  cards: 'pillars, drivers and links',
  know: { title: 'Pillars, stages and drivers', from: ['true-of-strategic-cost-management', 'which-pillar-is-at-work', 'match-terms', 'pick-structure-or-execution', 'which-stage-of-the-strategy'] },
  easy: [1],
  guided: { title: 'Costs along the chain, step by step', from: ['how-much-dearer-than-the-rival', 'use-of-plant-that-matches-the-rival', 'net-saving-from-a-better-input', 'gain-from-a-smaller-range', 'profit-when-the-rival-only-breaks-even'] },
  first: { title: 'What drives the cost?', from: ['which-driver-of-structure', 'which-driver-of-execution', 'use-of-plant-that-matches-the-rival', 'gain-from-a-smaller-range', 'true-of-links-in-the-chain'], hw: [5] },
  second: { title: 'Gaps, links and value', from: ['widest-gap-behind-the-percentages', 'what-the-manager-overlooks', 'which-move-of-value-innovation', 'net-saving-from-a-better-input', 'gain-from-something-special', 'tf-value-price-and-cost'], hw: [2] },
  hard: [3, 4],
});

const glossary = [
  { term: 'Strategic cost management', definition: 'The use of cost figures to choose a strategy, explain it, carry it out and check it, so that the firm gains a lasting lead.' },
  { term: 'Strategic positioning', definition: 'Where a firm stands in its trade, and whether it wants to win by low cost or by something special.' },
  { term: 'Cost driver', definition: 'Whatever causes a cost to arise or to change.' },
  { term: 'Structural cost driver', definition: 'A cause of cost settled by an early choice: scale, scope, experience, technology or complexity.' },
  { term: 'Executional cost driver', definition: 'A cause of cost that depends on how well the firm runs what it has, such as use of capacity, quality or layout.' },
  { term: 'Scale', definition: 'The size of the plant built for one stage of the chain.' },
  { term: 'Scope', definition: 'The number of stages of the chain that a firm does itself.' },
  { term: 'Complexity', definition: 'The width of the range that a firm offers, as a cause of cost.' },
  { term: 'Linkage', definition: 'The way in which one activity changes the cost or value of another.' },
  { term: 'Value system', definition: 'The chains of suppliers, maker, dealers and users, taken together.' },
  { term: 'Margin', definition: 'The value that a firm captures, less the cost of creating it.' },
  { term: 'Cost leadership', definition: 'Winning by the lowest cost of the trade for a product that buyers accept.' },
  { term: 'Differentiation', definition: 'Winning by something special for which buyers pay more than it costs.' },
  { term: 'Value innovation', definition: 'More value for buyers and a lower cost together, by dropping, reducing, raising and creating.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M1',
    unitTitle: 'Introduction to strategic cost management',
    title: 'Strategic cost management across the value chain',
    summary:
      'What strategic cost management is, its stages and three pillars. Cost drivers of structure and of execution, the chain of a firm set beside that of its rival, links between activities and partners, and when something special pays.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
