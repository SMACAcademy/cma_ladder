/**
 * D09 XBRL, cloud, business intelligence, AI and automation: the topic pack, a theory topic with small figures. Tags that give
 * meaning, three kinds of cloud, methods of business intelligence, weak and strong AI, software robots, and how machines learn.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D09';

const concepts: Concept[] = [
  { id: 'c1', title: 'XML', oneLiner: 'Tags say what a piece of data means. Well-formed is about form, valid about the schema.', links: ['c2'] },
  { id: 'c2', title: 'XBRL', oneLiner: 'XML for business reports: each figure carries its meaning, period and unit.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Cloud computing', oneLiner: 'Private, public or hybrid: computing over the internet, paid by use.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Business intelligence', oneLiner: 'Methods and tools that turn a firm’s data into decisions.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Artificial intelligence', oneLiner: 'Weak AI does one task. Machine learning and deep learning lie inside AI.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Robotic process automation', oneLiner: 'Software robots repeat steps that follow clear rules.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'How machines learn', oneLiner: 'With answers, without, with a few, or by reward.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** A software robot for the bills of a wholesaler. */
export const ROBOT = { bills: 6000, minutes: 5, share: 80, wage: 200, monthly: 20_000, setUp: 3_00_000 } as const;
export const hours = (ROBOT.bills * ROBOT.share * ROBOT.minutes) / 6000;
export const net = hours * ROBOT.wage - ROBOT.monthly;
export const payback = ROBOT.setUp / net;
const inr = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company tags its wages of ₹ 80 lakh as “Revenue” in its XBRL report. The figure itself is correct. What will a program that reads the report do?',
    hints: ['What does the program go by, the figure or its tag?'],
    working: 'The program goes by the tag. It takes ₹ 80 lakh as revenue.',
    explanation: 'It will treat the ₹ 80 lakh as revenue, because the tag gives the figure its meaning.',
    choices: [
      ['It will notice the mistake, as wages are not revenue', 'Expected the program to know the books.', 'It knows only the tag that it is given.', 'key'],
      'It will take the ₹ 80 lakh for revenue',
      ['It will leave the figure out, since the tag is wrong', 'Expected a check that is not there.', 'The tag exists, so nothing looks wrong to the program.'],
      ['It will show the figure in another colour', 'Took a tag for a matter of looks.', 'A tag tells the meaning, not the colour.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A program is to put 20,000 customers into groups. Nobody knows yet what groups there are. Which way of learning fits, and why?',
    hints: ['Do the examples carry answers?'],
    working: 'No customer has a known group, so there are no answers to learn from. Finding structure without answers is unsupervised learning.',
    explanation: 'Unsupervised learning, since no customer carries the name of a group.',
    choices: [
      ['Supervised learning, as the firm checks the result', 'Misread “supervised”.', 'The word refers to answers in the examples, and there are none.', 'key'],
      ['Reinforcement learning, as good groups bring reward', 'Took a benefit for a reward signal.', 'The program does not act and get points for it.'],
      'Unsupervised learning, as no answers are given',
      ['None, as a program cannot work without answers', 'Gave up too soon.', 'It can compare customers and group those that are alike.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**XML: tags that give meaning**',
      '**XML** (Extensible Markup Language) stores and exchanges data in a form that people and machines can read. A **tag** says what a piece of data means: <amount>450</amount> tells that 450 is an amount.',
      '- **Well-formed**: the basic rules are kept. Each tag is closed, tags do not cross, and one outer tag holds everything.',
      '- **Valid**: the document also follows its **schema**, which lays down the tags and what they may contain.',
      '',
      '**XBRL: XML for business reports**',
      'In **XBRL** (eXtensible Business Reporting Language) each figure carries a tag with a fixed meaning, a period and a unit. The agreed list of tags is a **taxonomy**. So figures are entered once and used in many reports. There are fewer slips and lower costs. Banks and rating firms can decide faster, and a program can compare thousands of companies. But a tag does not prove that a figure is true.',
      '',
      '**In India** (position in December 2026), the Companies (Filing of Documents and Forms in XBRL) Rules, 2015, as amended, ask for two filings in XBRL:',
      '- **Financial statements**, with the Registrar in Form AOC-4 XBRL. This holds for listed companies and their Indian subsidiaries, for companies that reach a limit of paid-up capital or of turnover, and for companies that follow Ind AS. Banks, insurers, non-banking financial companies and housing finance companies are exempt. A company that has once filed in this way goes on doing so.',
      '- **The cost audit report**, with the Central Government in Form CRA-4, within 30 days after the company receives the report. It has a costing taxonomy of its own.',
      '',
      'Look up the limits in force, as they can change.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Three kinds of cloud',
      head: ['Kind', 'Who uses the machines?', 'Good for', 'Mind'],
      rows: [
        ['Private', 'One firm alone, on its premises or at a provider’s', 'Control, sensitive data', 'The firm pays for the whole capacity'],
        ['Public', 'Many customers share them over the internet', 'Loads that swing, quick start, payment by use', 'Access rights, a bill that grows unseen'],
        ['Hybrid', 'Private and public together', 'Sensitive data at home, heavy work outside', 'Two worlds have to fit together'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Cloud computing** delivers storage, programs and computing power over the internet. Own servers have to carry the highest load, so much of them lies idle on most days. Security is shared: the provider guards the machines, and the firm decides who may log in.',
      '',
      '**What is rented?** The kind of cloud tells who shares the machines. The service tells what the customer gets:',
      '- **Infrastructure as a service** (IaaS): machines, storage and networks. The customer runs the software.',
      '- **Platform as a service** (PaaS): a ready place in which the customer builds and runs its own programs.',
      '- **Software as a service** (SaaS): a finished program, used over the internet.',
      '',
      '**Business intelligence** (BI) covers the methods and tools that turn a firm’s data into decisions. Among them are data preparation, querying, reporting, **benchmarking** against targets or others, data mining, statistical analysis and visualisation. Modern BI lets users put views together themselves. This works only if all draw on one checked source.',
      '',
      '**Artificial intelligence** (AI) is the science of making machines that act intelligently. In the **Turing test**, named after Alan Turing, a person reads written answers and tries to tell whether a machine or a human gave them.',
      '- **Weak** or narrow AI does a certain task, such as understanding speech. All AI in use today is of this kind.',
      '- **Strong** AI would equal people in all fields. So far it is an idea.',
      '- **Machine learning** is a part of AI, and **deep learning**, with neural networks of many layers, is a part of machine learning.',
      '',
      'In finance, AI helps to find fraud, to rate loans, to answer customers and to trade by rules. It does not remove risk, and people answer for its decisions.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: does a software robot pay?',
    md: [
      `**Robotic process automation** (RPA) uses software robots that repeat steps by rules, without a change in the existing systems. A wholesaler handles ${ROBOT.bills.toLocaleString('en-IN')} bills a month, at ${ROBOT.minutes} minutes each. A robot can handle ${ROBOT.share}% of them. An hour costs ${inr(ROBOT.wage)}.`,
      '',
      `- Hours saved: ${ROBOT.bills.toLocaleString('en-IN')} × ${ROBOT.share}% × ${ROBOT.minutes} ÷ 60 = **${hours}**.`,
      `- Net saving a month: ${hours} × ${inr(ROBOT.wage)} − ${inr(ROBOT.monthly)} for the robot = **${inr(net)}**.`,
      `- Set-up cost ${inr(ROBOT.setUp)}: paid back in ${inr(ROBOT.setUp)} ÷ ${inr(net)} = **${payback} months**.`,
      '',
      'The other 20% stay with the clerks: bills with gaps, odd forms, doubtful cases. A robot makes no typing slips, but if its rule is wrong, it repeats the mistake thousands of times.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**What RPA brings**',
      'Higher output, fewer slips, lower cost, a link between systems that do not fit together, faster service, and easy growth when work increases. It suits tasks that are frequent and follow clear rules.',
      '',
      '**How machines learn**',
      '- **Supervised**: all examples carry the right answer. It can be a class (classification) or a figure (regression).',
      '- **Unsupervised**: no answers. The program looks for structure, as in clustering.',
      '- **Semi-supervised**: a few examples with answers, many without. It helps when marking by hand is costly.',
      '- **Reinforcement**: the program acts, gets reward or loss, and learns what pays in the long run.',
      '',
      'Some texts add **dimensionality reduction** as a fifth kind. It cuts many features down to a few that hold most of the information, and usually works without answers.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does an accountant need to know all this?**',
      'Not to build robots or networks. But somebody has to ask the questions that no seller asks. What does it cost when the exceptions are counted? Who answers if the program refuses a customer? Is the figure behind the tag true? Can we get our data back?',
      '',
      'Such tools do quickly what they are told, right or wrong. An accountant is trained to ask where a figure comes from. The faster the machines get, the more this question is worth.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'XML', 'Extensible Markup Language: data stored with tags that say what they mean.', '<amount>450</amount>', 'Thinking that a tag sets the colour or the size.'),
  card('c1', 'Well-formed or valid?', 'Well-formed: the basic rules are kept. Valid: the schema is followed as well.', 'A bill without the required date may be well-formed, and is not valid.', 'Taking “valid” for “true”.'),
  card('c2', 'XBRL', 'eXtensible Business Reporting Language: XML for business reports.', 'Revenue, year to March 2026, in rupees: 45,00,000.', 'Believing that a tag proves the figure.'),
  card('c2', 'Taxonomy', 'The agreed list of tags with their meanings.', 'All companies tag revenue in the same way.', 'Mistaking it for a tax.'),
  card('c2', 'Benefits of XBRL', 'One entry for many reports, fewer slips, lower cost, faster decisions, easy comparison.', 'A bank compares 500 companies by program.', 'Expecting it to audit the books.'),
  card('c2', 'What do Indian companies file in XBRL?', 'Certain classes file their financial statements (AOC-4 XBRL). The cost audit report is filed with Form CRA-4.', 'Listed companies and their Indian subsidiaries are among these classes.', 'Forgetting the cost audit report.'),
  card('c3', 'IaaS, PaaS or SaaS?', 'Infrastructure: bare machines. Platform: a place for one’s own programs. Software: a finished program.', 'Virtual servers; a ready system for one’s own app; payroll in the browser.', 'Mixing up what is rented with who shares the machines.'),
  card('c3', 'Three kinds of cloud', 'Private: one firm alone. Public: shared by many customers. Hybrid: both together.', 'Patient files at home, heavy research outside.', 'Thinking that a private cloud has to stand in the firm’s own building.'),
  card('c3', 'Why do own servers lie idle?', 'They have to carry the peak and a reserve.', 'Capacity 1,440, average 864: 40% idle.', 'Leaving the reserve out.'),
  card('c3', 'Who looks after security in a public cloud?', 'Both. The provider guards the machines, the firm sets the access rights.', 'A weak password is the firm’s matter.', '“Now it is the provider’s problem.”'),
  card('c4', 'Business intelligence', 'Methods and tools that turn a firm’s data into decisions.', 'Preparation, querying, reporting, benchmarking, mining, visualisation.', 'Taking it for one program.'),
  card('c4', 'Benchmarking', 'Comparing present figures with targets, past figures or others.', 'Empty rooms against those of other hotels.', 'Comparing unlike things.'),
  card('c4', 'What does self-service BI need?', 'One checked source and one meaning for each measure.', 'Two departments, two “sales of May”.', 'Freedom in the views without order in the data.'),
  card('c5', 'Weak or strong AI?', 'Weak: a certain task. Strong: equal to people in all fields, and so far an idea.', 'An assistant that understands speech is weak AI.', 'Calling a clever assistant strong AI.'),
  card('c5', 'AI, machine learning, deep learning', 'Three circles, one inside the other. Deep learning is the innermost.', 'Deep: neural networks of many layers.', 'Using the three words for the same thing.'),
  card('c6', 'Robotic process automation', 'Software robots that repeat steps by clear rules.', 'Copying 300 bank entries every night.', 'Giving it tasks that need judgement.'),
  card('c6', 'Net saving of a robot', 'Hours really taken over × wage − cost of the robot.', '400 × ₹ 200 − ₹ 20,000 = ₹ 60,000.', 'Forgetting the exceptions that stay with people.'),
  card('c6', 'Do software robots make mistakes?', 'No typing slips, but a wrong rule is repeated each time.', 'A wrong tax code on 5,000 bills.', 'Trusting them without checks.'),
  card('c7', 'Supervised or unsupervised?', 'Supervised: examples carry the right answer. Unsupervised: they do not.', 'Spam marked by hand; groups without names.', 'Thinking of a person who supervises the computer.'),
  card('c7', 'Semi-supervised and reinforcement learning', 'Semi-supervised: a few answers, many examples without. Reinforcement: learning from reward.', '200 marked X-rays and 40,000 unmarked; a program that plays chess.', 'Taking a reward for a given answer.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A schema says that each bill must have a number, a date and an amount. A bill arrives in XML with all tags properly closed, but without a date. What is it?',
    hints: ['Which rules are kept, and which are not?'],
    working: 'All tags are closed and do not cross: well-formed. The date that the schema demands is missing: not valid.',
    explanation: 'Well-formed, but not valid, as the schema demands a date.',
    choices: [
      ['Valid, but not well-formed', 'Exchanged the two words.', 'A document that is not well-formed cannot be valid.', 'key'],
      ['Both well-formed and valid', 'Overlooked the schema.', 'The date is missing.'],
      'Well-formed, but not valid',
      ['Neither well-formed nor valid', 'Took the missing date for a fault of form.', 'The basic rules are about tags, and these are kept.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A tax adviser has 20 users at work for ten months, and 200 in June and July. Own servers for 200 users cost ₹ 12,000 a user for the year. A public cloud costs ₹ 1,500 a user for each month of use. Which is cheaper for the year?',
    hints: ['How many months of use are paid for in the cloud?'],
    working: 'Own servers: 200 × 12,000 = ₹ 24,00,000. Cloud: 20 × 10 + 200 × 2 = 600 months of use; 600 × 1,500 = ₹ 9,00,000.',
    explanation: 'The cloud, with ₹ 9,00,000 against ₹ 24,00,000, since the own servers would have to carry the peak all year.',
    choices: [
      ['Own servers, as ₹ 12,000 is less than 12 × ₹ 1,500', 'Compared one user for a full year.', 'Most users are there for two months only.', 'key'],
      ['Own servers, with ₹ 2,40,000 for the 20 users', 'Bought servers for the quiet months.', 'In June and July 200 users have to work.'],
      ['Both cost the same, as the work is the same', 'Did not work it out.', 'The costs are ₹ 24,00,000 and ₹ 9,00,000.'],
      'The cloud, with ₹ 9,00,000 against ₹ 24,00,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A software robot fills in tax codes on 5,000 bills. Its rule has held a wrong code for one kind of goods since April. In September an auditor finds it. What does the case show?',
    hints: ['Would a clerk have made the same mistake 5,000 times?'],
    working: 'A robot follows its rule exactly. If the rule is wrong, the mistake is repeated on each bill, and nobody notices without a check.',
    explanation: 'A robot repeats a wrong rule each time, so rules and results have to be checked.',
    choices: [
      ['Robots are less exact than clerks', 'Blamed the robot.', 'It followed its rule exactly. The rule was wrong.', 'key'],
      'A wrong rule is repeated each time, so check the rules',
      ['Robots learn from mistakes, so it will not come again', 'Took RPA for machine learning.', 'A robot that follows rules changes only when somebody changes the rule.'],
      ['Tax codes cannot be filled in by a program', 'Doubted the task.', 'With the right rule, it is a fitting task.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A seller says: “Our program uses machine learning, so it is artificial intelligence, so it uses deep learning.” Which part of this chain holds?',
    hints: ['Think of three circles, one inside the other.'],
    working: 'Machine learning lies inside AI: the first step holds. Deep learning is only a part of machine learning: a decision tree learns without deep networks. The second step fails.',
    explanation: 'The first step holds, since machine learning is a part of AI. The second does not, since not all AI is deep learning.',
    choices: [
      ['Both steps, since the three words mean the same', 'Took the three for one thing.', 'A decision tree is machine learning without deep networks.', 'key'],
      'Only the first step',
      ['Only the second step', 'Turned the circles round.', 'Machine learning lies inside AI, so the first step is the one that holds.'],
      ['Neither step, since machine learning is not AI', 'Put machine learning outside AI.', 'It is one of its parts.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'An analyst compares two companies by program, using their XBRL reports. One gives revenue as 52,00,000 with the unit “Indian rupee”, the other as 80,000 with the unit “US dollar”. Take one dollar as ₹ 80. The analyst’s program ignores units. What will it conclude, and what is true?',
    hints: ['Bring both to rupees.'],
    working: 'Program: 52,00,000 against 80,000, so the first looks much larger. True: 80,000 × 80 = ₹ 64,00,000, which is more than ₹ 52,00,000.',
    explanation: 'It will call the first company larger, while the second one has the higher revenue, ₹ 64 lakh against ₹ 52 lakh.',
    choices: [
      ['It will call the second larger, which is true', 'Read the figures with their units.', 'The program sees only 52,00,000 and 80,000.', 'key'],
      ['It will call them equal, as both are tagged “revenue”', 'Took equal tags for equal figures.', 'The tag gives the meaning, and the figures differ.'],
      ['It will call the first larger, which is true', 'Forgot to convert.', '80,000 dollars are ₹ 64,00,000, more than ₹ 52,00,000.'],
      'It will call the first larger, but the second one is',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: tags, clouds and machines that learn'),
  cardsLevel(T, 2, 'Cards: XBRL, cloud, BI, AI and RPA'),
  questionLevel(T, 3, 'recognition', 'Know the words', 10, 0.8, {
    templateIds: ['D09.true-of-xml', 'D09.which-kind-of-cloud', 'D09.which-method-of-bi', 'D09.true-of-ai', 'D09.tf-ai', 'D09.fit-for-a-software-robot'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Clouds, methods and robots', 10, 0.7, { templateIds: ['D09.which-kind-of-cloud', 'D09.which-cloud-service', 'D09.which-method-of-bi', 'D09.fit-for-a-software-robot', 'D09.which-way-of-learning'] }),
  questionLevel(T, 5, 'guided', 'Tags, and ways to learn', 10, 0.7, { templateIds: ['D09.which-is-well-formed', 'D09.read-the-tagged-report', 'D09.which-way-of-learning'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What it costs and saves', 10, 0.7, {
    templateIds: ['D09.idle-share-of-own-servers', 'D09.own-server-or-cloud', 'D09.payback-of-a-software-robot'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'XBRL and learning machines', 10, 0.7, { templateIds: ['D09.true-of-xbrl', 'D09.read-the-tagged-report', 'D09.which-way-of-learning', 'D09.which-is-well-formed'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'XML', definition: 'Extensible Markup Language: a text format in which tags say what the data mean.' },
  { term: 'Schema', definition: 'The rules that say which tags an XML document must have and what they may contain.' },
  { term: 'XBRL', definition: 'eXtensible Business Reporting Language: a form of XML for business reports.' },
  { term: 'Taxonomy (XBRL)', definition: 'The agreed list of tags with their meanings.' },
  { term: 'Private cloud', definition: 'A cloud that one organisation has to itself.' },
  { term: 'Public cloud', definition: 'A cloud whose machines are shared by many customers over the internet.' },
  { term: 'Hybrid cloud', definition: 'Private and public cloud used together.' },
  { term: 'Infrastructure as a service (IaaS)', definition: 'Machines, storage and networks rented over the internet.' },
  { term: 'Platform as a service (PaaS)', definition: 'A rented place, ready for use, in which a firm builds and runs its own programs.' },
  { term: 'Software as a service (SaaS)', definition: 'A finished program used over the internet, while the provider runs it.' },
  { term: 'Turing test', definition: 'A test in which a person tries to tell by written answers whether a machine or a human replies.' },
  { term: 'Business intelligence', definition: 'The methods and tools that turn a firm’s data into decisions.' },
  { term: 'Weak AI', definition: 'Artificial intelligence made for a certain task. Also called narrow AI.' },
  { term: 'Strong AI', definition: 'Artificial intelligence equal to people in all fields. So far an idea.' },
  { term: 'Deep learning', definition: 'Machine learning with neural networks of many layers.' },
  { term: 'Robotic process automation', definition: 'The use of software robots that repeat steps by rules.' },
  { term: 'Supervised learning', definition: 'Machine learning from examples that carry the right answer.' },
  { term: 'Unsupervised learning', definition: 'Machine learning that finds structure in examples without answers.' },
  { term: 'Reinforcement learning', definition: 'Machine learning by trying, through reward and loss.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M11',
    unitTitle: 'Data analysis and modelling',
    title: 'XBRL, cloud, business intelligence, AI and automation',
    summary:
      'XML and XBRL with well-formed and valid documents, private, public and hybrid clouds and what they cost, methods of business intelligence, weak and strong AI, software robots with payback, and supervised, unsupervised, semi-supervised and reinforcement learning.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
