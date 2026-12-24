/** N18.d3: a case without figures. A family of tools for each of four tasks, then the order of the work before a purchase, the way of the data, or the people behind the tool. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { cap, guidePart, listPart, sevenPoints, type Part } from './N17.kit';

interface Task { task: string; fact: string }
interface Case {
  firm: string;
  story: string;
  sheet: Task;
  bi: Task;
  lang: Task;
  move: Task;
  /** A word that departments understand in different ways. */
  term: string;
  first: string;
  second: string;
  /** Fault in the records. */
  fault: string;
  raw: string;
  user: string;
}
const CASES: Case[] = [
  {
    firm: 'Jivika Hospitals', story: 'runs six hospitals',
    sheet: { task: 'a plan for the spending of one summer party', fact: 'It has some thirty lines, is made once, and one person looks after it' },
    bi: { task: 'the free beds of all hospitals', fact: 'The heads of all wards look at this figure several times a day and need the same number' },
    lang: { task: 'a study of why patients come back within a month', fact: 'Five possible causes must be weighed against each other in the records of ten years, and the study is to be repeated each year in the same way' },
    move: { task: 'one common file of patients', fact: 'Each hospital writes names and dates in its own way, and new records come in every night' },
    term: 'free bed', first: 'nurses count a bed as free when it is empty', second: 'the office only when it has been cleaned', fault: 'many patients appear under two spellings', raw: 'X-ray pictures and notes of doctors', user: 'the young doctor who once studied statistics',
  },
  {
    firm: 'Payal Hotels', story: 'owns nine hotels',
    sheet: { task: 'a list of prices for a trade fair next month', fact: 'It concerns forty rooms in one hotel and is needed once' },
    bi: { task: 'the bookings for the coming weeks', fact: 'Nine managers and the head office want to see them each morning, on one page and in the same form' },
    lang: { task: 'a forecast of cancellations', fact: 'The firm wants to try several methods on two million old bookings and to see later how each result was reached' },
    move: { task: 'one store for bookings', fact: 'Bookings come from three websites and the front desks, with other codes for the same type of room' },
    term: 'booked room', first: 'the front desk counts a room when the guest has paid', second: 'the website when the guest has clicked', fault: 'some bookings stand in the list twice', raw: 'photos of rooms and comments of guests', user: 'the assistant of the owner',
  },
  {
    firm: 'Tamanna Farms', story: 'grows and sells vegetables at five places',
    sheet: { task: 'the cost of a new fence', fact: 'Eight offers must be compared once, by one person' },
    bi: { task: 'the stock in the cold stores', fact: 'Buyers, drivers and the five shops look at it all day, and somebody must be called when a store gets too warm' },
    lang: { task: 'a study of what drives the harvest', fact: 'Rain, soil, seed and day of sowing work together, and a trained analyst is at hand' },
    move: { task: 'the harvest records of all five places', fact: 'They weigh in different units, and the figures arrive every evening in five kinds of files' },
    term: 'harvest', first: 'the fields report what was picked', second: 'the shops what could be sold', fault: 'on some days, no weight was entered, and the system wrote nil', raw: 'pictures from drones and readings from the soil', user: 'the trained analyst',
  },
  {
    firm: 'Minakshi Transport', story: 'runs buses in three states',
    sheet: { task: 'a roster for the drivers of one school trip', fact: 'It holds three buses and six names and is needed on one day' },
    bi: { task: 'the punctuality of the lines', fact: 'All depot heads discuss it every Monday, and until now each brings other figures' },
    lang: { task: 'a test of what makes buses late', fact: 'Road, driver, hour and weather must be parted in four years of trips, and the steps of the test must be open to a check' },
    move: { task: 'one file of all trips', fact: 'The ticket machines, the fuel cards and the workshop each keep their own numbers for the same bus' },
    term: 'late', first: 'one depot counts from the first minute', second: 'another only from the tenth', fault: 'cancelled trips are marked as being on time', raw: 'recordings of calls and pictures from the bus cameras', user: 'the youngest clerk in the head office',
  },
];

const four = (x: Case, order: readonly ('sheet' | 'bi' | 'lang' | 'move')[]): Part => {
  const text: Record<'sheet' | 'bi' | 'lang' | 'move', readonly [string, string]> = {
    sheet: [`**A spreadsheet for ${x.sheet.task}.** ${x.sheet.fact}. Cells and a few formulas are enough. Anything larger would cost more than it brings.`, `Spreadsheet: ${x.sheet.task}`],
    bi: [`**A business intelligence tool for ${x.bi.task}.** ${x.bi.fact}. A dashboard draws on one source, so nobody works with a private copy. It renews itself with the data.`, `Business intelligence tool: ${x.bi.task}`],
    lang: [`**A statistical language or package for ${x.lang.task}.** ${x.lang.fact}. A dashboard shows figures but does not test causes or methods. A written program can be run again and checked line by line.`, `Statistical language or package: ${x.lang.task}`],
    move: [`**A data transformation tool for ${x.move.task}.** ${x.move.fact}. The tool extracts the data, brings them into one form and loads them into a common store. It runs by itself at fixed times.`, `Transformation tool: ${x.move.task}`],
  };
  return {
    ask: `(a) The firm has four tasks:\n${order.map((o, i) => `${i + 1}. ${x[o].task}`).join('\n')}\n\nRecommend a family of tools for each and give the reason from the case. Use each family once. Names of products are not needed. (4 marks)`,
    title: '(a) A family of tools for each task',
    points: order.map((o) => text[o][0]),
    guide: order.map((o) => text[o][1]),
  };
};

const SECOND: Record<'before' | 'way' | 'people', (x: Case) => Part> = {
  before: (x) => ({
    ask: `(b) The owner wants to buy the dashboard this week. Give three things that the firm should do before, or together with, the purchase, and end with a clear recommendation. (3 marks)`,
    title: '(b) Before the purchase',
    points: [
      `**Agree on the terms.** Today, ${x.first}, ${x.second}. As long as “${x.term}” has two meanings, a dashboard will show a quarrel in colour. One meaning must be written down for all.`,
      `**Clean the records.** In this case, ${x.fault}. A tool passes such faults on without a word. The firm must correct them and stop new ones at the point of entry.`,
      `**Begin small.** I recommend that the firm does not buy for all places at once. It should try the tool for ${x.bi.task} at two places for some weeks, compare its totals with the old records, and buy only if they agree.`,
    ],
    guide: [`One meaning of “${x.term}”`, `Records corrected: ${x.fault}`, 'A trial at two places, checked against the old records, and a recommendation'],
  }),
  way: (x) => ({
    ask: `(b) Describe in three points the way of the data from the daily systems to the reader of a report. Say also where the firm should keep its ${x.raw}, and what you recommend as a check. (3 marks)`,
    title: '(b) The way of the data',
    points: [
      `**Extract, transform, load.** Copies of the records are taken from the daily systems into a staging area. There they get one form. This is also the place to deal with the fact that ${x.fault}. Then they are loaded into a data warehouse.`,
      `**Two stores for two kinds of data.** The warehouse holds clean tables for the whole firm. The ${x.raw} have no such form. They belong in a data lake, raw and with a list of what is there.`,
      `**A check at each step.** I recommend that the firm compares the number of records and one total before and after each transfer, every time. Otherwise, lost or doubled records are noticed only by the reader of the report, if at all.`,
    ],
    guide: [`Extract to a staging area, transform, load: ${x.fault}`, `Warehouse for tables, lake for ${x.raw}`, 'Records and totals compared after each transfer'],
  }),
  people: (x) => ({
    ask: `(b) Only ${x.user} can write programs. The owner says: “Then this person will do all our figures from now on.” Name two risks and recommend a better way. (3 marks)`,
    title: '(b) One person for all figures',
    points: [
      `**The firm hangs on one person.** If ${x.user} is ill or leaves, nobody can run or change the programs. The study would stop, and nobody could explain the old results.`,
      '**Nobody checks the work.** A wrong step in a program gives a wrong figure that looks as neat as a right one. If only one person can read the program, the fault stays.',
      `**A better way.** I recommend that a second person is trained, that the steps are explained by comments in the program, and that ${x.user} works only on ${x.lang.task}. For simple reports, users can help themselves with the dashboard. For small tasks like ${x.sheet.task}, anybody can use a spreadsheet.`,
    ],
    guide: [`Loss of ${x.user}`, 'No second pair of eyes on the program', 'A second person, comments, and simple tasks left to others'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const order = rng.shuffle(['sheet', 'bi', 'lang', 'move'] as const);
  const [a, b] = [four(x, order), SECOND[rng.pick(['before', 'way', 'people'] as const)](x)];
  const facts = rng.shuffle([
    ...order.map((o) => `${cap(x[o].task)}: ${x[o].fact.charAt(0).toLowerCase()}${x[o].fact.slice(1)}.`),
    `The word “${x.term}”: ${x.first}, ${x.second}.`,
    `In the records, ${x.fault}.`,
  ]);
  return {
    prompt: { text: `${x.firm} ${x.story}. Up to now, all figures are kept in private files. These facts are known:\n${facts.map((f) => `- ${f}`).join('\n')}\n\n${a.ask}\n\n${b.ask}` },
    conventions: ['Give each point two to four sentences and link it to a fact of the case. No figures are needed.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Start from the task: its size, how often it comes, and who uses the result.',
      'A tool that moves data does not analyse them, and a tool that shows them does not test causes.',
      'End part (b) with a recommendation and not with a list of functions.',
    ],
  };
}
export const toolsUnit = unitsFor('N18')(3, 'Four tasks, four families of tools', 'A family of tools for each task of a firm, and what must be settled before a purchase, on the way of the data, or about the people', { build, verify: sevenPoints });
