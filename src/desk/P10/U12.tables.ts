/** U12.d2 and U12.d3: the calendar of a cost audit, and four companies that may need cost records or a cost audit. */
import type { Rng } from '@/generators/rng';
import { day, plusDays, say } from '@/generators/U/U08.shared';
import { COSTRULE, dutyOf, YEAR } from '@/generators/U/U12.limits';
import { STEP } from '@/generators/U/U12.steps';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Part } from './U01.kit';
import { FIRMS, LAW } from './U08.kit';

const stamps = (t: string) => [...t.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));

// ---------------------------------------------------------------- d2

const AFTER: readonly Part[] = [
  {
    ask: 'Which papers does the company need from the cost auditor before the appointment, and who approves the fee?',
    title: 'Before the appointment',
    points: [
      point('Consent', 'the written consent of the person or firm.', 'written consent'),
      point('Certificate', 'a certificate on eligibility, on the limits and on pending proceedings.', 'certificate'),
      point('Fee', 'the board approves it, and the shareholders ratify it.', 'board, then shareholders'),
    ],
  },
  {
    ask: 'The board wants to remove the cost auditor before the end of the term. Name the three things that rule 6 asks for.',
    title: 'Removal',
    points: [point('Hearing', 'the cost auditor gets a fair chance to be heard.', 'hearing'), point('Reasons', 'the reasons are written down.', 'reasons in writing'), point('Resolution', 'the board decides by a resolution.', 'resolution of the board')],
  },
  {
    ask: 'What are the forms CRA-1 to CRA-4 used for?',
    title: 'The forms',
    points: [point('CRA-1', 'the way in which cost records are kept.', 'CRA-1, records'), point('CRA-2 and CRA-3', 'the notice of the appointment, and the report of the cost auditor.', 'CRA-2, notice, and CRA-3, report'), point('CRA-4', 'the filing of the report with the Central Government.', 'CRA-4, filing')],
  },
];

function buildDates(rng: Rng): DeskSheet {
  const y = rng.pick([2024, 2025] as const);
  const start = day(y, 4, 1);
  const end = day(y + 1, 3, 31);
  const met = plusDays(start, rng.pick([26, 40, 55, 68, 90, 156, 160, 165, 170]));
  const got = plusDays(end, rng.pick([118, 131, 144, 152, 163, 171]));
  const [a, b] = [plusDays(met, STEP.notice), plusDays(start, STEP.appoint)];
  const parts: Part[] = [
    {
      ask: 'Work out the last dates for the appointment, for the notice in Form CRA-2, for the report to the board, and for the filing of the report.',
      title: 'The four dates',
      points: [
        point('Appointment', `${say(start)} + 180 days = ${say(b)}.`, `appointment by ${say(b)}`),
        point('Notice in CRA-2', `30 days from the meeting end on ${say(a)}, and 180 days from the start on ${say(b)}. The earlier date is ${say(Math.min(a, b))}.`, `notice by ${say(Math.min(a, b))}`),
        point('Report in CRA-3', `${say(end)} + 180 days = ${say(plusDays(end, STEP.report))}.`, `report by ${say(plusDays(end, STEP.report))}`),
        point('Filing in CRA-4', `${say(got)} + 30 days = ${say(plusDays(got, STEP.file))}.`, `filing by ${say(plusDays(got, STEP.file))}`),
      ],
    },
    rng.pick(AFTER),
  ];
  return sheet({
    story: `${rng.pick(FIRMS)} needs a cost audit for the financial year ${y}-${String(y + 1).slice(2)}. Its board appointed the cost auditor on ${say(met)} and received the cost audit report on ${say(got)}. The annual general meeting was not extended.`,
    parts,
    conventions: [LAW, YEAR, 'The day from which a time runs is not counted.'],
    watch: ['Two times run from the **start** of the year (appointment, and the outer limit of the notice), and one from its **end** (report).', 'For the notice take the **earlier** date.', 'The 30 days for the filing run from the day on which the company **received** the report.'],
  });
}
function checkDates(s: DeskSheet): boolean {
  const y = Number(/financial year (\d{4})/.exec(s.prompt.text)?.[1]);
  const [met = 0, got = 0] = stamps(s.prompt.text);
  const t = s.answer[0]?.text ?? '';
  const start = day(y, 4, 1);
  return [`= ${say(plusDays(start, 180))}.`, `The earlier date is ${say(Math.min(plusDays(met, 30), plusDays(start, 180)))}.`, `= ${say(plusDays(day(y + 1, 3, 31), 180))}.`, `= ${say(plusDays(got, 30))}.`].every((x) => t.includes(x));
}

// ---------------------------------------------------------------- d3

const REG = ['Medicines', 'Sugar', 'Fertilisers', 'Petroleum products'] as const;
const NON = ['Cement', 'Tyres', 'Paper', 'Steel'] as const;
interface Row { goods: string; overall: number; covered: number; share: number }
type Verdict = 'Nothing' | 'Records only' | 'Records and audit';
const isReg = (r: Row) => (REG as readonly string[]).includes(r.goods);
const verdict = (r: Row): Verdict => {
  const d = dutyOf(isReg(r), r.overall, r.covered);
  return d === 'none' ? 'Nothing' : d === 'both' && r.share <= COSTRULE.export ? 'Records and audit' : 'Records only';
};
function because(r: Row): string {
  const lim = isReg(r) ? COSTRULE.regulated : COSTRULE.other;
  if (r.overall < COSTRULE.records) return `Overall turnover of ₹ ${r.overall} crore is below ₹ 35 crore`;
  if (r.overall < lim.overall) return `Overall turnover of ₹ ${r.overall} crore is below ₹ ${lim.overall} crore`;
  if (r.covered < lim.covered) return `Listed products bring ₹ ${r.covered} crore, below ₹ ${lim.covered} crore`;
  return r.share > COSTRULE.export ? `Exports of ${r.share}% exceed 75%` : `Both limits, ₹ ${lim.overall} crore and ₹ ${lim.covered} crore, are reached`;
}
const NAMES = ['P Ltd.', 'Q Ltd.', 'R Ltd.', 'S Ltd.'] as const;
const LAST: readonly Part[] = [
  {
    ask: 'A company that has to keep cost records has two plants for its listed product. It keeps records for the larger plant only, and writes them once a year. Name the two mistakes.',
    title: 'Two mistakes',
    points: [point('Extent', 'the records have to cover all units and branches.', 'all units and branches'), point('Time', 'they have to be kept on a regular basis, so that the unit cost can be worked out for each period.', 'kept on a regular basis')],
  },
  {
    ask: 'A company is freed from the cost audit because of its exports. Name one more ground for such a freedom, and say whether the company still has to keep cost records.',
    title: 'Freed from the audit',
    points: [point('Another ground', 'work from a special economic zone, or power that is made only for the company’s own use.', 'special economic zone, or captive power'), point('Cost records', 'they are still kept, as the rule frees from the audit only.', 'records are still kept')],
  },
  {
    ask: 'Who appoints the cost auditor, and which professional can be appointed?',
    title: 'The cost auditor',
    points: [point('Appointment', 'the board, on the recommendation of the audit committee where there is one.', 'board of directors'), point('Person', 'a cost accountant with a valid certificate of practice, or a firm of them.', 'cost accountant in practice')],
  },
  {
    ask: 'What is the difference between Form CRA-3 and Form CRA-4?',
    title: 'Two forms',
    points: [point('CRA-3', 'the report of the cost auditor to the board.', 'report of the auditor'), point('CRA-4', 'the form with which the company files this report with the Central Government.', 'filing by the company')],
  },
];
const ONE: readonly Part[] = [
  { ask: 'May a company below the limits have its cost records audited?', title: 'Voluntary audit', points: [point('Yes', 'the limits say who must have the audit, and everybody may have one.', 'yes, a voluntary audit is open')] },
  { ask: 'Does a cost audit replace the audit of the accounts?', title: 'Two audits', points: [point('No', 'section 148(4) says that it is made in addition.', 'no, it is an addition')] },
  { ask: 'Which year’s turnover decides on the duty of this year?', title: 'The year that counts', points: [point('Year before', 'the turnover of the financial year immediately before.', 'the financial year before')] },
  { ask: 'Do these rules cover a micro or small enterprise?', title: 'Small enterprises', points: [point('No', 'rule 3 leaves out micro and small enterprises.', 'no, they are left out')] },
];
function buildFour(rng: Rng): DeskSheet {
  const reg = rng.shuffle(REG);
  const non = rng.shuffle(NON);
  const calm = () => rng.pick([0, 12, 30, 45]);
  const both = (goods: string): Row => ({ goods, overall: ((REG as readonly string[]).includes(goods) ? 50 : 100) + rng.pick([0, 20, 45]), covered: ((REG as readonly string[]).includes(goods) ? 25 : 35) + rng.pick([0, 6, 15]), share: calm() });
  const third: Row = rng.bool() ? { goods: non[1] as string, overall: rng.pick([60, 75, 90]), covered: rng.pick([40, 48]), share: calm() } : { goods: reg[1] as string, overall: rng.pick([64, 80, 95]), covered: rng.pick([12, 17, 22]), share: calm() };
  const fourth: Row = rng.bool() ? { ...both(non[2] as string), share: rng.pick([78, 82, 90]) } : { goods: reg[2] as string, overall: rng.pick([22, 27, 33]), covered: rng.pick([14, 19]), share: calm() };
  const rows = rng.shuffle([both(reg[0] as string), both(non[0] as string), third, fourth]);
  return sheet({
    story: 'The table shows four companies with figures of the last financial year. The rest of the turnover of each company comes from goods outside the lists. No company is a micro or small enterprise, and none works from a special economic zone.',
    tables: [{ caption: 'Four companies (₹ crore)', head: ['Company', 'Listed product', 'Overall turnover', 'Turnover of the listed product', 'Exports in foreign exchange (% of revenue)'], rows: rows.map((r, i) => [NAMES[i as 0], r.goods, String(r.overall), String(r.covered), String(r.share)]) }],
    parts: [
      { ask: 'What does each company need this year: nothing, cost records only, or cost records and a cost audit? Give the reason.', title: 'Records and audit', points: rows.map((r, i) => point(NAMES[i as 0], `${verdict(r)} | ${because(r)}`, `${NAMES[i as 0]}: ${verdict(r).toLowerCase()}, with the reason`)), table: { caption: 'What does each company need?', head: ['Company', 'Needed', 'Reason'] } },
      rng.pick(LAST),
      rng.pick(ONE),
    ],
    conventions: [LAW, 'Cost records: overall turnover of ₹ 35 crore or more. Cost audit: in the regulated sectors ₹ 50 crore overall and ₹ 25 crore from listed products, in the others ₹ 100 crore and ₹ 35 crore, or more. No audit is due if exports in foreign exchange exceed 75% of the revenue.'],
    watch: ['First find the **list**. Medicines, sugar, fertilisers and petroleum are regulated, and cement, tyres, paper and steel are not.', 'For the audit **both** limits have to be reached.', 'Exports can take away the audit, but never the records.'],
  });
}
function checkFour(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r): Row => ({ goods: r[1] as string, overall: Number(r[2]), covered: Number(r[3]), share: Number(r[4]) }));
  const out = s.answer[0]?.tables?.[0]?.rows ?? [];
  return rows.length === 4 && rows.every((r, i) => r.covered <= r.overall && out[i]?.[1] === verdict(r)) && rows.filter((r) => verdict(r) === 'Records and audit').length === 2;
}

export const datesUnit = theoryUnit('U12', 2, 'Theory: the calendar of a cost audit', 'Four last dates, and the papers, the removal or the forms', buildDates, checkDates);
export const fourUnit = theoryUnit('U12', 3, 'Cases: records, audit or nothing?', 'Four companies in a table, the grounds that free from the audit, and the cost auditor', buildFour, checkFour);
