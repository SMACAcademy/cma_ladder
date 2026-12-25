/**
 * S16 Innovation and disruptive business models: the topic pack. Kinds of innovation, big data, cloud computing,
 * artificial intelligence, blockchain, software bots and connected things, fintech, and the choice of a tool.
 * Left out on purpose, as they change: market forecasts, names of platforms and firms, and rules on data and digital money.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { TOOLS_ALT, toolsPicture } from './S16.drawing';

const T = 'S16';

const concepts: Concept[] = [
  { id: 'c1', title: 'Innovation and disruption', oneLiner: 'New models push old trades aside, do much with little, or bring two sides together.', links: ['c7'] },
  { id: 'c2', title: 'Big data', oneLiner: 'Volume, variety, velocity and variability; with a fixed form, without one, or in between.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'Cloud computing', oneLiner: 'Hire machines, a workshop for programmers or finished programs over the internet, public or private.', links: ['c2'] },
  { id: 'c4', title: 'Artificial intelligence', oneLiner: 'Narrow, general, super; machine learning finds rules in examples, deep learning uses many layers.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'Blockchain and smart contracts', oneLiner: 'A common record in which nothing is altered, and rules that carry themselves out.', links: ['c7'] },
  { id: 'c6', title: 'Software bots and connected things', oneLiner: 'Bots do fixed steps on the screen; devices measure and report by themselves.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'The right tool for the problem', oneLiner: 'First the problem, then the technology; fintech shows how they renew a whole trade.', links: ['c1', 'c5', 'c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'In the example, Bhanu does not own a single tractor and yet lives on tractors. What kind of model is this?',
    hints: ['Who offers, who seeks, and what does Bhanu do?'],
    working: 'Owners offer hours, farmers seek them. Bhanu brings both together and takes a fee.',
    explanation: 'It is a platform. The operator connects two sides and does not own what is traded.',
    choices: [
      ['A shop for tractors', 'Took a go-between for a dealer.', 'Bhanu neither buys nor sells tractors.', 'key'],
      ['An improvement of the tractor', 'Looked at the machine.', 'The tractor is the same as before.'],
      ['A smart contract', 'Took a tool for the model.', 'It could help with payment, but it is not the model.'],
      'A platform',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In a shared ledger, someone has entered 900 kilograms of tea instead of 90. What happens?',
    hints: ['Can anyone rub out an entry?'],
    working: 'Entries stay. A new entry takes back the wrong one, and the right figure is entered.',
    explanation: 'The mistake is corrected by a further entry, and both remain visible.',
    choices: [
      ['The author deletes the entry and writes it anew', 'Treated it like a file of one’s own.', 'Nobody can change an entry afterwards. Trust rests on this.', 'key'],
      'A new entry corrects it, and both stay visible',
      ['The chain notices the mistake and repairs it by itself', 'Expected too much.', 'The chain does not know how much tea was in the sack.'],
      ['The whole ledger is started again from the beginning', 'Went too far.', 'One further entry is enough.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When something new pushes the old aside**',
      'Hardly anyone buys a city map or a simple camera today. The phone does both. This is **disruption**: a new product or model makes a whole trade superfluous. It often comes from outside the trade.',
      '',
      'Other new things come more quietly:',
      '- **Frugal innovation** does much with little. A clay cooler keeps vegetables fresh without electricity.',
      '- **Platforms** bring two sides together and own nothing of what is traded.',
      '- **New ways to pay** change the interests. If a lift is paid for by running days, the maker wants it never to stop.',
      '',
      'All of them start from a problem that nobody has solved yet, and all of them should help customer and firm alike.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Bhanu and the idle tractors',
    md: [
      'In a district, 300 farmers own a tractor that stands idle for most of the year. Another 9,000 have none and find it hard to hire one in time.',
      '',
      '**The model.** Bhanu builds a page on which both find each other and keeps 10% of each hire. Bhanu owns no tractor: a **platform**.',
      '',
      '**The tools.** **Cloud**: capacity is hired and grows in the ploughing season. **Internet of Things**: a sensor counts the hours. **Machine learning**: forecasts from past years show where tractors will be short. **Software bot**: it sends out the bills.',
      '',
      '**Does the bot pay?** It costs ₹ 60,000 to set up and ₹ 5,000 a month. It saves 100 hours a month at ₹ 200, that is ₹ 20,000. After the fee ₹ 15,000 remain. 60,000 ÷ 15,000 = **4 months**.',
      '',
      '**What Bhanu does not buy:** a blockchain. There is no quarrel over records, so there is no problem for it to solve.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'diagram', svg: toolsPicture(), alt: TOOLS_ALT },
  {
    type: 'table',
    table: {
      caption: 'Which tool for which problem?',
      head: ['Tool', 'What it does', 'Suits', 'Take care'],
      rows: [
        ['Big data analysis', 'Finds patterns in huge, mixed, quick streams of data', 'Crores of receipts, sensors, messages', 'Uneven or wrong data'],
        ['Cloud', 'Hired computing power and programs', 'Demand that goes up and down; no money for own machines', 'Data protection, bills that vary, being tied to a provider'],
        ['Machine learning', 'Finds rules in examples', 'Many examples, but no known rule', 'Learns the prejudice in the examples too'],
        ['Blockchain', 'One common record that is not altered', 'Several parties without full trust', 'A false entry stays false'],
        ['Software bot (RPA)', 'Clicks and types by fixed rules', 'Frequent, always the same work', 'Repeats a wrong rule every time'],
        ['Internet of Things', 'Devices measure and report', 'Values that nobody can watch all day', 'Each device is a door for intruders'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Five terms, taken apart',
    steps: [
      { title: 'Big data: four times V', md: '**Volume** (how much), **variety** (how many kinds), **velocity** (how quick), **variability** (how uneven). Data are **structured** (tables), **unstructured** (pictures, speech) or **semi-structured** (free, but with marks).' },
      { title: 'Cloud: three services', md: '**IaaS**: bare machines. **PaaS**: a workshop for programmers. **SaaS**: the finished program. A **public** cloud is open to any customer, a **private** one to a limited group.' },
      { title: 'AI: three levels', md: '**Narrow AI** masters one field, such as the weather. **General AI** would match a human in all fields. **Super AI** would be far beyond the best minds.' },
      { title: 'Blockchain: three parts', md: 'A **distributed ledger** that all share, **immutable records**, and **smart contracts** that carry out their rules by themselves: “If the ship has arrived, pay.”' },
      { title: 'Fintech', md: 'Technology that renews financial services: payment by phone, loans without a branch, automatic advice on savings.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do large, clever firms so often miss the new thing?**',
      'Not because they are asleep. They listen to their best customers, and these want the known product a little better. They do their sums, and the new thing earns little at first. Every single decision is sensible. All of them together lead over the edge.',
      '',
      'So a firm needs a small corner in which other rules hold: little money, quick trials, permission to fail, and permission to compete with the firm’s main business. For if the old business is going to be lost anyway, it is better lost to oneself.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Disruptive innovation', 'Something new that makes a whole kind of product or trade superfluous.', 'Phones replaced simple cameras and torches.', 'Calling every new model of a product disruptive.'),
  card('c1', 'Frugal innovation', 'Solving a problem with few means, so that people with little money can afford it.', 'A clay cooler without electricity.', 'Thinking that it means poor quality.'),
  card('c1', 'Platform', 'Brings two sides together for a fee and does not own what is traded.', 'Owners of tractors and farmers who need one.', 'Winning only one of the two sides.'),
  card('c2', 'Big data', 'Data so large, mixed and quick that ordinary tools cannot handle them.', 'Crores of receipts, sensor streams, messages.', 'Using the word for any larger table.'),
  card('c2', 'Four Vs of big data', 'Volume, variety, velocity, variability.', 'Much, of many kinds, quick, uneven.', 'Mixing up variety (kinds) and variability (uneven).'),
  card('c2', 'Structured and unstructured data', 'With a fixed form known in advance, or without one. Semi-structured data lie in between.', 'Table of marks; recorded calls.', 'Taking a photograph for structured data because it is a file.'),
  card('c3', 'IaaS, PaaS, SaaS', 'Hired machines; hired workshop for programmers; finished program over the internet.', 'Virtual servers; tools for an app; accounting in the browser.', 'Calling a mail program in the browser IaaS.'),
  card('c3', 'Public and private cloud', 'Public: open to any customer. Private: for a limited group with fixed rights.', 'A clinic group with a cloud of its own.', 'Thinking that public means that all can read the data.'),
  card('c3', 'Gains and risks of the cloud', 'Gains: no large purchase, grows with demand, data survive a fire. Risks: protection, varying bills, outages, lock-in.', 'Ten times the servers in the festive week.', 'Thinking that the provider bears all responsibility.'),
  card('c4', 'Three levels of AI', 'Narrow: one field. General: like a human in all fields. Super: far beyond the best minds.', 'A weather forecast is narrow AI.', 'Calling a chess program general AI because it beats champions.'),
  card('c4', 'Machine learning and deep learning', 'Machine learning finds rules in examples. Deep learning does so with neural networks of many layers.', 'Learning a leaf disease from 50,000 pictures.', 'Exchanging the two terms.'),
  card('c5', 'Blockchain', 'A common record of a network in which entries are not altered.', 'Tea from the garden to the shop.', 'Thinking that it makes false entries true.'),
  card('c5', 'Smart contract', 'Rules on a blockchain that carry themselves out as soon as a condition is met.', 'Ship confirmed: payment goes out.', 'Mixing it up with the ledger, which is the record.'),
  card('c6', 'Robotic process automation (RPA)', 'Software bots carry out frequent steps with fixed rules on the screen.', 'Copying 3,000 addresses each night.', 'Thinking of a robot with arms.'),
  card('c6', 'Internet of Things (IoT)', 'Devices with an identity of their own that measure and send data by themselves.', 'A cooled cupboard warns before the vaccine spoils.', 'Counting a program without any device as IoT.'),
  card('c6', 'Payback of a bot', 'Cost of setting up ÷ (monthly saving − monthly fee)', '60,000 ÷ (20,000 − 5,000) = 4 months', 'Leaving out the monthly fee.'),
  card('c7', 'Fintech', 'Technology that renews and automates financial services.', 'A loan by phone within minutes.', 'Using it only for digital money.'),
  card('c7', 'First the problem, then the tool', 'Ask what the trouble is: dull work, missing values, distrust, no known rule, or a peak.', 'Distrust among five firms: shared ledger.', 'Buying a technology because it is talked about.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'An insurer has to decide on claims with the help of photographs, letters, voice messages and tables. Which feature of big data is this above all?',
    hints: ['It is not about how much or how quick.'],
    working: 'Four kinds of data come together.',
    explanation: 'Many kinds and sources mean variety.',
    choices: [
      ['Variability', 'Mixed up two similar words.', 'Variability means uneven or contradictory data, not many kinds.', 'key'],
      ['Velocity', 'Thought of speed.', 'Nothing is said of time.'],
      'Variety',
      ['Volume', 'Thought of the amount.', 'Nothing is said of the size.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A ticket seller needs 4 servers in ten months of the year and 20 in the other two. An own server costs ₹ 90,000 a year. A hired one costs ₹ 12,000 a month and is paid for only when needed. How much does hiring save in a year against owning enough for the peak?',
    hints: ['Own: 20 servers all year. Hired: count the server months.'],
    working: 'Own: 20 × 90,000 = ₹ 18,00,000. Hired: 4 × 10 + 20 × 2 = 80 server months × 12,000 = ₹ 9,60,000. Saving: ₹ 8,40,000',
    explanation: 'Sixteen own servers would stand idle for ten months.',
    choices: [
      ['₹ 12,24,000', 'Forgot the peak when hiring.', '18,00,000 − 4 × 12 × 12,000. In two months, 20 servers have to be hired.', 'key'],
      ['₹ 9,60,000', 'Gave the cost of hiring.', 'It has to be taken off the cost of own servers.'],
      '₹ 8,40,000',
      ['Nothing, as ₹ 12,000 a month is more than ₹ 90,000 a year', 'Compared a single server in use all year.', 'For all twelve months, hiring would be dearer. But most servers are needed for two months only.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A program finds tumours on pictures more reliably than most doctors. Asked for the way to the railway station, it has no answer. Which level of AI is this?',
    hints: ['In how many fields is it good?'],
    working: 'One field, better than people there, helpless elsewhere.',
    explanation: 'It is narrow AI.',
    choices: [
      ['Super AI, as it is better than doctors', 'Went by the level in one field.', 'Super AI would surpass people in practically every field.', 'key'],
      'Narrow AI',
      ['General AI, as medicine is difficult', 'Went by the difficulty of the field.', 'General AI would be at home in all fields as a human is.'],
      ['No AI, as it cannot name the way', 'Asked for too much.', 'Narrow AI is AI as well.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A bot costs ₹ 1,80,000 to set up and ₹ 12,000 a month. There are 3,000 cases a month, each taking a clerk 6 minutes at ₹ 240 an hour. The bot can do 80% of them, and the time saved is used for other paid work. After how many months does the saving, less the monthly fee, cover the cost of setting up?',
    hints: ['Hours saved × rate − fee = net saving a month.'],
    working: '3,000 × 80% × 6 ÷ 60 = 240 hours × 240 = ₹ 57,600. Less 12,000 = ₹ 45,600. 1,80,000 ÷ 45,600 = 3.9 months',
    explanation: 'In the fourth month the bot has paid for itself. For one case in five a clerk is still needed.',
    choices: [
      ['3.1 months', 'Left out the monthly fee.', '1,80,000 ÷ 57,600. Of the saving, ₹ 12,000 go to the provider each month.', 'key'],
      ['3.0 months', 'Let the bot do all the cases.', '1,80,000 ÷ (72,000 − 12,000). It can do only 80%.'],
      ['2.6 months', 'Added the fee to the saving.', '1,80,000 ÷ 69,600. The fee is a cost.'],
      '3.9 months',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A cooperative of 60 honey makers sells to shops abroad. The shops doubt that the honey is pure. Someone proposes: “We put everything on a blockchain, and then it is proven.” What is the best answer?',
    hints: ['What does a chain guarantee, and what not?'],
    working: 'The chain shows who entered what and when, and that nothing was changed. It does not show whether the first entry was true.',
    explanation: 'The chain is useful together with tests at the start, for example by a laboratory that enters its own result.',
    choices: [
      ['Right: what is on the chain is true', 'Took unaltered for true.', 'A false entry stays false, and it even stays there for good.', 'key'],
      ['Wrong: goods can never be recorded on a chain', 'Limited it to money.', 'Anything of value can be recorded.'],
      ['Wrong: a bot that praises the honey is enough', 'Replaced proof by advertising.', 'The shops doubt words.'],
      'Useful, but the purity must be tested before it is entered',
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'when the new pushes the old aside',
  cards: 'innovation, data and tools',
  know: { title: 'Know the terms', from: ['which-kind-of-innovation', 'which-feature-of-big-data', 'which-level-of-ai', 'which-technology', 'match-technology-words'] },
  easy: [1],
  guided: { title: 'Data, cloud and tools, step by step', from: ['pick-structured-or-not', 'which-cloud-service', 'true-of-innovation', 'which-tool-for-the-problem'], hw: [2] },
  first: { title: 'Cloud, AI and blockchain', from: ['which-cloud-service', 'true-of-cloud-and-data', 'true-of-ai', 'true-of-blockchain', 'hire-by-need-or-own-the-peak'] },
  second: { title: 'Choose tool and model', from: ['which-tool-for-the-problem', 'tf-bots-and-things', 'payback-of-a-software-bot', 'choose-the-business-model', 'which-technology'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Disruptive innovation', definition: 'A new product or model that makes a whole kind of product or trade superfluous.' },
  { term: 'Frugal innovation', definition: 'Solving a problem with few means and at a low price.' },
  { term: 'Platform model', definition: 'A business that earns by bringing two groups of users together.' },
  { term: 'Big data', definition: 'Data so large, mixed and quick that ordinary tools cannot handle them.' },
  { term: 'Unstructured data', definition: 'Data without a fixed form, such as pictures, speech or free text.' },
  { term: 'Cloud computing', definition: 'Hiring computing power, tools or programs over the internet.' },
  { term: 'Software as a service (SaaS)', definition: 'A finished program that is used over the internet for a fee.' },
  { term: 'Artificial intelligence (AI)', definition: 'The ability of machines to do tasks that normally call for human thinking.' },
  { term: 'Machine learning', definition: 'Programs that find rules in examples and apply them to new cases.' },
  { term: 'Deep learning', definition: 'Machine learning by neural networks with many layers.' },
  { term: 'Blockchain', definition: 'A common record of a network in which entries are not altered afterwards.' },
  { term: 'Smart contract', definition: 'Rules stored on a blockchain that carry themselves out when a condition is met.' },
  { term: 'Robotic process automation (RPA)', definition: 'Software bots that do frequent work with fixed rules on the screen.' },
  { term: 'Internet of Things (IoT)', definition: 'Devices that measure and send data over a network by themselves.' },
  { term: 'Fintech', definition: 'Technology that renews and automates financial services.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M11',
    unitTitle: 'Digital strategy',
    title: 'Innovation and disruptive business models',
    summary:
      'How new models push old trades aside, do much with little or bring two sides together; and the tools behind them: big data with its four Vs, three cloud services, levels of artificial intelligence, blockchain with smart contracts, software bots, connected things and fintech, each with the problem it suits and the care it needs.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
