/**
 * K02 Cost control and cost reduction: the topic pack. How control works and what it costs, when a lower cost is a real
 * reduction, two ways to a lower unit cost, and how a plan is judged in rupees and in quality.
 */
import { formatRupees as r } from '@/engine/math/money';
import { costToBeExpected } from '@/engine/strategic/costProgramme';
import { cardMaker, type WrittenQuestion } from '../C/costing.helpers';
import { definePack } from '../pack';
import { checksOf, theoryLadder, writtenOf } from '../S/S01.kit';
import type { Concept, LessonBlock, Question } from '../types';
import { CONTROL_PICTURE } from './K02.drawing';

const T = 'K02';

const concepts: Concept[] = [
  { id: 'c1', title: 'The steps of cost control', oneLiner: 'Set a target, tell people, compare, report, act.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'What control needs, and what it costs', oneLiner: 'The right person, the right time, few figures, and checks that save more than they cost.', links: ['c1'] },
  { id: 'c3', title: 'When a reduction is real', oneLiner: 'Brought about by the firm, lasting, and without harm to the use of the product.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'Control and reduction', oneLiner: 'Control takes the standard as given. Reduction asks whether it could be lower.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Two ways to a lower unit cost', oneLiner: 'Spend less for the same output, or get more output for the same money.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Planning a programme', oneLiner: 'Begin with the strategy, spare good costs, and choose the tools that fit.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Judging a plan', oneLiner: 'Rupees after all side effects, proposals taken together, and what the buyer feels.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** An umbrella last year and this year. */
export const UMBRELLA = { variable: 300, fixed: 50_00_000, unitsBefore: 50_000, units: 62_500, cloth: 2, drop: 4, now: 365, putOff: 3 } as const;
export const BEFORE = costToBeExpected({ variable: UMBRELLA.variable, priceChange: 0, fixed: UMBRELLA.fixed, units: UMBRELLA.unitsBefore });
export const EXPECTED = costToBeExpected({ variable: UMBRELLA.variable, priceChange: -UMBRELLA.cloth * UMBRELLA.drop, fixed: UMBRELLA.fixed, units: UMBRELLA.units });
export const REAL = EXPECTED - UMBRELLA.now - UMBRELLA.putOff;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The umbrella maker has a standard of 2 m of cloth for an umbrella and meets it each month. A new way of laying the pieces needs 1.9 m. What should happen, in this order?',
    hints: ['Who moves the standard, and who holds it?'],
    working: 'Reduction: standard from 2 m to 1.9 m. Control: use is held at 1.9 m from now on.',
    explanation: 'The better way is a cost reduction. It lasts only if the standard is lowered and control then holds the new one.',
    choices: [
      ['Keep the standard at 2 m, as it is met each month', 'Took a met standard for the best one.', 'Nobody would notice if the cutters went back to the old way.', 'key'],
      ['Lower the standard to 1.9 m, and stop the checks', 'Gave up control after the reduction.', 'Old habits come back if nobody looks.'],
      'Lower the standard to 1.9 m, and check against it',
      ['Lower the standard to 1.5 m, as a spur', 'Set a target that nobody can reach.', 'The new way needs 1.9 m. People give up on the impossible.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The umbrella maker sells 62,500 umbrellas a year, each with a contribution of ₹ 90. Thinner ribs would save ₹ 10 an umbrella. The sales head expects 8,000 fewer umbrellas to be sold, as they bend in a storm. What does the plan do to the yearly profit?',
    hints: ['Compare the total contribution before and after.'],
    working: 'Now: 62,500 × ₹ 90 = ₹ 56,25,000. Then: 54,500 × ₹ 100 = ₹ 54,50,000.',
    explanation: 'The profit falls by ₹ 1,75,000, although each umbrella costs less. The plan also harms the use of the product, so it is no cost reduction at all.',
    choices: [
      ['It rises by ₹ 6,25,000', 'Looked at the saving alone.', '8,000 umbrellas fewer are sold.', 'key'],
      ['It rises by ₹ 5,45,000', 'Counted the saving on the umbrellas still sold, and nothing for those lost.', 'Each lost umbrella takes its contribution with it.'],
      ['It falls by ₹ 7,20,000', 'Counted the lost umbrellas alone.', 'The others save ₹ 10 each.'],
      'It falls by ₹ 1,75,000',
    ],
  },
];
const lessonQs = checksOf(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Hold the line, or move it**',
      '**Cost control** keeps cost within a target. It has a few steps that come round again and again:',
      '- **Plan:** set a target, as a quantity and as a price.',
      '- **Tell:** those who spend the money must know it, and should have a say in it.',
      '- **Compare and report:** actual cost against the target **for the output really made**.',
      '- **Act:** remove the cause of a gap that matters, or correct a target that is wrong.',
      '',
      'Good control acts before the money is spent, reports early, and asks a person only about what this person can change. And it has a price of its own. Checks are worth while as long as one more step of checking saves more than it costs.',
      '',
      '**Cost reduction** goes further. It doubts the target itself: could the same thing be had for less? Control has done its work when the target is met. Reduction never ends.',
    ].join('\n'),
  },
  { type: 'diagram', svg: CONTROL_PICTURE, alt: 'A line of unit cost moves a little up and down around a standard: control holds the old standard. Then the standard drops: reduction lowers it. After that, control holds the new one.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Three tests of a real reduction**',
      '- **Real:** the firm has brought it about. A lower world price, a lower tax or a lucky year is not its work.',
      '- **Lasting:** the cost does not come back. Repairs that are put off are still to be paid.',
      '- **Without harm:** the product serves its buyer as well as before.',
      '',
      'There are **two ways** to a lower unit cost: spend less for the same output, or get more good output for the same money. The second way, higher productivity, is often forgotten. Higher pay can even lower the cost of a unit, if output rises by more than pay.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'The umbrella: how much of ₹ 35 is real?',
    md: [
      `Last year an umbrella cost ${r(BEFORE)}: variable cost of ${r(UMBRELLA.variable)}, and fixed costs of ₹ 50,00,000 spread over 50,000 umbrellas. This year it costs ${r(UMBRELLA.now)}. “A saving of ${r(BEFORE - UMBRELLA.now)}!” says the head. What has happened?`,
      '- The price of cloth fell by ₹ 4 a metre. An umbrella takes 2 m.',
      '- It rained a lot, and 62,500 umbrellas were sold.',
      '- The yearly overhaul of the machines was put off. This makes ₹ 3 an umbrella.',
      '',
      `**1. What had to be expected without any effort?** 300 − 2 × 4 + 50,00,000 ÷ 62,500 = 300 − 8 + 80 = **${r(EXPECTED)}**.`,
      '',
      `**2. What did the firm do better?** ${r(EXPECTED)} − ${r(UMBRELLA.now)} = ${r(EXPECTED - UMBRELLA.now)}.`,
      '',
      `**3. What will last?** ${r(EXPECTED - UMBRELLA.now)} − ₹ 3 = **${r(REAL)}**. At 62,500 umbrellas this is ₹ 2,50,000 a year.`,
      '',
      `Of the ₹ 35, only ${r(REAL)} is a cost reduction. The rest is cheap cloth, a wet year, and a bill that is still to come.`,
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'From the strategy to a plan',
    steps: [
      { title: 'Begin with the strategy', md: 'For what do buyers come to us? Spending that carries this is a **good cost**. It is spared, or even raised. Spending that adds nothing is a **bad cost**.' },
      { title: 'Aim high, and lead from the top', md: 'A target of 2% leads to a little less of everything. A target of 20% makes people look for a new way. The head must go first, and staff who bring ideas must not have to fear for their jobs.' },
      { title: 'Choose the tools', md: 'Value analysis for parts, work study for jobs, standardisation for the range, inventory and credit control for tied-up money, benchmarking to learn from the best. A **zero-based budget** makes each activity prove its need. A **priority-based budget** ranks services and pays from the top of the list.' },
      { title: 'Judge each proposal', md: 'Put it through the three tests. Then count in rupees, with one-off costs, returns and lost buyers.' },
      { title: 'Judge them together', md: 'Two proposals may help each other, or save the same rupee twice. So work out the profit with all chosen proposals at once.' },
      { title: 'Hold what has been won', md: 'Lower the standard, and let control watch over it.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: '**Why not simply cut each cost by 10%?** It looks fair, and it is quick. But the thrifty department loses muscle, the wasteful one loses a little fat, and the cost for which buyers come suffers like all others. An equal cut also teaches people to keep some waste in reserve for the next one. A programme that begins with the strategy asks a better question: which costs would our buyers miss?',
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Name the steps of cost control.', '**Plan** a target, **tell** people, **compare and report**, **act**.', 'A canteen allows 180 g of rice a meal, gives the cook a card, weighs what was used, and changes the ladle.', 'Stopping at the report. A list of gaps saves nothing.'),
  card('c1', 'With which target must actual cost be compared?', 'With the target **for the output really made**.', 'Allowed: ₹ 10 a kg. For 65 kg washed, the target is ₹ 650, whatever the plan was.', 'Taking the target of the planned output. The gap then mixes volume and waste.'),
  card('c1', 'Why does a standard need both a quantity and a price?', 'So that one can see whether **too much was used** or **too much was paid**.', '2 m of cloth at ₹ 60: the cutter answers for the metres, and the buyer for the rupees.', 'Giving one sum only. Then each side blames the other.'),
  card('c2', 'How much control is enough?', 'Up to the level at which **checks + remaining loss** cost least.', 'Checks ₹ 50,000 and loss ₹ 90,000 make ₹ 1,40,000. Tighter: ₹ 80,000 and ₹ 70,000 make ₹ 1,50,000. The first is better.', 'Aiming at no loss at all.'),
  card('c2', 'For which costs may a manager be asked to answer?', 'For costs that this manager **can influence**.', 'A foreman answers for scrap, and not for the rent agreed by head office.', 'Holding a person to a sum that others decide.'),
  card('c2', 'What is wrong with “last year’s cost less 1%” as a target?', 'It keeps the **waste that is in the old figure**.', 'If a tenth of the clay was wasted last year, nearly all of it is allowed again.', 'Being content because the target is met.'),
  card('c3', 'Which three tests must a cost reduction pass?', 'It is **real**, it **lasts**, and it does **no harm** to the use of the product.', 'A better joint with fewer screws passes. A lower steel price fails the first test.', 'Counting each lower figure as a success of the firm.'),
  card('c3', 'How is the real part of a lower unit cost found?', 'First work out the cost to be **expected** at the new prices and the new volume. The rest is the work of the firm. Then take off what will come back.', 'Expected ₹ 90, actual ₹ 84, of which ₹ 2 are late repairs: ₹ 4 is real.', 'Comparing with last year’s figure as it stands.'),
  card('c4', 'What is the main difference between cost control and cost reduction?', 'Control takes the standard as **given**. Reduction **challenges** it.', 'Control: why 2.1 m of cloth, and not 2 m? Reduction: why 2 m at all?', 'Using the two words for the same thing.'),
  card('c4', 'Papers call one of the two “preventive” and the other “corrective”. Which is which?', 'Control is **preventive**: it keeps cost from rising above its target. Reduction is **corrective**: it puts right a cost that is too high, even where the target is met.', 'A weekly check of flour prevents waste. A new oven corrects a dear way of baking.', 'Thinking that control corrects because it acts on gaps. It only brings cost back to its target.'),
  card('c4', 'Does a firm need control after a cost reduction?', '**Yes.** The new and lower standard has to be held, or old habits return.', 'A tile works stopped its weekly report. After six months the clay used was back at the old level.', 'Ending the reports “as the job is done”.'),
  card('c5', 'Name the two ways to a lower unit cost.', '**Less spending** for the same output, or **more output** for the same spending.', '₹ 1,000 for 100 units is ₹ 10. ₹ 900 for 100, or ₹ 1,000 for 125, lowers it to ₹ 9 or ₹ 8.', 'Thinking of cuts only.'),
  card('c5', 'Pay rises by 10%, and output an hour by 25%. What happens to the labour cost of a unit?', 'It is multiplied by 110 ÷ 125, so it **falls by 12%**.', '₹ 50 becomes ₹ 44.', 'Taking 25% − 10% = 15% off.'),
  card('c6', 'What is a good cost, and what is a bad cost?', 'A **good cost** carries the strategy: buyers come for it. A **bad cost** adds nothing for them.', 'For a safe baby food, tests are a good cost. A marble hall is not.', 'Cutting all costs by the same percentage.'),
  card('c6', 'Zero-based or priority-based budgeting: what is the difference?', 'Zero-based: each activity must **prove its need afresh**. Priority-based: services are **ranked**, and a limited sum goes down the list.', 'A firm asks whether it would found its press today. A town pays services from the top of its list.', 'Taking either of them for last year’s sum with a small change.'),
  card('c6', 'When has a cost programme earned back its cost?', 'Count **from the beginning**, with the months in which nothing is saved yet.', '3 months of work for ₹ 6 lakh, then ₹ 1 lakh saved a month: after 3 + 6 = 9 months.', 'Counting from the first saving.'),
  card('c7', 'What percentage of sales may be lost before a saving on each unit is used up?', '**Saving ÷ (contribution + saving).**', 'Contribution ₹ 40, saving ₹ 10: 10 ÷ 50 = 20%.', 'Dividing by the old contribution.'),
  card('c7', 'Why must proposals be worked out together?', 'They may **help each other**, or save the **same rupee twice**.', 'A machine saves ₹ 10 a unit. A lower price brings 2,000 more units, and these save ₹ 10 each as well.', 'Adding up the savings of all proposals.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A hotel kitchen sets 150 g of fish for a plate. The cooks are told. After a week, the store finds that 171 g were used. Then nothing more happens. Which step of cost control is missing?',
    hints: ['Target, telling, comparison: what comes next?'],
    working: 'Planned: 150 g. Told: yes. Compared: 171 g against 150 g. Acted: no.',
    explanation: 'Control ends with action. Somebody has to find out why 21 g more are used, and change the cut, the scales or the limit.',
    choices: [
      ['Setting a target', 'Overlooked the 150 g.', 'The quantity for a plate is the target.', 'key'],
      'Acting on the gap',
      ['Telling the cooks', 'Overlooked a fact of the case.', 'The case says that the cooks were told.'],
      ['Comparing with the target', 'Overlooked the work of the store.', 'The store has found 171 g against 150 g.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A pottery spends ₹ 6,00,000 a month on 10,000 good pots. At present, 12,000 pots are made, and 2,000 break in the kiln. With a slower fire, which costs ₹ 26,000 more a month, only 600 of the 12,000 would break. All good pots can be sold. What happens to the cost of a good pot?',
    hints: ['Divide the total by the pots that can be sold.'],
    working: 'Now: ₹ 6,00,000 ÷ 10,000 = ₹ 60. Then: ₹ 6,26,000 ÷ 11,400 = ₹ 54.91.',
    explanation: 'It falls by about ₹ 5, although the firm spends more. More good output is one of the two ways to a lower unit cost.',
    choices: [
      ['It rises by ₹ 2.60, as more is spent', 'Divided the extra cost by the old output.', 'The number of good pots rises as well.', 'key'],
      ['It stays at ₹ 60, as 12,000 pots are fired', 'Looked at the pots fired.', 'Only good pots can be sold and carry the cost.'],
      ['It falls by about ₹ 8, to ₹ 52', 'Divided by all pots fired.', '600 of the 12,000 still break.'],
      'It falls by about ₹ 5, to ₹ 55',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A programme lists four savings for a year: new lamps ₹ 2 lakh, a cheaper loan ₹ 3 lakh, no overhaul of the lifts this year ₹ 4 lakh, and a lower price of steel ₹ 5 lakh. The lamps cost ₹ 1 lakh once and last for 5 years. Which sum may the firm count on for each of the next years?',
    hints: ['Which of them last, and which are the work of the firm?', 'What do the lamps cost for a year?'],
    working: '₹ 2 lakh − ₹ 1 lakh ÷ 5 + ₹ 3 lakh = ₹ 4.8 lakh.',
    explanation: 'The lamps and the loan are real and last. The overhaul is only put off, and the price of steel is luck.',
    choices: [
      ['₹ 14 lakh', 'Added up the list.', 'Two of the four savings do not pass the tests.', 'key'],
      ['₹ 5 lakh', 'Forgot what the lamps cost.', 'Spread over 5 years, this is ₹ 0.2 lakh a year.'],
      '₹ 4.8 lakh',
      ['₹ 8.8 lakh', 'Counted the overhaul as well.', 'The lifts need it all the same.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A store loses goods worth ₹ 8,00,000 a year. One guard costs ₹ 1,50,000 a year. With one guard, the loss is ₹ 4,00,000, with two ₹ 2,20,000, with three ₹ 1,20,000. How many guards should the store have?',
    hints: ['What does each further guard save, and what does this guard cost?'],
    working: 'First: saves ₹ 4,00,000. Second: ₹ 1,80,000. Third: ₹ 1,00,000. Each costs ₹ 1,50,000.',
    explanation: 'The second guard still saves more than ₹ 1,50,000, and the third does not. With two guards the total is lowest: ₹ 3,00,000 + ₹ 2,20,000 = ₹ 5,20,000.',
    choices: [
      ['One, as the first guard saves the most', 'Stopped after the best step.', 'The second guard still saves ₹ 30,000 more than this guard costs.', 'key'],
      'Two, as the third saves less than a guard costs',
      ['Three, as the loss is lowest then', 'Looked at the loss alone.', 'The third guard costs ₹ 1,50,000 and saves ₹ 1,00,000.'],
      ['None, as guards do not make goods', 'Took control for useless.', 'The first guard saves ₹ 4,00,000 for ₹ 1,50,000.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A maker of school benches reports: “We cut the cost of a bench by ₹ 90.” Of this, ₹ 40 come from a joint that needs less wood and is as firm. ₹ 30 come from a coat of varnish left out, so that the benches splinter after a year. ₹ 20 come from a subsidy that ends in March. How much of it is a cost reduction?',
    hints: ['Put each part through the three tests.'],
    working: 'The joint: ₹ 40. The varnish does harm. The subsidy is not the work of the firm and does not last.',
    explanation: 'Only the ₹ 40 for the joint pass all three tests.',
    choices: [
      '₹ 40',
      ['₹ 90', 'Counted the whole fall.', 'Two of the parts fail a test.', 'key'],
      ['₹ 70', 'Counted the varnish as well.', 'A bench that splinters serves a school less well.'],
      ['₹ 60', 'Counted the subsidy as well.', 'It comes from outside and ends in March.'],
    ],
  },
];
const handwritten = writtenOf(T, written).map(twoMarks);

const ladder = theoryLadder(T, {
  lesson: 'how much of the saving is real?',
  cards: 'control, reduction and plans',
  know: { title: 'Control, reduction and their steps', from: ['true-of-cost-control', 'which-step-of-control', 'is-this-a-real-reduction', 'pick-control-or-reduction', 'match-terms'] },
  easy: [1],
  guided: { title: 'Savings step by step', from: ['unit-cost-with-less-spend-and-more-output', 'real-part-of-a-lower-unit-cost', 'saving-from-reduction-and-from-control', 'spending-on-control-that-pays-best', 'net-saving-when-more-units-come-back'] },
  first: { title: 'Control that works, savings that last', from: ['true-what-control-needs', 'what-is-wrong-with-this-control', 'spending-on-control-that-pays-best', 'tf-real-reduction', 'saving-from-reduction-and-from-control'], hw: [5] },
  second: { title: 'Tools, budgets and plans', from: ['which-tool-of-cost-reduction', 'which-way-of-budgeting', 'month-in-which-the-programme-has-paid', 'fixed-cost-cut-for-a-planned-break-even', 'net-saving-when-more-units-come-back'], hw: [2] },
  hard: [3, 4],
});

const glossary = [
  { term: 'Cost control', definition: 'Keeping cost within a target that is taken as given, by comparing, reporting and acting.' },
  { term: 'Cost reduction', definition: 'A real and lasting fall in the cost of a unit, without harm to the use of the product.' },
  { term: 'Good cost', definition: 'Spending that carries the strategy of the firm, for which buyers come.' },
  { term: 'Bad cost', definition: 'Spending that adds nothing for the buyer or for the strategy.' },
  { term: 'Windfall', definition: 'A gain that the firm did not bring about itself, such as a lower world price.' },
  { term: 'Productivity', definition: 'Output for each unit of labour, machine or material.' },
  { term: 'Simplification', definition: 'Leaving out needless parts and steps.' },
  { term: 'Standardisation', definition: 'Making fewer kinds do the work of many.' },
  { term: 'Work study', definition: 'A close look at the method and the time of a job, to find a better way and a fair time.' },
  { term: 'Job evaluation', definition: 'Ranking jobs by the skill, effort and duty that they ask for, as a basis for fair pay.' },
  { term: 'Credit control', definition: 'Seeing to it that buyers on credit pay, and pay in time.' },
  { term: 'Financial restructuring', definition: 'Changing loans, capital or assets so that the financing costs less.' },
  { term: 'Zero-based budgeting', definition: 'Budgeting in which each activity must prove its need from the start.' },
  { term: 'Priority-based budgeting', definition: 'Budgeting in which services are ranked, and a limited sum goes down the list.' },
  { term: 'Incremental budgeting', definition: 'Budgeting that takes last year’s sum and adds or removes a little.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M1',
    unitTitle: 'Introduction to strategic cost management',
    title: 'Cost control and cost reduction',
    summary:
      'The steps of cost control and what makes it work. How cost reduction differs, when a lower cost is real and lasting, two ways to a lower unit cost, and how a plan is judged in rupees and by what it does to quality.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
