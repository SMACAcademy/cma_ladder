/** S16.d1: four problems of a firm, a technology for each; then the dangers, the payback of a bot, or the cloud. */
import { toDecimals } from '@/engine/math/round';
import { sceneUnit, type Part } from './S01.kit';

interface Works {
  name: string;
  opening: string;
  /** Sensor, bot, ledger, learning. */
  sense: string;
  click: string;
  share: string;
  learn: string;
  /** Dangers: a wrong bot rule, a false entry, a learnt prejudice. */
  rule: string;
  lie: string;
  bias: string;
  /** Bot in figures. */
  work: string;
  cases: number;
  minutes: number;
  part: number;
  wage: number;
  fee: number;
  setup: number;
  /** Cloud: the peak, the secret data. */
  peak: string;
  secret: string;
}

const WORKS: Works[] = [
  {
    name: 'Himgiri Apples', opening: 'Himgiri Apples buys from 4,000 growers, stores the fruit in 30 cold halls and sells it abroad. (1) Nobody notices at night when a hall gets too warm. (2) Clerks copy 4,000 delivery notes a month from one program into another. (3) Growers, carriers and buyers quarrel over who handed over which crate and when. (4) Rotten spots are found by eye, and no one can put into rules what they look like, though there are 60,000 pictures.',
    sense: 'sensors in each hall measure the temperature and send a warning at night', click: 'a bot copies the 4,000 delivery notes field by field', share: 'growers, carriers and buyers enter each crate in one common record', learn: 'a program learns from the 60,000 pictures what rotten spots look like',
    rule: 'a new form with the fields in another order would make the bot enter weights as dates', lie: 'a grower could enter first quality although the crate holds second quality', bias: 'if the pictures show red apples only, sound green ones could be thrown out',
    work: 'the delivery notes', cases: 4000, minutes: 6, part: 90, wage: 240, fee: 16_400, setup: 420_000, peak: 'three harvest months bring five times as many data as the rest of the year', secret: 'the bank details of the growers',
  },
  {
    name: 'Seva Pharmacy', opening: 'Seva Pharmacy supplies 900 chemists with medicine. (1) Vaccines spoil because no one notices a warm refrigerator. (2) Clerks enter 6,000 orders a month by hand into the stock program, always in the same twelve steps. (3) False packs turn up, and makers, wholesalers and chemists blame one another. (4) Nobody can explain why the demand for a medicine jumps from week to week, but there are sales data for eleven years.',
    sense: 'refrigerators report their temperature by themselves and raise an alarm in time', click: 'a bot carries out the twelve steps for each order', share: 'makers, wholesalers and chemists enter each pack in one common record, so that a pack without a history stands out', learn: 'a program finds in eleven years of sales what drives the demand, for example weather or school holidays',
    rule: 'an order for 10 packs of 100 could be entered as 100 packs of 10 again and again', lie: 'a dealer could enter a false pack as genuine at the very first step', bias: 'if the data come from towns only, the forecast for villages will be wrong',
    work: 'the orders', cases: 6000, minutes: 5, part: 80, wage: 300, fee: 20_000, setup: 750_000, peak: 'in the fever season orders come in four times as quickly as in other months', secret: 'the prescriptions of patients',
  },
  {
    name: 'Dhruva Cement', opening: 'Dhruva Cement runs three kilns and 200 lorries. (1) Bearings break without warning, and a kiln then stands still for two days. (2) Clerks compare 5,000 weighing slips a month with the bills, line by line. (3) Dealers, carriers and the works each keep a list of deliveries, and no list agrees with another. (4) The best burner knows by the colour of the flame which mix will become good. Nobody can put it into rules, but there are films of 30,000 burnings.',
    sense: 'sensors measure heat and shaking of the bearings and report before they break', click: 'a bot compares the slips with the bills line by line', share: 'dealers, carriers and works enter each delivery once in one common record', learn: 'a program learns from films of 30,000 burnings which flame leads to good cement',
    rule: 'if a unit changes from tonnes to bags, the bot would mark each sound slip as wrong', lie: 'a driver could confirm a delivery that never arrived', bias: 'if all the films come from one kiln, the program may misjudge the other two',
    work: 'the weighing slips', cases: 5000, minutes: 3, part: 80, wage: 360, fee: 12_000, setup: 480_000, peak: 'before the rains, there are three times as many orders as in other months', secret: 'the prices agreed with each dealer',
  },
  {
    name: 'Aranya Tea', opening: 'Aranya Tea buys leaves from 70 gardens and sells tea in packets. (1) In the drying rooms, the moisture is read by hand twice a day, and much goes wrong in between. (2) Clerks send 3,000 reminders a month, each time in the same eight clicks. (3) Buyers doubt that the tea comes from the gardens named on the packet, and gardens, mills and exporters each show other papers. (4) A complaint may be harmless or urgent. Clerks feel the difference but have no rule for it. There are 25,000 old letters with the outcome of each.',
    sense: 'sensors measure the moisture without a break and report each deviation', click: 'a bot sends the reminders with the eight fixed clicks', share: 'gardens, mills and exporters enter each lot in one common record that buyers can look into', learn: 'a program learns from 25,000 old letters which complaints are urgent',
    rule: 'a customer who has paid under another name would get a reminder each week', lie: 'a garden could enter bought leaves as its own', bias: 'if angry words were always taken as urgent, polite letters about real dangers would be left lying',
    work: 'the reminders', cases: 3000, minutes: 8, part: 90, wage: 200, fee: 12_000, setup: 360_000, peak: 'the first harvest brings six times as many lots as an ordinary month', secret: 'the addresses and debts of customers',
  },
  {
    name: 'Lohit Waterworks', opening: 'Lohit Waterworks supplies a city through 900 kilometres of pipes. (1) Leaks are noticed only when a street is under water. (2) Clerks enter 9,000 changes of address a month into two programs, always in the same way. (3) City, builders and waterworks each have another list of who laid which pipe. (4) Some pipes burst after ten years, others last for eighty. No one knows the rule, but there are records of 40,000 repairs.',
    sense: 'meters in the pipes measure the pressure and report a sudden fall', click: 'a bot enters each change of address into both programs', share: 'city, builders and waterworks enter each pipe in one common record', learn: 'a program finds in 40,000 repairs which pipes are likely to burst next',
    rule: 'two people of the same name would be merged into one again and again', lie: 'a builder could enter a thicker pipe than was laid', bias: 'if poor districts have reported fewer leaks, the program will take their pipes for sound',
    work: 'the changes of address', cases: 9000, minutes: 2, part: 90, wage: 240, fee: 14_800, setup: 300_000, peak: 'when the yearly bills go out, twenty times as many people visit the website', secret: 'the names and the use of water of each home',
  },
  {
    name: 'Gharana Theatre', opening: 'Gharana Theatre plays in twelve towns and sells 8,000 tickets a month. (1) Costumes of silk go mouldy, as no one watches the air in the stores. (2) Clerks send out each ticket in the same nine clicks. (3) Halls, singers and the theatre dispute how many seats were sold, on which everyone’s share depends. (4) Some evenings are sold out and others half empty. No one knows why, but there are data on 7,000 evenings.',
    sense: 'sensors measure the moisture in the stores and report it at once', click: 'a bot sends out the tickets with the nine fixed clicks', share: 'halls, singers and theatre see each sold seat in one common record, and a smart contract can pay out the shares', learn: 'a program finds in 7,000 evenings what fills a hall, such as day, play and weather',
    rule: 'if a performance is moved, tickets with the old date would go on being sent', lie: 'a hall could leave seats sold for cash out of the record', bias: 'if new plays are missing in the data, the program will advise only what has always been played',
    work: 'the tickets', cases: 8000, minutes: 3, part: 80, wage: 180, fee: 12_600, setup: 270_000, peak: 'when the festival opens, half of a year’s tickets are asked for in one morning', secret: 'the card data of the guests',
  },
];

const inr = (n: number) => `₹ ${n.toLocaleString('en-IN')}`;
const hours = (w: Works) => (w.cases * w.part * w.minutes) / 6000;
const gross = (w: Works) => hours(w) * w.wage;

const match = (w: Works): Part => ({
  ask: `(a) Choose a technology for each of the four problems of ${w.name} and explain how it helps. (4 marks)`,
  title: '(a) Four problems, four tools',
  points: [
    `**Problem 1: Internet of Things.** Devices with an identity of their own measure and report over the network without anyone having to think of it. Here ${w.sense}.`,
    `**Problem 2: robotic process automation.** A software bot carries out frequent steps with fixed rules on the screen as a clerk would. Here ${w.click}. Exceptions go to people.`,
    `**Problem 3: blockchain.** Several parties who do not fully trust one another share one record, and nobody can alter an entry afterwards. Here ${w.share}. The matching of separate lists falls away.`,
    `**Problem 4: machine learning.** Where there are many examples but no known rule, a program finds the pattern by itself. Here ${w.learn}.`,
  ],
  guide: ['Sensors on the net, applied to problem 1', 'Software bot, applied to problem 2', 'Shared unalterable record, applied to problem 3', 'Learning from examples, applied to problem 4'],
});

const dangers = (w: Works): Part => ({
  ask: `(b) None of these tools runs by itself without risk. Name one danger each of the bot, the blockchain and machine learning at ${w.name}, with a remedy. (3 marks)`,
  title: '(b) Three dangers and remedies',
  points: [
    `**Bot.** It carries out a wrong or outdated rule every time without noticing it. For example, ${w.rule}. Remedy: limits, alarms, and people who look at odd cases.`,
    `**Blockchain.** It protects an entry against later change but does not make it true. For example, ${w.lie}. Remedy: a check on the spot or a second party that confirms the first entry.`,
    `**Machine learning.** It learns what the examples show, with all their gaps and prejudices. For example, ${w.bias}. Remedy: examine the data, test the results, and leave decisions of weight to people.`,
  ],
  guide: ['Bot repeats a wrong rule, with an example and a remedy', 'False first entry in the chain, with an example and a remedy', 'Gap or prejudice in the examples, with an example and a remedy'],
});

const bot = (w: Works): Part => ({
  ask: `(b) A bot for ${w.work} would cost ${inr(w.setup)} to set up and ${inr(w.fee)} a month. It can do ${w.part}% of the ${w.cases.toLocaleString('en-IN')} cases a month. A clerk needs ${w.minutes} minutes for a case and costs ${inr(w.wage)} an hour. After how many months is the cost earned back, if the time saved is used for other paid work? What else should be considered? (3 marks)`,
  title: '(b) Does the bot pay?',
  points: [
    `**Saving a month.** ${w.cases.toLocaleString('en-IN')} × ${w.part}% × ${w.minutes} ÷ 60 = ${hours(w).toLocaleString('en-IN')} hours. At ${inr(w.wage)} an hour, this is ${inr(gross(w))}. After the fee, ${inr(gross(w))} − ${inr(w.fee)} = ${inr(gross(w) - w.fee)} remain.`,
    `**Payback.** ${inr(w.setup)} ÷ ${inr(gross(w) - w.fee)} = ${Number(toDecimals(w.setup / (gross(w) - w.fee), 1))} months. After that, the bot brings a gain each month, as long as the number of cases does not fall.`,
    `**What else counts.** For ${100 - w.part}% of the cases people are still needed. The time saved is worth something only if it is used. On the other side, there are fewer typing errors, and the staff are freed from dull work.`,
  ],
  guide: ['Hours and money saved a month, less the fee', 'Payback period in months', 'Exceptions, use of the time saved, or gains in quality and mood'],
});

const cloud = (w: Works): Part => ({
  ask: `(b) Should ${w.name} hire computing power in the cloud? Give one reason in favour and one risk, and explain the choice between a public and a private cloud. (3 marks)`,
  title: '(b) Into the cloud?',
  points: [
    `**In favour.** Capacity grows and shrinks with demand, and no large purchase is needed at the start. Here ${w.peak}. Own machines would have to be large enough for the peak and would then stand idle.`,
    '**Risk.** The firm depends on the provider and on the line. Bills vary with use, an outage stops the work, and a change of provider can be costly. A plan for outages and agreed terms for leaving help against this.',
    `**Public or private?** A public cloud is open to any customer and is often cheaper. A private one serves a limited group with fixed rights. For ${w.secret}, protection comes first, so a private cloud or strict rights of access make sense.`,
  ],
  guide: ['Capacity by need or no large purchase, with the peak from the case', 'One risk such as lock-in, outage, varying bills or protection of data', 'Public and private cloud distinguished and applied to the data here'],
});

export const toolsUnit = sceneUnit<Works>('S16', 1, {
  title: 'Four problems and four tools',
  asks: 'Internet of Things, software bot, blockchain and machine learning matched with the problems of a firm, then three points on dangers, on the payback of a bot or on the cloud',
  scenes: WORKS,
  opening: (w) => w.opening,
  first: match,
  seconds: [dangers, bot, cloud],
  convention: 'Where figures are given, show your working and round months to one decimal place. Give each other point two or three sentences.',
  own: (w) => [w.sense, w.click, w.share, w.learn],
  watch: [
    'Ask what the trouble is before you name a tool: a missing value, dull work, distrust, or an unknown rule.',
    'A bot follows a rule. A learning program finds one. Do not mix them up.',
    'A blockchain does not prove that an entry was true.',
  ],
});
