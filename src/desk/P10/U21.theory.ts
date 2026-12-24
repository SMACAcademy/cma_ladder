/** U21.d1, U21.d2 and U21.d4: theory. Who appoints a bank’s auditors, how many and for how long, and their two reports; and four loans to be classed, with the steps of the examination; and how single items of the balance sheet are verified. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Point } from './U01.kit';

const half = (p: Point): Point => ({ ...p, marks: 0.5 });
const count = (n: number) => n.toLocaleString('en-IN');
const BANKS = ['Malhar Bank', 'Tarangini Bank', 'Shalmali Bank', 'Nilambari Bank', 'Hamsini Bank'] as const;

// ---------------------------------------------------------------- d1

interface Kind { name: string; who: Point; approval: Point }
const KINDS: readonly Kind[] = [
  { name: 'a private-sector bank', who: point('Appointment', 'the bank is a company, so the shareholders appoint the auditors in general meeting.', 'the shareholders appoint in general meeting'), approval: point('Approval', 'the bank first needs the approval of the Reserve Bank, under the Banking Regulation Act, 1949. The same holds for re-appointment and removal.', 'earlier approval of the Reserve Bank') },
  { name: 'a nationalised bank', who: point('Appointment', 'the bank appoints the auditors through its Board. It chooses from a list of firms prepared by the Comptroller and Auditor General and checked by the Reserve Bank.', 'the bank appoints through its Board'), approval: point('Approval', 'the bank first needs the approval of the Reserve Bank. The same holds for re-appointment and removal.', 'earlier approval of the Reserve Bank') },
];

const REPORTS: readonly { ask: string; title: string; points: readonly Point[] }[] = [
  { ask: 'Distinguish the main audit report of a bank from the long form audit report.', title: 'Two reports', points: [point('Main report', 'it gives the opinion on the accounts, and is written for the owners: the shareholders, or the Central Government in the case of a nationalised bank.', 'main report: opinion on the accounts, for the owners'), point('Long form report', 'it gives details on lending, controls, frauds and systems, and is written for the Board. A copy goes to the Reserve Bank.', 'long form report: details for the Board and the Reserve Bank')] },
  { ask: 'A bank wants a serious misstatement in its accounts to be mentioned only in the long form audit report. Is that enough?', title: 'The place of a qualification', points: [point('Main report', 'it is not enough. A material misstatement calls for a modified opinion, and this stands in the main report.', 'the main report has to be modified'), point('Reason', 'the long form report goes to the Board and the Reserve Bank. The owners, who rely on the main report, would be misled.', 'readers of the accounts do not see the long form report')] },
  { ask: 'The auditors of a bank come upon signs of fraud in a loan account. What do they do, and how does the matter bear on their reports?', title: 'Signs of fraud', points: [point('Whom to tell', 'they tell the senior management at once and, if necessary, the audit committee of the Board. They do not wait for the end of the audit.', 'senior management at once, audit committee if needed'), point('Reports', 'they judge whether the loss has been provided for. If not, and if it is material, the opinion is modified. The long form report comments on frauds as well.', 'provision for the loss, effect on the opinion, long form report')] },
];

function buildFirms(rng: Rng): DeskSheet {
  const [name, kind, rep] = [rng.pick(BANKS), rng.pick(KINDS), rng.pick(REPORTS)];
  const assets = rng.pick([6400, 9800, 13_500, 18_000, 42_000, 95_000]);
  const rest = rng.pick([2, 3, 4, 7, 8]);
  const last = 2027 - rest;
  const year = (end: number) => `${end - 1}-${String(end).slice(2)}`;
  const [joint, may] = [assets >= 15_000, rest >= 6];
  return sheet({
    story: `${name} is ${kind.name} with total assets of ₹ ${count(assets)} crore. For the audit of ${year(2028)} it thinks of M/s Tilak & Rao, a firm that audited it for three years up to ${year(last)}. It also thinks of M/s Bose & Pillai, its present concurrent auditors.`,
    parts: [
      { ask: 'Who appoints the statutory auditors of this bank, and whose approval is needed?', title: 'Appointment', points: [kind.who, kind.approval] },
      {
        ask: 'By the Reserve Bank’s directions, how many firms are needed as a minimum, and may each of the two firms be considered?',
        title: 'Number of firms, rest and independence',
        points: [
          point('Number', joint ? `at least two firms, as total assets are not below ₹ 15,000 crore. They may not have a partner in common.` : `one firm is the minimum, as total assets are below ₹ 15,000 crore.`, joint ? 'at least two firms, with the limit' : 'one firm, with the limit'),
          point('M/s Tilak & Rao', `the firm ${may ? 'may' : 'may not'} be considered. After its term of three years a firm rests for six years, and here ${rest} full years lie between ${year(last)} and ${year(2028)}.`, `the firm ${may ? 'may' : 'may not'} be considered: six years of rest against ${rest}`),
          point('M/s Bose & Pillai', 'the firm should not be considered. As concurrent auditors the partners would judge their own work.', 'concurrent auditors should not be taken'),
        ],
      },
      { ask: rep.ask, title: rep.title, points: rep.points },
    ],
    watch: [
      'The approval of the Reserve Bank does not replace the appointment. Write both steps.',
      'For banks the periods are three years of service and six years of rest, not those of the Companies Act.',
      'Give the limit together with the answer: “above ₹ 15,000 crore, so two firms”.',
    ],
  });
}
function checkFirms(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const assets = Number(/assets of ₹ ([\d,]+) crore/.exec(t)?.[1]?.replace(/,/g, ''));
  const [now, last] = [/audit of (\d{4})-/, /years up to (\d{4})-/].map((re) => Number(re.exec(t)?.[1])) as [number, number];
  const [who, b] = [s.answer[0]?.text ?? '', s.answer[1]?.text ?? ''];
  return (
    who.includes(t.includes('a nationalised bank') ? 'through its Board' : 'in general meeting') &&
    b.includes(assets >= 15_000 ? 'at least two firms' : 'one firm is the minimum') &&
    b.includes(now - last - 1 >= 6 ? 'the firm may be considered' : 'the firm may not be considered')
  );
}

// ---------------------------------------------------------------- d2

type Class = 'Standard' | 'Sub-standard' | 'Doubtful' | 'Loss';
interface Loan { text: string; is: Class; why: string }
const LOANS: readonly Loan[] = [
  { text: 'Term loan to a printer. One instalment is 50 days overdue. All others were paid on time.', is: 'Standard', why: 'an amount has to be overdue for more than 90 days before a term loan stops performing.' },
  { text: 'Cash credit of a grocer. The last stock statement came a month late, but receipts flow in daily and cover the interest.', is: 'Standard', why: 'a late paper is a short defect, and the record of payment is good.' },
  { text: 'Term loan to a transporter, non-performing in July. In December all arrears were paid from the sale of two old lorries, and since then every instalment.', is: 'Standard', why: 'all arrears of interest and principal have been paid from the borrower’s own means.' },
  { text: 'Term loan to a doctor, 160 days overdue. The clinic given as security is worth twice the balance.', is: 'Sub-standard', why: 'it is overdue for more than 90 days and has been so for less than a year. The good security does not make it perform.' },
  { text: 'Car loan of a trader, paid on time. The same trader’s overdraft has been out of order for five months.', is: 'Sub-standard', why: 'loans are classed by borrower, so the overdraft pulls the car loan with it.' },
  { text: 'Overdraft of a builder. No credit came for six months until 30 March. The large credit of that day was paid out again on 2 April.', is: 'Sub-standard', why: 'a single credit that goes back within days does not cure an account that was out of order.' },
  { text: 'Term loan to a mill, non-performing for 19 months. The land given as security covers it in full.', is: 'Doubtful', why: 'it has passed twelve months as sub-standard, whatever the security.' },
  { text: 'Loan to a dairy, non-performing for three months. Its machines are now worth 35% of the value that the bank accepted at the last review, and cover a quarter of the balance.', is: 'Doubtful', why: 'the security has lost more than half of its assessed value, so the loan goes straight to this class.' },
  { text: 'Loan to a jeweller who has left the country. The auditor and the bank agree that nothing can be got back. The loan is still in the books.', is: 'Loss', why: 'it has been identified as lost, although it has not been written off.' },
  { text: 'Loan to a cloth shop, non-performing for five months. The stock has disappeared, and what is left covers 3% of the balance.', is: 'Loss', why: 'security of less than 10% of the balance is ignored.' },
];

const STAGES: readonly Point[] = [
  point('Sanction', 'was the loan approved by a person with enough power, after a study of the borrower?'),
  point('Papers', 'are the agreement, the charge over the security, the guarantee and the insurance complete and in force?'),
  point('Payment', 'was the money paid out only after the terms of the sanction had been met?'),
  point('Use', 'did the money go to the purpose for which it was lent?'),
  point('Watching', 'does the bank get stock statements, visit the borrower, and review the limit each year?'),
  point('Security', 'has an independent person valued it lately, and could the bank sell it?'),
];

const PLACES: readonly { ask: string; title: string; point: Point }[] = [
  { ask: 'How is interest on a non-performing loan treated in the accounts?', title: 'Interest', point: point('Interest', 'it is income only when it has been received from the borrower’s own means. Interest booked earlier and not received is taken back.', 'income only on receipt; unpaid interest taken back') },
  { ask: 'Why does the auditor test the computer system that counts the overdue days?', title: 'The system', point: point('System', 'it classes all loans of the bank. One wrong rule, or changes by hand without approval, would show many bad loans as good.', 'one fault in the system affects all loans') },
  { ask: 'Which loans does the auditor pick for a close look?', title: 'Choice of loans', point: point('Choice', 'large loans, loans with irregular payments, loans that were upgraded near the year end, and loans that went bad soon after they were given.', 'by size and by signs of danger') },
];

function buildLoans(rng: Rng): DeskSheet {
  const pick = (c: Class) => rng.pick(LOANS.filter((l) => l.is === c));
  const loans = rng.shuffle([pick('Standard'), pick('Sub-standard'), pick('Doubtful'), rng.bool() ? pick('Loss') : pick('Sub-standard')]);
  if (new Set(loans).size < 4) return buildLoans(rng);
  const extra = rng.pick(PLACES);
  return sheet({
    story: `A branch of ${rng.pick(BANKS)} shows all four of these loans as standard in its accounts of 31 March.`,
    parts: [
      { ask: 'In which class does each loan belong? Give the reason.', items: loans.map((l) => l.text), title: 'Classes', points: loans.map((l, i) => point(`(${['i', 'ii', 'iii', 'iv'][i]}) ${l.is}`, l.why, `loan (${['i', 'ii', 'iii', 'iv'][i]}): ${l.is.toLowerCase()}, with the reason`)) },
      { ask: 'State four matters that the auditor examines in a loan file.', title: 'The loan file', points: rng.shuffle(STAGES).slice(0, 4).map(half), after: 'Any other matter that bears on the safety of the loan earns the mark too.' },
      { ask: extra.ask, title: extra.title, points: [extra.point] },
    ],
    conventions: ['Use the classes of the Reserve Bank that are in force for years ending up to 31 March 2027.', 'One sentence for each reason is enough.'],
    watch: [
      'Ask two questions in this order: does the loan perform, and if not, since when?',
      'Good security never makes a loan standard. A steep fall of the security can move it down at once.',
      'Half of each mark in part (a) is for the class and half for the reason.',
    ],
  });
}
const checkLoans = (s: DeskSheet): boolean => {
  const items = [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.+)$/gm)].map((m) => m[1]);
  const lines = (s.answer[0]?.text ?? '').split('\n').slice(1);
  return items.length === 4 && items.every((t, i) => {
    const l = LOANS.find((x) => x.text === t);
    return l !== undefined && (lines[i] ?? '').includes(`) ${l.is}**`) && (lines[i] ?? '').includes(l.why);
  });
};

export const firmsUnit = theoryUnit('U21', 1, 'Theory: auditors of a bank and their reports', 'Who appoints and approves, how many firms, two candidates, and the two reports', buildFirms, checkFirms);
export const loansUnit = theoryUnit('U21', 2, 'Theory: four loans and their files', 'The class of each loan with the reason, and what the auditor examines', buildLoans, checkLoans);

// ---------------------------------------------------------------- d4 verifying the balance sheet

const ITEMS: readonly { text: string; point: Point }[] = [
  { text: 'Balance with the Reserve Bank', point: point('Balance with the Reserve Bank', 'the auditor compares the ledger with the certificate of the Reserve Bank, reads the reconciliation, and follows up entries that stay open.', 'certificate and reconciliation') },
  { text: 'Balances with banks outside India', point: point('Banks outside India', 'the auditor gets a confirmation from each bank, tests the reconciliation, and checks the translation at the closing rate.', 'confirmation, reconciliation, closing rate') },
  { text: 'Money at call and short notice', point: point('Call money', 'the auditor sees the approval and the letters of the other banks, looks at the repayment after the year end, and tests that lent and borrowed money are not set off.', 'approval, confirmation, no set-off') },
  { text: 'Fixed assets', point: point('Fixed assets', 'the auditor reads title deeds and approvals of additions and sales, works out the depreciation, and keeps property taken over from borrowers apart.', 'title, approval, depreciation') },
  { text: 'Bills for collection', point: point('Bills for collection', 'the auditor looks at the bills in hand and the registers, compares later receipts, and tests that customers are credited only after the money has come in.', 'bills in hand, registers, later receipts') },
  { text: 'Fixed deposits of customers', point: point('Fixed deposits', 'the auditor agrees the list with the ledger, looks at deposits that came in or left around the year end, and works out the interest built up by 31 March.', 'list against ledger, year end, interest') },
  { text: 'Borrowings from other institutions', point: point('Borrowings', 'the auditor gets confirmations from the lenders, reads the agreements, and tests that borrowings in and outside India are shown apart.', 'confirmation, agreements, presentation') },
  { text: 'Bills payable, such as drafts issued', point: point('Bills payable', 'the auditor compares the open drafts with the register, tests payments after the year end, and asks about old items.', 'open drafts, later payments, old items') },
  { text: 'Guarantees and letters of credit', point: point('Guarantees and letters of credit', 'the auditor reads the registers and copies, follows the numbers for gaps, and asks whether any bank promise is likely to be called up.', 'registers, numbers, likely claims') },
];
const CONTROL: readonly Point[] = [
  point('Maker and checker', 'one person enters a transaction and another approves it.'),
  point('Joint custody', 'cash and valuables can be reached only by two officers together.'),
  point('Moving staff', 'people change their duties without long notice and have to take leave.'),
  point('Reconciliation', 'accounts with branches and other banks are matched at short intervals.'),
  point('Forms', 'unused cheque books and drafts are numbered, locked away and counted.'),
  point('Computer system', 'loan classes and interest come from the system, and changes by hand need approval at two levels.'),
];
const LAST: readonly { ask: string; title: string; point: Point }[] = [
  { ask: 'Loans and deposits of a branch rose together by ₹ 60 crore on 31 March and fell on 2 April. What is this called, and what does the auditor do?', title: 'The year end', point: point('Window dressing', 'the balance sheet was made to look larger for a day. The auditor traces where the money came from and reports the matter.', 'window dressing, trace and report') },
  { ask: 'What changes for the provisions on loans in the years from 1 April 2027?', title: 'From 1 April 2027', point: point('Expected credit loss', 'the provision follows expected losses in three stages, with minimum rates, while the test of 90 days stays.', 'three stages in place of rates by class') },
  { ask: 'A debit between two branches has been open for ten months. What does the auditor ask for?', title: 'An open entry', point: point('Old entry', 'the auditor asks for the reason, and for a provision of 100% if the entries of this kind leave a net debit older than six months.', 'reason, and full provision for a net debit') },
];

function buildItems(rng: Rng): DeskSheet {
  const four = rng.shuffle(ITEMS).slice(0, 4);
  const last = rng.pick(LAST);
  return sheet({
    story: `The auditor of ${rng.pick(BANKS)} turns to the balance sheet of 31 March.`,
    parts: [
      { ask: 'How does the auditor verify each of these items?', items: four.map((x) => x.text), title: 'Four items', points: four.map((x, i) => ({ ...x.point, head: `(${['i', 'ii', 'iii', 'iv'][i]}) ${x.point.head}` })) },
      { ask: 'State four features of the internal control of a bank.', title: 'Internal control', points: rng.shuffle(CONTROL).slice(0, 4).map(half) },
      { ask: last.ask, title: last.title, points: [last.point] },
    ],
    watch: ['For each item name the outside evidence first: a certificate, a confirmation, a later receipt.', 'Claims and debts with different banks are never set off.', 'A guarantee that is missing leaves no gap in the books, so follow the numbers of the register.'],
  });
}
function checkItems(s: DeskSheet): boolean {
  const asked = [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.+)$/gm)].map((m) => ITEMS.find((x) => x.text === m[1]));
  const lines = (s.answer[0]?.text ?? '').split('\n').slice(1);
  return asked.length === 4 && asked.every((x, i) => x !== undefined && (lines[i] ?? '').includes(x.point.head));
}
export const itemsUnit = theoryUnit('U21', 4, 'Theory: verifying items of the balance sheet', 'Four items of a bank, four features of its control, and one short question', buildItems, checkItems);
