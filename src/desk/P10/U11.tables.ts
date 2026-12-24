/** U11.d2 and U11.d3: faults in a joint audit with their losses, and four companies that may need an audit committee. */
import type { Rng } from '@/generators/rng';
import { NEEDS } from '@/generators/U/U11.committee';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Part } from './U01.kit';
import { FIRMS, LAW } from './U08.kit';

// ---------------------------------------------------------------- d2

type Who = 'Firm A' | 'Firm B' | 'Both firms';
interface Fault { text: string; who: Who; why: string }
const FAULTS: Record<Who, readonly Fault[]> = {
  'Firm A': [
    { text: 'False sales invoices were not noticed', who: 'Firm A', why: 'Sales are income, the part of Firm A' },
    { text: 'Private expenses in the travel costs were not noticed', who: 'Firm A', why: 'Expenses are the part of Firm A' },
    { text: 'Wages for workers who do not exist were not noticed', who: 'Firm A', why: 'Wages are expenses, the part of Firm A' },
  ],
  'Firm B': [
    { text: 'Old stock at far too high a value was accepted', who: 'Firm B', why: 'Stock is an asset, the part of Firm B' },
    { text: 'A bank deposit that does not exist was accepted', who: 'Firm B', why: 'Deposits are assets, the part of Firm B' },
    { text: 'A loan from a supplier, missing in the books, was not noticed', who: 'Firm B', why: 'Loans taken are liabilities, the part of Firm B' },
  ],
  'Both firms': [
    { text: 'The firms agreed not to test cash at all, and a theft stayed hidden', who: 'Both firms', why: 'The decision on the extent was taken together' },
    { text: 'A claim against the company, which both firms had discussed, was not disclosed', who: 'Both firms', why: 'Disclosure is a common matter' },
    { text: 'The events after the year end were given to neither firm, and nobody looked at them', who: 'Both firms', why: 'Work that was not divided is common work' },
  ],
};
const LAST: readonly Part[] = [
  { ask: 'What do the firms do if they cannot agree on their opinion?', title: 'No agreement', points: [point('Separate reports', 'each firm gives its own opinion in a separate report, and each report refers to the other one.', 'separate reports that refer to each other')] },
  { ask: 'How do the firms prove what was divided?', title: 'Proof of the division', points: [point('Signed paper', 'by the paper on the allocation of work, which both have signed and which was sent to those in charge of the company.', 'signed paper on the allocation')] },
  { ask: 'Must Firm A test the work of Firm B once more?', title: 'Review', points: [point('No', 'a joint auditor may assume that the others have followed the Standards on Auditing.', 'no, reliance on the other firm')] },
];

const rs = (lakh: number) => `₹ ${lakh} lakh`;
function buildJoint(rng: Rng): DeskSheet {
  const more: Who = rng.pick(['Firm A', 'Firm B', 'Both firms'] as const);
  const chosen = rng.shuffle((['Firm A', 'Firm B', 'Both firms'] as const).flatMap((w) => rng.shuffle(FAULTS[w]).slice(0, w === more ? 2 : 1)));
  const losses = rng.shuffle([6, 9, 14, 17, 22, 28, 35, 40]).slice(0, 4);
  const sum = (who: Who) => chosen.reduce((s, f, i) => s + (f.who === who || f.who === 'Both firms' ? (losses[i] ?? 0) : 0), 0);
  const parts = (who: Who) => chosen.flatMap((f, i) => (f.who === who || f.who === 'Both firms' ? [String(losses[i])] : [])).join(' + ');
  return sheet({
    story: `Firm A and Firm B audit ${rng.pick(FIRMS)} as joint auditors. Their signed paper gives income and expenses to Firm A, and assets and liabilities to Firm B. Both firms worked without due care. A court fixes the losses that the company suffered from each fault, as the table shows.`,
    tables: [{ caption: 'Four faults and their losses', head: ['No.', 'Fault', 'Loss (₹ lakh)'], rows: chosen.map((f, i) => [String(i + 1), f.text, String(losses[i])]) }],
    parts: [
      { ask: 'Who answers for each of the four faults under SA 299 (Revised)? Give the reason.', title: 'Who answers', points: chosen.map((f, i) => point(String(i + 1), `${f.who} | ${f.why}`, `fault ${i + 1}: ${f.who}, with the reason`)), table: { caption: 'Who answers for which fault?', head: ['Fault', 'Who answers', 'Reason'] } },
      {
        ask: 'For joint matters each firm can be asked for the whole loss. What is the highest amount that the company can claim from Firm A, and what from Firm B?',
        title: 'The highest claims',
        points: [point('Firm A', `${parts('Firm A')} = ${rs(sum('Firm A'))}.`, `Firm A: ${rs(sum('Firm A'))}`), point('Firm B', `${parts('Firm B')} = ${rs(sum('Firm B'))}.`, `Firm B: ${rs(sum('Firm B'))}`)],
        after: 'The company cannot get the joint losses twice. If one firm pays them in full, it can ask the other firm for a share.',
      },
      rng.pick(LAST),
    ],
    conventions: ['Losses are in lakhs of rupees.', 'Give the reason in one short sentence.'],
    watch: ['Look at the paper first. **What was not divided is common work.**', 'Planning decisions, disclosure and the text of the report are common matters.', 'Jointly and severally means: each of them can be asked for the **whole**.'],
  });
}
function checkJoint(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const out = s.answer[0]?.tables?.[0]?.rows ?? [];
  const all = Object.values(FAULTS).flat();
  let [a, b] = [0, 0];
  const fits = rows.length === 4 && rows.every((r, i) => {
    const who = all.find((f) => f.text === r[1])?.who;
    if (who !== 'Firm B') a += Number(r[2]);
    if (who !== 'Firm A') b += Number(r[2]);
    return out[i]?.[1] === who;
  });
  const t = s.answer[1]?.text ?? '';
  return fits && t.includes(`= ${rs(a)}.`) && t.includes(`= ${rs(b)}.`);
}

// ---------------------------------------------------------------- d3

interface Firm { kind: 'Listed public' | 'Unlisted public' | 'Private' | 'Unlisted public, wholly owned subsidiary'; capital: number; turnover: number; loans: number }
const reached = (r: Firm) => [r.capital >= NEEDS.capital, r.turnover >= NEEDS.turnover, r.loans > NEEDS.loans];
const needs = (r: Firm) => r.kind === 'Listed public' || (r.kind === 'Unlisted public' && reached(r).some(Boolean));
function reasonOf(r: Firm): string {
  if (r.kind === 'Listed public') return 'A listed public company always needs one';
  if (r.kind === 'Private') return 'The limits are for public companies';
  if (r.kind !== 'Unlisted public') return 'An unlisted wholly owned subsidiary is left out';
  const [c, t, l] = reached(r);
  if (c) return `Capital of ₹ ${r.capital} crore reaches ₹ 10 crore`;
  if (t) return `Turnover of ₹ ${r.turnover} crore reaches ₹ 100 crore`;
  return l ? `Borrowings of ₹ ${r.loans} crore exceed ₹ 50 crore` : 'All three figures are below their limits';
}
const COMPANIES = ['P Ltd.', 'Q Ltd.', 'R Ltd.', 'S Ltd.'] as const;
const SEATS: readonly Part[] = [
  ...[4, 5, 6, 7, 8].map((n): Part => ({
    ask: `One company plans an audit committee of ${n} directors. How many of them have to be independent at least under the Companies Act, and what must the chairperson be able to do?`,
    title: 'Members',
    points: [point('Independent directors', `they form the majority, so at least ${Math.floor(n / 2) + 1} of ${n}. In a listed company SEBI asks for two thirds.`, `${Math.floor(n / 2) + 1} of ${n}`), point('Chairperson', 'has to be able to read and understand financial statements.', 'can read financial statements')],
  })),
  {
    ask: 'The audit committee and the board disagree on the next auditor. What does the board do first, and who decides in the end?',
    title: 'Disagreement',
    points: [point('Board', 'sends the recommendation back to the committee and gives its reasons.', 'sends it back with reasons'), point('Members', 'they decide at the general meeting, where the board explains why it disagrees.', 'members decide')],
  },
];
const ONE: readonly Part[] = [
  { ask: 'What rights does the auditor have when the committee considers the audit report?', title: 'The auditor in the committee', points: [point('Hearing', 'a right to be heard, but no right to vote.', 'heard, but no vote')] },
  { ask: 'What is a vigil mechanism for?', title: 'Vigil mechanism', points: [point('Purpose', 'directors and employees can report genuine concerns, and are protected against revenge.', 'report concerns, with protection')] },
  { ask: 'Where do the members learn who sits in the audit committee?', title: 'Disclosure', points: [point('Board’s report', 'it names the members of the committee, and recommendations that the board did not accept.', 'in the board’s report')] },
  { ask: 'May the committee ask an outside lawyer for advice?', title: 'Outside advice', points: [point('Yes', 'it has the power to obtain professional advice from outside.', 'yes, section 177(6)')] },
];
function buildNeed(rng: Rng): DeskSheet {
  const low = () => ({ capital: rng.pick([2, 4, 6, 8]), turnover: rng.pick([35, 52, 74, 90]), loans: rng.pick([12, 24, 38, 47]) });
  const over = rng.pick(['capital', 'turnover', 'loans'] as const);
  const one: Firm = { kind: 'Unlisted public', ...low(), [over]: { capital: rng.pick([10, 12, 18]), turnover: rng.pick([100, 125, 160]), loans: rng.pick([54, 66, 80]) }[over] };
  const rows = rng.shuffle<Firm>([
    one,
    { kind: 'Unlisted public', ...low() },
    { kind: 'Listed public', ...low() },
    rng.bool() ? { kind: 'Private', capital: rng.pick([15, 24, 40]), turnover: rng.pick([140, 220, 310]), loans: rng.pick([30, 60, 85]) } : { kind: 'Unlisted public, wholly owned subsidiary', capital: rng.pick([15, 24, 40]), turnover: rng.pick([140, 220, 310]), loans: rng.pick([30, 60, 85]) },
  ]);
  return sheet({
    story: 'The table shows four companies with figures from their last audited accounts, in crores of rupees. No company is dormant, and no unlisted public company is a joint venture.',
    tables: [{ caption: 'Four companies (₹ crore)', head: ['Company', 'Kind', 'Paid-up capital', 'Turnover', 'Loans, debentures and deposits'], rows: rows.map((r, i) => [COMPANIES[i as 0], r.kind, String(r.capital), String(r.turnover), String(r.loans)]) }],
    parts: [
      { ask: 'Which of the four need an audit committee under section 177? Give the reason.', title: 'Audit committee or not', points: rows.map((r, i) => point(COMPANIES[i as 0], `${needs(r) ? 'Yes' : 'No'} | ${reasonOf(r)}`, `${COMPANIES[i as 0]}: ${needs(r) ? 'yes' : 'no'}, with the reason`)), table: { caption: 'Who needs an audit committee?', head: ['Company', 'Needed', 'Reason'] } },
      rng.pick(SEATS),
      rng.pick(ONE),
    ],
    conventions: [LAW, 'Limits for unlisted public companies: paid-up capital of ₹ 10 crore or more, or turnover of ₹ 100 crore or more, or loans, debentures and deposits above ₹ 50 crore.'],
    watch: ['Look at the **kind** of the company before you look at the figures.', 'One limit is enough.', 'Capital and turnover **reach** their limits, borrowings have to **exceed** theirs.'],
  });
}
function checkNeed(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r): Firm => ({ kind: r[1] as Firm['kind'], capital: Number(r[2]), turnover: Number(r[3]), loans: Number(r[4]) }));
  const out = s.answer[0]?.tables?.[0]?.rows ?? [];
  return rows.length === 4 && rows.filter(needs).length === 2 && rows.every((r, i) => out[i]?.[1] === (needs(r) ? 'Yes' : 'No'));
}

export const jointUnit = theoryUnit('U11', 2, 'Cases: faults in a joint audit', 'Four faults with their losses, who answers for each, and the highest claim against each firm', buildJoint, checkJoint);
export const committeeUnit = theoryUnit('U11', 3, 'Cases: who needs an audit committee?', 'Four companies in a table, the members of the committee, and its dealings with board and auditor', buildNeed, checkNeed);
