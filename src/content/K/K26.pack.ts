/**
 * K26 Benchmarking: the topic pack. Kinds of benchmarking, a measure and a partner, the five stages, a gap taken apart into its causes,
 * a target that follows a moving partner, and what makes a study fail.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K26';

const concepts: Concept[] = [
  { id: 'c1', title: 'Learning from the best', oneLiner: 'Measure your work against the best you can find, and ask how they do it.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Kinds of benchmarking', oneLiner: 'Inside the firm, with a rival, with another trade, or with a product taken apart.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'A good measure', oneLiner: 'It follows the work, counts errors too, and cannot be made to look good.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'The five stages', oneLiner: 'Plan, collect, analyse, carry out, watch. Then begin again.', links: ['c1', 'c7'] },
  { id: 'c5', title: 'The gap and its causes', oneLiner: 'Only the part that comes from the way of working can be learned.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Closing the gap', oneLiner: 'A target, its cost, and a partner who does not stand still.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Conditions, troubles and law', oneLiner: 'Support, open rules and trust. Rivals never exchange prices to come.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Claims desk of Meghna Insurance and its partner: minutes for a small and a large claim, share of large ones, cost of a minute. */
export const DESK = { claims: 12_000, small: 20, large: 50, share: 40, minute: 8 } as const;
export const PARTNER = { small: 14, large: 40, share: 20, minute: 6 } as const;
const mean = (d: { small: number; large: number }, share: number) => (d.small * (100 - share) + d.large * share) / 100;
export const OWN = mean(DESK, DESK.share);
export const THEIRS = mean(PARTNER, PARTNER.share);
export const LIKE = mean(PARTNER, DESK.share);
/** The gap of a claim in three parts. */
export const PARTS = { mix: (LIKE - THEIRS) * PARTNER.minute, pay: LIKE * (DESK.minute - PARTNER.minute), way: (OWN - LIKE) * DESK.minute };
export const GAP = OWN * DESK.minute - THEIRS * PARTNER.minute;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the worked example, suppose that Meghna Insurance got only 20% large claims, as its partner does. Both work as before. What would happen to its cost of a claim?',
    hints: ['Work out the average time again: 80% small ones and 20% large ones.'],
    working: '80% × 20 + 20% × 50 = 26 minutes. 26 × ₹ 8 = ₹ 208, against ₹ 256 today.',
    explanation: 'It would fall from ₹ 256 to ₹ 208, although nobody works better. So a lower average cost proves nothing until the mix of cases is known.',
    choices: [
      ['It would stay at ₹ 256, as the work is done as before', 'Forgot that large claims take longer.', 'Fewer large ones mean less time on average.', 'key'],
      'It would fall to ₹ 208, although nobody works better',
      ['It would fall to ₹ 115.20, the cost of the partner', 'Took the same mix for the same work.', 'Minutes and pay still differ.'],
      ['It would fall by a half, as the share is halved', 'Halved the cost with the share.', 'Small claims take time as well.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The partner of Meghna Insurance will soon use a new program that cuts its minutes by a tenth each year. What does this mean for a target that is to be reached in three years?',
    hints: ['Where will the partner be when the firm arrives?'],
    working: 'In three years the partner needs 0.9 × 0.9 × 0.9 = 72.9% of its minutes of today.',
    explanation: 'The target has to be set where the partner will be then. A target from today’s figure is out of date when it is reached.',
    choices: [
      'It should be set at what the partner will need in three years',
      ['It should be set at today’s figure, as only this one is certain', 'Aimed at where the partner stands now.', 'The partner will have moved on by then.', 'key'],
      ['It should be given up, as the partner cannot be caught', 'Gave up too soon.', 'The firm can improve faster, as it can learn what the partner had to find out.'],
      ['It should be set at the average of the trade', 'Changed the yardstick to make it easy.', 'An average shows what is usual and not what is possible.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

// ---------------------------------------------------------------- drawing: the bridge from the firm's cost to that of its partner

/** Bars from the cost of the firm down to that of the partner. 360 wide; ₹ 1 is 0.55 high. */
export const BRIDGE = [
  { name: 'Firm', from: 0, to: OWN * DESK.minute },
  { name: 'Way of work', from: OWN * DESK.minute - PARTS.way, to: OWN * DESK.minute },
  { name: 'Pay', from: OWN * DESK.minute - PARTS.way - PARTS.pay, to: OWN * DESK.minute - PARTS.way },
  { name: 'Mix', from: THEIRS * PARTNER.minute, to: THEIRS * PARTNER.minute + PARTS.mix },
  { name: 'Partner', from: 0, to: THEIRS * PARTNER.minute },
] as const;
const y = (v: number) => Math.round((190 - v * 0.6) * 10) / 10;
const x = (i: number) => 16 + i * 68;
const bridge =
  '<svg viewBox="0 0 360 220" role="img" xmlns="http://www.w3.org/2000/svg"><g stroke="currentColor" fill="none"><path d="M8 190H352"/></g><g fill="currentColor">' +
  BRIDGE.map((b, i) => `<rect x="${x(i)}" y="${y(b.to)}" width="56" height="${Math.round((b.to - b.from) * 6) / 10}" fill-opacity="${i === 1 ? 0.75 : 0.3}"/>`).join('') +
  '</g><g font-family="sans-serif" font-size="12" fill="currentColor" text-anchor="middle">' +
  BRIDGE.map((b, i) => `<text x="${x(i) + 28}" y="${y(b.to) - 8}">${r(b.to - b.from, { paise: !Number.isInteger(b.to - b.from) })}</text><text x="${x(i) + 28}" y="208">${b.name}</text>`).join('') +
  '</g></svg>';

const paise = (v: number) => r(v, { paise: !Number.isInteger(v) });

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A question from outside**',
      'A budget asks: did we do what we planned? Benchmarking asks something harder: does somebody do it much better, and **how**?',
      '',
      '**Benchmarking** means measuring products, services or processes again and again against the best that can be found, and learning from it. The figure shows the **gap**. The **practice** behind it is what the firm wants to learn.',
      '',
      'Uniform costing and inter-firm comparison set many like firms side by side. Benchmarking looks for one that is best at **one** thing. It may be a branch of your own, or work in quite another trade.',
      '',
      '**One word, two meanings.** In the topic Value chain analysis and value engineering, **strategic** benchmarking compared ways of competing, beside **performance** (results) and **process** (how the work is done). In the list below it means looking for the best in class, in any trade. In a question, go by the description and not by the word alone.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Where to look',
      head: ['Kind', 'Yardstick', 'Good for', 'Weak point'],
      rows: [
        ['Internal', 'Best department or branch', 'Quick and cheap start', 'The whole firm may be behind'],
        ['Competitive', 'Direct rival', 'Place in the market', 'Rivals show little'],
        ['Product (reverse engineering)', 'Rival’s product, taken apart', 'Design and parts', 'Shows the thing, not the work'],
        ['Process', 'Anyone who does this process well', 'Learning a way of working', 'Must be fitted to the firm'],
        ['Strategic (best in class)', 'The leader at it, in any trade', 'Large steps', 'Harder to compare'],
        ['Global', 'The leader in the world', 'Firms that lead at home', 'Laws and customers differ'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The five stages of a study',
    steps: [
      { title: 'Plan', md: 'Choose a process that hurts. Draw its steps and measure them: this is the **baseline**. Name a team that knows the work. Fix a few **measures** and the kind of partner.' },
      { title: 'Collect data', md: 'Agree on a **protocol**: what is asked, what is shown in return, who may see it. Send the questions first. Then visit and watch the work.' },
      { title: 'Analyse', md: 'Put the figures on one footing. Find the gap: **negative** if you do worse, **positive** if better, zero if level. Then look for its causes.' },
      { title: 'Carry out', md: 'Decide what can be done here. Fit the practice to your firm, try it out, train people, and find the money for it.' },
      { title: 'Watch', md: 'Measure again, write down the lessons, and renew the benchmark. The partner improves too.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: one gap, three causes',
    md: [
      `The claims desk of Meghna Insurance spends ${paise(OWN * DESK.minute)} on a claim, its partner ${paise(THEIRS * PARTNER.minute)}. The gap is ${paise(GAP)}. Can all of it be learned?`,
      '',
      `1. **Mix of cases.** Meghna gets more large claims. With this mix the partner would need 60% × 14 + 40% × 40 = ${LIKE} minutes and not ${THEIRS}. That is ${paise(LIKE - THEIRS).replace('₹ ', '')} minutes × ₹ 6 = **${paise(PARTS.mix)}**.`,
      `2. **Pay.** A minute costs ₹ 2 more in the city: ${LIKE} × ₹ 2 = **${paise(PARTS.pay)}**.`,
      `3. **Way of working.** For the same claims Meghna needs ${OWN} − ${LIKE} = ${paise(OWN - LIKE).replace('₹ ', '')} minutes more: × ₹ 8 = **${paise(PARTS.way)}**.`,
      '',
      `Only the last part can be learned. It is worth 12,000 × ${paise(PARTS.way)} = **${r(12_000 * PARTS.way)}** a year, and not 12,000 × ${paise(GAP)}.`,
      '',
      'The order of the steps is a choice: first mix, then pay, then the way of working. Another order moves some rupees between the parts. So say which one you take.',
    ].join('\n'),
    table: {
      head: ['Particulars', 'Meghna', 'Partner'],
      rows: [
        ['Minutes for a small claim', '20', '14'],
        ['Minutes for a large claim', '50', '40'],
        ['Share of large claims', '40%', '20%'],
        ['Average minutes', String(OWN), String(THEIRS)],
        ['Cost of a minute', '₹ 8', '₹ 6'],
        ['Cost of a claim', paise(OWN * DESK.minute), paise(THEIRS * PARTNER.minute)],
      ],
    },
  },
  {
    type: 'diagram',
    svg: bridge,
    alt: `Bars from the cost of a claim in the firm, ${paise(OWN * DESK.minute)}, down to that of the partner, ${paise(THEIRS * PARTNER.minute)}. The way of work explains ${paise(PARTS.way)}, pay ${paise(PARTS.pay)} and the mix of cases ${paise(PARTS.mix)}.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A good measure**',
      '- It **follows the work**: cost of an order line, and not cost as a share of sales.',
      '- It counts the **whole result**. A quick desk that makes many errors is not cheap.',
      '- It is hard to **trick**. “Machine running again” invites a bad start. “First good piece” does not.',
      '- There are **few** of them, for cost, time and quality.',
      '',
      '**What may rivals exchange?**',
      'Never the prices, customers or plans for the time to come. As it stands in December 2026, the Competition Act, 2002 is against agreements between rivals that fix prices, limit output or share out markets. An exchange of plans can lead to such an agreement, or be taken as a sign of one. It is safer to learn from a firm that is no rival. A neutral body may collect past figures and send out averages from which no firm can be known. This lowers the risk, but the name “benchmarking” makes nothing lawful. What a partner shows stays secret.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do so many studies change nothing?**',
      '- **Paper goals:** people reach the number and forget the reason for it.',
      '- **Copy and paste:** a practice is taken over without its conditions. A partner may be quick because its clerks may decide. The form alone does not help.',
      '- **No support:** managers want results without giving time or money.',
      '- **Resistance:** staff hear of it too late, and fear for their jobs.',
      '- **The wrong object:** months go into a process that hardly costs anything.',
      '',
      '**Is a gap of zero good news?**',
      'It only says that two firms are equally good, or equally bad. Then look for a better yardstick, perhaps in another trade.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Benchmarking', 'Measuring one’s own work again and again against the best that can be found, and learning how it is done.', 'How does the best desk settle a claim in 14 minutes?', 'Stopping at the figure.'),
  card('c1', 'Benchmark and best practice', 'The **benchmark** is the level that was reached. The **best practice** is the way that leads there.', '14 minutes, and one clerk who decides alone.', 'Copying the number and not the way.'),
  card('c1', 'Benchmarking and inter-firm comparison', 'Inter-firm comparison sets many like firms side by side in many figures. Benchmarking follows one process to the one who does it best.', 'Return on capital of 30 mills. How one hotel writes its bills.', 'Looking only at firms of the same trade.'),
  card('c2', 'Internal benchmarking', 'Compares branches, works or departments of one firm. Quick, cheap and open.', 'Nine dairies of one group.', 'Forgetting that the whole firm may be behind.'),
  card('c2', 'Competitive benchmarking', 'Compares products, results or processes with direct rivals. Shows the place in the market.', 'Test orders at a rival.', 'Asking a rival for its costs or its prices to come.'),
  card('c2', 'Product benchmarking (reverse engineering)', 'A rival’s product is bought, taken apart and compared part by part.', 'A fan with 14 parts fewer.', 'Expecting it to show how the rival works.'),
  card('c2', 'Best-in-class benchmarking', 'Learns a process from the firm that is known for it, in whatever trade. Also called functional or generic benchmarking. Exam lists name it strategic or, across the world, global benchmarking.', 'A hospital learns checks from an airline.', 'Refusing a partner because it sells something else.'),
  card('c3', 'A good measure for benchmarking', 'It follows the work, counts errors too, is free of size and mix, and is hard to trick.', 'Cost of a right order line.', 'Cost as a percentage of sales: it moves with prices.'),
  card('c3', 'A good partner', 'Clearly better at this one process, like enough to compare, willing, and no rival if inner figures are shown.', 'A maker of bags for a maker of tents.', 'Choosing the most famous firm.'),
  card('c4', 'The five stages of benchmarking', '**Planning, collecting data, analysis, implementation, monitoring.**', 'Then the benchmark is measured again.', 'Starting with the visit.'),
  card('c4', 'Baseline', 'The firm’s own process, drawn and measured before anything is changed.', '32 minutes a claim in March.', 'Having nothing to compare with after the change.'),
  card('c4', 'Benchmarking protocol', 'What partners agree on: questions, visits, what is shown in return, who sees it.', 'Results only for the two teams.', 'Asking for what one would not show.'),
  card('c5', 'Negative, zero and positive gap', 'Negative: worse than the yardstick. Zero: level. Positive: better. For costs and times, lower is better.', '32 minutes against 19.2: a negative gap.', 'Reading the sign from the difference of the figures.'),
  card('c5', 'Causes of a gap', 'Rules of costing, mix of cases, size, pay and prices, and the way of working with its errors. Only the last can be learned.', '₹ 140.80 in all, ₹ 60.80 of it from the way of working.', 'Promising to close the whole gap.'),
  card('c5', 'Averages and the mix', 'Measure the partner with your own mix of cases before you compare averages.', '24.4 minutes and not 19.2.', 'Praising a desk that gets the easy cases.'),
  card('c6', 'Years to catch up', 'Gap ÷ (own yearly improvement − that of the partner).', '24 minutes ÷ (4 − 1) = 8 years.', 'Letting the partner stand still.'),
  card('c6', 'Least part of the gap to be closed', '(First cost ÷ years allowed + yearly cost) ÷ yearly worth of the whole gap.', '(1,60,000 ÷ 2 + 75,000) ÷ 5,00,000 = 31%.', 'Spreading the yearly cost as well.'),
  card('c7', 'Five troubles of benchmarking', 'Paper goals, copy and paste, no support from the top, resistance of the staff, the wrong object.', 'Three weeks spent on pens.', 'Blaming the method for all of them.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A works kept all its budgets last year. A visitor from another trade finds that its people walk nine kilometres a day for parts. What does this show?',
    hints: ['With what does a budget compare?'],
    working: 'The budget was built on the old way of working, walks included.',
    explanation: 'A budget compares the firm with its own plan. If the plan contains the waste, a kept budget cannot show it. A look from outside can.',
    choices: [
      ['The budgets were not really kept', 'Doubted a fact of the case.', 'They were kept. That is just the point.', 'key'],
      ['The visitor cannot judge, as the trade is another one', 'Thought that only the same trade can teach.', 'Walking for parts is waste in every trade.'],
      'A budget does not show waste that is planned into it',
      ['Long walks do no harm, as the budgets were kept', 'Took a kept budget for good work.', 'The walks cost time each day.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Two post rooms are compared by “letters sorted in an hour”. The better one gets a prize. After three months both have become 30% faster, and complaints about letters in the wrong department have doubled. What is the best step?',
    hints: ['What do people do if only one thing is praised?'],
    working: 'Speed is measured and rewarded. Errors are neither.',
    explanation: 'Measure letters that arrive in the right place, for each hour of work, corrections included. A measure has to catch the whole result.',
    choices: [
      'Count only letters that reach the right place, for each hour of work',
      ['Raise the prize, as the measure works so well', 'Rewarded the paper goal.', 'Speed rose at the cost of the result.', 'key'],
      ['Compare no more, as measures only do harm', 'Threw away the comparison with the wrong measure.', 'A better measure would show what helps.'],
      ['Count the complaints only', 'Went from one end to the other.', 'Then the slowest room would win.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Clinic A needs 24 minutes for a patient, Clinic B 21. A treats 50% children, B 10%. A child takes 30 minutes in A and 34 in B. An adult takes 18 minutes in A. How long does an adult take in B, and which clinic can teach the other?',
    conventions: ['The averages are weighted by the number of patients.'],
    hints: ['21 = 10% × 34 + 90% × the time for an adult.'],
    working: 'B: (21 − 3.4) ÷ 0.9 = 19.56 minutes for an adult. A: 30 for a child and 18 for an adult. A is quicker with both.',
    explanation: 'About 19.6 minutes. Clinic A is quicker with children and with adults. Its average is higher only because it treats more children. So B can learn from A.',
    choices: [
      ['19.6 minutes; A can learn from B', 'Went by the averages.', 'A is quicker with children and with adults.', 'key'],
      ['8 minutes; A can learn from B', 'Took the plain average of both kinds.', 'In B only one patient in ten is a child.'],
      ['17.6 minutes; each can teach the other', 'Forgot to divide by the share of adults.', '17.6 is what adults add to the average, and not the time for one.'],
      '19.6 minutes; B can learn from A',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm spends ₹ 240 on a repair, its partner ₹ 160. A third of the gap comes from cheaper rent. The team thinks that three quarters of the rest can be closed. Which target follows for next year, if the partner does not change?',
    hints: ['Take the rent out first.'],
    working: 'Gap ₹ 80. Rent: ₹ 26.67. Rest: ₹ 53.33. Three quarters: ₹ 40. Target: 240 − 40 = ₹ 200.',
    explanation: '₹ 200. The partner’s ₹ 160 is a yardstick. The target takes in what the firm can really change.',
    choices: [
      ['₹ 160', 'Took the yardstick for the target.', 'Rent and other causes remain.', 'key'],
      '₹ 200',
      ['₹ 180', 'Took three quarters of the whole gap.', 'The part from rent has to go out first.'],
      ['₹ 220', 'Took three quarters of the rent.', 'Rent is the part that the firm cannot change.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Eight makers of cement want to “benchmark”. They plan to meet each quarter and to tell each other their costs of the past, their free capacity, and the prices for the next quarter. What do you say?',
    hints: ['Which of these figures is about the time to come?'],
    working: 'Rivals, meeting regularly, with prices to come: this leads to an agreement.',
    explanation: 'Prices and capacity for the time to come must not pass between rivals. It is safer if a neutral body collects past costs and sends out averages from which no single firm can be known.',
    choices: [
      ['It is allowed if minutes are kept of each meeting', 'Took a record for a permission.', 'Minutes would only prove the exchange.', 'key'],
      ['It is allowed if all eight gain by it', 'Looked at the firms only.', 'The law protects buyers and other firms.'],
      ['Only the free capacity must be left out', 'Stopped too early.', 'The prices of the next quarter are the worst part of the plan.'],
      'Past costs through a neutral body, but no prices and no capacity',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A team comes back from a partner with 40 photographs and many ideas. Asked how long its own firm needs for the same work, nobody knows. Which stage was done badly?',
    hints: ['When does a firm measure its own work?'],
    working: 'The baseline belongs to the planning.',
    explanation: 'Planning. A firm maps and measures its own process before it asks others. Without a baseline there is no gap, and later no proof of a gain.',
    choices: [
      ['Collecting data, as photographs are no data', 'Blamed the visit.', 'The visit may have been good. The firm’s own figures were missing before it.', 'key'],
      'Planning, as the firm’s own process was not measured first',
      ['Monitoring, as it measures the firm’s work', 'Went to the end of the study.', 'It measures again after a change. The first measure comes much earlier.'],
      ['Implementation, as the ideas are not yet in use', 'Looked at what comes later.', 'Nothing can be brought in before the gap is known.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one gap, three causes'),
  cardsLevel(T, 2, 'Cards: kinds, stages, gaps and troubles'),
  questionLevel(T, 3, 'recognition', 'Know the kinds and the stages', 10, 0.8, {
    templateIds: ['K26.kind-of-benchmarking', 'K26.stage-of-the-process', 'K26.match-the-term', 'K26.true-of-benchmarking'],
    handwrittenIds: hwIds(T, 1, 6),
  }),
  questionLevel(T, 4, 'practice', 'Read a gap', 10, 0.7, {
    templateIds: ['K26.gap-with-its-sign', 'K26.what-the-gap-is-worth', 'K26.tf-stages-of-a-study'],
  }),
  questionLevel(T, 5, 'guided', 'Measure and yardstick', 8, 0.7, {
    templateIds: ['K26.cost-with-its-errors', 'K26.which-depot-is-the-yardstick', 'K26.which-measure-to-compare', 'K26.where-to-look-for-a-partner'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Causes, and years to catch up', 10, 0.7, {
    templateIds: ['K26.gap-that-comes-from-time', 'K26.years-until-the-partner-is-reached', 'K26.which-measure-to-compare'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'People, partners and rules', 10, 0.7, {
    templateIds: ['K26.what-went-wrong', 'K26.true-of-partners-and-people', 'K26.where-to-look-for-a-partner', 'K26.what-follows-from-the-gap'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Benchmarking', definition: 'Measuring products, services or processes against the best that can be found, and learning from it, again and again.' },
  { term: 'Benchmark', definition: 'The best level of performance that is used as a yardstick.' },
  { term: 'Best practice', definition: 'The way of working that leads to the best result.' },
  { term: 'Benchmarking partner', definition: 'The firm, branch or department from which one learns.' },
  { term: 'Performance gap', definition: 'The distance to the yardstick: negative if the firm does worse, positive if it does better.' },
  { term: 'Baseline', definition: 'The firm’s own performance, measured before a change.' },
  { term: 'Best in class', definition: 'The leader in one process, in whatever trade.' },
  { term: 'Functional benchmarking', definition: 'Comparing one function or process with firms of other trades. Also called generic benchmarking.' },
  { term: 'Strategic benchmarking', definition: 'In some lists: comparison with the best in class, in whatever trade. In others: comparing ways of competing and long-term plans.' },
  { term: 'Reverse engineering', definition: 'Taking a finished product apart to learn how it is made.' },
  { term: 'Benchmarking protocol', definition: 'The rules on which partners agree before they show each other anything.' },
  { term: 'Paper goal', definition: 'A figure that is pursued for its own sake, while the work behind it does not improve.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M4',
    unitTitle: 'Activity based management and just in time (JIT)',
    title: 'Benchmarking',
    summary:
      'Learning from the best: kinds of benchmarking, a measure that cannot be tricked and a partner that fits, the five stages of a study, a gap taken apart into mix, pay and way of working, a target for a partner who moves on, the part of the gap that pays for the study, and the troubles, the trust and the law behind it.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
