/**
 * T22 Total quality management and ISO standards: the topic pack. The idea of total quality, customers inside and outside,
 * small steps and the circle of improvement, people and suppliers, the tools, the costs of quality, the ISO 9000 family
 * with its seven principles, certificates and audits, and ISO 14001. The standards as they stand in December 2026.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { paretoPicture } from './T22.drawing';

const T = 'T22';

const concepts: Concept[] = [
  { id: 'c1', title: 'What total quality means', oneLiner: 'Everybody works on quality, at every step, for the customer, and without an end.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'Customers outside and inside', oneLiner: 'Quality is what the user needs. The next department is a customer too.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Small steps without end', oneLiner: 'Kaizen: many small improvements. Plan, do, check, act, and start again.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'People, teams and suppliers', oneLiner: 'Train people, let them act, and work with suppliers as partners.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'The tools of quality', oneLiner: 'Seven simple tools count, rank, draw and compare. Each answers another question.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'The costs of quality', oneLiner: 'Prevention and appraisal on one side, internal and external failures on the other.', links: ['c1', 'c5'] },
  { id: 'c7', title: 'The ISO 9000 family', oneLiner: '9000 explains, 9001 demands, 9004 advises. Seven principles stand behind them.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'Certificates and the environment', oneLiner: 'Independent bodies certify systems, not products. ISO 14001 is for the environment.', links: ['c7'] },
];

// ---------------------------------------------------------------- worked figures

/** 200 returned kettles by reason. */
export const RETURNS = [
  { name: 'Switch', cases: 84 },
  { name: 'Lid', cases: 56 },
  { name: 'Cable', cases: 24 },
  { name: 'Scratch', cases: 18 },
  { name: 'Handle', cases: 10 },
  { name: 'Others', cases: 8 },
] as const;

/** Costs of quality of a month, last year and this year. */
export const COSTS = [
  { kind: 'Prevention', examples: 'training, better design, help for suppliers', before: 20_000, now: 70_000 },
  { kind: 'Appraisal', examples: 'inspection and tests', before: 50_000, now: 40_000 },
  { kind: 'Internal failure', examples: 'scrap and rework', before: 90_000, now: 40_000 },
  { kind: 'External failure', examples: 'returns, free repairs, damages', before: 1_40_000, now: 50_000 },
] as const;
export const SALES = 25_00_000;
export const BEFORE = COSTS.reduce((a, c) => a + c.before, 0);
export const NOW = COSTS.reduce((a, c) => a + c.now, 0);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The chart shows that switch and lid cause 70% of all returns. A manager wants to start with the handle, “as this is quickly done”. What do you answer?',
    hints: ['How many returns would go away in each case?'],
    working: 'Handle: 10 of 200 returns = 5%. Switch: 84 of 200 = 42%.',
    explanation: 'If the handle were perfect, 95% of the returns would still come. Work on the switch can remove up to 42% of them.',
    choices: [
      ['Start with the handle, as each reason counts the same', 'Overlooked the height of the bars.', 'The reasons differ from 8 to 84 cases.', 'key'],
      'Start with the switch, as it causes most of the returns',
      ['Start with “others”, as several reasons are hidden in it', 'Chose the smallest bar.', 'All of them together make up only 4%.'],
      ['Start with all six at once, so that nothing is left out', 'Gave up the ranking.', 'Time and money are then spread over reasons that hardly matter.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the example, spending on prevention rises from ₹ 20,000 to ₹ 70,000 a month. How do the total costs of quality change?',
    hints: ['Look at the last row of the table.'],
    working: `${r(BEFORE)} − ${r(NOW)} = ${r(BEFORE - NOW)}`,
    explanation: 'They fall by ₹ 1,00,000 a month. The other three kinds fall by ₹ 1,50,000 together, three times what is spent more on prevention.',
    choices: [
      ['They rise by ₹ 50,000 a month', 'Looked at prevention alone.', 'Failures and tests cost less now.', 'key'],
      ['They fall by ₹ 1,50,000 a month', 'Left out the extra spending on prevention.', '₹ 50,000 more is spent on it.'],
      ['They stay the same, as one kind replaces another', 'Expected an even exchange.', 'The savings are much larger than the spending.'],
      'They fall by ₹ 1,00,000 a month',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Who is responsible for quality?**',
      'In many firms the answer was once: the inspector at the gate. **Total quality management** gives another one: **everybody**, at every step, from the design to the service after the sale. Its aim is a customer who gets what was expected, or more.',
      '- **The customer decides.** Quality is what the user needs, not the dearest material. The **internal customer** is the next department that receives the work.',
      '- **Right the first time.** Whoever does the work also checks it. This is **quality at the source**.',
      '- **Never finished.** Many small improvements by all, day after day. The Japanese word for it is **kaizen**.',
      '- **People take part.** They are trained, may stop the line, and form teams across departments.',
      '- **Suppliers are partners.** A few good ones for years, and not the cheapest of the month.',
      '- **Facts decide**, and **top managers lead** by what they do.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: paretoPicture(RETURNS),
    alt: 'Pareto chart of 200 returned kettles. The bars fall from switch with 84 and lid with 56 to cable 24, scratch 18, handle 10 and others 8. The line of the running total climbs from 42% over 70%, 82%, 91% and 96% to 100%.',
  },
  {
    type: 'text',
    md: [
      '**Seven simple tools**',
      'The picture is a **Pareto chart**. It shows at once that two of the reasons make up 70% of the returns. Each tool answers another question:',
      '- **Check sheet:** how often does each fault occur? A stroke in the right box.',
      '- **Pareto chart:** which few causes matter most? Bars in falling order.',
      '- **Cause-and-effect diagram:** what may be behind the trouble? Causes like the bones of a fish, often under people, machines, method and material.',
      '- **Flow chart:** how does the work run? Steps and decisions with arrows.',
      '- **Histogram:** how are the values spread? Bars for ranges of values.',
      '- **Scatter diagram:** do two things move together? One dot for each pair.',
      '- **Control chart:** is the process still steady? Points over time between two limits.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'The circle of improvement: burnt loaves in a bakery',
    steps: [
      { title: 'Plan', md: 'Of all loaves, 8% burn. The team looks for causes, finds the heat of the oven suspicious, and sets the aim of 3%. It plans a trial with a lower heat.' },
      { title: 'Do', md: 'For two weeks, one of four ovens runs at the lower heat. A **small trial** does little harm if the idea is wrong.' },
      { title: 'Check', md: 'Result: 4% burnt in the test oven, still 8% in the others. The heat matters, but the aim is not yet reached.' },
      { title: 'Act', md: 'The lower heat becomes the **rule for all ovens**. It is written down and taught. Then the circle starts again, with the next cause.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: what quality costs, and what poor quality costs',
    md: [
      `A maker of kettles with sales of ${r(SALES)} a month trained its people and helped its suppliers. The table compares a month of last year with one of this year.`,
      '',
      ...COSTS.map((c) => `- **${c.kind}:** ${c.examples}`),
      '',
      `Prevention costs ${r(COSTS[0].now - COSTS[0].before)} more. The other three kinds cost ${r(BEFORE - COSTS[0].before - (NOW - COSTS[0].now))} less. The total falls by **${r(BEFORE - NOW)}**, from ${(100 * BEFORE) / SALES}% to ${(100 * NOW) / SALES}% of sales.`,
      '',
      'A fault that reaches the customer costs most. Lost customers are not even in the table.',
    ].join('\n'),
    table: {
      caption: 'Costs of quality in a month (₹)',
      head: ['Kind', 'Last year', 'This year'],
      rows: [...COSTS.map((c) => [c.kind, n(c.before), n(c.now)]), ['**Total**', `**${n(BEFORE)}**`, `**${n(NOW)}**`]],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply inspect more?**',
      'Inspection finds a fault after it has been made. Material, work and machine time are gone, and the same fault comes back tomorrow. If the **cause** is removed, there is nothing left to find.',
      'Some inspection remains useful: it protects the customer, and its figures show where to look. But nobody can **inspect quality into** a product.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The ISO standards**',
      'ISO is an independent body. Its members are the standards organisations of many countries, for India the **Bureau of Indian Standards**. It writes standards but certifies nobody.',
      '- **ISO 9000** explains ideas and terms. It names **seven principles**: customer focus, leadership, engagement of people, process approach, improvement, evidence-based decision making, and relationship management.',
      '- **ISO 9001** holds the **requirements** for a quality management system. Only to this one of the three can a firm be certified.',
      '- **ISO 9004** gives guidance for lasting success.',
      '- **ISO 14001** holds the requirements for an **environmental** management system. It sets no limits for smoke or waste. These come from the law.',
      '',
      '**The certificate.** The firm builds its system, tests it by an **internal audit**, and is then examined by an **independent certification body**. The certificate usually runs for three years, with visits in between. It speaks about the **system**, never about a product. It is voluntary, but many buyers ask for it.',
      '',
      '**The state in December 2026.** ISO 9001 and ISO 14001 were both renewed in 2026. Certificates to the 2015 version of ISO 9001 must be moved to the new one by the end of September 2029. ',
      '',
      '**What to write in an exam.** Name the version in force: ISO 9001:2026, which replaced the one of 2015, with seven principles. If the question itself names an older version or eight principles, answer for that one.',
      '- **Eight principles** stood in older versions. The system approach was one of its own and is now part of the process approach. The others have mostly new names only: involvement of people is now engagement, the factual approach is now evidence-based, and supplier relationships are now relationship management.',
      '- **ISO 9002 and 9003** were given up in 2000. Until then, 9001 covered the work from design to servicing, 9002 the same without design, and 9003 only final inspection and test.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Total quality management', 'A way of running the whole firm in which everybody works on quality, for the customer and without an end.', 'Design, buying, production and billing all look for their own faults.', 'Taking it for the task of the inspectors.'),
  card('c1', 'Quality at the source', 'Whoever does the work checks it before it is passed on.', 'A sewer looks at each seam before the shirt goes on.', 'Leaving all faults to the final inspection.'),
  card('c2', 'What is quality?', 'To meet, or exceed, what the user needs and expects.', 'A lunch box must be tight. A clock on its lid adds nothing.', 'Taking the dearest or the finest for the best.'),
  card('c2', 'Internal customer', 'The next person or department that receives the work.', 'The sewing room is the customer of the cutting room.', 'Thinking that only buyers outside are customers.'),
  card('c3', 'Kaizen', 'Many small improvements by everybody, all the time.', 'A cook puts the pans beside the stove and saves 200 steps a day.', 'Confusing it with one large investment.'),
  card('c3', 'Plan, do, check, act', 'Choose a change, try it on a small scale, compare it with the aim, make it the rule or start again.', 'One oven runs at a lower heat for two weeks before all four do.', 'Making the change the rule before the check.'),
  card('c4', 'Empowerment', 'People may decide and act on their own within clear limits.', 'A clerk at a hotel desk corrects a bill up to ₹ 500 at once.', 'Giving no limits, or no training.'),
  card('c4', 'Why few suppliers for years?', 'They learn how their parts behave in use and invest in better ones.', 'A maker of springs changes its steel after a talk with the user.', 'Looking at the price of the part alone.'),
  card('c5', 'Pareto chart', 'Bars of causes in falling order, with a running total.', 'Two of six reasons make up 70% of the returns.', 'Reading a table from the top without ranking it.'),
  card('c5', 'Cause-and-effect diagram', 'A drawing that collects possible causes of one trouble, like the bones of a fish.', 'Burnt bread: oven, dough, method, staff.', 'Taking a possible cause for a proved one.'),
  card('c5', 'Check sheet or histogram?', 'A check sheet counts faults with strokes. A histogram shows how measured values are spread.', 'Strokes for late, wrong and cold; bars for 0 to 10, 10 to 20 minutes.', 'Mixing up counting and measuring.'),
  card('c5', 'Scatter diagram', 'One dot for each pair of values. It shows whether two things move together.', 'Heat of the oven and number of cracked cakes.', 'Taking a link for a cause.'),
  card('c5', 'Control chart', 'Follows a process over time between two limits.', 'A point outside the limits calls for a search. Within them, leave the machine alone.', 'Changing the settings after each small move.'),
  card('c6', 'Four costs of quality', 'Prevention, appraisal, internal failure, external failure.', 'Training; inspection; scrap; returns.', 'Forgetting that appraisal finds faults and does not prevent them.'),
  card('c6', 'Which cost of quality is mostly the worst?', 'External failure: the fault has reached the customer.', 'A fault costs ₹ 130 in the works and ₹ 780 at the customer.', 'Leaving out customers who never come back.'),
  card('c7', 'ISO 9000, 9001 and 9004', '9000: ideas and terms. 9001: requirements. 9004: guidance for lasting success.', 'A buyer asks for a certificate to ISO 9001.', 'Speaking of a certificate to ISO 9000.'),
  card('c7', 'Seven principles of quality management', 'Customer focus, leadership, engagement of people, process approach, improvement, evidence-based decision making, relationship management.', 'To count the returns before deciding is evidence-based.', 'Naming eight where the question speaks of the version in force.'),
  card('c7', 'Eight principles of quality management, or seven?', 'Seven in the versions in force. Older versions had eight: the system approach is now part of the process approach.', 'A question asks for “the eight principles”: name the system approach as well.', 'Losing the eighth when a question asks for it.'),
  card('c8', 'Who gives the certificate?', 'An independent certification body, which is itself accredited by a national authority.', 'The body spends three days in the works and returns each year.', 'Thinking that ISO examines firms.'),
  card('c8', 'What does ISO 9001 not say?', 'It does not say that a product is free of faults.', '“This heater is certified to ISO 9001” is a wrong claim.', 'Printing it on the product.'),
  card('c8', 'ISO 14001', 'Requirements for an environmental management system.', 'A tannery sets aims for its waste water and checks them.', 'Thinking that it contains limits, or replaces the law.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Four managers of a furniture maker say how they want to improve quality. Whose idea fits total quality best?',
    hints: ['Which idea removes causes and includes everybody?'],
    working: 'More inspectors, dearer wood and a poster leave the work as it is. Checks at each step and a search for causes change it.',
    explanation: 'The idea that each worker checks the own step and looks for causes. Faults are then avoided where they arise.',
    choices: [
      ['Twice as many inspectors shall look at the finished chairs', 'Sorted faults out in place of avoiding them.', 'As many faulty chairs would be made as before.', 'key'],
      'Each worker checks the own step and helps to find causes',
      ['Only the dearest wood shall be bought from now on', 'Took a high price for quality.', 'A chair of dear wood can still wobble.'],
      ['A poster in each room shall remind the workers of quality', 'Relied on words.', 'Workers need training, time and power to act.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A buyer asks a pump maker for a certificate for its quality management system. To which standard is such a certificate given?',
    hints: ['Which one holds the requirements?'],
    working: 'ISO 9000: terms. ISO 9001: requirements. ISO 9004: guidance. ISO 14001: environment.',
    explanation: 'ISO 9001. It holds the requirements that an auditor can compare with the system of the firm.',
    choices: [
      ['ISO 9000', 'Used the name of the family.', 'ISO 9000 explains ideas and terms. It holds no requirements.', 'key'],
      ['ISO 9004', 'Took the guide for the requirements.', 'ISO 9004 gives advice on lasting success.'],
      'ISO 9001',
      ['ISO 14001', 'Mixed up quality and environment.', 'ISO 14001 is for environmental management systems.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In a month, a works spends ₹ 30,000 on training against faults, ₹ 45,000 on inspection, ₹ 60,000 on rework and ₹ 75,000 on returns. Which share of its costs of quality comes from faults that were actually made?',
    hints: ['Which two of the four costs would disappear if no fault were made?'],
    working: 'Total = ₹ 2,10,000. Failures = ₹ 60,000 + ₹ 75,000 = ₹ 1,35,000. Share = 64.3%.',
    explanation: '64.3%. Rework is an internal failure cost, and returns are an external one. Training and inspection are spent whether a fault occurs or not.',
    choices: [
      ['35.7%', 'Counted only the returns.', 'Rework comes from faults as well.', 'key'],
      ['85.7%', 'Counted inspection as a failure cost.', 'Inspection looks for faults and is paid for even if there are none.'],
      ['28.6%', 'Counted only the rework.', 'Returns come from faults as well.'],
      '64.3%',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A clinic tried fixed appointments in one of five rooms for a month. The wait there fell from 50 to 30 minutes, against an aim of 20. In the other rooms it stayed at 50. What is the right next step in the circle?',
    hints: ['Has the change helped? Is the aim reached?'],
    working: 'Fall of 20 minutes against rooms without a change: it helped. Gap to the aim: 10 minutes.',
    explanation: 'The change has proved good, so it becomes the rule for all rooms. As the aim is not reached, the circle starts again with the next cause.',
    choices: [
      ['Give up the appointments, as the aim was not reached', 'Threw away a gain.', 'The wait fell by 20 minutes.', 'key'],
      ['Go on testing in one room until 20 minutes are reached', 'Kept a good result from the other rooms.', 'Four rooms would go on waiting for 50 minutes.'],
      'Use them in all rooms, and look for the next cause',
      ['Use them in all rooms, and end the work on waiting times', 'Stopped before the aim.', '10 minutes are still missing, and improvement goes on after that.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Two suppliers offer the same valve. One shows a certificate to ISO 9001. The other has none, but its records show 0.1% faulty valves over five years, and it lets you visit its works at any time. What is the best conclusion?',
    hints: ['What does a certificate say, and what does it leave open?'],
    working: 'Certificate: a system that meets the requirements. Records and visit: results and work that you can see.',
    explanation: 'A certificate shows that a system has been examined. It says nothing about the share of faulty valves. The records of both firms should be compared.',
    choices: [
      ['Take the first, as only certified firms can make good valves', 'Took the certificate for the only proof.', 'ISO 9001 is voluntary, and good firms exist without it.', 'key'],
      ['Take the second, as certificates have no meaning at all', 'Dismissed the certificate.', 'An independent examination is worth something.'],
      ['Take the first, as its valves have been tested by ISO', 'Took ISO for a testing house.', 'ISO tests nothing, and the certificate is not about valves.'],
      'Ask the first for its results too, and then compare both',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: quality is the work of all'),
  cardsLevel(T, 2, 'Cards: ideas, tools and standards'),
  questionLevel(T, 3, 'recognition', 'Ideas, costs and tools', 10, 0.8, {
    templateIds: ['T22.true-about-total-quality', 'T22.true-about-customers', 'T22.name-the-tool', 'T22.name-the-cost-of-quality'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'recognition', 'Standards and certificates', 8, 0.8, {
    templateIds: ['T22.which-standard', 'T22.true-about-certificates'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'The circle, the pictures and the terms', 8, 0.7, {
    templateIds: ['T22.step-of-the-circle', 'T22.which-picture-of-the-figures', 'T22.match-the-terms', 'T22.share-of-the-two-largest-causes'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'People, steps and costs', 10, 0.7, {
    templateIds: ['T22.true-about-small-steps', 'T22.people-and-suppliers', 'T22.right-through-all-steps'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Principles, audits and the environment', 10, 0.7, {
    templateIds: ['T22.which-principle', 'T22.leaders-people-or-improvement', 'T22.who-audits-whom', 'T22.tf-environment'],
  }),
  questionLevel(T, 8, 'complex', 'What went wrong here?', 10, 0.7, {
    templateIds: ['T22.whose-quality', 'T22.what-was-misunderstood', 'T22.three-statements-on-people', 'T22.three-statements-on-the-family', 'T22.what-does-the-certificate-say', 'T22.what-prevention-saves'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Total quality management', definition: 'A way of running a firm in which everybody works on quality for the customer, without an end.' },
  { term: 'Internal customer', definition: 'The next person or department in the firm that receives the work.' },
  { term: 'Kaizen', definition: 'Going on improving in many small steps, with the help of everybody.' },
  { term: 'Quality circle', definition: 'A small group of workers that meets to solve troubles of its own work.' },
  { term: 'Benchmarking', definition: 'Comparing the own work with that of the best in order to learn from them.' },
  { term: 'Pareto chart', definition: 'A chart of causes in falling order, with a running total.' },
  { term: 'Prevention cost', definition: 'Money spent so that faults do not arise.' },
  { term: 'Appraisal cost', definition: 'Money spent on finding out whether goods or services are good.' },
  { term: 'Internal failure cost', definition: 'Cost of faults that are found before the customer gets the product.' },
  { term: 'External failure cost', definition: 'Cost of faults that reach the customer.' },
  { term: 'Quality management system', definition: 'The policy, processes, duties and records with which a firm manages quality.' },
  { term: 'Internal audit', definition: 'An examination of the own system, made for the firm itself.' },
  { term: 'Certification body', definition: 'An independent organisation that examines firms and gives certificates.' },
  { term: 'Accreditation', definition: 'The recognition of a certification body by a national authority.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M5',
    unitTitle: 'Productivity management and quality management',
    title: 'Total quality management and ISO standards',
    theory: true,
    summary:
      'The idea of total quality: customers outside and inside, improvement in small steps, people, teams and suppliers; the seven tools and the four costs of quality; the ISO 9000 family and its seven principles, certification and audits, and ISO 14001 for the environment, as they stand in December 2026.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
