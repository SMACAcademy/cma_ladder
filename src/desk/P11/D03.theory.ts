/** D03.d1: theory. The functions of data processing found in the work of one firm, and its files put under levels of risk. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, dashed, low } from './D01.kit';
import { step, unitsFor } from './kit';

const FUNCTIONS = ['Validation', 'Sorting', 'Classification', 'Aggregation', 'Summarisation', 'Analysis'] as const;
type Fn = (typeof FUNCTIONS)[number];
const MEANS: Record<Fn, string> = {
  Validation: 'makes sure that data are correct before use',
  Sorting: 'puts items in an order',
  Classification: 'puts items of the same kind into groups',
  Aggregation: 'brings data from several places together',
  Summarisation: 'reduces many entries to a few figures',
  Analysis: 'looks for patterns and causes',
};
const LEVELS = ['Low', 'Moderate', 'High'] as const;
const REASONS = { Low: 'It is open to the public.', Moderate: 'It is for use inside, and a leak would do limited harm.', High: 'A leak would do grave harm to people or to the firm.' } as const;
const CARE = { Low: 'Anybody may read it, but only a few may change it', Moderate: 'All staff may read it, after log-in', High: 'Only named persons may open it; it is encrypted, and each access is recorded' } as const;
interface Case { firm: string; what: string; acts: Record<Fn, string>; files: Record<(typeof LEVELS)[number], string>; basis: [string, string, string] }
const CASES: Case[] = [
  {
    firm: 'Tungabhadra Insurance', what: 'settles 6,000 health claims a month',
    acts: {
      Validation: 'A program refuses claims with a hospital stay that ends before it begins', Sorting: 'Claims are listed from the oldest to the newest', Classification: 'Claims are put under the heads surgery, illness and accident',
      Aggregation: 'Claim files of nine offices are brought into one', Summarisation: 'The 6,000 claims of a month are reduced to four totals', Analysis: 'A team finds out why claims from one town are twice as high as elsewhere',
    },
    files: { Low: 'the list of network hospitals on the website', Moderate: 'the duty chart of the claims desk', High: 'the medical reports of patients' },
    basis: ['a program looks for the names of illnesses in each file', 'all files from the claims program are locked', 'the officer who writes a note marks it as secret'],
  },
  {
    firm: 'Hooghly Traders', what: 'sells spare parts from 25 counters',
    acts: {
      Validation: 'Bills with a part number that does not exist are sent back', Sorting: 'Unpaid bills are arranged by due date', Classification: 'Parts are divided into engine, brake and body parts',
      Aggregation: 'The daily files of all 25 counters are joined', Summarisation: 'A month of bills is reduced to sales, returns and average bill', Analysis: 'The buyer studies why brake parts sell faster after the rains',
    },
    files: { Low: 'the printed catalogue', Moderate: 'the internal telephone list', High: 'the bank passwords of the firm' },
    basis: ['a program searches files for account numbers', 'whatever lies in the folder of the finance head is locked', 'staff choose a level from a list when they save a file'],
  },
  {
    firm: 'Nandadevi University', what: 'has 18,000 students in 11 colleges',
    acts: {
      Validation: 'Marks above the maximum are refused at entry', Sorting: 'Students are listed by rank', Classification: 'Students are divided into day scholars and boarders',
      Aggregation: 'Fee records of the 11 colleges are put together', Summarisation: 'All marks of a subject are reduced to the pass rate and the mean', Analysis: 'The dean looks into the link between attendance and results',
    },
    files: { Low: 'the calendar of holidays on the website', Moderate: 'the room plan for staff meetings', High: 'question papers before the date of the test' },
    basis: ['a program reads files for the word “question paper”', 'files made in the month before a test are locked', 'a teacher marks each file by hand'],
  },
  {
    firm: 'Periyar Tyres', what: 'makes 4,000 tyres a day in three plants',
    acts: {
      Validation: 'Weights below zero from a faulty scale are thrown out', Sorting: 'Machines are arranged from the most stoppages to the fewest', Classification: 'Faulty tyres are grouped into cracks, bubbles and wrong size',
      Aggregation: 'Output files of the three plants are united', Summarisation: 'The output of the month is reduced to tyres made and share of waste', Analysis: 'An engineer finds that bubbles go up when the steam pressure drops',
    },
    files: { Low: 'an advertisement for a new tyre', Moderate: 'the menu and rota of the canteen', High: 'the secret rubber mixture' },
    basis: ['a program looks for the names of chemicals in each file', 'all files from the laboratory computers are locked', 'the chemist marks each report before saving it'],
  },
];
const BASES = ['Content', 'Context', 'User'] as const;

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const acts = rng.shuffle(FUNCTIONS.map((f) => x.acts[f]));
  const files = rng.shuffle([...LEVELS]).map((l) => x.files[l]);
  const rules = rng.shuffle([...x.basis]);
  return {
    prompt: {
      text: `${x.firm} ${x.what}. Among its tasks are these:\n${dashed(acts.map((a) => `${a}.`))}\n\n(a) Name the function of data processing that each task belongs to, and explain each function in a few words. (3 marks)\n(b) The management wants to classify its files by the harm that a leak would do: low, moderate or high risk. Put these three under the right level, with a reason, and say how each should be protected: ${files.join('; ')}. (3 marks)\n(c) Three rules for classifying are proposed: ${rules.join('; ')}. Which one goes by content, which by context and which by user? (1 mark)`,
    },
    conventions: ['Take summarisation as reducing many entries of one set to a few figures, and aggregation as bringing data from several places together.', 'Low risk means open to the public, moderate risk means for use inside the firm, and high risk means that a leak would do grave harm.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Functions of data processing**', tables: [{ caption: `Processing at ${x.firm}`, head: ['Function', 'What it does', 'Task'], rows: FUNCTIONS.map((f) => [f, MEANS[f], x.acts[f]]) }] },
      { text: '**(b) Levels of risk**', tables: [{ caption: 'Files and their protection', head: ['Level', 'File', 'Reason', 'Protection'], rows: LEVELS.map((l) => [l, x.files[l], REASONS[l], CARE[l]]) }] },
      { text: `**(c) Basis of classification**\n${dashed(BASES.map((b, i) => `**${b}**: ${x.basis[i]}.`))}` },
    ],
    guide: [
      ...FUNCTIONS.map((f) => step(0.5, `Part (a): ${low(f)} matched and explained`)),
      ...LEVELS.map((l) => step(1, `Part (b): the file of ${low(l)} risk, with a reason and a fitting protection`)),
      step(1, 'Part (c): content, context and user matched with the three rules'),
    ],
    watch: [
      'Joining files is aggregation. Shortening them is summarisation.',
      'An order is sorting. Groups are classification.',
      'By content, the file itself is read. By context, only the facts around it count, such as its folder, its date or its program.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(c.firm));
  if (x === undefined) return false;
  const [a, b] = [0, 1].map((i) => s.answer[i]?.tables?.[0]?.rows ?? []) as [string[][], string[][]];
  return (
    a.length === 6 && a.every((r) => r[2] === x.acts[r[0] as Fn] && s.prompt.text.includes(`- ${r[2]}.`)) &&
    b.length === 3 && b.every((r) => r[1] === x.files[r[0] as 'Low'] && s.prompt.text.includes(r[1])) &&
    answers(s, BASES.map((k, i) => `**${k}**: ${x.basis[i]}.`))
  );
}

export const functionsUnit = unitsFor('D03')(1, 'Theory: functions of processing, and levels of risk', 'Six tasks matched with functions, three files put under levels, and three rules named', { build, verify });
