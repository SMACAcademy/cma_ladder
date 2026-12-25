/**
 * K03 Value chain analysis and value engineering: the topic pack. Steps of a value chain analysis, what buyers pay for,
 * learning from rivals, function against cost, the phases of value work, and ideas judged over the life of a part.
 */
import { functionCosts, valueRise } from '@/engine/strategic/functionValue';
import { cardMaker, type WrittenQuestion } from '../C/costing.helpers';
import { definePack } from '../pack';
import { checksOf, theoryLadder, writtenOf } from '../S/S01.kit';
import type { Concept, LessonBlock, Question } from '../types';
import { functionPicture } from './K03.drawing';

const T = 'K03';

const concepts: Concept[] = [
  { id: 'c1', title: 'Steps of a value chain analysis', oneLiner: 'List activities, cost them, ask buyers, study rivals, choose the lead.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'What buyers pay for', oneLiner: 'Set the cost of each activity beside what buyers would give for it.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Learning from rivals', oneLiner: 'Compare results, processes and strategies, and take products apart.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Four kinds of value', oneLiner: 'Use, esteem, cost and exchange value.', links: ['c5', 'c2'] },
  { id: 'c5', title: 'Value is function for its cost', oneLiner: 'It rises with more function, with less cost, or if function gains by more than cost.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'When and on what', oneLiner: 'Value analysis cures, value engineering prevents. One idea can serve a whole family.', links: ['c7', 'c3'] },
  { id: 'c7', title: 'Seven phases', oneLiner: 'Set up, gather, name functions, collect ideas, test, choose, carry out.', links: ['c5', 'c8'] },
  { id: 'c8', title: 'Judging an idea', oneLiner: 'Full function first. Then one-off costs, fitting, and the cost of owning the part.', links: ['c7', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** A veranda lamp: four parts, three functions, and the share that buyers give to each function. */
export const LAMP = {
  parts: ['Holder', 'Housing', 'Glass', 'Bracket'],
  costs: [60, 120, 50, 70],
  functions: ['Gives light', 'Keeps rain out', 'Looks good'],
  shares: [[100, 0, 0], [0, 70, 30], [40, 40, 20], [50, 0, 50]],
  worth: [45, 40, 15],
  cut: 30,
  units: 30_000,
  tools: 90_000,
} as const;
export const TOTAL = LAMP.costs.reduce((a, b) => a + b, 0);
export const COSTS = functionCosts(LAMP.costs, LAMP.shares);
export const WORTH = LAMP.worth.map((w) => (TOTAL * w) / 100);
export const RISE = valueRise(0, (-100 * LAMP.cut) / TOTAL);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A hotel spends ₹ 90 a night and room on fresh flowers and ₹ 40 on quiet door locks. In a test, guests paid the same with and without flowers. For a quiet room they paid ₹ 100 more. What does the analysis tell the hotel?',
    hints: ['What does each activity cost, and what does it bring?'],
    working: 'Flowers: cost ₹ 90, bring nothing. Locks: cost ₹ 40, bring ₹ 100.',
    explanation: 'Keep the locks, and leave out the flowers. What counts is not how much an activity costs, but what buyers give for it.',
    choices: [
      ['Leave out both, as they cost ₹ 130 in sum and bring ₹ 100', 'Threw the two together.', 'Each activity must be judged by itself. The locks bring more than they cost.', 'key'],
      ['Leave out the locks, as guests do not see them', 'Took visible for valuable.', 'Guests pay ₹ 100 more for the quiet that the locks give.'],
      ['Buy cheaper flowers for ₹ 50', 'Improved a cost that brings nothing.', 'The guests pay no more for flowers at all.'],
      'Keep the quiet locks and leave out the flowers',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'For the veranda lamp, someone proposes a bracket of plastic for ₹ 25. In the test it holds the lamp for two years and then becomes brittle. The lamp is sold with a promise of ten years. What should the team do?',
    hints: ['Does the bracket serve the full function?'],
    working: 'Function: hold the lamp for ten years. Plastic: two years.',
    explanation: 'The plastic bracket fails its main task, so its price does not matter. The plain steel bracket for ₹ 40 stays the choice.',
    choices: [
      ['Take it, as ₹ 25 is less than ₹ 40', 'Compared prices before function.', 'A bracket that breaks after two years does not hold the lamp for ten.', 'key'],
      'Reject it, as it does not serve its full function',
      ['Take it, and promise two years for the lamp', 'Cut the function to fit the part.', 'The lamp would do less for its user, and value could fall.'],
      ['Reject it, as plastic is never as good as steel', 'Judged by the material.', 'The test decides, and not the name of the material.'],
    ],
  },
];
const lessonQs = checksOf(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'steps',
    title: 'A value chain analysis in five steps',
    steps: [
      { title: 'Identify the activities', md: 'From the first drawing to the last repair. An activity gets a line of its own if it costs much, has its own cause of cost, or sets the firm apart.' },
      { title: 'Find what each activity costs', md: 'By its cause: orders for buying, trips for delivery, set-ups for the range. One rate on labour hours would hide the truth.' },
      { title: 'Ask what buyers value', md: 'Not what they praise, but what they **pay for** or buy more of. Some activities add value. Some are only needed. Some do neither, and can go.' },
      { title: 'Study the chains of rivals', md: '**Performance benchmarking** compares results. **Process benchmarking** compares how a piece of work is done, also with other trades. **Strategic benchmarking** compares ways of competing. A **strip-down** takes a rival’s product apart.' },
      { title: 'Choose where to seek the lead', md: 'Low cost or something special, and at which activity. Then act, and look again after a time, as rivals and buyers change.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**From the chain to the product: what is value?**',
      'A thing has four kinds of value. **Use value** is the work it does. **Esteem value** is the pride of owning it. **Cost value** is what it takes to make it. **Exchange value** is what it can be sold for.',
      '',
      'Value work turns on one ratio:',
      '**Value = function ÷ cost**',
      '',
      'Value rises if a part does the same for less, if it does more for the same cost, or if function gains by more than cost. It never rises by a cheaper part that does its work badly. Function, reliability and ease of repair must not fall below what the user needs.',
      '',
      '**Value analysis** studies a product that is already made. It cures. **Value engineering** does the same work while the product is still on paper. It prevents, and it saves more, as no tools have been bought yet. The study can also take a whole **family** of products, so that one idea serves them all (horizontal deployment), or the product of a rival.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'A veranda lamp: which function costs too much?',
    md: [
      'A lamp costs ₹ 300: holder ₹ 60, housing ₹ 120, glass ₹ 50, bracket ₹ 70. A team notes what each part does. The holder only gives light. The housing keeps the rain out (70%) and looks good (30%). The glass does all three (40%, 40%, 20%). The bracket holds the light in place (50%) and is cast like a flower, to look good (50%).',
      '',
      '**Cost of each function**',
      '- Gives light: 60 + 40% of 50 + 50% of 70 = 60 + 20 + 35 = **₹ 115**',
      '- Keeps rain out: 70% of 120 + 40% of 50 = 84 + 20 = **₹ 104**',
      '- Looks good: 30% of 120 + 20% of 50 + 50% of 70 = 36 + 10 + 35 = **₹ 81**',
      '',
      `**What buyers give for it.** They share the price out as 45%, 40% and 15%. Of ₹ 300, this is ₹ 135, ₹ 120 and ₹ 45. Looks cost ₹ ${COSTS[2]! - WORTH[2]!} more than they are worth.`,
      '',
      '**The idea.** A plain steel bracket for ₹ 40 holds the lamp as well. Shown both lamps, buyers pay the same. So the flower was cost without value. The lamp now costs ₹ 270.',
      '',
      `**The gain.** ₹ 30 × 30,000 lamps − ₹ 90,000 for tools = **₹ 8,10,000** in the first year. The value of the lamp rises by 300 ÷ 270 − 1 = **11.1%**. Then the team tries the same bracket on the other lamps of the firm.`,
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: functionPicture(LAMP.functions.map((name, i) => ({ name, cost: COSTS[i]!, worth: WORTH[i]! }))),
    alt: 'Two bars for each function of the lamp. Gives light: cost 115, worth 135. Keeps rain out: cost 104, worth 120. Looks good: cost 81, worth 45. Only the last costs more than it is worth.',
  },
  {
    type: 'steps',
    title: 'The seven phases of value work',
    steps: [
      { title: 'Origination', md: 'Pick a product with a high yearly cost, and a team from buying, design, works, costing and sales.' },
      { title: 'Information', md: 'Gather drawings, quantities, costs, scrap and complaints.' },
      { title: 'Functional analysis', md: 'Name each function in two words, such as “holds cover”. Part the primary function from those that only help. Put a cost on each.' },
      { title: 'Innovation', md: 'Collect many ideas in a **brainstorming**. Nobody judges yet.' },
      { title: 'Evaluation', md: 'Test the ideas for function, and cost them: price, fitting, tools, and the **cost of ownership** for the user.' },
      { title: 'Choice', md: 'Take the lowest cost among those that serve the full function, and propose it.' },
      { title: 'Implementation and follow-up', md: 'Change drawings, orders and training. Use up old stock if this pays. Compare the real saving with the promise.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: '**Why name the function in two words?** Because words steer thoughts. A buyer who hears “brass screw” looks for a cheaper brass screw and saves a few paise. A team that hears “holds cover” thinks of clips, glue, a thread in the cover, or a cover that needs no holding at all. The large savings come from another way to do the work, and not from a lower price for the old way.',
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Name the five steps of a value chain analysis.', '**List** activities, **cost** them, ask what **buyers value**, study **rivals**, **choose** the lead.', 'A courier lists collecting, sorting, driving and handing over, costs each, asks its customers, looks at others, and settles on speed.', 'Stopping after the costs. Without the buyer’s view, nobody knows which cost is worth it.'),
  card('c1', 'When does an activity get a line of its own?', 'If it **costs much**, has its **own cause** of cost, or **sets the firm apart**.', 'Gift wrapping costs little, but customers come for it: a line of its own.', 'Taking the accounts of the ledger for activities.'),
  card('c2', 'How do you see that an activity adds value?', 'Buyers **pay more** or **buy more** because of it.', 'Guests pay ₹ 100 more for a quiet room, but nothing for flowers.', 'Trusting praise. Liking a thing is not yet paying for it.'),
  card('c2', 'Up to which price is a buyer no worse off with a new machine than with that of a rival?', 'Rival’s price + **all savings over the life** − cost of the change.', 'Rival ₹ 1,00,000, savings ₹ 10,000 a year for 5 years, training ₹ 8,000: ₹ 1,42,000.', 'Asking for just this price. Nobody changes for nothing.'),
  card('c2', 'A firm takes over the stage of its dealers. What does it gain?', 'The dealers’ margin, less **their costs**, and less the **return** that the capital could earn elsewhere.', 'Margin ₹ 40 lakh, costs ₹ 25 lakh, capital ₹ 50 lakh at 12%: 40 − 25 − 6 = ₹ 9 lakh.', 'Taking the margin for profit.'),
  card('c3', 'Name three kinds of benchmarking.', '**Performance** (results), **process** (how the work is done), **strategic** (ways of competing).', 'Late parcels: performance. Loading a van: process. Choosing small towns: strategic.', 'Comparing results only. They show a gap, but not how to close it.'),
  card('c3', 'What is a strip-down, and what should follow?', 'Taking a rival’s product **apart**. Take over what is cheaper **and as good**. Keep what the firm does better.', 'A rival’s switch costs ₹ 10 less and works as well. Its thin cable is worse: leave it.', 'Copying the whole product, or a part under a patent.'),
  card('c4', 'Name the four kinds of value.', '**Use** (the work it does), **esteem** (the pride in it), **cost** (what it takes to make it), **exchange** (what it can be sold for).', 'A watch shows the time, is shown to guests, takes ₹ 900 to make, and sells for ₹ 2,000.', 'Mixing up cost value and exchange value.'),
  card('c4', 'Is esteem value always waste?', '**No.** It is worth its cost if buyers pay for it.', 'Silk on a wedding album costs ₹ 300 more and brings ₹ 700.', 'Cutting whatever “does nothing”, without asking why people buy.'),
  card('c5', 'What is value in value analysis?', '**Function ÷ cost.**', 'The same work for ₹ 80 in place of ₹ 100: value rises by 100 ÷ 80 − 1 = 25%.', 'Taking the 20% fall in cost for the rise in value.'),
  card('c5', 'When does value rise although cost goes up?', 'When **function gains by more** than cost.', 'Function + 20%, cost + 10%: 1.20 ÷ 1.10 = about + 9%.', 'Taking 20% − 10% = 10%. The two are divided.'),
  card('c6', 'Value analysis or value engineering?', 'Analysis studies a product that is **already made**. Engineering works while it is **still being designed**.', 'A clip in a torch sold since 2020: analysis. A cheaper hinge on a drawing: engineering.', 'Waiting for the first complaints. A change on paper is the cheapest one.'),
  card('c6', 'What is horizontal deployment?', 'Carrying one idea over to **all products of a family**.', 'A clip found for one fan is tried in all eleven. Each model is checked by itself, as each has its own tools to change.', 'Using the idea everywhere without a look at the units of each model.'),
  card('c7', 'Name the seven phases of value work.', '**Origination, information, functional analysis, innovation, evaluation, choice, implementation.**', 'Team named, facts gathered, “holds cover” written down, 60 ideas, 6 tested, 1 chosen, drawing changed.', 'Judging ideas while they are still being collected.'),
  card('c7', 'How do you find the cost of a function?', 'Share out the **cost of each part** by what the part does, and add up.', 'A housing for ₹ 120 keeps rain out (70%) and looks good (30%): ₹ 84 and ₹ 36.', 'Averaging the percentages without the costs of the parts.'),
  card('c8', 'In which order do you judge several ideas?', 'First strike out what **fails the function**. Then take the lowest **full cost** among the rest.', 'Glue for ₹ 1 that holds 20 kg is out if 50 kg are needed.', 'Starting with the lowest price.'),
  card('c8', 'What belongs to the cost of owning a part?', 'Its price, the work of **changing** it, the time **lost**, and how **often** this happens.', 'A seal for ₹ 200 changed 12 times a year at ₹ 500 each costs ₹ 8,400.', 'Comparing the prices of two parts only.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A part costs ₹ 50 and does its work. Four changes are proposed. Which one raises the value of the part?',
    hints: ['Value = function ÷ cost. Compare both.'],
    working: 'Same function, cost 40: 50 ÷ 40 = 1.25 of the old value.',
    explanation: 'The same function for ₹ 40 raises the value by a quarter. In the other cases cost rises for nothing, or function falls as much as cost or by more.',
    choices: [
      ['It costs ₹ 55 and does just the same', 'Took a dearer part for a better one.', 'The same function for more money is less value.', 'key'],
      ['It costs ₹ 40 and does half as much', 'Looked at the cost alone.', 'Function falls by 50% and cost by 20%.'],
      'It costs ₹ 40 and does just the same',
      ['It costs ₹ 25 and does half as much', 'Took a lower cost for more value.', 'Function and cost are both halved, so the ratio stays the same.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A bookshop has listed its activities and put a cost on each. Now its owner wants to drop the reading evenings, “because they are our dearest activity for each guest”. Which step of the analysis has been left out?',
    hints: ['Cost is known. What is not known?'],
    working: 'Listed: yes. Costed: yes. Asked what buyers value: no.',
    explanation: 'Perhaps readers come to the shop because of these evenings. Before anything is dropped, the shop must find out what buyers value, and it should look at rivals.',
    choices: [
      ['Listing the activities', 'Overlooked the first sentence.', 'The activities have been listed.', 'key'],
      'Finding out what buyers value',
      ['Putting a cost on each activity', 'Overlooked the first sentence.', 'The costs are known.'],
      ['Writing the accounts of the year', 'Took the ledger for the analysis.', 'The accounts say nothing about what readers value.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A strip-down shows three parts for which a rival has another way. Handle: ₹ 8 cheaper and as good. Lid: ₹ 5 dearer, and users are ready to pay ₹ 9 more for it. Base: ₹ 6 cheaper, but it scratches the table. Which parts should the firm take over, and what does it gain on a unit?',
    hints: ['Judge each part by what it does and by what it costs.'],
    working: 'Handle: ₹ 8. Lid: ₹ 9 − ₹ 5 = ₹ 4. Base: no.',
    explanation: 'The handle does the same for less, and the lid does more than it costs. Together this makes ₹ 12. The base gives the user less.',
    choices: [
      ['Handle and base: ₹ 14', 'Went for the lower cost only.', 'The base harms the user, and the lid brings more than it costs.', 'key'],
      ['Handle only: ₹ 8', 'Overlooked the dearer part that pays.', 'The lid costs ₹ 5 and brings ₹ 9.'],
      ['Handle, lid and base: ₹ 18', 'Copied all three.', 'A base that scratches the table does not serve its user.'],
      'Handle and lid: ₹ 12',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A firm makes 12,000 mixers a year. A cheaper coupling saves ₹ 25 a mixer. In the test, 1 in 60 breaks within the promised time, and each repair costs the firm ₹ 900. The present coupling hardly ever breaks. What is right?',
    hints: ['What do the repairs cost for each mixer sold?'],
    working: '₹ 900 ÷ 60 = ₹ 15 a mixer. ₹ 25 − ₹ 15 = ₹ 10. × 12,000 = ₹ 1,20,000. Broken: 200 a year.',
    explanation: 'In rupees, ₹ 10 a mixer is left. But 200 buyers a year have a broken mixer. The function has become worse, so this is not value work. The team should look for a coupling that holds.',
    choices: [
      ['It saves ₹ 25 a mixer, so it should be taken', 'Left out the repairs.', 'They cost ₹ 15 for each mixer sold.', 'key'],
      ['It loses ₹ 875 a mixer, so it should be rejected', 'Charged each mixer with a full repair.', 'Only 1 in 60 breaks.'],
      'It saves ₹ 10 a mixer but gives 200 buyers trouble, so look further',
      ['It saves ₹ 10 a mixer, so nothing speaks against it', 'Stopped at the rupees.', 'Value work must not lower the reliability that users need.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A team wants to improve a bus seat. On the first morning, somebody says: “Let us use a lighter tube.” The team orders tubes at once. After a month it turns out that passengers complain about the narrow back, and never about the weight. Which phases were left out?',
    hints: ['What should a team know before it looks for ideas?'],
    working: 'The team went from origination straight to one idea.',
    explanation: 'Without information and functional analysis, the team solved a problem that nobody had. Complaints would have been on the table in the second phase.',
    choices: [
      'Information and functional analysis',
      ['Origination and choice', 'Named what was done.', 'There was a team and a seat, and a tube was chosen, though too soon.', 'key'],
      ['Implementation and follow-up', 'Named the end.', 'The tubes were ordered, and the trouble was noticed after a month.'],
      ['Innovation and implementation', 'Named what was done.', 'There was an idea, and it was carried out.'],
    ],
  },
];
const handwritten = writtenOf(T, written).map(twoMarks);

const ladder = theoryLadder(T, {
  lesson: 'what does this part do?',
  cards: 'value, function and ideas',
  know: { title: 'Steps, kinds and terms', from: ['true-of-value-chain-analysis', 'which-step-of-the-analysis', 'which-kind-of-value', 'match-terms', 'pick-analysis-or-engineering'] },
  easy: [1],
  guided: { title: 'Function and cost, step by step', from: ['rise-in-value-at-the-same-function', 'units-until-the-change-has-paid', 'cheapest-way-that-does-the-work', 'saving-that-a-strip-down-shows', 'saving-from-one-idea-in-a-family'] },
  first: { title: 'The chain, buyers and rivals', from: ['what-buyers-pay-for', 'which-way-of-learning-from-others', 'stage-that-earns-best-on-its-capital', 'saving-that-a-strip-down-shows', 'which-kind-of-exercise'], hw: [2] },
  second: { title: 'Function, phases and value', from: ['which-phase-of-value-analysis', 'true-of-function-and-cost', 'change-in-value-when-both-move', 'cheapest-way-that-does-the-work', 'saving-from-one-idea-in-a-family', 'tf-kinds-of-value'], hw: [5] },
  hard: [3, 4],
});

const glossary = [
  { term: 'Value chain analysis', definition: 'A study of the activities of a firm, what each costs, and what each is worth to buyers.' },
  { term: 'Value', definition: 'In value work: function for its cost.' },
  { term: 'Use value', definition: 'The work that a thing does.' },
  { term: 'Esteem value', definition: 'What makes people proud to own a thing.' },
  { term: 'Cost value', definition: 'What it takes to make a thing, in money.' },
  { term: 'Exchange value', definition: 'What a thing can be sold for.' },
  { term: 'Value analysis', definition: 'A study of a product already made, to get the same function for less cost.' },
  { term: 'Value engineering', definition: 'Value work on a product that is still being designed.' },
  { term: 'Primary function', definition: 'The work for which a thing is bought.' },
  { term: 'Performance benchmarking', definition: 'Setting results, such as price, quality or speed, beside those of others.' },
  { term: 'Process benchmarking', definition: 'Comparing how a piece of work is done, also with firms of other trades.' },
  { term: 'Strategic benchmarking', definition: 'Comparing ways of competing, such as markets and long-term plans.' },
  { term: 'Strip-down', definition: 'Taking a rival’s product apart to learn from its parts.' },
  { term: 'Horizontal deployment', definition: 'Carrying one idea over to all products of a family.' },
  { term: 'Brainstorming', definition: 'Collecting many ideas in a group before anybody judges them.' },
  { term: 'Cost of ownership', definition: 'The price of a thing together with its use, repairs, changes and lost time.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M1',
    unitTitle: 'Introduction to strategic cost management',
    title: 'Value chain analysis and value engineering',
    summary:
      'The steps of a value chain analysis, what buyers really pay for, and what can be learnt from rivals. Kinds of value, function against cost, the phases of value analysis and value engineering, and ideas judged over the life of a part.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
