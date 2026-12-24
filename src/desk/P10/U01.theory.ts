/** U01.d1 and U01.d2: theory. Two kinds of work set side by side, with three engagements to name; and the aims and limits of an audit, with a shareholder's complaint. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, up, type Point } from './U01.kit';

// ---------------------------------------------------------------- d1

interface Pair { a: string; b: string; rows: readonly (readonly [string, string, string])[] }
const PAIRS: readonly Pair[] = [
  {
    a: 'an audit of accounts', b: 'an investigation',
    rows: [
      ['Aim', 'An opinion on whether the accounts are true and fair', 'The answer to a special question, such as the true earnings of a business on sale'],
      ['Period', 'One year, as a rule', 'As many years as the question needs'],
      ['Report goes to', 'The owners, such as the members of a company', 'The person who asked for it, such as a buyer or a lender'],
      ['Evidence', 'Enough good evidence to persuade', 'Often evidence that settles the matter'],
      ['Procedure', 'Standards on Auditing are followed', 'No fixed set of steps; it goes as deep as the question needs'],
    ],
  },
  {
    a: 'accounting', b: 'auditing',
    rows: [
      ['Nature of the work', 'Recording transactions and preparing statements', 'Examining the finished statements and the evidence behind them'],
      ['Time', 'Day by day, through the year', 'Mostly after the records have been made'],
      ['Person', 'Staff of the business, who answer to the management', 'An independent person, who reports to the owners'],
      ['Result', 'Financial statements', 'A report with an opinion on the statements'],
      ['Rules followed', 'Accounting standards', 'Standards on Auditing'],
    ],
  },
  {
    a: 'a statutory audit', b: 'a voluntary audit',
    rows: [
      ['Origin', 'Ordered by a law', 'Arranged by agreement with the client'],
      ['Scope', 'Fixed by the law; the client cannot narrow it', 'Fixed by the agreement; it may be partial'],
      ['Qualification of the auditor', 'Laid down by the law, such as a chartered accountant in practice for a company', 'Not laid down by the law; the client chooses'],
      ['Powers and duties', 'Set by the law', 'Set by the agreement'],
      ['Report', 'In the form and to the persons named by the law', 'To the client, in the form agreed'],
    ],
  },
  {
    a: 'a continuous audit', b: 'a final audit',
    rows: [
      ['Time', 'Visits all through the year', 'One stretch after the books are closed'],
      ['Finding errors', 'Soon after they are made', 'Only after the year has ended'],
      ['Cost', 'Higher, as the visits are many', 'Lower'],
      ['Danger', 'Figures may be changed after they were checked', 'Little, as the books are closed; but the report may be late'],
      ['Suits', 'Large bodies with many transactions or weak controls', 'Small and medium businesses'],
    ],
  },
];

interface Job { text: string; kind: string; why: string }
const JOBS: readonly Job[] = [
  { text: 'The accounts of a company for the six months to 30 September are audited, as the directors want to pay a dividend in November.', kind: 'Interim audit', why: 'the accounts run up to a date within the year' },
  { text: 'An expert traces payments to suppliers who do not exist and prepares proof for a court.', kind: 'Forensic audit', why: 'a suspected fraud is followed up for use in law' },
  { text: 'A public body bought a costly car for its chairperson. The papers are in order, but the report asks whether the money should have been spent.', kind: 'Propriety audit', why: 'the good sense of the spending is in question, not its record' },
  { text: 'A professional checks whether a company has held its meetings, kept its registers and filed its returns as company law asks.', kind: 'Secretarial audit', why: 'compliance with corporate laws is the subject' },
  { text: 'The auditor puts questions about the unaudited results of a quarter and compares them with earlier ones, without full tests.', kind: 'Limited review', why: 'it rests on inquiry and comparison and gives less assurance than an audit' },
  { text: 'A partnership asks an accountant to examine nothing but its cash sales in the month of a festival.', kind: 'Partial audit', why: 'the client has named one area only' },
  { text: 'A team looks at why machines stand idle and how the departments of a mill could work together better.', kind: 'Operational audit', why: 'the efficiency of the daily work is examined' },
  { text: 'Reviewers find out whether a scheme for clean water has reached the villages that it was meant for.', kind: 'Performance audit', why: 'a programme is held against its goals' },
  { text: 'A cost accountant examines the records of material, labour and overheads of a cement plant.', kind: 'Cost audit', why: 'the cost records are the subject' },
  { text: 'Ten purchases are followed from the request for goods through the order, the receipt and the entry to the payment.', kind: 'Audit in depth', why: 'chosen transactions are followed through every stage' },
];

/** 'an audit of accounts' as the head of a column: 'Audit of accounts'. */
const named = (t: string) => up(t.replace(/^an? /, ''));

function buildPairs(rng: Rng): DeskSheet {
  const p = rng.pick(PAIRS);
  const rows = rng.shuffle(p.rows).slice(0, 4);
  const jobs = rng.shuffle(JOBS).slice(0, 3);
  return sheet({
    parts: [
      {
        ask: `Distinguish ${p.a} from ${p.b} on these four points: ${rows.map((r) => low(r[0])).join(', ')}.`,
        title: 'Points of difference',
        points: rows.map((r) => point(r[0], `${r[1]} | ${r[2]}`)),
        table: { caption: 'Points of difference', head: ['Point', named(p.a), named(p.b)] },
      },
      {
        ask: 'Name the kind of engagement in each of these cases, with a reason.',
        items: jobs.map((j) => j.text),
        title: 'The three engagements',
        points: jobs.map((j) => point(j.kind, `${j.why}.`, `${low(j.kind)}, since ${j.why}`)),
      },
    ],
    watch: [
      'Write **both sides** of each point next to each other. One side alone earns half the mark.',
      'In part (b) the name without a reason earns half the mark.',
      'Look for the real question in each case: time, extent, or subject.',
    ],
  });
}

function checkPairs(s: DeskSheet): boolean {
  const p = PAIRS.find((x) => s.prompt.text.includes(`Distinguish ${x.a} from ${x.b} `));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const said = s.answer[1]?.text ?? '';
  const asked = /points: ([^.]+)\./.exec(s.prompt.text)?.[1]?.split(', ') ?? [];
  return (
    p !== undefined && rows.length === 4 && asked.length === 4 &&
    rows.every((r, i) => low(r[0] as string) === asked[i] && p.rows.some((x) => x[0] === r[0] && x[1] === r[1] && x[2] === r[2])) &&
    JOBS.filter((j) => s.prompt.text.includes(j.text)).every((j) => said.includes(`**${j.kind}**: ${j.why}`)) && JOBS.filter((j) => s.prompt.text.includes(j.text)).length === 3
  );
}

// ---------------------------------------------------------------- d2

/** The limits, each with an example from one of the clients. */
type Limit = 'estimates' | 'evidence' | 'samples' | 'controls' | 'time';
const LIMITS: Record<Limit, readonly [string, string]> = {
  estimates: ['Estimates in the accounts', 'some figures rest on judgement about the future, and cannot be proved right'],
  evidence: ['Evidence that only persuades', 'papers may be forged and answers incomplete, and the auditor has no power to search'],
  samples: ['Testing of samples', 'only a part of the items is examined, so a misstatement may lie in the rest'],
  controls: ['Weak points of internal control', 'people may act together, or a manager may override the rules'],
  time: ['Time and cost', 'the report must come in reasonable time and at a cost in keeping with its worth'],
};
interface Client { name: string; what: string; examples: Record<Limit, string>; complaint: string; material: boolean; reply: string }
const CLIENTS: readonly Client[] = [
  {
    name: 'Tungabhadra Pumps Ltd.', what: 'makes water pumps and has a turnover of ₹ 90 crore',
    examples: { estimates: 'the cost of repairs under guarantee', evidence: 'a delivery note signed by a driver who never came', samples: '150 of 11,000 sales invoices', controls: 'a storekeeper and a gatekeeper who steal together', time: 'counting every bolt in six stores' },
    complaint: 'a clerk had stolen stamps and tea worth ₹ 6,000', material: false,
    reply: 'a loss of ₹ 6,000 does not change what these accounts tell a reader. An audit gives reasonable assurance on material misstatements and does not aim to find every theft',
  },
  {
    name: 'Sharavati Hotels Ltd.', what: 'runs nine hotels and has a turnover of ₹ 60 crore',
    examples: { estimates: 'the useful life of new kitchens', evidence: 'a guest list drawn up only for the auditor', samples: 'the bills of 20 days out of 365', controls: 'a manager who orders the cashier to leave out some rooms', time: 'checking every restaurant bill of the year' },
    complaint: 'false guest bills had raised the sales by ₹ 9 crore, and the auditor had not looked into a sharp rise in unpaid bills', material: true,
    reply: 'sales that are ₹ 9 crore too high are a material misstatement. The auditor saw a warning sign and did not follow it up, so the limits of an audit are no excuse',
  },
  {
    name: 'Meghna Paper Ltd.', what: 'makes paper and has a turnover of ₹ 140 crore',
    examples: { estimates: 'the allowance for customers who may not pay', evidence: 'a letter from a supplier that a manager wrote', samples: '80 of 4,000 purchase invoices', controls: 'two clerks who sign for each other', time: 'weighing every roll of paper in stock' },
    complaint: 'a postage account had been overstated by ₹ 2,400 through a typing mistake', material: false,
    reply: 'a slip of ₹ 2,400 would influence nobody who reads these accounts. The opinion is on the accounts as a whole and not on every figure',
  },
  {
    name: 'Kaveri Seeds Ltd.', what: 'sells seeds to farmers and has a turnover of ₹ 45 crore',
    examples: { estimates: 'the value of seeds that may go bad', evidence: 'a farmer’s receipt with a false thumb mark', samples: '60 of 2,500 dealers asked to confirm their balance', controls: 'a director who has a payment passed without papers', time: 'visiting every dealer in four states' },
    complaint: 'half of the stock shown, worth ₹ 7 crore, did not exist, and the auditor had never attended a count', material: true,
    reply: 'stock of ₹ 7 crore that is not there is a material misstatement. The auditor left out a basic test, and no limit of an audit excuses that',
  },
];

const AIMS: readonly Point[] = [
  point('Opinion', 'the main aim is an opinion on whether the accounts give a true and fair view.', 'main aim: opinion on the true and fair view'),
  point('Reasonable assurance', 'the auditor needs a high, but not complete, level of assurance that the accounts are free from material misstatement, through fraud or error.', 'reasonable assurance about material misstatement'),
];

function buildAims(rng: Rng): DeskSheet {
  const c = rng.pick(CLIENTS);
  const limits = rng.shuffle(Object.keys(LIMITS) as Limit[]).slice(0, 3);
  return sheet({
    story: `${c.name} ${c.what}. It received a clean audit report. Later it came to light that ${c.complaint}. A shareholder writes: “The audit was useless. You are paid to find everything.”`,
    parts: [
      { ask: 'State the main aim of the audit of a company’s accounts, and how sure the auditor must be.', title: 'Aim of the audit', points: AIMS, after: 'Finding fraud and error is a secondary aim. Preventing them is first of all the duty of the management.' },
      {
        ask: `Explain these three limits of an audit, each with an example that could arise in this company: ${limits.map((l) => low(LIMITS[l][0])).join('; ')}.`,
        title: 'Limits of an audit',
        points: limits.map((l) => point(LIMITS[l][0], `${LIMITS[l][1]}. Example: ${c.examples[l]}.`, `${low(LIMITS[l][0])}, with an example`)),
      },
      {
        ask: 'Is the complaint of the shareholder justified? Give your reasons.',
        title: 'The complaint',
        points: [
          point('Conclusion', c.material ? 'yes, the complaint is justified in this case, although nobody can “find everything”.' : 'no, the complaint is not justified.', c.material ? 'the complaint is justified in this case' : 'the complaint is not justified'),
          point('Reason', `${c.reply}.`, c.material ? 'the misstatement is material, and a needed step was left out' : 'the amount is not material, and an audit does not promise to find everything'),
        ],
      },
    ],
    watch: [
      'Do not make the finding of fraud the main aim of the audit.',
      'Take the examples from the company in the question. Others that fit are as good.',
      'Before you answer (c), ask two things: is the amount material, and did the auditor leave out a step?',
    ],
  });
}

function checkAims(s: DeskSheet): boolean {
  const c = CLIENTS.find((x) => s.prompt.text.startsWith(x.name));
  if (c === undefined) return false;
  // Read from the complaint itself: crores are material here, a few thousand rupees are not.
  const material = /₹ \d+ crore/.test(/came to light that (.+?)\. A shareholder/.exec(s.prompt.text)?.[1] ?? '');
  const limits = (Object.keys(LIMITS) as Limit[]).filter((l) => s.prompt.text.includes(low(LIMITS[l][0])));
  const said = s.answer.map((a) => a.text);
  return limits.length === 3 && limits.every((l) => (said[1] ?? '').includes(`Example: ${c.examples[l]}.`)) && (said[2] ?? '').includes(material ? '**Conclusion**: yes' : '**Conclusion**: no');
}

export const pairsUnit = theoryUnit('U01', 1, 'Theory: two kinds of work side by side', 'Four points of difference, then three engagements named with reasons', buildPairs, checkPairs);
export const aimsUnit = theoryUnit('U01', 2, 'Theory: aims and limits of an audit', 'The aim, three limits with examples, and a reply to a shareholder', buildAims, checkAims);
