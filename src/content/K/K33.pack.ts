/**
 * K33 Uniform costing and inter-firm comparison: the topic pack. One set of rules for several firms, costs put on one
 * footing, a uniform price and what the law says of it, and reading why firms differ.
 */
import { formatRupees as r } from '@/engine/math/money';
import { depreciationOf, idlePlantPart, onOneFooting, uniformPrice } from '@/engine/strategic/commonFooting';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K33';

const concepts: Concept[] = [
  { id: 'c1', title: 'One set of rules for several firms', oneLiner: 'Uniform costing makes the rules the same, and not the costs.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'The uniform cost manual', oneLiner: 'Terms, cost units, single items, overheads, reports: all in writing.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Costs on one footing', oneLiner: 'Add what is missing, take out what does not belong, and change what is worked in another way.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'A uniform price', oneLiner: 'Average cost weighted by units, and a return on the capital behind a unit.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Comparing firms by ratios', oneLiner: 'Start from the return on capital, and go down to the figure that explains it.', links: ['c6', 'c1'] },
  { id: 'c6', title: 'Why firms differ', oneLiner: 'Rules, way of working, place, size: only some gaps can be closed.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Gains, limits and the law', oneLiner: 'Trust, secrecy and prompt figures. Rivals may compare costs, but not agree on prices.', links: ['c4', 'c1'] },
];

// ---------------------------------------------------------------- the worked example

/** Two makers of floor tiles. Their books, and their costs by the rules of the group. */
const WEAR = depreciationOf(250_000, 20, 2);
export const P = onOneFooting({ units: 10_000, reported: 920_000, missing: 100_000, depreciation: { booked: WEAR.falling, common: WEAR.straight } });
export const Q = onOneFooting({ units: 30_000, reported: 3_150_000, kept: 150_000 });
export const TILE = uniformPrice([{ units: 10_000, cost: P.unit, capital: 400_000 }, { units: 30_000, cost: Q.unit, capital: 1_000_000 }], 20);
export const IDLE = idlePlantPart(28, 70, 80);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The rules of the tile group leave interest out of cost. Suppose they put interest at 10% on all capital employed into the cost of each firm. What would change in the comparison?',
    conventions: ['Capital employed: Firm P ₹ 4,00,000 for 10,000 tiles, Firm Q ₹ 10,00,000 for 30,000 tiles.'],
    hints: ['How much capital stands behind a tile in each firm?'],
    working: 'Firm P: ₹ 40,000 ÷ 10,000 = ₹ 4. Firm Q: ₹ 1,00,000 ÷ 30,000 = ₹ 3.33.',
    explanation: 'Both costs would rise, and that of Firm P a little more, as it uses more capital for a tile. Either rule is fair, as long as it is the same for both.',
    choices: [
      ['Only Firm Q would show interest, as only Firm Q has a loan', 'Followed the loan in place of the capital.', 'The rule charges all capital, whoever has put it in.', 'key'],
      'Both costs would rise, and that of Firm P by a little more',
      ['Nothing, as interest is no cost of making tiles', 'Took one custom for a law of nature.', 'The group may choose. It has to choose for all.'],
      ['The two costs would become equal, as the rate is the same', 'Took one rate for one cost.', 'The firms use different amounts of capital for a tile.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Firm P reads the table of the two tile makers. Which step promises the most, if all of the gap in that line could be closed?',
    hints: ['Go through the lines. In which one is Firm P dearer, and by how much?'],
    working: 'Material: ₹ 50 − ₹ 45 = ₹ 5. Idle plant: ₹ 28 − ₹ 28 × 70 ÷ 80 = ₹ 3.50. Wages: Firm P is cheaper.',
    explanation: 'The use or the price of material: up to ₹ 5 a tile. More orders for the idle plant would bring ₹ 3.50. In wages Firm P is already the better one.',
    choices: [
      ['Lower wages, as wages are a large part of the cost', 'Looked at the size of the cost and not at the gap.', 'Firm P pays less for a tile than Firm Q in this line.', 'key'],
      ['Better use of the plant, as this brings ₹ 28 a tile', 'Took the whole fixed cost for the gain.', 'At 80% the fixed cost would still be ₹ 24.50.'],
      'Material, as this brings up to ₹ 5 a tile',
      ['None, as Firm P is only ₹ 3 dearer in all', 'Stopped at the total.', 'A gain in one line hides a larger loss in another.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A yardstick from outside**',
      'Standards and budgets come from inside the firm. If the whole firm works in an old way, its standards may not show it. A look at other firms does. But are their costs worked out in the same way?',
      '',
      '**Uniform costing** means that several firms of a trade use the same principles and practices of costing. It is not a method of its own. A brick maker goes on with process costing, but follows the same rules as the other brick makers.',
      '',
      '**Inter-firm comparison** then sets costs, profits and ratios of these firms side by side. Uniform costing comes first, and the comparison builds on it.',
      '',
      'The rules stand in a **uniform cost manual**:',
      '- aims, terms, and the **cost unit** (for example 1,000 bricks)',
      '- **single items**: rent of own buildings, interest, depreciation, owners’ salaries, stock, scrap, overtime',
      '- **departments and overhead rates**: the same bases, and the same idea of capacity',
      '- **reports**: which figures, by which date, and how they are kept secret',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: which tile maker is cheaper?',
    md: [
      'Firm P makes 10,000 tiles for ₹ 9,20,000, so ₹ 92 each. Firm Q makes 30,000 for ₹ 31,50,000, so ₹ 105 each. Is Firm P cheaper? Look at the books first.',
      '',
      '- Firm P owns its building. Such a building is let for ₹ 60,000. Its owner runs the works without a salary, and a manager would cost ₹ 40,000.',
      `- Firm P uses the falling balance. Its machines of ₹ 2,50,000 are in their second year: 20% of ₹ 2,00,000 = ${r(WEAR.falling)}. The group uses the straight line: ${r(WEAR.straight)}.`,
      '- Firm Q pays rent and a manager, and it counts ₹ 1,50,000 of interest as a cost. The group leaves interest out.',
      '',
      `**On one footing Firm Q is cheaper: ${r(Q.unit)} against ${r(P.unit)}.** Nothing has changed in the works of the two firms. Only now do the figures speak of the same thing.`,
    ].join('\n'),
    table: {
      caption: 'Two tile makers on one footing (₹)',
      head: ['Step', 'Firm P', 'Firm Q'],
      rows: [
        ['Total cost in the books', '9,20,000', '31,50,000'],
        ['Add: rent of the own building', '60,000', 'In the books'],
        ['Add: salary for the owner’s work', '40,000', 'In the books'],
        ['Depreciation: straight line for falling balance', '+ 10,000', 'No change'],
        ['Less: interest', 'None', '− 1,50,000'],
        ['Cost by the rules of the group', n(P.total), n(Q.total)],
        ['Cost of a tile', n(P.unit), n(Q.unit)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: where does the gap come from?',
    md: [
      'Now the two costs can be taken apart. Firm P works at 70% of its plant and Firm Q at 80%.',
      '',
      `At 80%, the fixed cost of Firm P would be ₹ 28 × 70 ÷ 80 = ₹ 24.50. So **${r(IDLE)}** a tile come from idle plant.`,
      '',
      'Then sort each gap: does it come from the **rules** (now gone), the **way of working**, the **place**, or the **size**? Firm P can learn from Firm Q how to lose less material. It cannot move nearer to the clay.',
    ].join('\n'),
    table: {
      head: ['Cost of a tile (₹)', 'Firm P', 'Firm Q', 'Firm P is'],
      rows: [
        ['Material', '50', '45', '5 dearer'],
        ['Wages', '25', '26', '1 cheaper'],
        ['Fixed cost', '28', '29', '1 cheaper'],
        ['All', '103', '100', '3 dearer'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'From common costs to a uniform price',
    steps: [
      { title: 'Average cost, weighted by units', md: `(10,000 × ₹ 103 + 30,000 × ₹ 100) ÷ 40,000 = ${r(TILE.cost)}.` },
      { title: 'Capital behind a unit', md: `(₹ 4,00,000 + ₹ 10,00,000) ÷ 40,000 = ${r(TILE.capital)}.` },
      { title: 'Add the return', md: `20% of ${r(TILE.capital)} = ₹ 7. Uniform price: **${r(TILE.price)}**.` },
      { title: 'See what each firm earns', md: 'Firm P: ₹ 4.75 × 10,000 = ₹ 47,500, or 11.88% on its capital. Firm Q: ₹ 7.75 × 30,000 = ₹ 2,32,500, or 23.25%. The dearer firm feels a push to lower its cost.' },
      { title: 'Ask who may fix it', md: 'A public body with the power to do so may fix such a price. **Rivals may not agree on prices among themselves.** As it stands in December 2026, section 3 of the Competition Act, 2002 forbids such agreements. An association that takes part in one is caught as well. Comparing past costs through a neutral body is another matter.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'A comparison that starts from the return on capital',
      head: ['Question', 'Ratio', 'If it is poor, look at'],
      rows: [
        ['Does the money earn enough?', 'Operating profit ÷ capital employed', 'The next two lines'],
        ['Is enough left of the sales?', 'Operating profit ÷ sales', 'Prices, and each cost ÷ sales'],
        ['Is the capital busy?', 'Sales ÷ capital employed', 'Stock, debtors, idle plant'],
        ['Is the plant in use?', 'Actual ÷ possible output', 'Orders, breakdowns, shifts'],
        ['Is the work quick?', 'Output ÷ workers, or hours a unit', 'Methods, machines, training'],
        ['Is material lost?', 'Material in good output ÷ material put in', 'Cutting, quality, storage'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why do many schemes fail?**',
      'Not for lack of rules, but for lack of trust. A firm asks: will my rivals see my costs? Will I get something back? So a **neutral body** collects the figures, uses **code numbers**, and sends the tables only to those who took part, and soon.',
      '',
      'And a comparison has limits. It shows **where** a firm differs, and not **why**. An average of a poor trade is a poor target. One good ratio can hide a bad one: low repairs and many breakdowns belong together.',
      '',
      'A scheme also has its price. It needs staff, and detailed rules weigh most on **small firms**. Larger members must be willing to share what they know. And members who meet often may be tempted to **act together on prices**, which harms the buyers.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Uniform costing', 'The same principles and practices of costing in several firms, so that their costs can be compared. It is no method of its own.', 'All members leave interest out of cost.', 'Thinking that the costs become the same.'),
  card('c1', 'Inter-firm comparison', 'Costs, profits and ratios of like firms set side by side, so that each sees its strong and weak points.', 'Material ₹ 50 a tile, group ₹ 45.', 'Comparing before the rules are uniform.'),
  card('c1', 'Where uniform costing fits', 'Like products, like methods, members who trust each other, and a body that runs the scheme.', 'Brick makers of one state, or branches of one firm.', 'Using it for firms with nothing in common.'),
  card('c2', 'Uniform cost manual', 'The written rules: aims and terms, cost unit, single items, departments and overhead rates, reports and secrecy.', '“Straight line over ten years.”', 'Taking it for a budget.'),
  card('c2', 'Base of overhead rates in a group', 'The same base and the same idea of capacity for all, usually normal capacity. Idle plant is shown apart.', 'Machine hours at normal capacity.', 'Letting one firm use its actual output.'),
  card('c3', 'Notional rent', 'A charge for the building that a firm owns, at the rent that it could earn. No money moves.', '₹ 60,000 ÷ 10,000 tiles = ₹ 6 a tile.', 'Calling a firm cheaper as it pays no rent.'),
  card('c3', 'Interest in uniform costing', 'Left out for all, or charged on all capital for all. Interest on loans of some firms only is never right.', '₹ 1,50,000 taken out of the cost of Firm Q.', 'Leaving it in where a firm has a loan.'),
  card('c3', 'Two methods of depreciation', 'Falling balance charges more at first and less later than a straight line at the same rate. Change all to one method.', 'Second year at 20% on ₹ 2,50,000: ₹ 40,000 against ₹ 50,000.', 'Thinking that the same rate gives the same charge.'),
  card('c3', 'Work of an owner', 'Charged at the salary that a manager would get for it.', '₹ 40,000 ÷ 10,000 tiles = ₹ 4 a tile.', 'Leaving it out, as nothing is paid.'),
  card('c4', 'Average cost of a trade', 'Total cost of all firms ÷ total units.', '(10,000 × 103 + 30,000 × 100) ÷ 40,000 = ₹ 100.75.', 'Taking the plain average, ₹ 101.50.'),
  card('c4', 'Uniform price', 'Weighted average cost + return % × capital employed a unit.', '₹ 100.75 + 20% × ₹ 35 = ₹ 107.75.', 'Adding the return on the cost.'),
  card('c5', 'Return on capital in two parts', 'Profit ÷ sales × sales ÷ capital. The two parts tell where to look.', '10% × 1.5 times = 15%.', 'Blaming prices when stock is too high.'),
  card('c5', 'Own building in a comparison of returns', 'Treat all as tenants: take the building out of the capital, and charge the rent.', '(₹ 12 lakh − ₹ 2 lakh) ÷ (₹ 70 lakh − ₹ 20 lakh) = 20%.', 'Changing the profit and not the capital.'),
  card('c6', 'Four sources of a gap in cost', 'Rules, way of working, place, size or use of the plant. The second is the one to learn from.', 'Freight from the mines: place.', 'Calling each gap poor work.'),
  card('c6', 'Gap from idle plant', 'Own fixed cost a unit − own fixed cost a unit × own use ÷ use of the other firm.', '₹ 28 − ₹ 28 × 70 ÷ 80 = ₹ 3.50.', 'Taking the whole gap in fixed cost.'),
  card('c7', 'Why members send good figures', 'A neutral body, code numbers, prompt reports, and a gain for each member.', 'Table by the tenth of the next month.', 'Letting the largest rival collect the figures.'),
  card('c7', 'May rivals agree on a uniform price?', 'No. Section 3 of the Competition Act, 2002 forbids it (December 2026). A public body with the power may fix a price.', 'The price order of the central government for some medicines.', 'Seeing price agreements as a gain of uniform costing.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Ten foundries agree to use the same rules of costing. After a year their costs a tonne still lie between ₹ 61,000 and ₹ 74,000. One owner says: “Then uniform costing has failed.” What is right?',
    hints: ['What was made the same?'],
    working: 'Rules: the same for all ten. Costs: ₹ 74,000 − ₹ 61,000 = ₹ 13,000 between the dearest and the cheapest.',
    explanation: 'It has done its work. The rules are the same, so the gaps are now real. Each foundry can ask where its own gap comes from.',
    choices: [
      ['It has failed, as the costs should be the same by now', 'Mixed up rules and results.', 'Only the way of working out the costs was made the same.', 'key'],
      'It has worked: the gaps are now real, and can be studied',
      ['It has failed, as the dear foundries should have left', 'Gave the scheme another aim.', 'The scheme should help the dear ones most.'],
      ['It has worked only if the lowest cost was wrong', 'Looked for an error where there need be none.', 'Costs may differ for good reasons.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Firm X buys all its power. Firm Y makes its own, and shows only the diesel of ₹ 3,00,000 as power cost. The generator costs ₹ 80,000 a year in depreciation and ₹ 20,000 in repairs, both shown under general overheads. What does the comparison of power costs need?',
    hints: ['What does a firm that buys power pay for in its bill?'],
    working: '₹ 3,00,000 + ₹ 80,000 + ₹ 20,000 = ₹ 4,00,000.',
    explanation: 'The power bill of Firm X also covers the plant and the repairs of the power company. So all costs of the generator belong to the power of Firm Y: ₹ 4,00,000. Its total cost stays the same.',
    choices: [
      ['Nothing, as each firm shows what it pays for power', 'Compared fuel with power.', 'Firm X pays for diesel, plant and repairs in one price.', 'key'],
      ['A higher total cost for Firm Y, by ₹ 1,00,000', 'Added the costs a second time.', 'They are in the books already, under another heading.'],
      ['The power bill of Firm X at the diesel price of Firm Y', 'Changed a price in place of a heading.', 'The firms may pay different prices. The heading must hold the same things.'],
      'The costs of the generator moved to power: ₹ 4,00,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A state fixes the price of a product at the average cost of all makers and 15% on the average capital of ₹ 40 a unit. The average cost is ₹ 90. Firm Z has a cost of ₹ 93 and a capital of ₹ 30 a unit. What does Firm Z earn on its capital?',
    hints: ['Find the price first.', 'Then set the profit of a unit against the capital of Firm Z.'],
    working: 'Price: ₹ 90 + 15% of ₹ 40 = ₹ 96. Profit: ₹ 96 − ₹ 93 = ₹ 3. ₹ 3 ÷ ₹ 30 = 10%.',
    explanation: '10%. Its cost is ₹ 3 above the average, but it also needs less capital. A uniform price gives each firm its own return.',
    choices: [
      ['15%, as the price gives this return', 'Took the average return for that of each firm.', 'Only a firm with average cost and capital earns it.', 'key'],
      ['7.5%, as ₹ 3 are earned on ₹ 40', 'Used the average capital.', 'Firm Z has only ₹ 30 of capital a unit.'],
      '10%, as ₹ 3 are earned on ₹ 30',
      ['Nothing, as its cost lies above the average', 'Compared the cost with the average cost.', 'The price is ₹ 96, and still above its cost.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Eight cement makers run a scheme of uniform costing. At a meeting one of them says: “We now know our costs. Let us all sell at ₹ 380 a bag, so that nobody loses.” What should the association answer?',
    hints: ['Who fixes the price here?'],
    working: 'The price would be fixed by eight rivals, and not by a public body.',
    explanation: 'It must refuse, and keep prices off the agenda. An agreement of rivals on a price is forbidden by section 3 of the Competition Act, 2002 (as it stands in December 2026), whatever the costs are. An association that takes part is caught too. The scheme should stay with past costs and ratios.',
    choices: [
      ['Agree, as the price rests on costs worked out by common rules', 'Took a well-founded price for a lawful one.', 'The law looks at the agreement, and not at the working.', 'key'],
      'Refuse, as rivals may not agree on prices, and keep prices out of the scheme',
      ['Agree, if every member signs of its own free will', 'Took consent for permission.', 'An agreement is just what the law forbids.'],
      ['Refuse for now, until the price has been worked out as a weighted average', 'Corrected the arithmetic of a forbidden step.', 'No way of working makes a price agreement of rivals lawful.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In a comparison Firm A has a profit of 12% on sales and turns its capital over once a year. The group has 10% and twice a year. What does Firm A learn?',
    hints: ['Multiply the two figures.'],
    working: 'Firm A: 12% × 1 = 12% on capital. Group: 10% × 2 = 20%.',
    explanation: 'Its margin is better than that of the group, but its capital is slow. Stock, debtors or idle plant are the places to look.',
    choices: [
      ['It is the better firm, as more is left of each rupee of sales', 'Looked at one of the two parts.', 'On its capital it earns 12%, and the group 20%.', 'key'],
      'Its capital is too slow, although its margin is good',
      ['Its costs are too high, as its return lies below the group', 'Looked for the fault in the wrong part.', 'With high costs the margin would be low.'],
      ['Its prices are too high, as the margin is above the group', 'Saw a fault in the strong point.', 'A good margin does not lower the return.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one footing for several firms'),
  cardsLevel(T, 2, 'Cards: rules, prices and comparisons'),
  questionLevel(T, 3, 'recognition', 'Rules, headings and ratios', 10, 0.8, {
    templateIds: ['K33.true-uniform-costing', 'K33.heading-of-the-manual', 'K33.match-question-and-ratio', 'K33.why-two-firms-differ'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First steps', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Costs step by step', 8, 0.7, {
    templateIds: ['K33.average-cost-of-the-trade', 'K33.cost-with-the-rent-of-an-own-building', 'K33.depreciation-by-the-common-method', 'K33.uniform-price-with-a-return', 'K33.saving-at-the-use-of-the-best-firm'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'One footing and one price', 10, 0.7, {
    templateIds: ['K33.uniform-price-with-a-return', 'K33.depreciation-by-the-common-method', 'K33.return-without-the-building', 'K33.true-what-is-made-uniform'],
    handwrittenIds: hwIds(T, 2, 5),
  }),
  questionLevel(T, 7, 'medium', 'Why firms differ, and what a scheme can do', 10, 0.7, {
    templateIds: ['K33.saving-at-the-use-of-the-best-firm', 'K33.why-two-firms-differ', 'K33.true-gains-and-limits', 'K33.tf-comparing-firms'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Uniform costing', definition: 'The same principles and practices of costing in several firms.' },
  { term: 'Inter-firm comparison', definition: 'Setting costs, profits and ratios of like firms side by side, on one footing.' },
  { term: 'Uniform cost manual', definition: 'The written rules by which all members of a scheme work out their costs.' },
  { term: 'Notional rent', definition: 'A charge for a building that the firm owns, at the rent it could earn. Nothing is paid.' },
  { term: 'Common footing', definition: 'Costs worked out by the same rules, so that gaps between firms are real.' },
  { term: 'Weighted average cost', definition: 'Total cost of all firms ÷ total units, so that each firm counts with its output.' },
  { term: 'Uniform price', definition: 'One price for all makers of a product, fixed by a body with the power to do so.' },
  { term: 'Capital employed', definition: 'The long-term money at work in a firm: fixed assets and working capital.' },
  { term: 'Turnover of capital', definition: 'Sales ÷ capital employed. It shows how busy the capital is.' },
  { term: 'Cartel', definition: 'Rivals who agree on prices, output or markets. The law forbids it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M5',
    unitTitle: 'Evaluating performance',
    title: 'Uniform costing and inter-firm comparison',
    summary:
      'Common rules of costing for several firms and the manual that holds them. Costs of firms put on one footing, a uniform price and who may fix it, and how to read why firms differ and what can be learnt from it.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
