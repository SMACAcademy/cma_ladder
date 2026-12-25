/**
 * K05 Quality in a competitive market, and total quality management: the topic pack. Views of quality, the way from
 * inspection to total quality, what better quality must bring against rivals, what a programme needs (six Cs, four Ps),
 * one problem in six steps (PRAISE), and Pareto work by cost. Tools, ISO and the four groups of cost belong to T22.
 */
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K05';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'What buyers mean by quality', oneLiner: 'A drawing, a task, a price, the help or a feeling: each is a yardstick.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'From inspection to total quality', oneLiner: 'First sort out faults, then steer, then plan them away, then involve everybody.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Quality against rivals', oneLiner: 'Better quality must earn its cost: with buyers who stay, who come, or who pay more.', links: ['c1', 'c7'] },
  { id: 'c4', title: 'What a programme needs', oneLiner: 'Six Cs describe the firm, four Ps the work of its teams.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'PRAISE: one problem in six steps', oneLiner: 'Problem, ranking, analysis, innovation, solution, evaluation. Then again.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Few causes, most of the cost', oneLiner: 'Rank faults by their cost in a year, then compare what a cure gains.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'The 80:20 rule elsewhere', oneLiner: 'Articles, buyers, stock and cost drivers: a few of them bring most of the effect.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

export const FAULTS = [
  { name: 'Seams', cases: 400, each: 600 },
  { name: 'Zips', cases: 250, each: 480 },
  { name: 'Colour', cases: 1200, each: 60 },
  { name: 'Buttons', cases: 900, each: 40 },
  { name: 'Hoods', cases: 100, each: 320 },
] as const;
const cost = FAULTS.map((f) => f.cases * f.each);
export const TOTAL = cost.reduce((a, b) => a + b, 0);
export const SHARES = cost.map((c) => (100 * c) / TOTAL);
export const ADDED = SHARES.map((_, i) => SHARES.slice(0, i + 1).reduce((a, b) => a + b, 0));
const inr = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;
const p1 = (x: number) => `${toDecimals(x, 1)}%`;

const mid = (i: number) => 62 + i * 62;
const up = (share: number) => 180 - 1.5 * share;
const picture =
  '<svg viewBox="0 0 360 224" role="img" xmlns="http://www.w3.org/2000/svg"><g stroke="currentColor" fill="currentColor">' +
  SHARES.map((s, i) => `<rect x="${mid(i) - 21}" y="${toDecimals(up(s), 1)}" width="42" height="${toDecimals(1.5 * s, 1)}" fill-opacity="0.18"/>`).join('') +
  `<path d="M30 180H344" stroke-width="1.5"/><polyline points="${ADDED.map((s, i) => `${mid(i)},${toDecimals(up(s), 1)}`).join(' ')}" fill="none" stroke-width="2"/>` +
  ADDED.map((s, i) => `<circle cx="${mid(i)}" cy="${toDecimals(up(s), 1)}" r="3"/>`).join('') +
  '</g><g fill="currentColor" font-size="11" text-anchor="middle">' +
  ADDED.map((s, i) => `<text x="${mid(i) - 10}" y="${toDecimals(up(s) - 10, 1)}">${Math.round(s)}%</text>`).join('') +
  FAULTS.map((f, i) => `<text x="${mid(i)}" y="196">${f.name}</text>`).join('') +
  '<text x="187" y="217">Bars: share of cost. Line: shares added up.</text></g></svg>';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A maker of kettles sells 10,000 a year with a contribution of ₹ 300 each. A steel lid would cost ₹ 20 more for each kettle and ₹ 80,000 a year for a new tool. The sales office expects 1,200 more buyers at the same price. Is the lid worth it?',
    hints: ['The better lid is fitted to all kettles, old sales included.'],
    working: 'Now: 10,000 × 300 = ₹ 30,00,000. With the lid: 11,200 × 280 − 80,000 = ₹ 30,56,000.',
    explanation: 'Yes, profit rises by ₹ 56,000. It would break even with 1,000 more buyers: (2,00,000 + 80,000) ÷ 280.',
    choices: [
      ['Yes, profit rises by ₹ 2,56,000', 'Charged the lid only to the new buyers.', 'All 10,000 old sales get the new lid too.', 'key'],
      'Yes, profit rises by ₹ 56,000',
      ['No, profit falls by ₹ 2,80,000', 'Counted the cost, but no new buyers.', '1,200 more buyers bring ₹ 280 each.'],
      ['Yes, profit rises by ₹ 1,36,000', 'Forgot the new tool.', 'It costs ₹ 80,000 a year.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A team at the raincoat maker of the example has ranked its faults: seams come first. A member says: “Let us buy a stronger thread today.” Which step of PRAISE would be left out?',
    hints: ['What do they not know yet about the seams?'],
    working: 'P: done. R: done. A: why do seams open? Not asked. Thread is one idea out of many (I and S).',
    explanation: 'Analysis. Perhaps the needle is blunt, or the cloth is pulled too hard. Then a stronger thread would cost money and change nothing.',
    choices: [
      ['Problem identification: nobody knows what troubles buyers', 'Went back too far.', 'The open seams are known.', 'key'],
      ['Ranking: nobody knows which of the faults comes first', 'Overlooked what the case says.', 'Seams have been ranked first.'],
      ['Evaluation: nobody has measured whether the thread helps', 'Named a later step.', 'It follows the change. A step before it is missing.'],
      'Analysis: nobody has asked why the seams come open',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Who decides what is good?**',
      'A baker weighs each loaf: 400 grams, just as planned. A buyer turns to the next stall, where the bread is still warm. Both speak of quality, but with another yardstick. Five yardsticks are common:',
      '- **Conformance to specification:** does it match the measure laid down? This is easy to test, but the user may want something else.',
      '- **Fitness for use:** does it do the job that this user has for it?',
      '- **Value for the price paid:** what does one get for the money?',
      '- **Support services:** how good are advice, delivery, repair and bills?',
      '- **Psychological criteria:** atmosphere, a good name, a friendly face.',
      '',
      'Goods are judged by performance, reliability, durability, features, conformance and serviceability (how easily they are repaired). Services cannot be touched. So people look at consistency, timeliness, courtesy, atmosphere, how quickly someone responds, and at things they can see, such as clean rooms.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: which fault first?',
    md: [
      'Vidisha Raincoats has counted the faults that buyers reported in a year. Colour spots are by far the most frequent. Should its team begin there?',
      '',
      `**Cost of a year** = cases × cost of each case. All faults together cost ${inr(TOTAL)}.`,
      `- Seams cost ${p1(SHARES[0] as number)}, zips ${p1(SHARES[1] as number)}. These two of five faults make up **${p1(ADDED[1] as number)}** of the cost.`,
      `- Colour spots are 42.1% of all cases, but only ${p1(SHARES[2] as number)} of the cost.`,
      '',
      'So seams come first. But the chart shows only **where** to look. Before money is spent, the team must know why seams open and what a cure costs. A cure for ₹ 1,50,000 a year that removes half of the seam faults would save ₹ 1,20,000 and lose ₹ 30,000. A cure for zips at ₹ 40,000 that removes 75% would save ₹ 90,000 and gain ₹ 50,000. Then zips would come first.',
    ].join('\n'),
    table: {
      caption: 'Faults of a year, ranked by cost',
      head: ['Fault', 'Cases', 'Each', 'Cost', 'Share', 'Added up'],
      rows: FAULTS.map((f, i) => [f.name, f.cases.toLocaleString('en-IN'), inr(f.each), inr(cost[i] as number), p1(SHARES[i] as number), p1(ADDED[i] as number)]),
    },
  },
  {
    type: 'diagram',
    svg: picture,
    alt: 'A Pareto chart. Five bars fall from left to right: seams 48%, zips 24%, colour 14.4%, buttons 7.2% and hoods 6.4% of the cost. A line adds them up: 48%, 72%, 86%, 94%, 100%.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Four stages, each one wider**',
      '- **Inspection** looks at finished goods and takes out the bad ones. The waste is there already, and people learn that somebody else will check.',
      '- **Quality control** takes samples during the work, keeps records and corrects the machine. It is quicker, but it still reacts. Both stages work in the **detection** mode.',
      '- **Quality assurance** asks for the root of a fault and plans design and process so that it cannot arise. This is **prevention**.',
      '- **Total quality management** takes in each department, each supplier and each person, with the customer as the aim.',
      '',
      '**Six Cs** are needed in the firm: **commitment** of the top, a **culture** in which quality is everybody’s work, **continuous improvement**, **co-operation** of all employees, **customer focus** (users outside, colleagues inside) and **control** by procedures and measures.',
      '',
      '**Four Ps** keep the teams from getting lost in meetings: the right **people**, a clear **process**, a **problem** that can be solved and is worth it, and **preparation** by training. Without them a firm can end in “total quality paralysis”: many charts, no gain.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Eight ideas behind total quality**',
      '- The **customer** decides whether the effort was worth it.',
      '- **All employees** are committed to it.',
      '- Work is seen as a **process**: steps that take something in and pass something on.',
      '- All departments are joined in **one system**.',
      '- Quality is part of the **strategy**, with a plan to reach the aims.',
      '- **Improvement** never ends.',
      '- **Decisions rest on facts** and figures.',
      '- People are **told** what happens and why, above all in times of change.',
      '',
      'The standard ISO 9000, renewed in May 2026, names seven principles that are close to these. As written in 2015, it gives the word quality this meaning, put simply: how far the features that belong to a thing itself meet the requirements.',
      '',
      '**How a firm begins, in eight steps:** name the groups of customers. List what each expects. Ask what they need in order to choose and to use the product. Note where they may see weak points. Compare with other firms. Ask real customers, and correct the lists. Choose what to improve. Carry it out, problem by problem, with the six steps that follow.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'PRAISE: one problem in six steps',
    steps: [
      { title: 'Problem identification', md: 'Where are customers not content, and where are rivals better? Danger: only effects are seen, or the problem is vague. Say what can be counted.' },
      { title: 'Ranking', md: 'What weighs most, and what is easy to measure and solve? Danger: each department votes for itself. Agree on points beforehand.' },
      { title: 'Analysis', md: 'Why? And why that? How much does each cause add? Danger: the quick fix.' },
      { title: 'Innovation', md: 'Collect ideas first and judge them later. Who stands in the way, who can help, whose consent is needed?' },
      { title: 'Solution', md: 'Carry out the best idea, with training and new instructions. Danger: middle managers who were not asked.' },
      { title: 'Evaluation', md: 'Compare with the figures from before the change. What is left is the next problem: back to P.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why spend on quality when a price cut works faster?**',
      'A rival can match a lower price by tomorrow. Better quality rests on designs, habits and suppliers, and takes long to copy. It also works on both sides of the profit: less waste inside, and buyers who stay. To find new buyers usually costs more than to keep old ones.',
      '',
      'Still, quality is no gift. A dearer material is paid for in **each** unit, also in those that would have been sold anyway. The cost accountant asks: how many more units, how many buyers kept, or how many rupees of price does it need? And would these buyers notice the difference at all?',
      '',
      'The same thinking helps elsewhere. A few articles often bring most of the sales: set their prices with care, and use a simple cost rule for the rest. A few buyers bring most of the profit, and some bring a loss. A few items hold most of the money in stock, and a few drivers cause most of the overhead. “80:20” is only a rough pattern. Work out the figures.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Conformance to specification', 'Quality as a match with the measure laid down by the designer.', 'A bolt of 20.05 mm with a limit of 20 ± 0.1 mm.', 'Thinking that it proves content buyers.'),
  card('c1', 'Fitness for use', 'Quality as how well something does the job of this user.', 'A slow tractor that is best on a steep terrace.', 'Judging without asking what the user does with it.'),
  card('c1', 'Value for the price paid', 'Quality as what one gets for one’s money.', 'The same course at half the fee.', 'Taking the dearest for the best.'),
  card('c1', 'Psychological criteria and support services', 'Judgement by feeling and good name; judgement by the help that comes with the goods.', 'A calm clinic; a fitter within two hours.', 'Leaving both out, as they are hard to measure.'),
  card('c1', 'Dimensions of goods', 'Performance, reliability, durability, features, conformance, serviceability.', 'Reliable: works each time. Durable: works for years.', 'Mixing up reliability and durability.'),
  card('c1', 'Dimensions of services', 'What can be seen, consistency, responsiveness, courtesy, timeliness, atmosphere.', 'Breakfast in 28 minutes one day and 9 the next lacks consistency.', 'Judging a service like a bolt.'),
  card('c2', 'Inspection', 'Finished goods are checked and bad ones taken out.', 'Cracked buckets thrown on a heap at the gate.', 'Expecting it to lower the number of faults.'),
  card('c2', 'Quality control and quality assurance', 'Control samples and corrects the running work. Assurance plans design and process so that faults do not arise.', 'Weighing five biscuits each half hour; proving a new line before the start.', 'Using the two words for the same thing.'),
  card('c2', 'Detection and prevention', 'Detection finds faults after they are made. Prevention removes their causes.', 'A sorting machine; a better mould.', 'Calling a stricter test “prevention”.'),
  card('c3', 'More units that better quality must bring', '(Units sold now × extra cost of each + extra fixed cost) ÷ new contribution.', '(10,000 × 20 + 80,000) ÷ 280 = 1,000.', 'Charging the extra cost only to new units.'),
  card('c3', 'Why a lead in quality lasts', 'It rests on designs, habits and suppliers, which rivals copy slowly. A price cut is matched at once.', 'A trained team; a design with fewer parts.', 'Believing that it lasts for ever.'),
  card('c4', 'The six Cs', 'Commitment, culture, continuous improvement, co-operation, customer focus, control.', 'A top that orders faulty goods to be shipped lacks commitment.', 'Handing quality to one officer.'),
  card('c4', 'The four Ps', 'People, process, problem, preparation: they keep teams from paralysis.', 'Willing members, a set order of steps, a solvable task, training.', 'Counting teams instead of results.'),
  card('c4', 'Steps towards total quality', 'Find customer groups, their expectations and needs; list weak points; compare with others; ask real customers; choose and carry out improvements.', 'A survey corrects the list that the firm made by itself.', 'Acting on one’s own list without asking anybody.'),
  card('c4', 'Eight ideas behind total quality', 'Customer focus, commitment of all, process view, one system, strategy, steady improvement, decisions from facts, communication.', 'A complaint, a count and a plan, told to all shifts.', 'Leaving out communication.'),
  card('c1', 'Quality in the sense of ISO 9000 (2015)', 'How far the features that belong to a thing itself meet the requirements.', 'The hold of a rope belongs to it. Its price is only given to it.', 'Taking the price for a feature of quality.'),
  card('c5', 'PRAISE', 'Problem identification, ranking, analysis, innovation, solution, evaluation.', 'Late bills: find, rank, ask why, collect ideas, change, count again.', 'Jumping from P to S.'),
  card('c5', 'How to start a programme', 'From small to big, with a problem that can be solved, and with thanks for those who took part.', 'Torn bags from 4% to 1% within some months.', 'Starting with the hardest problem of the firm.'),
  card('c6', 'Pareto ranking by cost', 'Cases × cost of each case, largest first, shares added up.', 'Seams and zips: 72% of the cost.', 'Ranking by the number of cases.'),
  card('c6', 'Net gain of a cure', 'Cost of the fault × share removed − cost of the cure.', '1,20,000 × 75% − 40,000 = ₹ 50,000.', 'Starting with the largest fault whatever its cure costs.'),
  card('c7', 'The 80:20 rule in pricing and stock', 'Careful prices for the few large sellers; close checks for the few items with the most value.', '400 articles, 80 with careful prices.', 'Taking 80 and 20 for exact figures.'),
  card('c7', 'Profit by customer', 'Contribution less what orders, visits and deliveries of this customer cost.', 'Many small orders can eat up a contribution.', 'Ranking customers by sales alone.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A cook buys a clock that tells the time aloud. It is 8 seconds slow a day, and the box says “up to 10 seconds”. In the noisy kitchen nobody can hear the voice, and the clock is sent back. By which view is the clock good, and by which is it not?',
    hints: ['One view looks at the box, the other at the kitchen.'],
    working: '8 seconds is within the limit of 10: it conforms. For this kitchen it is not fit.',
    explanation: 'It conforms to its specification, but is not fit for this use. A limit on the loudness was never set, as nobody had asked the users.',
    choices: [
      ['Good by fitness for use, not by conformance', 'Turned the two views round.', '8 seconds lies within the limit, and the voice is too low for the user.', 'key'],
      'Good by conformance, not by fitness for use',
      ['Good by both views, as 8 is less than 10', 'Looked at the box only.', 'In the kitchen nobody can hear it.'],
      ['Bad by both views, as it was sent back', 'Judged by the return alone.', 'It keeps the limit that was laid down.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A maker of pickles finds that 3% of its lids leak. It has four proposals. Which one belongs to quality assurance?',
    hints: ['Which one acts on the cause, before a jar is filled?'],
    working: 'Turning jars over, sampling and refunds all come after the leak. A new shape of the rim removes its cause.',
    explanation: 'The new rim. The other proposals find leaks or make up for them.',
    choices: [
      ['Turn over each full jar for a minute and take out those that leak', 'Chose a check at the end.', 'This is inspection. The leaking jars are filled already.', 'key'],
      ['Take ten jars each hour and tighten the machine if one of them leaks', 'Chose a correction during the work.', 'This is quality control.'],
      'Find out why lids leak and change the shape of the rim for all new jars',
      ['Send two new jars to each buyer who writes about a lid that leaks', 'Chose what helps after the sale.', 'This repairs the harm. It prevents nothing.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The head of a cement works writes to all: “From today, quality is the task of Ms Nair.” Ms Nair is given a desk, but no money, and is not asked to the meetings of the board. Which two of the six Cs are hurt most?',
    hints: ['Who stands behind the programme, and whose task is quality said to be?'],
    working: 'No money, no seat, no time from the top: commitment. “The task of one person”: the opposite of a culture in which quality is everybody’s work.',
    explanation: 'Commitment and culture. The top has passed the matter on, and everybody else may now lean back.',
    choices: [
      ['Control and customer focus', 'Named Cs of which the case says nothing.', 'Neither measures nor customers are mentioned.', 'key'],
      ['Continuous improvement and control', 'Thought of later stages.', 'The programme has not even begun.'],
      'Commitment and culture',
      ['Customer focus and co-operation', 'Took any two of the six.', 'The case is about the top, and about whose task quality is.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Three faults of a maker of fans cost ₹ 5,00,000 (noise), ₹ 3,00,000 (loose blades) and ₹ 2,00,000 (dents) a year. A cure of noise for ₹ 2,40,000 a year removes 60%. A cure of dents for ₹ 60,000 a year removes 80%. Loose blades have hurt two people. Their cure for ₹ 2,80,000 a year removes nearly all cases, but saves only ₹ 2,90,000. One cure can be started now. Which one?',
    hints: ['The net gains are ₹ 60,000, ₹ 10,000 and ₹ 1,00,000. Is this the whole story?'],
    working: 'Noise: 3,00,000 − 2,40,000 = 60,000. Blades: 2,90,000 − 2,80,000 = 10,000. Dents: 1,60,000 − 60,000 = 1,00,000.',
    explanation: 'Loose blades. The ranking by net gain holds between noise and dents. Where people get hurt, safety comes first, and here it does not even cost anything net.',
    choices: [
      ['Dents, as their cure has the largest net gain', 'Used the money rule where people are hurt.', 'It gains ₹ 90,000 more, but a dent hurts nobody.', 'key'],
      ['Noise, as this fault has the largest yearly cost', 'Went by the ranking of cost.', 'Its cure gains only ₹ 60,000, and nobody is hurt by noise.'],
      'Loose blades, as people have been hurt by them',
      ['None, as each cure costs more than ₹ 50,000', 'Looked at the cost of the cures alone.', 'All three save more than they cost.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A dealer earns 25% of sales as contribution. Buyer X buys for ₹ 40,00,000 in 900 orders, buyer Y for ₹ 16,00,000 in 60 orders. An order costs ₹ 800 to handle. X offers to order once a week, 52 orders a year, for a discount of 2% on all its sales. What does the dealer gain if it agrees?',
    hints: ['Orders saved, less discount given. Y does not change.'],
    working: '(900 − 52) × 800 = ₹ 6,78,400. Discount: 2% × 40,00,000 = ₹ 80,000. Gain ₹ 5,98,400.',
    explanation: '₹ 5,98,400. X brought ₹ 10,00,000 − 7,20,000 = ₹ 2,80,000, less than Y with ₹ 3,52,000. After the change it brings ₹ 8,78,400.',
    choices: [
      ['₹ 6,78,400', 'Forgot the discount.', '2% of ₹ 40,00,000 is given away.', 'key'],
      '₹ 5,98,400',
      ['₹ 8,78,400', 'Took the new profit from X for the gain.', 'X has brought ₹ 2,80,000 before.'],
      ['₹ 6,58,400', 'Took the discount from the contribution.', 'It is given on sales, and not on 25% of them.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: who decides what is good'),
  cardsLevel(T, 2, 'Cards: views, stages, Cs, Ps and PRAISE'),
  questionLevel(T, 3, 'recognition', 'Name the view, the stage, the step', 10, 0.8, { templateIds: ['K05.which-view-of-quality', 'K05.stage-of-quality-work', 'K05.step-of-praise', 'K05.match-the-dimensions'] }),
  questionLevel(T, 4, 'practice', 'Words of a programme', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Rank by cost', 8, 0.7, { templateIds: ['K05.cost-share-of-the-vital-two', 'K05.fewest-faults-that-cover-the-cost', 'K05.extra-units-that-pay-for-quality', 'K05.match-trouble-and-remedy'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What is missing here?', 10, 0.7, { templateIds: ['K05.which-c-is-missing', 'K05.tf-from-inspection-to-total-quality', 'K05.match-trouble-and-remedy', 'K05.true-of-the-80-20-rule'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Figures behind quality', 10, 0.7, { templateIds: ['K05.extra-units-that-pay-for-quality', 'K05.cost-share-of-the-vital-two', 'K05.fewest-faults-that-cover-the-cost', 'K05.true-of-the-80-20-rule'] }),
  questionLevel(T, 8, 'complex', 'Cases: rivals, cures and teams', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Specification', definition: 'A written measure for goods or a service, often with limits.' },
  { term: 'Reliability', definition: 'Working as expected each time it is used.' },
  { term: 'Durability', definition: 'How long something can be used before it is worn out.' },
  { term: 'Serviceability', definition: 'How quickly and easily something can be repaired.' },
  { term: 'Quality assurance', definition: 'Planned work on design and process that gives confidence that requirements will be met.' },
  { term: 'Multi-voting', definition: 'A group shortens a long list by voting in several rounds.' },
  { term: 'Benchmarking', definition: 'Comparing one’s own way of doing something with that of somebody who does it better.' },
  { term: 'Total quality paralysis', definition: 'Many teams, meetings and charts, but nothing that customers notice.' },
  { term: 'Pareto analysis', definition: 'Ranking causes by their effect, so that work starts with the few that matter most. Also called the 80:20 rule.' },
  { term: 'Internal customer', definition: 'A colleague or department that receives one’s work.' },
  { term: 'Innovation (in PRAISE)', definition: 'The step in which a team collects possible answers and prepares them for use.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M2',
    unitTitle: 'Quality cost management',
    title: 'Quality in a competitive market, and total quality management',
    theory: true,
    summary: 'Five views of quality and its dimensions for goods and services; the way from inspection to total quality; what better quality must bring against rivals; the six Cs and four Ps of a programme; PRAISE, its difficulties and remedies; Pareto work by cost and by gain; the 80:20 rule for prices, buyers and stock.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
