/** U03.d1 and U03.d2: theory. The letter, the programme and the owner of the papers; and a line of the accounts taken apart into its assertions, with the evidence for each. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Part, type Point } from './U01.kit';

// ---------------------------------------------------------------- d1

const LETTER: readonly Point[] = [
  point('Aim and scope', 'what is to be audited, for which period, and under which accounting rules.'),
  point('Duties of the management', 'it prepares the accounts, keeps sound controls and gives access to all records and persons needed.'),
  point('Duties of the auditor', 'the auditor follows the auditing standards, gets reasonable assurance and gives an opinion.'),
  point('Limits', 'some misstatements may stay undetected, since tests are made on samples and controls can fail.'),
  point('Report', 'the expected form of the report, although not the opinion itself.'),
];
const half = (p: Point): Point => ({ ...p, marks: 0.5 });

const PROGRAMME: readonly { ask: string; title: string; points: readonly Point[] }[] = [
  { ask: 'State two merits and two dangers of a written audit programme.', title: 'Audit programme', points: [point('Merit: order', 'the work is shared out, and open steps can be seen at any time.', undefined, 0.5), point('Merit: proof', 'the signed steps, with the papers behind them, show what was done and by whom.', undefined, 0.5), point('Danger: mechanical work', 'the staff may tick steps and pass over what is unusual.', undefined, 0.5), point('Danger: a known pattern', 'if the steps never change, the client’s staff learn what is not tested.', undefined, 0.5)] },
  { ask: 'Distinguish the overall audit strategy from the audit programme, with an example of each.', title: 'Strategy and programme', points: [point('Strategy', 'it sets scope, timing and direction. Example: visit six of the 20 branches, and put experienced people on stock.', 'strategy: broad direction, with an example'), point('Programme', 'it lists the detailed steps, with persons and dates. Example: trace 40 receipts of the cash book to the bank statement.', 'programme: detailed steps, with an example')] },
  { ask: 'Distinguish the permanent audit file from the current audit file, with two examples of each.', title: 'Permanent and current file', points: [point('Permanent file', 'papers that are useful year after year, such as the articles of association and long-term contracts.', 'permanent file, with two examples'), point('Current file', 'papers for the audit of this year, such as this year’s programme and the confirmations of customers.', 'current file, with two examples')] },
];

interface Case { text: string; key: RegExp; first: string; points: readonly Point[] }
const CASES: readonly Case[] = [
  {
    text: 'The audit is over and the fee has been paid. The client orders the auditor to hand over all working papers.', key: /orders the auditor to hand over/, first: 'the client has no right',
    points: [point('Owner', 'the client has no right to them. The working papers are the property of the auditor, who made them to support the opinion.', 'the papers are the property of the auditor'), point('What the auditor may do', 'extracts or copies may be given to the client, but only as the auditor thinks fit and without harm to the audit.', 'extracts at the auditor’s discretion'), point('Keeping', 'the auditor has to keep the file, ordinarily for at least seven years from the date of the report.', 'the file is kept for at least seven years')],
  },
  {
    text: 'A rival of the client offers the auditor money for a look at the working papers. The auditor argues that an owner may show them to anybody.', key: /rival of the client/, first: 'the argument is wrong',
    points: [point('Owner', 'the papers do belong to the auditor, but the argument is wrong, because ownership is not the only question.', 'ownership is admitted, but does not settle the matter'), point('Confidentiality', 'what was learnt in the audit may not be passed on without the client’s consent or a legal duty.', 'the contents are confidential'), point('Result', 'the offer must be refused. The duty of silence goes on after the audit has ended.', 'refuse; the duty outlasts the audit')],
  },
  {
    text: 'A court orders the auditor to produce the working papers. The client forbids it.', key: /court orders the auditor/, first: 'the papers have to be produced',
    points: [point('Rule', 'the contents of working papers are confidential, and the client may as a rule expect silence.', 'the rule of confidentiality'), point('Exception', 'confidentiality gives way where the law requires disclosure, as an order of a court does.', 'the law overrides it'), point('Result', 'the papers have to be produced to the court, and the client’s ban has no effect. Nobody else is shown them.', 'produce them, to the court only')],
  },
  {
    text: 'To save space, an audit firm wants to destroy an audit file two years after the date of its report.', key: /destroy an audit file/, first: 'the file must be kept',
    points: [point('Period', 'the file must be kept. SQC 1 asks for a period that is ordinarily not less than seven years from the date of the auditor’s report.', 'at least seven years from the date of the report'), point('Reason', 'the file is the proof that the work was done by the standards, if the opinion is questioned later.', 'the file supports the opinion'), point('Another way', 'space can be saved by electronic files, if they are safe, complete and readable when needed.', 'electronic files are allowed if safe')],
  },
];

function buildPapers(rng: Rng): DeskSheet {
  const programme = rng.pick(PROGRAMME);
  const c = rng.pick(CASES);
  const points = rng.shuffle(LETTER).slice(0, 4).map(half);
  return sheet({
    parts: [
      { ask: 'State four matters that an engagement letter deals with.', title: 'Engagement letter', points, after: 'Fees, dates of visits and lists of papers may be added.' },
      { ask: programme.ask, title: programme.title, points: programme.points },
      { ask: `${c.text} Discuss.`, title: 'The case', points: c.points },
    ],
    watch: [
      'Never write that the letter promises a clean opinion or the discovery of all frauds.',
      'Keep three questions apart in part (c): who owns the papers, who may see them, and how long they are kept.',
      'Any four fitting matters earn the marks in part (a).',
    ],
  });
}
const checkPapers = (s: DeskSheet): boolean => {
  const c = CASES.find((x) => x.key.test(s.prompt.text));
  const p = PROGRAMME.find((x) => s.prompt.text.includes(x.ask));
  return c !== undefined && p !== undefined && (s.answer[2]?.text ?? '').includes(c.first) && p.points.every((x) => (s.answer[1]?.text ?? '').includes(x.text)) && (s.answer[0]?.text.match(/^\d\. /gm) ?? []).length === 4;
};

// ---------------------------------------------------------------- d2

type Claim = 'Existence' | 'Completeness' | 'Rights' | 'Valuation';
interface LineItem { text: string; name: string; claims: Record<Claim, readonly [string, string]> }
/** For each claim: what it says of this item, and evidence that bears on it. */
const ITEMS: readonly LineItem[] = [
  { text: 'Stock of finished shoes, ₹ 48 lakh', name: 'stock', claims: { Existence: ['The shoes are there on 31 March', 'Attend the count and make test counts from the list to the shelves'], Completeness: ['All shoes that are owned are on the list', 'Pick shoes on the shelves and look for them on the list; ask about goods at dealers'], Rights: ['The shoes belong to the company', 'Read invoices and storage contracts for goods held for others'], Valuation: ['The amount is cost, or less if they will sell for less', 'Check the cost on invoices and the prices got after the year end'] } },
  { text: 'Trade receivables, ₹ 72 lakh', name: 'debtors', claims: { Existence: ['The customers really owe these sums', 'Write to customers and have the replies sent straight to the auditor'], Completeness: ['All debts on 31 March are on the list', 'Trace delivery notes of March to the invoices and the ledger'], Rights: ['The debts still belong to the company', 'Read bank letters and contracts to see whether debts have been sold or pledged'], Valuation: ['The debts can be collected at this amount', 'Study the ages of the debts and the receipts after the year end'] } },
  { text: 'Delivery vans, ₹ 60 lakh', name: 'vans', claims: { Existence: ['The vans are there', 'Look at the vans and match their numbers with the register'], Completeness: ['All vans that are owned are in the register', 'Pick vans in the yard and look for them in the register; look through repairs for purchases'], Rights: ['The vans belong to the company', 'See the registration papers, the invoices and any loan or lease contract'], Valuation: ['Cost less depreciation is correct', 'Check the cost on invoices and work out the depreciation again'] } },
  { text: 'Balance at bank, ₹ 35 lakh', name: 'bank balance', claims: { Existence: ['The money is in the account on 31 March', 'Get a letter from the bank, sent straight to the auditor'], Completeness: ['All bank accounts are in the books', 'Ask the bank to list every account, and look through minutes for accounts opened'], Rights: ['The company may use the money freely', 'Look in the bank’s letter for accounts held as security'], Valuation: ['The balance is stated at the right amount', 'Test the bank reconciliation and follow open cheques into April'] } },
];
const CLIENTS = ['Himgiri Clocks Ltd.', 'Tapi Leather Ltd.', 'Sutlej Traders Ltd.', 'Bhima Electricals Ltd.'] as const;

const RULES: readonly Point[] = [
  point('Source', 'evidence from outside is as a rule more reliable than evidence made by the client. A bank’s letter is better than the client’s cash book.', 'outside evidence is better, with an example'),
  point('Way', 'evidence that the auditor gets directly is as a rule more reliable than evidence that passes through other hands. A count that the auditor attends is better than a count sheet handed over later.', 'direct evidence is better, with an example'),
  point('Form', 'written evidence is as a rule more reliable than oral evidence, and an original more than a copy. A signed contract is better than what somebody remembers of it.', 'written and original evidence is better, with an example'),
  point('Controls', 'the client’s own records are more reliable when its controls work well. A stock register that is checked against counts each month is better than one that nobody checks.', 'good controls make inside evidence better, with an example'),
];

const DIRECTIONS: readonly { ask: string; answer: Point }[] = [
  { ask: 'An auditor starts from the entries in the books and looks for the papers behind them. Which error can this test never find?', answer: point('Items left out', 'what was never entered cannot be found from the entries. For this the test has to start outside the books, for example from the delivery notes.', 'items that were left out, with the test that finds them') },
  { ask: 'An auditor starts from delivery notes and looks for the entries in the sales book. Which error can this test never find?', answer: point('False sales', 'a false sale has no delivery note, so it is never picked. For this the test has to start from the sales book.', 'false sales, with the test that finds them') },
];

function buildClaims(rng: Rng): DeskSheet {
  const client = rng.pick(CLIENTS);
  const it = rng.pick(ITEMS);
  const order = rng.shuffle(Object.keys(it.claims) as Claim[]);
  const rules = rng.shuffle(RULES).slice(0, 2);
  const d = rng.pick(DIRECTIONS);
  const first: Part = {
    ask: `For each of these assertions, say what it means for the item, and name one good audit test: ${order.map((o) => o.toLowerCase()).join(', ')}.`,
    title: 'Assertions and tests',
    points: order.map((o) => point(o, it.claims[o].join(' | '), `${o.toLowerCase()}: meaning and a test that bears on it`)),
    table: { caption: `The item: ${it.name}`, head: ['Assertion', 'What it says here', 'A good test'] },
  };
  return sheet({
    story: `The balance sheet of ${client} shows: “${it.text}”.`,
    parts: [
      first,
      { ask: 'State two general rules on the reliability of audit evidence, each with an example.', title: 'Reliability', points: rules, after: 'These are rules of thumb. A paper from outside can be forged too.' },
      { ask: d.ask, title: 'Direction of a test', points: [d.answer] },
    ],
    watch: [
      'A count shows that things exist. It does not show who owns them or what they are worth.',
      'A test for **existence** starts from the books. A test for **completeness** starts from outside them.',
      'Other tests are as good, if they bear on the assertion named.',
    ],
  });
}
function checkClaims(s: DeskSheet): boolean {
  const it = ITEMS.find((x) => s.prompt.text.includes(`“${x.text}”`));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const asked = /audit test: ([^.]+)\./.exec(s.prompt.text)?.[1]?.split(', ') ?? [];
  const fromBooks = s.prompt.text.includes('starts from the entries');
  return (
    it !== undefined && rows.length === 4 && asked.length === 4 &&
    rows.every((r, i) => (r[0] as string).toLowerCase() === asked[i] && it.claims[r[0] as Claim].join('|') === `${r[1]}|${r[2]}`) &&
    (s.answer[2]?.text ?? '').includes(fromBooks ? '**Items left out**' : '**False sales**')
  );
}

export const papersUnit = theoryUnit('U03', 1, 'Theory: letter, programme and papers', 'The engagement letter, programme or files, and a case on the working papers', buildPapers, checkPapers);
export const claimsUnit = theoryUnit('U03', 2, 'Theory: assertions and evidence', 'One line of the accounts, four assertions with tests, and rules on reliability', buildClaims, checkClaims);
