/** U18.d1 to U18.d3: theory. Does CARO apply in three cases; which clauses a list of findings touches; and what every company's report contains, with a case on the audit trail. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

// ---------------------------------------------------------------- d1

interface Case { text: string; applies: boolean; why: string }
const YES: readonly Case[] = [
  { text: 'Tarini Pvt. Ltd., a subsidiary of a listed company, with a revenue of ₹ 4 crore.', applies: true, why: 'a subsidiary is no small company, and the exception for private companies is closed to a subsidiary of a public company' },
  { text: 'Lakshya Ltd., an unlisted public company with a paid-up capital of ₹ 50 lakh.', applies: true, why: 'a public company is never a small company, and no exception covers it' },
  { text: 'Nivedita Pvt. Ltd., a subsidiary of another private company. Capital with reserves is ₹ 70 lakh, revenue ₹ 6 crore, and the bank overdraft reached ₹ 1 crore 25 lakh in May.', applies: true, why: 'its bank borrowings passed ₹ 1 crore on a day of the year, and one limit crossed is enough' },
  { text: 'A foreign company that runs an engineering office in India.', applies: true, why: 'the Order names foreign companies as covered' },
  { text: 'Ganesh Pvt. Ltd., a subsidiary of another private company. Paid-up capital is ₹ 60 lakh and reserves are ₹ 55 lakh.', applies: true, why: 'capital and reserves are taken together: ₹ 1 crore 15 lakh is above ₹ 1 crore' },
];
const NO: readonly Case[] = [
  { text: 'Vidya Foundation, a public company licensed under section 8, with an income of ₹ 30 crore.', applies: false, why: 'section 8 companies are left out, whatever their size' },
  { text: 'Sundaram Pvt. Ltd., with no tie to another company. Paid-up capital is ₹ 6 crore, turnover of the year before ₹ 70 crore, bank loans ₹ 20 crore.', applies: false, why: 'it is a small company, as both limits (₹ 10 crore and ₹ 100 crore) are kept; loans play no part' },
  { text: 'A general insurance company listed on a stock exchange.', applies: false, why: 'insurance companies are left out' },
  { text: 'Akash Pvt. Ltd., a subsidiary of another private company. Capital with reserves is ₹ 80 lakh, bank borrowings were never above ₹ 60 lakh, and revenue is ₹ 7 crore.', applies: false, why: 'it is no small company, but it keeps all three limits, and its holding company is private' },
  { text: 'A one person company with a turnover of ₹ 90 lakh.', applies: false, why: 'one person companies are left out' },
];
const THREE: readonly Point[] = [
  point('Funds', 'paid-up capital with reserves and surplus not above ₹ 1 crore on the balance sheet date.', 'capital with reserves: ₹ 1 crore on the balance sheet date'),
  point('Borrowings', 'total borrowings from banks and financial institutions not above ₹ 1 crore at any time of the year.', 'bank borrowings: ₹ 1 crore at any time of the year'),
  point('Revenue', 'total revenue of the year not above ₹ 10 crore. The company must also not be a holding or subsidiary company of a public company.', 'revenue: ₹ 10 crore, and no public holding or subsidiary company'),
];
const verdict = (c: Case) => (c.applies ? 'CARO applies' : 'CARO does not apply');

function buildScope(rng: Rng): DeskSheet {
  const cases = rng.shuffle([...rng.shuffle(YES).slice(0, 2), ...rng.shuffle(NO).slice(0, 2)]).slice(0, 3);
  return sheet({
    story: 'All companies draw up their accounts for the year ended 31 March 2026.',
    parts: [
      { ask: 'State the three limits in CARO 2020 for a private company that is to be left out.', title: 'The three limits', points: THREE },
      { ask: 'Does CARO 2020 apply to the audit reports of these companies? Give the reason.', items: cases.map((c) => c.text), title: 'The cases', points: cases.map((c) => point(verdict(c), `${c.why}.`, `${low(verdict(c)).replace('cARO', 'CARO')}, since ${c.why}`)) },
      { ask: 'Which part of CARO 2020 is used in the report on consolidated accounts?', title: 'Consolidated accounts', points: [point('Clause (xxi) only', 'it names the group companies whose own CARO reports contain qualifications or adverse remarks, and the paragraphs.', 'clause (xxi) only: adverse remarks in reports of group companies')] },
    ],
    watch: [
      'Ask in this order: named exception, small company, private company within the limits.',
      'A subsidiary or holding company is never a small company.',
      'Borrowings are tested on every day of the year, funds only on the balance sheet date.',
    ],
  });
}
const checkScope = (s: DeskSheet): boolean => {
  const lines = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  const asked = [...YES, ...NO].filter((c) => s.prompt.text.includes(c.text));
  return asked.length === 3 && lines.length === 3 && asked.every((c) => lines.some((l) => l.includes(`**${verdict(c)}**: ${c.why}`)));
};

// ---------------------------------------------------------------- d2

interface Finding { text: string; clause: string; state: string }
const FINDINGS: readonly Finding[] = [
  { text: 'The office building is registered in the name of the managing director.', clause: 'Clause (i)', state: 'the property, its value, the holder, the period and the reason why it is not in the company’s name.' },
  { text: 'A count showed 17% less chemicals than the books. The books were corrected.', clause: 'Clause (ii)', state: 'the difference is above 10% of the class, and it was properly dealt with in the books.' },
  { text: 'The cash credit limit is ₹ 12 crore. The statement for September gave the bank a stock ₹ 90 lakh higher than the books.', clause: 'Clause (ii)', state: 'the limit is above ₹ 5 crore, so the difference between the statement and the books is given in detail.' },
  { text: 'A loan given to a dealer fell due in June and was settled with a fresh loan.', clause: 'Clause (iii)', state: 'the amount of dues settled by fresh loans, and its percentage of all loans granted in the year.' },
  { text: 'GST of ₹ 14 lakh, payable on 20 June 2025 and not disputed, is unpaid on 31 March 2026.', clause: 'Clause (vii)', state: 'the company is not regular, and ₹ 14 lakh has been in arrears for more than six months.' },
  { text: 'A customs demand of ₹ 32 lakh is under appeal before a tribunal and has not been paid.', clause: 'Clause (vii)', state: 'the amount in dispute and the forum where the case is pending.' },
  { text: 'A term loan for a boiler was used to repay an old loan of a director.', clause: 'Clause (ix)', state: 'the amount of the loan that was diverted and the purpose for which it was used.' },
  { text: 'A storekeeper sold goods of ₹ 5 lakh and kept the money. It was found out in the year.', clause: 'Clause (xi)', state: 'the nature of the fraud on the company and the amount.' },
  { text: 'The statutory auditor resigned in November and complained of missing vouchers.', clause: 'Clause (xviii)', state: 'there was a resignation, and the issues raised have been considered.' },
  { text: 'An amount for social projects was left unspent. No ongoing project exists, and nothing was transferred within six months.', clause: 'Clause (xx)', state: 'the unspent amount was not transferred to a fund named in Schedule VII within six months of the year end.' },
];
const ENDS: readonly { ask: string; title: string; point: Point }[] = [
  { ask: 'Do unfavourable answers under CARO always lead to a modified opinion? Give the reason.', title: 'CARO and the opinion', point: point('No', 'the opinion changes only if the accounts are materially misstated or evidence is missing. The answers inform readers on single matters.', 'no: only if the accounts are materially wrong or evidence is missing') },
  { ask: 'What does the auditor write if no opinion can be formed on one of the clauses?', title: 'No opinion on a clause', point: point('Fact and reasons', 'the report says that no opinion can be given on this matter, and why.', 'the fact and the reasons are stated') },
  { ask: 'What must accompany an unfavourable answer?', title: 'Unfavourable answers', point: point('The basis', 'paragraph 4 of the Order asks the auditor to state the basis for each unfavourable or qualified answer.', 'the basis for the answer') },
];

function buildClauses(rng: Rng): DeskSheet {
  const picked = rng.shuffle(FINDINGS).slice(0, 5);
  const [end, last] = rng.shuffle(ENDS).slice(0, 2) as [(typeof ENDS)[number], (typeof ENDS)[number]];
  return sheet({
    story: 'CARO 2020 applies to the company whose accounts are being audited. The year ended on 31 March 2026.',
    parts: [
      { ask: 'For each finding say which subject or clause of CARO 2020 it falls under, and what the auditor states.', items: picked.map((f) => f.text), title: 'The findings', points: picked.map((f) => point(f.clause, f.state, `${low(f.clause)}: ${f.state.replace(/\.$/, '')}`)) },
      { ask: end.ask, title: end.title, points: [end.point] },
      { ask: last.ask, title: last.title, points: [last.point] },
    ],
    conventions: ['One sentence for each finding is enough.'],
    watch: [
      'Name the **subject** if the number of the clause has slipped your mind.',
      'Give amounts, periods and names of forums. The Order asks for facts.',
      'Say whether something was put right in the books. It decides about the opinion.',
    ],
  });
}
const checkClauses = (s: DeskSheet): boolean => {
  const asked = FINDINGS.filter((f) => s.prompt.text.includes(f.text));
  return asked.length === 5 && asked.every((f) => (s.answer[0]?.text ?? '').includes(`**${f.clause}**: ${f.state}`));
};

// ---------------------------------------------------------------- d3

const ALWAYS: readonly Point[] = [
  point('Information', 'whether all information and explanations needed were sought and obtained.'),
  point('Books', 'whether proper books of account have been kept, and proper returns received from branches not visited.'),
  point('Agreement', 'whether the yearly statements agree with the books of account.'),
  point('Standards', 'whether the accounts comply with the accounting standards.'),
  point('Directors', 'whether any director is disqualified under section 164(2).'),
  point('Remarks', 'any qualification or adverse remark on the keeping of the accounts.'),
  point('Controls', 'whether internal financial controls over the financial statements are in place and work, unless the company is exempt.'),
];
const RULE: readonly Point[] = [
  point('Litigations', 'whether the effect of pending litigations is disclosed.'),
  point('Foreseeable losses', 'whether material foreseeable losses on long-term contracts are provided for.'),
  point('Investor fund', 'whether amounts due to the Investor Education and Protection Fund were paid without delay.'),
  point('Dividend', 'whether dividend declared or paid complies with section 123.'),
];
const TRAILS: readonly { text: string; result: Point }[] = [
  { text: 'The edit log of the accounting software was switched off from April to June, and the auditor proved all entries in another way.', result: point('Result', 'the auditor reports that the audit trail did not operate throughout the year. The opinion can stay clean, as the entries were proved.', 'not on all year: reported under rule 11; opinion can stay clean') },
  { text: 'The edit log ran all year, but the head of accounts deleted a part of it in March.', result: point('Result', 'the auditor reports that the audit trail was tampered with. The deleted entries also have to be tested, as they may hide errors or fraud.', 'tampered with: reported under rule 11; more tests needed') },
  { text: 'Sales are recorded in software that has no edit log at all. The general ledger has one.', result: point('Result', 'the auditor reports the exception for the sales software. The rule covers all transactions recorded in software used for the books.', 'exception for the sales software: rule 11 covers all transactions') },
  { text: 'The company tells the auditor that the edit log was deleted after the last audit to save space.', result: point('Result', 'the auditor reports that the audit trail was not preserved. It has to be kept as long as the law asks for the records.', 'not preserved: reported under rule 11') },
  { text: 'The edit log ran all year, was not changed and is preserved. Two of the entries it shows were made by a clerk who had already left.', result: point('Result', 'the auditor states that the audit trail meets rule 11. The two entries are a sign of weak control over access and have to be examined.', 'rule 11 is met; the two entries have to be examined') },
];

function buildAlways(rng: Rng): DeskSheet {
  const n = rng.pick([2, 3, 4] as const);
  const m = (6 - n) as 2 | 3 | 4;
  const own = rng.shuffle(ALWAYS);
  const extra = rng.shuffle(RULE);
  const trail = rng.pick(TRAILS);
  const words = { 2: 'two', 3: 'three', 4: 'four' } as const;
  return sheet({
    parts: [
      { ask: `State any ${words[n]} matters that the auditor states in every report under section 143(3).`, title: 'Section 143(3)', points: own.slice(0, n), after: `Also accepted: ${own.slice(n).map((p) => low(p.head)).join(', ')}.` },
      { ask: `State any ${words[m]} matters that rule 11 adds, other than the audit trail.`, title: 'Rule 11', points: extra.slice(0, m), after: `Also accepted: ${[...extra.slice(m).map((p) => low(p.head)), 'funds passed on through intermediaries'].join(', ')}.` },
      { ask: `${trail.text} What does the auditor report?`, title: 'The audit trail', points: [trail.result] },
    ],
    watch: [
      'These answers stand in the report of **every** company, whether CARO applies or not.',
      'Write what is asked (“whether ...”), and not what the answer is.',
      'The audit trail is tested for four things: is it there, was it on all year, untouched, preserved.',
    ],
  });
}
const checkAlways = (s: DeskSheet): boolean => {
  const count = (i: number) => (s.answer[i]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l)).length;
  return count(0) + count(1) === 6 && s.prompt.text.includes(`any ${['two', 'three', 'four'][count(0) - 2]} matters that the auditor`) && TRAILS.some((t) => s.prompt.text.includes(t.text) && (s.answer[2]?.text ?? '').includes(t.result.text));
};

export const scopeUnit = theoryUnit('U18', 1, 'Theory: does CARO 2020 apply?', 'The three limits, three companies to decide, and consolidated accounts', buildScope, checkScope);
export const clausesUnit = theoryUnit('U18', 2, 'Theory: findings under CARO 2020', 'Five findings: the clause and what the auditor states, with two points on the answers', buildClauses, checkClauses);
export const alwaysUnit = theoryUnit('U18', 3, 'Theory: what every report states', 'Matters under section 143(3) and rule 11, and a case on the audit trail', buildAlways, checkAlways);
