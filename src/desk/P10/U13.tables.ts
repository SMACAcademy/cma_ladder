/** U13.d2 and U13.d3: four companies that may need a secretarial audit, and the secretarial auditor of a listed company over the years. */
import type { Rng } from '@/generators/rng';
import { SECLIMIT, TERM } from '@/generators/U/U13.who';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Part } from './U01.kit';
import { FIRMS, LAW } from './U08.kit';

// ---------------------------------------------------------------- d2

interface Row { kind: 'Listed' | 'Unlisted public' | 'Private'; capital: number; turnover: number; loans: number }
const open = (r: Row) => r.kind === 'Unlisted public';
const needs = (r: Row) => r.kind === 'Listed' || (open(r) && (r.capital >= SECLIMIT.capital || r.turnover >= SECLIMIT.turnover)) || r.loans >= SECLIMIT.loans;
function because(r: Row): string {
  if (r.kind === 'Listed') return 'Every listed company needs one';
  if (open(r) && r.capital >= SECLIMIT.capital) return `Capital of ₹ ${r.capital} crore reaches ₹ 50 crore`;
  if (open(r) && r.turnover >= SECLIMIT.turnover) return `Turnover of ₹ ${r.turnover} crore reaches ₹ 250 crore`;
  if (r.loans >= SECLIMIT.loans) return `Bank loans of ₹ ${r.loans} crore reach ₹ 100 crore`;
  return open(r) ? 'All three figures are below their limits' : `Private company with bank loans below ₹ 100 crore`;
}
const NAMES = ['P', 'Q', 'R', 'S'] as const;
const TWO: readonly Part[] = [
  { ask: 'Which form does the report have, and to what is it annexed?', title: 'Form and place', points: [point('Form', 'Form MR-3.', 'MR-3'), point('Place', 'it is annexed to the report of the board.', 'board’s report')] },
  { ask: 'Who appoints the secretarial auditor of an unlisted company, and how?', title: 'Appointment', points: [point('Body', 'the board of directors.', 'board'), point('Way', 'by a resolution at a meeting of the board.', 'resolution at a meeting')] },
  { ask: 'What does section 204 ask of the company and of its board, apart from the annexure?', title: 'Two duties', points: [point('Company', 'to give all assistance and facilities for the audit.', 'assistance'), point('Board', 'to explain each remark of the report in full.', 'explanation of each remark')] },
  { ask: 'Who is liable under section 204(4), and to how much?', title: 'Penalty', points: [point('Persons', 'the company, and each officer or company secretary in practice who is at fault.', 'company, officers, company secretary in practice'), point('Amount', 'a penalty of ₹ 2 lakh each, as in December 2026.', '₹ 2 lakh')] },
];
const ONE: readonly Part[] = [
  { ask: 'Which accounts give the figures for the test?', title: 'Figures', points: [point('Accounts', 'the latest audited financial statements.', 'latest audited accounts')] },
  { ask: 'Do loans from directors count for the limit of ₹ 100 crore?', title: 'Loans that count', points: [point('No', 'only loans from banks and public financial institutions count.', 'no, banks and public financial institutions only')] },
  { ask: 'Does the secretarial audit replace the audit of the accounts?', title: 'Two audits', points: [point('No', 'one looks at compliance with laws, the other at the accounts.', 'no, two different objects')] },
];
function buildFour(rng: Rng): DeskSheet {
  const calm = () => ({ capital: rng.pick([12, 20, 34, 46]), turnover: rng.pick([80, 130, 190, 240]), loans: rng.pick([0, 25, 60, 90]) });
  const over = rng.pick(['capital', 'turnover'] as const);
  const rows = rng.shuffle<Row>([
    { kind: 'Unlisted public', ...calm(), [over]: over === 'capital' ? rng.pick([50, 65, 80]) : rng.pick([250, 290, 360]) },
    { kind: 'Private', capital: rng.pick([60, 75, 110]), turnover: rng.pick([280, 410, 620]), loans: rng.pick([20, 45, 85]) },
    { kind: 'Private', ...calm(), loans: rng.pick([100, 120, 150]) },
    rng.bool() ? { kind: 'Listed', ...calm() } : { kind: 'Unlisted public', ...calm() },
  ]);
  return sheet({
    story: 'The table shows four companies with figures from their latest audited accounts, in crores of rupees. None of them is a subsidiary of a listed company.',
    tables: [{ caption: 'Four companies (₹ crore)', head: ['Company', 'Kind', 'Paid-up capital', 'Turnover', 'Loans from banks'], rows: rows.map((r, i) => [NAMES[i as 0], r.kind, String(r.capital), String(r.turnover), String(r.loans)]) }],
    parts: [
      { ask: 'Which of the four need a secretarial audit under section 204? Give the reason.', title: 'Secretarial audit or not', points: rows.map((r, i) => point(NAMES[i as 0], `${needs(r) ? 'Yes' : 'No'} | ${because(r)}`, `${NAMES[i as 0]}: ${needs(r) ? 'yes' : 'no'}, with the reason`)), table: { caption: 'Who needs a secretarial audit?', head: ['Company', 'Needed', 'Reason'] } },
      rng.pick(TWO),
      rng.pick(ONE),
    ],
    conventions: [LAW, 'Limits: a public company with paid-up capital of ₹ 50 crore or more, or turnover of ₹ 250 crore or more; every company that owes ₹ 100 crore or more to banks or public financial institutions.'],
    watch: ['Read the **kind** of the company first.', 'A private company can fall under the rule only through its **bank loans**.', 'At exactly the limit the duty has begun.'],
  });
}
function checkFour(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r): Row => ({ kind: r[1] as Row['kind'], capital: Number(r[2]), turnover: Number(r[3]), loans: Number(r[4]) }));
  const out = s.answer[0]?.tables?.[0]?.rows ?? [];
  return rows.length === 4 && rows.every((r, i) => out[i]?.[1] === (needs(r) ? 'Yes' : 'No')) && rows.some((r) => !needs(r));
}

// ---------------------------------------------------------------- d3

const END: readonly Part[] = [
  {
    ask: 'Name three bars that keep a person from being secretarial auditor of a listed company.',
    title: 'Three bars',
    points: [point('Office or employment', 'the person is an officer or employee of the company.', 'officer or employee'), point('Relatives', 'a relative is a director or key managerial person of the company.', 'relative as director or key managerial person'), point('Money', 'the person holds shares with a face value above ₹ 1 lakh, or owes the company more than ₹ 5 lakh.', 'shares above ₹ 1 lakh, or debt above ₹ 5 lakh')],
  },
  {
    ask: 'Name three services that the secretarial auditor may not give to the listed company.',
    title: 'Three excluded services',
    points: [point('Internal audit', 'otherwise the auditor would examine work done by the same person.', 'internal audit'), point('Compliance systems', 'their design, or outsourced compliance and record keeping.', 'compliance systems or record keeping'), point('Management or advice', 'management services, investment advice or investment banking.', 'management, investment advice or banking')],
  },
  {
    ask: 'The secretarial auditor resigns. Who fills the place, within which time, and until when does the new one stay?',
    title: 'Casual vacancy',
    points: [point('Body', 'the board of directors.', 'board'), point('Time', 'within three months.', 'three months'), point('Term', 'until the end of the next annual general meeting.', 'next annual general meeting')],
  },
];
function buildYears(rng: Rng): DeskSheet {
  const firm = rng.bool();
  const first = rng.pick([2025, 2026] as const);
  const since = rng.pick([2018, 2019, 2020, 2021, 2022] as const);
  const end = first + (firm ? TERM.firm : TERM.person);
  const who = firm ? 'a firm of peer-reviewed company secretaries' : 'a peer-reviewed company secretary who works alone';
  return sheet({
    story: `${rng.pick(FIRMS)} is a listed company. Its secretarial audit has been made since ${since} by ${who}. The annual general meeting of ${first} approved the appointment under the rules that hold since 1 April 2025. The annual general meeting is held every year.`,
    parts: [
      {
        ask: 'Until which annual general meeting can this auditor serve at the longest, do the years before 2025 count, and when is a return possible? Name also the body that recommends the appointment.',
        title: 'Terms',
        points: [
          point('Longest service', firm ? `a firm may serve two terms of five years, so until the meeting of ${end}.` : `an individual may serve one term of five years, so until the meeting of ${end}.`, `until the meeting of ${end}`),
          point('Years before', `service before 31 March 2025 is not counted, so the years from ${since} on do not shorten the term.`, 'earlier years are not counted'),
          point('Return', `after a break of five years, at the meeting of ${end + TERM.pause}.`, `again from the meeting of ${end + TERM.pause}`),
          point('Recommendation', 'it comes from the board, and the members approve.', 'board recommends'),
        ],
      },
      rng.pick(END),
    ],
    conventions: [LAW],
    watch: ['An individual has **one** term of five years, a firm has **two**.', 'The count begins afresh with the new rules.', 'In an unlisted company these rules do not apply, and the board appoints.'],
  });
}
function checkYears(s: DeskSheet): boolean {
  const end = Number(/general meeting of (\d{4}) approved/.exec(s.prompt.text)?.[1]) + (/by a firm of/.test(s.prompt.text) ? 10 : 5);
  const t = s.answer[0]?.text ?? '';
  return t.includes(`until the meeting of ${end}.`) && t.includes(`at the meeting of ${end + 5}.`);
}

export const fourUnit = theoryUnit('U13', 2, 'Cases: who needs a secretarial audit?', 'Four companies in a table, and the duties of company and board', buildFour, checkFour);
export const yearsUnit = theoryUnit('U13', 3, 'Theory: the secretarial auditor of a listed company', 'Terms and return, and the bars, the excluded services or a vacancy', buildYears, checkYears);
