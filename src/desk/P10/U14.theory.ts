/** U14.d1 to U14.d3: assertions with tests to match; revenue and profit put right with cut-off; and payroll and analytical checks with an estimate. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr } from './kit';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

interface Case { text: string; heading: string; why: string }
const asPoint = (c: Case): Point => point(c.heading, `${c.why}.`, `${low(c.heading)}: ${c.why}`);
const decided = (s: DeskSheet, part: number, all: readonly Case[], many: number): boolean => {
  const asked = all.filter((c) => s.prompt.text.includes(c.text));
  return asked.length === many && asked.every((c) => (s.answer[part]?.text ?? '').includes(`**${c.heading}**: ${c.why}.`));
};
const digits = (t: string | undefined): number => Number((t ?? '').replace(/\D/g, ''));

// ---------------------------------------------------------------- d1

const ERRORS: readonly Case[] = [
  { text: 'Sales of ₹ 14 lakh were made to a customer who does not exist.', heading: 'Occurrence', why: 'pick sales from the ledger and ask for the order and the signed delivery note' },
  { text: 'Goods were delivered in August, but no invoice was ever made.', heading: 'Completeness', why: 'pick delivery notes and look for the invoice of each' },
  { text: 'Overtime was paid at double the agreed rate.', heading: 'Accuracy', why: 'work out the pay again from attendance and the approved rates' },
  { text: 'Goods that left on 3 April were entered as sales of 31 March.', heading: 'Cut-off', why: 'compare the delivery notes around 31 March with the dates in the ledger' },
  { text: 'The price of a new printing machine was entered in repairs.', heading: 'Classification', why: 'read the largest bills in the repairs account' },
  { text: 'Wages were paid to two persons who never worked for the company.', heading: 'Occurrence', why: 'compare names on the payroll with appointment letters and attendance' },
  { text: 'A repair bill for February lies in a drawer and is not in the books.', heading: 'Completeness', why: 'follow job reports, and payments made after the year end, to the ledger' },
  { text: 'The gain on selling old land was included in revenue from operations.', heading: 'Classification', why: 'read large and unusual entries in the revenue account' },
];
const WAYS: readonly { ask: string; title: string; points: readonly Point[] }[] = [
  { ask: 'Explain the two directions of a test, and say what each finds.', title: 'Two directions', points: [point('From the ledger to the papers', 'finds entries without proof, so it tests occurrence.', 'ledger to papers: false entries, occurrence'), point('From the papers to the ledger', 'finds what was not recorded, so it tests completeness.', 'papers to ledger: missing entries, completeness')] },
  { ask: 'Why does an auditor ask who gains from a high or a low profit? Give one example of each.', title: 'Who gains?', points: [point('High profit wanted', 'a company that seeks a loan is tempted to invent sales or to hide expenses.', 'loan or bonus wanted: sales too high'), point('Low profit wanted', 'an owner who wants to save tax is tempted to leave out sales or to invent expenses.', 'tax to be saved: sales too low')] },
];
const LAST: readonly { ask: string; title: string; point: Point }[] = [
  { ask: 'What does SA 240 presume about revenue?', title: 'SA 240', point: point('Risk of fraud', 'the auditor presumes that there is one, and writes down the reasons if this does not fit the client.', 'a risk of fraud is presumed') },
  { ask: 'What does section 143(1) ask about personal expenses?', title: 'Section 143(1)', point: point('Personal expenses', 'the auditor enquires whether they have been charged to revenue.', 'were personal expenses charged to revenue?') },
];

function buildClaims(rng: Rng): DeskSheet {
  const cases = rng.shuffle(ERRORS).slice(0, 4);
  const [way, last] = [rng.pick(WAYS), rng.pick(LAST)];
  return sheet({
    parts: [
      { ask: 'Name the assertion that each error breaks, and one test that finds it.', items: cases.map((c) => c.text), title: 'The errors', points: cases.map(asPoint) },
      { ask: way.ask, title: way.title, points: way.points },
      { ask: last.ask, title: last.title, points: [last.point] },
    ],
    watch: [
      'Say for each test where it starts. The direction decides what it can find.',
      'False, missing, wrong amount, wrong year, wrong account: every error fits one of the five.',
      'Another suitable test is accepted, if it starts at the right end.',
    ],
  });
}

// ---------------------------------------------------------------- d2

const NAMES = ['Nandini Pipes Ltd.', 'Tapti Paints Ltd.', 'Saraswat Bikes Ltd.', 'Vindhya Lamps Ltd.'] as const;

function buildYear(rng: Rng): DeskSheet {
  const k = 1_000;
  const [sales, profit] = [rng.int(400, 900) * 10 * k, rng.int(90, 160) * 10 * k];
  const early = rng.int(30, 60) * 2 * k;
  const cost = Math.round((early * rng.pick([0.6, 0.7, 0.75])) / k) * k;
  const advance = rng.int(20, 59) * k;
  const interest = rng.int(8, 29) * k;
  const machine = rng.int(10, 30) * 10 * k;
  const months = rng.pick([3, 6]);
  const dep = (machine * 10 * months) / 1200;
  const right = profit - early + cost - advance - interest + machine - dep;
  return sheet({
    story: `The draft accounts of ${rng.pick(NAMES)} for the year ended 31 March 2026 show revenue of ${inr(sales)} and a profit before tax of ${inr(profit)}. The auditor finds:\n- Goods for ${inr(early)} (cost ${inr(cost)}) were invoiced and entered as sold on 31 March. They were handed to the customer on 4 April and were not counted in the closing stock.\n- An advance of ${inr(advance)} for goods to be made in May is included in revenue.\n- Loan interest of ${inr(interest)} for March is due on 10 April and is not in the books.\n- A machine bought on ${months === 6 ? '1 October 2025' : '1 January 2026'} for ${inr(machine)} was entered in repairs. Depreciation is 10% a year, straight line, without residual value.`,
    parts: [
      { ask: 'Which revenue is right? Give the reason for each correction.', title: 'Revenue', points: [point('Goods of 4 April', `the risk had not passed by 31 March, so ${inr(early)} is taken off.`, `goods handed over in April: − ${inr(early)}`), point('Advance', `no goods have been delivered, so ${inr(advance)} is a liability. Revenue: ${inr(sales)} − ${inr(early)} − ${inr(advance)} = ${inr(sales - early - advance)}.`, `advance: − ${inr(advance)}; revenue ${inr(sales - early - advance)}`)] },
      { ask: 'Correct the machine and the interest. Which assertion does each error break?', title: 'Machine and interest', points: [point('Machine: classification', `repairs fall by ${inr(machine)}, and depreciation of ${inr(machine)} × 10% × ${months}/12 = ${inr(dep)} is charged.`, `machine: + ${inr(machine)}, − ${inr(dep)}, classification`), point('Interest: completeness', `an expense and a liability of ${inr(interest)} are missing. Also accepted: cut-off.`, `interest: − ${inr(interest)}, completeness`)] },
      { ask: 'Work out the right profit before tax.', title: 'Profit', points: [point('Goods', `the goods return to the stock at cost, so the profit falls by ${inr(early)} − ${inr(cost)} = ${inr(early - cost)}.`, `goods: only the margin of ${inr(early - cost)}`), point('Profit', `${inr(profit)} − ${inr(early - cost)} − ${inr(advance)} − ${inr(interest)} + ${inr(machine)} − ${inr(dep)} = ${inr(right)}.`, `profit ${inr(right)}`)] },
      { ask: 'Name one test that finds sales entered too early.', title: 'A test', points: [point('Around the year end', 'compare the last invoices of March with the delivery notes. Also accepted: a review of credit notes in April.', 'last invoices of March against delivery notes')] },
    ],
    conventions: ['Ignore GST and tax. The company follows AS 9.'],
    watch: [
      'If a sale is taken back, the goods return to the stock at cost. The profit falls only by the margin.',
      'An advance is owed until the goods are delivered.',
      'Moving a machine out of repairs brings depreciation with it.',
    ],
  });
}
function checkYear(s: DeskSheet): boolean {
  const [sales, profit, early, cost, advance, interest, machine] = [...s.prompt.text.matchAll(/₹ [\d,]+/g)].map((m) => digits(m[0])) as [number, number, number, number, number, number, number];
  const months = s.prompt.text.includes('1 October 2025') ? 6 : 3;
  const right = profit - (early - cost) - advance - interest + machine * (1 - months / 120);
  return (s.answer[0]?.text ?? '').includes(`= ${inr(sales - early - advance)}.`) && (s.answer[2]?.text ?? '').includes(`= ${inr(Math.round(right))}.`);
}

// ---------------------------------------------------------------- d3

const PEOPLE: readonly Case[] = [
  { text: 'Two workers on the payroll have the same bank account.', heading: 'Check that both exist', why: 'one name may be invented; appointment letters, identity papers and attendance show it' },
  { text: 'A worker who left in October was paid until March.', heading: 'Find out who got the money', why: 'then test other leavers, as one case can be a slip or a system' },
  { text: 'Provident fund deducted in January is still unpaid in May.', heading: 'Check the liability', why: 'the amount is owed on 31 March, and CARO asks about dues that are not paid regularly' },
  { text: 'One clerk keeps the personnel files, draws up the payroll and uploads the bank file.', heading: 'Test more names', why: 'nobody checks the clerk, so the risk of invented workers is high' },
  { text: 'A bonus for the year, agreed in March and payable in July, is not in the accounts.', heading: 'Ask for expense and liability', why: 'the work was done in the year, whenever the bonus is paid' },
  { text: 'Workers at a building site are paid in cash by the foreman.', heading: 'Attend a payment by surprise', why: 'each person has to appear, and identities can be checked' },
];

function buildPeople(rng: Rng): DeskSheet {
  const cases = rng.shuffle(PEOPLE).slice(0, 3);
  const [w1, more] = [rng.int(20, 50), rng.int(4, 12)];
  const pay = rng.int(15, 28) * 1_000;
  const rise = rng.pick([5, 10]);
  const w2 = w1 + more;
  const [first, second] = [6 * w1 * pay, (6 * w2 * pay * (100 + rise)) / 100];
  const books = first + second + rng.int(31, 95) * 10_000;
  return sheet({
    story: `The auditor of ${rng.pick(NAMES)} estimates the wages of the year ended 31 March 2026. From April to September ${w1} workers were paid ${inr(pay)} a month each on average. From October to March there were ${w2} workers, and all pay was ${rise}% higher. The draft accounts show wages of ${inr(books)}.`,
    parts: [
      { ask: 'Estimate the wages of the year, and find the amount that the estimate does not explain.', title: 'The estimate', points: [point('First half', `6 × ${w1} × ${inr(pay)} = ${inr(first)}.`, `April to September: ${inr(first)}`), point('Second half and difference', `6 × ${w2} × ${inr((pay * (100 + rise)) / 100)} = ${inr(second)}. Not explained: ${inr(books)} − ${inr(first + second)} = ${inr(books - first - second)}.`, `October to March: ${inr(second)}; not explained ${inr(books - first - second)}`)] },
      { ask: 'What does SA 520 ask the auditor to do about the difference? State two steps.', title: 'SA 520', points: [point('Enquire', 'ask the management for the reason, for instance overtime or bonus.', 'ask the management for the reason'), point('Prove', 'look for evidence of the answer, and make further tests if it does not explain the difference.', 'evidence for the answer, further tests if needed')] },
      { ask: 'What does the auditor do in these cases? Give the reason.', items: cases.map((c) => c.text), title: 'The cases', points: cases.map(asPoint) },
    ],
    watch: [
      'Split the year where the number or the pay changes.',
      'A difference is a question. An answer without evidence does not settle it.',
      'In payroll ask four things: real person, approved rate, right sum, right hands.',
    ],
  });
}
function checkPeople(s: DeskSheet): boolean {
  const m = /September (\d+) workers were paid (₹ [\d,]+) .* there were (\d+) workers, and all pay was (\d+)% higher\. The draft accounts show wages of (₹ [\d,]+)/.exec(s.prompt.text);
  if (!m) return false;
  const expected = 6 * digits(m[2]) * (Number(m[1]) + (Number(m[3]) * (100 + Number(m[4]))) / 100);
  return decided(s, 2, PEOPLE, 3) && (s.answer[0]?.text ?? '').includes(`= ${inr(digits(m[5]) - Math.round(expected))}.`);
}

export const claimsUnit = theoryUnit('U14', 1, 'Theory: assertions and tests', 'Four errors to match with an assertion and a test, the direction of tests, and the law behind them', buildClaims, (s) => decided(s, 0, ERRORS, 4));
export const yearUnit = theoryUnit('U14', 2, 'Revenue and profit put right', 'A sale entered too early, an advance, missing interest, and a machine in repairs', buildYear, checkYear);
export const peopleUnit = theoryUnit('U14', 3, 'Payroll: an estimate and cases', 'Expected wages against the books, the steps of SA 520, and three payroll cases', buildPeople, checkPeople);
