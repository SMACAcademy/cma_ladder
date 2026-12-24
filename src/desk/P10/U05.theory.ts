/** U05.d1 and U05.d2: theory. Three companies tested for an internal auditor, with a distinction; and internal financial controls with the duties of directors and auditor and a case on the exemption. */
import { grounds, mustReport, type Figures, type Kind } from '@/generators/U/U05.law';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Point } from './U01.kit';

// ---------------------------------------------------------------- d1

const KIND: Record<Kind, string> = { listed: 'Listed', public: 'Unlisted public', private: 'Private' };
const NAMES = ['P', 'Q', 'R'] as const;
type Row = Figures & { why: string };

/** Each case has one lesson to teach, and a reason in words. */
const CASES: readonly ((rng: Rng) => Row)[] = [
  (r) => ({ kind: 'listed', capital: r.pick([6, 9, 14]), turnover: r.pick([18, 34, 52]), borrowings: r.pick([4, 11, 22]), deposits: 0, why: 'every listed company must have an internal auditor, whatever its size' }),
  (r) => { const deposits = r.pick([25, 31, 44]); return { kind: 'public', capital: r.pick([20, 34, 45]), turnover: r.pick([80, 120, 170]), borrowings: r.pick([30, 55, 80]), deposits, why: `deposits reached ₹ ${deposits} crore, and the limit for an unlisted public company is ₹ 25 crore` }; },
  (r) => { const capital = r.pick([50, 62, 75]); return { kind: 'public', capital, turnover: r.pick([80, 120, 170]), borrowings: r.pick([30, 55, 80]), deposits: r.pick([5, 12, 20]), why: `paid-up capital was ₹ ${capital} crore, and the limit for an unlisted public company is ₹ 50 crore` }; },
  (r) => { const capital = r.pick([60, 85, 120]); return { kind: 'private', capital, turnover: r.pick([90, 140, 185]), borrowings: r.pick([25, 60, 90]), deposits: r.pick([0, 3]), why: `the capital of ₹ ${capital} crore does not count for a private company, and turnover and bank loans are below ₹ 200 crore and ₹ 100 crore` }; },
  (r) => { const borrowings = r.pick([110, 135, 160]); return { kind: 'private', capital: r.pick([4, 10, 22]), turnover: r.pick([60, 95, 150]), borrowings, deposits: 0, why: `bank loans reached ₹ ${borrowings} crore at one time, and the limit is ₹ 100 crore for private companies too` }; },
  (r) => { const turnover = r.pick([200, 230, 310]); return { kind: 'private', capital: r.pick([4, 10, 22]), turnover, borrowings: r.pick([25, 60, 90]), deposits: 0, why: `turnover was ₹ ${turnover} crore, and the limit is ₹ 200 crore for private companies too` }; },
  (r) => ({ kind: 'public', capital: r.pick([30, 44, 49]), turnover: r.pick([150, 180, 199]), borrowings: r.pick([60, 80, 95]), deposits: r.pick([10, 18, 24]), why: 'capital, turnover, bank loans and deposits are all below ₹ 50, 200, 100 and 25 crore' }),
];

const DIFFERENCES: readonly (readonly [string, string, string])[] = [
  ['Main aim', 'Better controls and operations', 'An opinion on the yearly accounts'],
  ['Scope', 'Fixed by the audit committee or the board', 'Fixed by law'],
  ['Report', 'To the audit committee, the board or the management', 'To the members'],
  ['Position', 'May be an employee of the company', 'Must be an outsider'],
  ['Time', 'All through the year', 'Mostly around the end of the year'],
];

function buildCompanies(rng: Rng): DeskSheet {
  const rows = rng.shuffle(CASES).slice(0, 3).map((c) => c(rng));
  const diff = rng.shuffle(DIFFERENCES).slice(0, 2);
  const offer = rng.bool();
  return sheet({
    story: 'The table shows three companies with their figures for the preceding financial year, in ₹ crore.',
    tables: [{ caption: 'Preceding financial year (₹ crore)', head: ['Company', 'Kind', 'Paid-up capital', 'Turnover', 'Highest bank loans', 'Highest deposits'], rows: rows.map((f, i) => [NAMES[i as 0], KIND[f.kind], String(f.capital), String(f.turnover), String(f.borrowings), String(f.deposits)]) }],
    parts: [
      { ask: 'Which of them must appoint an internal auditor under section 138 of the Companies Act, 2013? Give a reason for each.', title: 'Section 138', points: rows.map((f, i) => { const yes = grounds(f).length > 0; return point(`Company ${NAMES[i as 0]}`, `${yes ? 'required' : 'not required'}, since ${f.why}.`, `company ${NAMES[i as 0]}: ${yes ? 'required' : 'not required'}, with the reason`); }) },
      { ask: `Distinguish an internal auditor from a statutory auditor on these two points: ${diff.map((d) => d[0].toLowerCase()).join(', ')}.`, title: 'Two auditors', points: diff.map((d) => point(d[0], `${d[1]} | ${d[2]}`)), table: { caption: 'Internal and statutory auditor', head: ['Point', 'Internal auditor', 'Statutory auditor'] } },
      offer
        ? { ask: 'The statutory auditor of one of these companies offers to do its internal audit as well. Advise the board.', title: 'The offer', points: [point('Rule', 'section 144 of the Act forbids the statutory auditor to provide internal audit to the company.', 'section 144 forbids it'), point('Reason', 'the auditor would later rely on, and judge, work done by the same person. The independence of the opinion would be lost.', 'loss of independence')] }
        : { ask: 'One of these companies wants to appoint its own employee, a cost accountant, as internal auditor. Advise the board.', title: 'The employee', points: [point('Rule', 'this is allowed. Section 138 names cost accountants, and the internal auditor may be an employee.', 'allowed: a cost accountant, employed or not'), point('Condition', 'the person must not run the activities that are reviewed, and should report to the audit committee or the board.', 'free from the activities reviewed, reporting to the board')] },
    ],
    watch: [
      'Start with the kind of company. For a private company, capital and deposits do not count.',
      'One ground is enough. Loans and deposits count at their highest point in the year.',
      'Independence of an internal auditor means freedom from the work under review, not from the company.',
    ],
  });
}
function checkCompanies(s: DeskSheet): boolean {
  const back = Object.fromEntries(Object.entries(KIND).map(([k, v]) => [v, k])) as Record<string, Kind>;
  const lines = (s.answer[0]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  return (s.prompt.tables?.[0]?.rows ?? []).every((r, i) => {
    const need = grounds({ kind: back[r[1] as string] as Kind, capital: Number(r[2]), turnover: Number(r[3]), borrowings: Number(r[4]), deposits: Number(r[5]) }).length > 0;
    return (lines[i] ?? '').includes(`**Company ${r[0]}**: ${need ? 'required' : 'not required'}, since`);
  }) && lines.length === 3;
}

// ---------------------------------------------------------------- d2

const AIMS: readonly Point[] = [
  point('Orderly work', 'the business is run in an orderly and efficient way, and its policies are followed.', undefined, 0.5),
  point('Assets', 'assets are kept safe.', undefined, 0.5),
  point('Fraud and error', 'frauds and errors are prevented, or come to light.', undefined, 0.5),
  point('Records and information', 'the books are accurate and complete, and reliable financial information is ready in time.', undefined, 0.5),
];
const DUTIES: readonly Point[] = [
  point('Directors', 'the directors of a listed company state that they laid down internal financial controls, and that these are adequate and work effectively (section 134(5)).', 'directors of a listed company: laid down, adequate, effective'),
  point('Statutory auditor', 'the auditor reports on the controls with reference to financial statements: whether they are adequate, and whether they work (section 143(3)(i)).', 'auditor: adequate, and working, with reference to financial statements'),
];
const SHORT: readonly { ask: string; title: string; answer: Point }[] = [
  { ask: 'Can an auditor give a clean opinion on the accounts and an adverse one on the controls? Explain.', title: 'Two opinions', answer: point('Answer', 'yes. Errors may have been found and corrected, so that the accounts are right, although the controls failed to stop them.', 'yes, with the reason') },
  { ask: 'Explain in one sentence why a good manual is not enough for a good report on controls.', title: 'Design and operation', answer: point('Answer', 'a control must be suitable in design and must also have been used all through the period, which only tests on real transactions can show.', 'design and operation are both tested') },
  { ask: 'What is a material weakness in internal financial controls?', title: 'Material weakness', answer: point('Answer', 'a gap in control through which a material misstatement may not be prevented, or found in time. No misstatement need have happened yet.', 'a material misstatement may slip through') },
];
const COMPANIES = ['Alaka Prints Pvt. Ltd.', 'Tista Foods Pvt. Ltd.', 'Barak Tools Pvt. Ltd.', 'Mandovi Boats Pvt. Ltd.'] as const;

function buildControls(rng: Rng): DeskSheet {
  const kind = rng.pick(['exempt', 'turnover', 'borrowings', 'filing'] as const);
  const turnover = kind === 'turnover' ? rng.pick([50, 58, 74]) : rng.pick([22, 35, 44, 48]);
  const borrowings = kind === 'borrowings' ? rng.pick([25, 29, 36]) : rng.pick([8, 14, 19, 23]);
  const end = Math.max(2, borrowings - rng.pick([4, 6, 20]));
  const filed = kind !== 'filing';
  const must = mustReport(turnover, borrowings, filed);
  const why = {
    exempt: `turnover of ₹ ${turnover} crore is below ₹ 50 crore, borrowings never went above ₹ ${borrowings} crore and so stayed below ₹ 25 crore, and the filings are in order.`,
    turnover: `turnover of ₹ ${turnover} crore is not below ₹ 50 crore. Both conditions have to be met, so low borrowings do not help.`,
    borrowings: `borrowings of ₹ ${borrowings} crore at one time in the year are not below ₹ 25 crore. The amount on 31 March does not decide.`,
    filing: 'both figures are below the limits of ₹ 50 crore and ₹ 25 crore, but the default in filing takes the exemption away.',
  }[kind];
  const s = rng.pick(SHORT);
  return sheet({
    parts: [
      { ask: 'State four aims of internal financial controls.', title: 'Aims', points: AIMS },
      { ask: 'Who has to speak about these controls under sections 134 and 143 of the Companies Act, 2013, and what must each of them say?', title: 'Duties', points: DUTIES },
      {
        ask: `${rng.pick(COMPANIES)} is neither a one person company nor a small company. Its turnover in the latest audited accounts is ₹ ${turnover} crore. It borrowed up to ₹ ${borrowings} crore during the year and owed ₹ ${end} crore on 31 March. It has ${filed ? 'filed its accounts and its annual return in time' : 'not filed its annual return'}. Must its auditor report on internal financial controls?`,
        title: 'The company',
        points: [point('Conclusion', must ? 'the auditor must report on them. The company is not exempt.' : 'the auditor need not report on them. The company is exempt.', must ? 'the auditor must report' : 'the auditor need not report'), point('Reason', why, 'the reason, with the limits')],
      },
      { ask: s.ask, title: s.title, points: [s.answer] },
    ],
    watch: [
      'The directors lay down the controls. The auditor reports on them.',
      'For the exemption, **both** limits have to be kept, and the filings must be in order.',
      'Use the highest borrowing of the year and not the balance of the last day.',
    ],
  });
}
function checkControls(s: DeskSheet): boolean {
  const t = Number(/accounts is ₹ (\d+) crore/.exec(s.prompt.text)?.[1]);
  const b = Number(/borrowed up to ₹ (\d+) crore/.exec(s.prompt.text)?.[1]);
  const must = mustReport(t, b, !s.prompt.text.includes('not filed its annual return'));
  return Number.isFinite(t + b) && (s.answer[2]?.text ?? '').includes(must ? 'the auditor must report' : 'the auditor need not report');
}

export const companiesUnit = theoryUnit('U05', 1, 'Theory: must it have an internal auditor?', 'Three companies tested against the limits, two points of difference, and advice to a board', buildCompanies, checkCompanies);
export const controlsUnit = theoryUnit('U05', 2, 'Theory: internal financial controls', 'Aims, duties of directors and auditor, and a private company that may be exempt', buildControls, checkControls);
