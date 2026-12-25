/**
 * S09 Portfolio analysis and the BCG matrix: the topic pack. The units of a group as a portfolio, relative market share
 * and market growth, the four cells and their cash, strategies, limits, and the GE business screen.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { BCG_ALT, bcgPicture } from './S09.drawing';

const T = 'S09';

const concepts: Concept[] = [
  { id: 'c1', title: 'The units of a group as a portfolio', oneLiner: 'Head office acts like a banker: it takes cash from some units and invests it in others.', links: ['c4', 'c5'] },
  { id: 'c2', title: 'Relative market share', oneLiner: 'Own share ÷ share of the largest rival; above 1 the unit leads its market.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'Market growth and the place of a unit', oneLiner: 'Two lines, one for share and one for growth, give four cells.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Star, question mark, cash cow, dog', oneLiner: 'Share brings cash, growth takes it.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'What to do with each unit', oneLiner: 'Build, hold, harvest or divest, so that cash and growth are in balance.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Limits of the matrix', oneLiner: 'Vague markets, forgotten outside money, harmful labels, overlooked ties.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'The GE business screen', oneLiner: 'Nine cells: attractiveness of the industry against strength of the unit.', links: ['c3', 'c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Narmada’s juicers hold 12% of their market. The three largest rivals hold 8%, 6% and 5%. What is the relative market share of the juicers?',
    conventions: ['Relative market share = own market share ÷ market share of the largest rival.'],
    hints: ['Which one rival counts?'],
    working: 'The largest rival holds 8%. 12 ÷ 8 = 1.5.',
    explanation: '1.5: although 12% sounds small, the juicers lead their market.',
    choices: [
      ['0.67', 'Turned the division round.', 'This is 8 ÷ 12. The own share comes first.', 'key'],
      '1.50',
      ['0.63', 'Added up the three rivals.', 'This is 12 ÷ 19. Only the largest single rival counts.'],
      ['2.00', 'Took the second rival.', 'This is 12 ÷ 6. The largest rival holds 8%.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The market for air fryers calms down: growth falls from 22% to 4%. Narmada’s unit keeps its lead. What changes for head office?',
    conventions: ['Growth is high if the market grows by more than 10% a year.'],
    hints: ['Which of the two axes has moved?'],
    working: 'The share stays high. Growth falls below the line, and with it the need for new plants.',
    explanation: 'The star becomes a cash cow: it needs less money and can give cash to others.',
    choices: [
      ['The unit becomes a dog and should be sold', 'Looked at growth alone.', 'A dog also has a low share. This unit still leads its market.', 'key'],
      ['The unit becomes a question mark and needs more', 'Moved the wrong way on both axes.', 'A question mark has a low share in a fast-growing market.'],
      ['Nothing, as a leader always remains a star', 'Forgot the growth axis.', 'A star needs both: the lead and a fast-growing market.'],
      'The unit becomes a cash cow and can give cash',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One purse, many units**',
      'The Narmada group makes kettles, air fryers, water filters and clothes irons. Each unit head asks for money. Whom should head office support? **Portfolio analysis** looks at the units as an investor looks at shares: as a set in which some give cash today and others promise it for tomorrow. Head office acts like a **banker inside the group**.',
      '',
      'It serves three aims: to see how the present mix stands and where to invest, to choose new units that bring growth, and to decide which units to keep and which to give up. The best-known tool is the growth-share matrix of the Boston Consulting Group, in short the **BCG matrix**.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'How to place a unit',
    steps: [
      { title: 'Relative market share', md: '**Own share ÷ share of the largest rival.** Kettles: 30% ÷ 15% = 2.0. Above 1 the unit is the leader. The plain share says little: 12% can be the lead in one market and a poor fifth place in another.' },
      { title: 'Market growth', md: '**Rise in the sales of the whole market ÷ last year’s sales.** If all sellers together sold air fryers for ₹ 500 crore last year and ₹ 610 crore this year, growth is 110 ÷ 500 = 22%. The growth of the unit’s own sales is not asked for.' },
      { title: 'Draw two lines', md: 'Often the share counts as high above 1.0 and growth as high above 10% a year. These lines are a choice. In a question, use the ones that are given.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'diagram', svg: bcgPicture(), alt: BCG_ALT },
  {
    type: 'example',
    title: 'Worked example: the four units of Narmada',
    md: 'High share: relative share above 1. High growth: above 10%. Cash is in ₹ crore a year, after what the unit needs for itself.',
    table: {
      caption: 'The units of Narmada',
      head: ['Unit', 'Own share', 'Largest rival', 'Relative share', 'Growth', 'Cell', 'Cash'],
      rows: [
        ['Kettles', '30%', '15%', '2.00', '3%', 'Cash cow', '+60'],
        ['Air fryers', '24%', '20%', '1.20', '22%', 'Star', '−5'],
        ['Water filters', '6%', '24%', '0.25', '18%', 'Question mark', '−45'],
        ['Clothes irons', '5%', '25%', '0.20', '1%', 'Dog', '−2'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What the example tells head office**',
      '- **Hold** the cash cow: spend enough to keep its lead, and take the rest. The ₹ 60 crore of the kettles pay for the others.',
      '- **Build or hold** the star, so that it still leads when its market calms down. Then it becomes a cash cow.',
      '- **Build** the question mark if it has a fair chance of the lead. Otherwise sell it early. Many of them never get there, so a group nurses several.',
      '- **Divest** the dog, or **harvest** it: take out cash and spend next to nothing. But first check whether another unit depends on it.',
      '',
      'A portfolio is **balanced** if there is enough cash today and something growing for tomorrow. Here 60 − 5 − 45 − 2 = ₹ 8 crore are left over.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why should no one follow the matrix blindly?**',
      '- **What is the market?** Whoever cuts it small enough is a leader. And who says that 10% is “high”?',
      '- **Money can come from outside.** Banks and shareholders can pay for a star as well as a cow can.',
      '- **Names do harm.** Who works hard in a “dog”? A cow that is only milked loses its lead sooner. So the forecast helps to make itself true.',
      '- **Units hang together.** The dog may make a part for the star, or share its lorries.',
      '',
      'Its strength remains: one picture shows what each unit gives and needs, warns of a set of units that all want money, and reminds everyone that stars fade.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The GE business screen: nine cells in place of four**',
      'The screen that carries the name of General Electric asks two wider questions: how **attractive is the industry**, and how **strong is the unit** in it? Each side is judged by several factors, with a weight and a rating for each, and has three steps: high, medium, low.',
      '',
      'Example, with ratings from 1 (poor) to 5 (very good): growth 50% × 4, usual profit 30% × 3 and calm rivalry 20% × 2 give 2.0 + 0.9 + 0.4 = **3.3** for attractiveness.',
      '',
      'Strong units in attractive industries get funds. Weak ones in dull industries are harvested or sold. Those in between need a choice from case to case. The screen shows more than the BCG matrix, but takes more work, and the ratings remain a matter of judgement.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Portfolio analysis', 'Looking at the units of a group as a set of investments, each with its own aim and funds.', 'Kettles pay for water filters.', 'Judging each unit as if it stood alone.'),
  card('c1', 'Aims of portfolio analysis', 'Judge the present mix and where to invest; add units for growth; decide what to keep and what to give up.', 'Buy a battery unit, sell the ribbon unit.', 'Naming only the sale of weak units.'),
  card('c1', 'Benefits of portfolio analysis', 'Looks at each unit singly, uses market figures, raises the question of cash, and shows all on one chart.', 'A chart with eight circles on one page.', 'Taking the chart for a decision.'),
  card('c2', 'Relative market share', 'Own market share ÷ market share of the largest rival.', '30% ÷ 15% = 2.0', 'Dividing by the shares of all rivals together.'),
  card('c2', 'Relative share above 1', 'The unit is the largest seller. Only one seller in a market can be above 1.', '12% against 8% gives 1.5.', 'Taking a small plain share for a weak place.'),
  card('c3', 'Market growth', 'Rise in the sales of all sellers ÷ last year’s sales of all sellers.', '(610 − 500) ÷ 500 = 22%', 'Using the growth of the unit’s own sales.'),
  card('c3', 'The two lines', 'They divide high from low. Often 1.0 for relative share and 10% for growth.', 'Growth of 9% is low if the line is 10%.', 'Using the usual lines when a question gives others.'),
  card('c4', 'Star', 'High share, fast-growing market. Earns much and needs much, so it just about pays for itself.', 'First in electric scooters.', 'Thinking that a star has plenty of cash to give.'),
  card('c4', 'Question mark', 'Low share, fast-growing market. Earns little and needs much. Also called problem child.', 'Sixth in lentil snacks.', 'Believing that each of them becomes a star.'),
  card('c4', 'Cash cow', 'High share, slow market. Earns much and needs little: it feeds the others.', 'First in table salt.', 'Giving it no money at all, so that it loses its lead.'),
  card('c4', 'Dog', 'Low share, slow market. Often a burden on money and time.', 'Fourth in typewriter ribbons.', 'Closing it without a look at its ties to other units.'),
  card('c5', 'Build, hold, harvest, divest', 'Raise the share; keep it; take cash and let it fall; sell or close.', 'Build filters, hold kettles.', 'Mixing up harvest and divest: a harvested unit stays in the group.'),
  card('c5', 'Balanced portfolio', 'Enough cash today and something growing for tomorrow.', 'One cow, one star, two question marks.', 'Wishing for stars only: somebody must pay for them.'),
  card('c6', 'Vague market', 'The cell depends on how the market and the lines are drawn.', 'Leader in “rose soap in two districts”.', 'Taking the cell for a fact of nature.'),
  card('c6', 'Self-fulfilling prophecy', 'A label or forecast that helps to make itself true.', 'Good people leave the “dog”, and it goes under.', 'Thinking that names on a chart do no harm.'),
  card('c6', 'Money from outside', 'Growth can also be paid for with loans and new shares, not only by cows.', 'A bank lends for a star’s new plant.', 'Giving up a good unit because no cow can feed it.'),
  card('c7', 'GE business screen', 'Nine cells: industry attractiveness and business strength, each high, medium or low.', 'Strong unit in an attractive industry: invest.', 'Using growth and share as the only factors.'),
  card('c7', 'Score for one side of the screen', 'Sum of weight × rating. The weights of a side add up to 100%.', '50% × 4 + 30% × 3 + 20% × 2 = 3.3', 'Mixing factors of the industry with factors of the unit.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A unit holds 18% of its market and its largest rival 27%. The market grows by 15% a year. In which cell of the BCG matrix does it stand?',
    conventions: ['Relative market share = own market share ÷ market share of the largest rival.', 'The share is high if the relative market share is above 1. Growth is high if the market grows by more than 10% a year.'],
    hints: ['18 ÷ 27 is above or below 1?'],
    working: '18 ÷ 27 = 0.67: low share. 15% is above 10%: high growth.',
    explanation: 'Question mark: low share in a fast-growing market.',
    choices: [
      ['Star', 'Took 18% for a high share.', 'A rival with 27% is larger, so the relative share is only 0.67.', 'key'],
      ['Cash cow', 'Misread both axes.', 'A cash cow has a high share in a slow market.'],
      'Question mark',
      ['Dog', 'Misread the growth.', 'The market grows by 15%, which is above the line of 10%.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A group’s cash cow leaves ₹ 90 crore a year. Its star needs ₹ 20 crore more than it earns, and each of its three question marks ₹ 35 crore more. The group takes no loans. What is the best plan?',
    hints: ['How much is left after the star? For how many question marks does it last?'],
    working: '90 − 20 = 70. 70 ÷ 35 = 2 question marks.',
    explanation: 'Pay for the star, build the two best question marks, and sell the third.',
    choices: [
      ['Pay for all three question marks and leave the star out', 'Gave up tomorrow’s cow for doubtful units.', 'Three times ₹ 35 crore is ₹ 105 crore, more than there is. And the star would lose its lead.', 'key'],
      'Pay for the star and two question marks, and sell the third',
      ['Give the star and all question marks a quarter each', 'Took equal shares for a plan.', '₹ 22.5 crore is too little for every question mark, so none would get ahead.'],
      ['Leave the ₹ 90 crore with the cow, which has earned it', 'Let each unit keep its cash.', 'The cow does not need the money. The growing units do.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The matrix advises a tea group to close its paper-bag unit, a dog. All tea of the group is sold in these bags. Which weakness of the matrix does this show?',
    hints: ['What does the chart not show about the two units?'],
    working: 'The chart shows each unit singly. That one works for the other cannot be seen.',
    explanation: 'The matrix overlooks ties between units.',
    choices: [
      ['It assumes that all money comes from inside', 'Named a true weakness that is not the point here.', 'The case does not speak of money for growth.', 'key'],
      ['It leaves open how the market is to be drawn', 'Took another weakness of the matrix.', 'Nobody disputes the market for paper bags in this case.'],
      ['It has more cells than managers can follow', 'Took the BCG matrix for a larger chart.', 'It has only four cells.'],
      'It does not show how units depend on one another',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A unit is rated for business strength from 1 to 5: brand 4 (weight 50%), cost level 2 (weight 30%), staff 5 (weight 20%). What is its score?',
    conventions: ['Score = sum of weight × rating.'],
    hints: ['Multiply each rating by its weight, then add.'],
    working: '50% × 4 + 30% × 2 + 20% × 5 = 2.0 + 0.6 + 1.0 = 3.6.',
    explanation: '3.60 on the scale from 1 to 5.',
    choices: [
      ['3.67', 'Left out the weights.', 'This is the plain average: (4 + 2 + 5) ÷ 3.', 'key'],
      ['3.00', 'Left out the staff, or took it for a rating of 2.', 'The staff bring 20% × 5 = 1.0 to the sum.'],
      ['3.90', 'Exchanged the weights of cost level and staff.', 'This is 2.0 + 0.4 + 1.5. The cost level weighs 30% and the staff 20%.'],
      '3.60',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Head office takes the surplus of its salt unit and puts it into a young unit for batteries. Which role does it play in portfolio analysis?',
    hints: ['Who collects money in one place and hands it out in another?'],
    working: 'It collects cash where there is too much and lends it where it can grow.',
    explanation: 'A banker inside the group.',
    choices: [
      'That of a banker inside the group',
      ['That of a buyer who shops for batteries', 'Went by the product.', 'It gives money to the unit. It does not buy its goods.', 'key'],
      ['That of a rival of its own salt unit', 'Took the transfer for a fight.', 'The surplus belongs to the group. The units are not rivals.'],
      ['That of an auditor of both units', 'Took giving funds for checking.', 'An auditor checks the accounts and hands out no money.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'one purse, many units',
  cards: 'share, growth, cells and strategies',
  know: { title: 'Know the units and the two axes', from: ['true-of-portfolio-analysis', 'match-portfolio-words', 'relative-share', 'market-growth', 'which-cell'] },
  easy: [1, 5],
  guided: { title: 'Place a unit and choose a strategy, step by step', from: ['place-the-unit', 'relative-share-from-sales', 'which-strategy', 'which-problem'], hw: [4] },
  first: { title: 'Share, growth and cells', from: ['true-of-share-and-growth', 'relative-share-from-sales', 'place-the-unit', 'true-of-the-cells'] },
  second: { title: 'Strategies, limits and the business screen', from: ['which-strategy', 'which-problem', 'pick-the-axis', 'true-of-the-screen', 'tf-limits'], hw: [3] },
  hard: [2],
});

const glossary = [
  { term: 'Portfolio analysis', definition: 'Study of the units or products of a group as a set of investments.' },
  { term: 'BCG matrix', definition: 'Chart with four cells that places units by relative market share and market growth; also growth-share matrix.' },
  { term: 'Relative market share', definition: 'Own market share divided by the market share of the largest rival.' },
  { term: 'Market growth', definition: 'Rise in the sales of all sellers in per cent of last year’s sales.' },
  { term: 'Star', definition: 'Unit with a high share in a fast-growing market.' },
  { term: 'Question mark', definition: 'Unit with a low share in a fast-growing market; also problem child.' },
  { term: 'Cash cow', definition: 'Unit with a high share in a slow-growing market that gives cash to the group.' },
  { term: 'Dog', definition: 'Unit with a low share in a slow-growing or shrinking market.' },
  { term: 'Harvesting', definition: 'Taking cash out of a unit and spending little on it, even if its share falls.' },
  { term: 'Divestment', definition: 'Sale or closure of a unit.' },
  { term: 'GE business screen', definition: 'Chart with nine cells that places units by industry attractiveness and business strength.' },
  { term: 'Self-fulfilling prophecy', definition: 'A forecast that comes true because people act on it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M9',
    unitTitle: 'Strategic analysis and strategic planning',
    title: 'Portfolio analysis and the BCG matrix',
    summary:
      'The units of a group as a portfolio; relative market share and market growth worked out from figures; star, question mark, cash cow and dog with their cash; building, holding, harvesting and divesting; a balanced portfolio; limits of the matrix; and the GE business screen with weighted scores.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
