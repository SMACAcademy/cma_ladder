/** U19.d1 to U19.d3: the report on controls with cases; gaps judged against materiality; and the NFRA with coverage and penalties. */
import { COVER, FINES } from '@/generators/U/U19.nfra';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr } from './kit';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

interface Case { text: string; heading: string; why: string }
const asPoint = (c: Case): Point => point(c.heading, `${c.why}.`, `${low(c.heading)}, since ${c.why}`);
const decided = (s: DeskSheet, part: number, all: readonly Case[], many: number): boolean => {
  const asked = all.filter((c) => s.prompt.text.includes(c.text));
  return asked.length === many && asked.every((c) => (s.answer[part]?.text ?? '').includes(`**${c.heading}**: ${c.why}.`));
};
interface Theme { ask: string; title: string; points: readonly Point[] }

// ---------------------------------------------------------------- d1

const START: readonly Theme[] = [
  { ask: 'What does section 143(3)(i) ask the auditor to state, and as at which date?', title: 'Section 143(3)(i)', points: [point('Statement', 'whether internal financial controls with reference to financial statements are adequate, and whether they work.', 'controls with reference to financial statements: adequate and working'), point('Date', 'as at the balance sheet date.', 'as at the balance sheet date')] },
  { ask: 'Explain the test of design and the test of operation of a control.', title: 'Two tests', points: [point('Design', 'could the control prevent or find a material error? One transaction is followed through the process.', 'design: could it work? walk-through'), point('Operation', 'was it followed by the right person, and long enough? A sample is tested.', 'operation: was it followed? sample')] },
  { ask: 'Which private companies are exempt from the report on internal financial controls? State two groups. How is the exemption lost?', title: 'Exemption', points: [point('Groups', 'one person companies and small companies; private companies with turnover below ₹ 50 crore and borrowings below ₹ 25 crore at any time in the year.', 'one person, small; or turnover below 50 and borrowings below 25 crore'), point('Lost', 'by a default in filing the accounts or the annual return.', 'lost by a default in filing')] },
];
const OPINIONS: readonly Case[] = [
  { text: 'Small gaps were found. Alone or together, none could lead to a material error.', heading: 'Unmodified', why: 'only a material weakness changes the opinion' },
  { text: 'Payments had no second approval until October. The new control has been tested since then and works.', heading: 'Unmodified', why: 'the opinion speaks of 31 March, and by then the control worked' },
  { text: 'Credit limits are never checked, which could lead to a material error in the allowance for debts. All else works.', heading: 'Qualified', why: 'the material weakness is confined to one area' },
  { text: 'One of nine stores is never counted, which could lead to a material error in its stock. All else works.', heading: 'Qualified', why: 'the material weakness is confined to one place' },
  { text: 'Directors evade every control, passwords are shared, and no account is reconciled.', heading: 'Adverse', why: 'the material weaknesses run through the whole system' },
  { text: 'Sales, purchases, payroll and bank all lack working controls, and material errors could arise in each.', heading: 'Adverse', why: 'the material weaknesses reach all main parts of the accounts' },
  { text: 'All records of the controls were destroyed, and no other evidence can be had.', heading: 'Disclaimer', why: 'without evidence no opinion can be formed' },
  { text: 'The company has never set up a system of controls over its accounts that could be judged.', heading: 'Disclaimer', why: 'there is nothing that could be compared with criteria' },
];
const BOTH: readonly Theme[] = [
  { ask: 'Can the opinion on the accounts be unmodified if the opinion on the controls is adverse? Give the reason.', title: 'Two opinions', points: [point('Yes', 'more tests may have shown that the accounts are true and fair, although the controls were weak.', 'yes, further tests can show that the accounts are right')] },
  { ask: 'A material error was found by the auditor and corrected by the company. What does this say about the controls?', title: 'An error that the auditor found', points: [point('Sign of a material weakness', 'the company’s own controls had not found the error.', 'the controls had missed it')] },
];

function buildOpinions(rng: Rng): DeskSheet {
  const [first, last] = [rng.pick(START), rng.pick(BOTH)];
  const kinds = rng.shuffle(['Unmodified', 'Qualified', 'Adverse', 'Disclaimer']);
  const cases = kinds.map((k) => rng.pick(OPINIONS.filter((c) => c.heading === k)));
  return sheet({
    parts: [
      { ask: first.ask, title: first.title, points: first.points },
      { ask: 'Which opinion on the controls fits, as at 31 March? Give the reason.', items: cases.map((c) => c.text), title: 'The cases', points: cases.map(asPoint) },
      { ask: last.ask, title: last.title, points: last.points },
    ],
    watch: [
      'Ask first whether there is a material weakness on 31 March.',
      'One area: qualified. All through: adverse. No evidence: disclaimer.',
      'Judge the accounts and the controls apart from one another.',
    ],
  });
}

// ---------------------------------------------------------------- d2

const GAPS = ['Prices can be changed by sales clerks', 'Credit notes need no approval', 'Overtime is not checked by anyone', 'Goods can be ordered without approval', 'Refunds are paid without papers', 'Stock records can be changed by the storekeeper'] as const;
type Verdict = 'small' | 'remote' | 'caught' | 'weak';
const verdict = (amount: number, m: number, likely: boolean, other: boolean): Verdict => (amount < m ? 'small' : !likely ? 'remote' : other ? 'caught' : 'weak');
const SAY: Record<Verdict, (a: number, m: number) => [string, string]> = {
  small: (a, m) => ['No material weakness', `₹ ${a} lakh is below the materiality of ₹ ${m} lakh`],
  remote: () => ['No material weakness', 'the amount is material, but the chance is remote'],
  caught: () => ['No material weakness', 'another tested control finds the error in time'],
  weak: (a, m) => ['Material weakness', `₹ ${a} lakh is above ₹ ${m} lakh, reasonably possible, and found by no other control`],
};

function buildGaps(rng: Rng): DeskSheet {
  const m = rng.int(20, 60);
  const big = () => m + rng.int(4, 50);
  const names = rng.shuffle(GAPS).slice(0, 4) as string[];
  const kinds = rng.shuffle(['small', 'remote', 'caught', 'weak'] as const);
  const gaps = kinds.map((k, i) => ({ name: names[i] as string, k, amount: k === 'small' ? m - rng.int(4, 14) : big() }));
  const weak = gaps.find((g) => g.k === 'weak')!;
  return sheet({
    story: `The auditor of ${rng.pick(['Nandini Pipes Ltd.', 'Tapti Paints Ltd.', 'Saraswat Bikes Ltd.', 'Vindhya Lamps Ltd.'])} found four gaps in the controls on 31 March 2026. Materiality for the accounts is ₹ ${m} lakh. The gaps are independent of one another.\n${gaps.map((g) => `- ${g.name}. Largest possible error: ₹ ${g.amount} lakh. Chance: ${g.k === 'remote' ? 'remote' : 'reasonably possible'}. ${g.k === 'caught' ? 'A monthly review, which the auditor has tested, finds such errors.' : 'No other control finds such errors.'}`).join('\n')}`,
    parts: [
      { ask: 'Judge each gap: is it a material weakness? Give the reason.', items: gaps.map((g) => g.name + '.'), title: 'The gaps', points: gaps.map((g) => { const [h, why] = SAY[g.k](g.amount, m); return point(h, `${why}.`, `${low(h)}: ${why}`); }) },
      { ask: 'Which opinion on the controls follows? Give the reason.', title: 'The opinion', points: [point('Qualified', `there is one material weakness, and it is confined to one area: ${low(weak.name)}.`, 'qualified: one material weakness in one area')] },
      { ask: 'What does the material weakness mean for the audit of the accounts?', title: 'The accounts', points: [point('More tests', 'the auditor cannot rely on this control and tests the entries of this area directly, for the whole year.', 'more direct tests in this area')] },
      { ask: 'Assume that the company closes this gap only in May 2026. Does this change the opinion?', title: 'Closed in May', points: [point('No', 'the opinion speaks of 31 March 2026, and on that day the gap was open.', 'no, the opinion speaks of 31 March')] },
    ],
    watch: [
      'Three questions for each gap: large enough, likely enough, found by nothing else?',
      'A compensating control counts only after it has been tested.',
      'The opinion on controls speaks of one day. The accounts cover the whole year.',
    ],
  });
}
function checkGaps(s: DeskSheet): boolean {
  const m = Number(/accounts is ₹ (\d+) lakh/.exec(s.prompt.text)?.[1]);
  const seen = [...s.prompt.text.matchAll(/possible error: ₹ (\d+) lakh\. Chance: (remote|reasonably possible)\. (A monthly|No other)/g)];
  return seen.length === 4 && seen.every((g, i) => {
    const [h, why] = SAY[verdict(Number(g[1]), m, g[2] !== 'remote', g[3] === 'A monthly')](Number(g[1]), m);
    return (s.answer[0]?.text ?? '').includes(`${i + 1}. **${h}**: ${why}.`);
  });
}

// ---------------------------------------------------------------- d3

const BODY: readonly Theme[] = [
  { ask: 'State two tasks of the National Financial Reporting Authority (NFRA) under section 132(2).', title: 'Tasks of the NFRA', points: [point('Standards', 'it recommends accounting and auditing standards to the Central Government, and monitors and enforces them.', 'recommends, monitors and enforces standards'), point('Quality', 'it oversees the quality of service of the profession, and suggests improvements.', 'oversees the quality of audits')] },
  { ask: 'Who appoints the members of the National Financial Reporting Authority (NFRA), and how is their independence from audit firms protected?', title: 'Members of the NFRA', points: [point('Appointment', 'the Central Government appoints the chairperson and up to fifteen members.', 'Central Government; chairperson and up to 15 members'), point('Independence', 'full-time members may have no tie with an audit firm while in office and for two years after.', 'no tie with audit firms in office and for two years after')] },
  { ask: 'How does an investigation of the National Financial Reporting Authority (NFRA) begin, and what does it mean for a case of another body on the same misconduct?', title: 'Investigation by the NFRA', points: [point('Start', 'by the NFRA itself, or on a reference of the Central Government.', 'by itself or on a reference'), point('Other case', 'no other body may start or continue a case on the same misconduct.', 'the other case may not go on')] },
];
const COVERED: readonly Case[] = [
  { text: 'A small company whose shares are listed.', heading: 'Covered', why: 'listed companies are covered at any size' },
  { text: `An unlisted public company with a turnover of ₹ 1,100 crore on 31 March of the year before.`, heading: 'Covered', why: 'its turnover reaches the limit of ₹ 1,000 crore' },
  { text: 'An unlisted public company with loans, debentures and deposits of ₹ 540 crore in all on 31 March of the year before.', heading: 'Covered', why: 'the three together reach the limit of ₹ 500 crore' },
  { text: 'An unlisted private trading company with a turnover of ₹ 1,200 crore.', heading: 'Not covered', why: 'the limits are for public companies, and no reference has been made' },
  { text: 'An unlisted public trading company with capital of ₹ 90 crore, turnover of ₹ 700 crore, loans of ₹ 200 crore and no debentures or deposits.', heading: 'Not covered', why: 'none of the three limits is reached' },
  { text: 'A small unlisted insurance company.', heading: 'Covered', why: 'insurance companies are covered at any size' },
  { text: 'A company that left the stock exchange a year ago and is now small.', heading: 'Covered', why: 'it stays covered for three years after it has left the class' },
];

function buildAuthority(rng: Rng): DeskSheet {
  const first = rng.pick(BODY);
  const cases = rng.shuffle(COVERED).slice(0, 3);
  const [p, f] = [rng.int(3, 12) * 1_00_000, rng.int(10, 40) * 1_00_000];
  return sheet({
    story: `Part (c) is about this case: in the audit of a listed company, professional misconduct is proved against a firm and one of its partners. The partner received fees of ${inr(p)}, and the firm received fees of ${inr(f)}. In part (b), the Central Government has made no reference to the NFRA.`,
    parts: [
      { ask: first.ask, title: first.title, points: first.points },
      { ask: 'Is the auditor of each company covered by rule 3 of the NFRA Rules, 2018? Give the reason.', items: cases.map((c) => c.text), title: 'Covered or not', points: cases.map(asPoint) },
      { ask: 'Give the lowest and the highest penalty for the partner and for the firm, and name the body that hears an appeal.', title: 'Penalty and appeal', points: [point('Partner', `from ₹ 1,00,000 to ${FINES.person.times} × ${inr(p)} = ${inr(FINES.person.times * p)}.`, `partner: ₹ 1,00,000 to ${inr(FINES.person.times * p)}`), point('Firm and appeal', `from ₹ 5,00,000 to ${FINES.firm.times} × ${inr(f)} = ${inr(FINES.firm.times * f)}. An appeal goes to the National Company Law Appellate Tribunal.`, `firm: ₹ 5,00,000 to ${inr(FINES.firm.times * f)}; appeal to the Appellate Tribunal`)] },
    ],
    watch: [
      `One limit is enough: capital ₹ ${COVER.capital} crore, turnover ₹ 1,000 crore, or loans, debentures and deposits ₹ ${COVER.loans} crore.`,
      'Five times the fees for an individual, ten times for a firm.',
      'The NFRA recommends standards. The Central Government prescribes them.',
    ],
  });
}
function checkAuthority(s: DeskSheet): boolean {
  const [p, f] = [...s.prompt.text.matchAll(/received fees of (₹ [\d,]+)/g)].map((m) => Number((m[1] as string).replace(/\D/g, ''))) as [number, number];
  return decided(s, 1, COVERED, 3) && [5 * p, 10 * f].every((x) => (s.answer[2]?.text ?? '').includes(`= ${inr(x)}.`));
}

export const opinionsUnit = theoryUnit('U19', 1, 'Theory: the opinion on controls', 'Section 143(3)(i), four cases that need four opinions, and how the two opinions are linked', buildOpinions, (s) => decided(s, 1, OPINIONS, 4));
export const gapsUnit = theoryUnit('U19', 2, 'Four gaps in the controls', 'Find the material weakness, name the opinion, and say what follows for the accounts', buildGaps, checkGaps);
export const authorityUnit = theoryUnit('U19', 3, 'Theory: the NFRA', 'Its tasks or members, three companies to place under rule 3, and the limits of a penalty', buildAuthority, checkAuthority);
