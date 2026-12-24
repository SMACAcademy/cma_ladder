/** D04.d2: theory. Five steps of cleaning in the case of one firm, six validation checks, and the marks of good data. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, halves, numbered } from './D01.kit';
import { step, unitsFor } from './kit';

const STEPS = ['Remove duplicate and irrelevant entries', 'Put structural errors right', 'Look into outliers', 'Deal with missing values', 'Check the result'] as const;
interface Case { firm: string; what: string; use: string; does: [string, string, string, string, string]; checks: Record<Check, string> }
type Check = 'Data type' | 'Code' | 'Range' | 'Format' | 'Consistency' | 'Uniqueness';
const MEANS: Record<Check, string> = {
  'Data type': 'Is the entry of the right kind?', Code: 'Does it stand in a list of allowed values?', Range: 'Does it lie between two limits?',
  Format: 'Does it follow the pattern?', Consistency: 'Do two or more fields agree?', Uniqueness: 'Has the value been entered before?',
};
const CASES: Case[] = [
  {
    firm: 'Sharada Finance', what: 'has joined the borrower files of three small lenders that it took over', use: 'find out which borrowers pay late',
    does: ['Borrowers who had loans with two of the lenders stand twice; enquiries that never led to a loan do not belong here', 'One lender writes “Self-employed”, another “S/E”; amounts come in rupees and in thousands', 'A loan of ₹ 90 crore among loans near ₹ 5 lakh is compared with its papers', 'Incomes that are not on file are asked for; those still missing are marked as “not stated”', 'The number of loans and the total are compared with the ledgers of the three lenders'],
    checks: { 'Data type': 'the loan amount takes figures only', Code: 'the branch must stand in the list of branches', Range: 'the age of a borrower lies between 18 and 75', Format: 'the tax number has five letters, four digits and a letter', Consistency: 'the last instalment falls after the date of the loan', Uniqueness: 'no two loans have the same number' },
  },
  {
    firm: 'Kaustubh Stores', what: 'has put together the sales files of its web shop and its 18 counters', use: 'plan the stock for the festival season',
    does: ['Orders that the web shop sent twice are taken out once; gift vouchers are not goods, so they are left out', '“Blk”, “BLACK” and “black” become one colour', 'An order for 5,000 shirts is looked up, to see whether it was a real bulk order', 'Sizes missing on some bills are looked up by the stock code', 'Sales after cleaning are compared with the money banked'],
    checks: { 'Data type': 'the quantity takes figures only', Code: 'the stock code must stand in the catalogue', Range: 'the discount lies between 0% and 50%', Format: 'the date is written DD-MM-YYYY', Consistency: 'the parts of a bill add up to its total', Uniqueness: 'a bill number is used once' },
  },
  {
    firm: 'Vaidehi Hospital', what: 'has moved the records of its patients from two old systems into a new one', use: 'study how long patients stay',
    does: ['Patients known to both systems stand twice; records of visitors do not belong here', 'The wards are called “Ward 3”, “W3” and “Third ward”', 'A stay of 400 days is checked: it may be a true case or a wrong date', 'Dates of discharge that are missing are looked up in the ward books', 'The number of patients is compared with the admission register'],
    checks: { 'Data type': 'the temperature takes figures only', Code: 'the blood group must be one of eight', Range: 'the pulse lies between 20 and 250', Format: 'the patient number has two letters and six digits', Consistency: 'the discharge does not come before the admission', Uniqueness: 'no two patients have the same number' },
  },
  {
    firm: 'Garuda Freight', what: 'has collected trip sheets from 140 drivers for a year', use: 'find out what a trip costs on each route',
    does: ['Trip sheets handed in twice are taken out once; private trips do not belong here', '“Bombay” and “Mumbai” become one name; distances in miles become kilometres', 'A trip with 2,000 litres of fuel is compared with the fuel bill', 'Missing distances are taken from the usual length of the route, and marked as estimates', 'Fuel in the sheets is compared with the bills of the pumps'],
    checks: { 'Data type': 'the distance takes figures only', Code: 'the truck must stand in the register of trucks', Range: 'the load lies between 0 and 25 tonnes', Format: 'the number plate follows its pattern', Consistency: 'the arrival comes after the departure', Uniqueness: 'a trip sheet number is used once' },
  },
];
const TRAITS = ['**Valid**: the data follow the rules set for them.', '**Accurate**: they agree with the facts.', '**Complete**: nothing that is needed is missing.', '**Consistent**: no part contradicts another.'];
/** Part (d): one of two questions, with its answer and the two points marked. */
const LAST = [
  {
    ask: 'Why should the raw data be kept, and the changes written down?',
    title: 'Raw data and a log',
    text: 'A correction may turn out to be wrong, and then the raw data are the only way back. The log shows others what was changed and why, so that they can judge the result and repeat the work.',
    marks: ['raw data as the way back if a correction is wrong', 'the log lets others judge and repeat the work'],
  },
  {
    ask: 'State two benefits that clean data will bring to the firm.',
    title: 'Benefits of clean data',
    text: 'Decisions rest on figures that can be trusted, and nobody loses time in arguing about them. Errors that are counted by source also show where the entry of data has to be improved.',
    marks: ['first benefit, such as sounder and quicker decisions', 'second benefit, such as a view of where errors arise, or fewer complaints'],
  },
] as const;
const KEYS = Object.keys(MEANS) as Check[];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const out = rng.shuffle([...KEYS]).slice(0, 2);
  const last = rng.pick(LAST);
  const chosen = KEYS.filter((k) => !out.includes(k));
  return {
    prompt: {
      text: `${x.firm} ${x.what}. It wants to use the data to ${x.use}.\n\n(a) Describe five steps by which the data can be cleaned, and give an example from this case for each. (3 marks)\n(b) Explain these validation checks, with an example of each that suits the firm: ${chosen.map((c) => c.toLowerCase()).join(', ')}. (2 marks)\n(c) State four marks of good data. (1 mark)\n(d) ${last.ask} (1 mark)`,
    },
    conventions: ['The steps in (a) may be given in another order, if each still has what it needs.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Five steps of cleaning**', tables: [{ caption: `Cleaning the data of ${x.firm}`, head: ['Step', 'In this case'], rows: STEPS.map((s, i) => [`${i + 1}. ${s}`, x.does[i as 0]]) }] },
      { text: '**(b) Validation checks**', tables: [{ caption: 'Checks at entry', head: ['Check', 'Question', 'Example'], rows: chosen.map((c) => [c, MEANS[c], x.checks[c]]) }] },
      { text: `**(c) Marks of good data**\n${numbered(TRAITS)}` },
      { text: `**(d) ${last.title}**\n${last.text}` },
    ],
    guide: [
      ...halves(STEPS.map((s) => `Part (a): ${s.charAt(0).toLowerCase()}${s.slice(1)}, with an example`)),
      step(0.5, 'Part (a): the examples come from the case and not from a list learnt by heart'),
      ...halves(chosen.map((c) => `Part (b): ${c.toLowerCase()} check explained, with an example`)),
      step(1, 'Part (c): four marks of good data, half a mark for two'),
      ...halves(last.marks.map((m) => `Part (d): ${m}`)),
    ],
    watch: ['An outlier is looked into first. It is removed only if it is wrong or does not belong to the question.', 'A check shows that an entry is possible. It does not show that it is true.', 'Other examples earn the marks if they fit the firm.'],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(c.firm));
  if (x === undefined) return false;
  const [a, b] = [0, 1].map((i) => s.answer[i]?.tables?.[0]?.rows ?? []) as [string[][], string[][]];
  const asked = (/suits the firm: ([^.]+)\./.exec(s.prompt.text)?.[1] ?? '').split(', ');
  const last = LAST.find((l) => s.prompt.text.includes(l.ask));
  return last !== undefined && (s.answer[3]?.text ?? '').includes(last.text) && a.length === 5 && a.every((r, i) => r[1] === x.does[i as 0]) && asked.length === 4 && b.every((r, i) => (r[0] ?? '').toLowerCase() === asked[i] && r[2] === x.checks[r[0] as Check]) && answers(s, TRAITS);
}

export const cleaningUnit = unitsFor('D04')(2, 'Theory: cleaning the data of a firm', 'Five steps with examples, four validation checks, marks of good data, and the reason or the gain', { build, verify });
