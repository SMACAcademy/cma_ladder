/** U04.d1 and U04.d2: theory. Audit risk with a small sum; and the gaps in one office's internal check, with a new division of duties. */
import { toDecimals } from '@/engine/math/round';
import { MODEL_NOTE } from '@/generators/U/U04.risk';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

const pc = (n: number) => `${Number(toDecimals(n, 2))}%`;

// ---------------------------------------------------------------- d1

const PARTS: readonly Point[] = [
  point('Inherent risk', 'the chance that an item is materially misstated before any control is considered. It is high for cash, gems and estimates. It lies with the client, and the auditor cannot change it.', 'inherent risk: meaning, and that it lies with the client'),
  point('Control risk', 'the chance that the client’s controls neither prevent nor find a material misstatement in time. It lies with the client, and the auditor cannot change it.', 'control risk: meaning, and that it lies with the client'),
  point('Detection risk', 'the chance that the auditor’s procedures miss a material misstatement. The auditor can change it by the kind, the time and the extent of the tests.', 'detection risk: meaning, and that the auditor can change it'),
];

const AREAS = ['sales', 'stock', 'trade receivables', 'purchases', 'contract revenue'] as const;
const FIRMS = ['Kosi Mills Ltd.', 'Betwa Steel Ltd.', 'Girna Textiles Ltd.', 'Pennar Glass Ltd.', 'Lohit Timber Ltd.'] as const;
const FINDINGS = [
  { text: 'that approvals are missing on many papers', up: true },
  { text: 'that nobody has compared the ledger with the control total since July', up: true },
  { text: 'that the controls work better than expected, without a single failure', up: false },
] as const;

function buildRisk(rng: Rng): DeskSheet | null {
  const find = rng.pick(FINDINGS);
  const [lo, hi] = rng.pick([[20, 40], [25, 50], [30, 60], [40, 80], [20, 80]] as const);
  const [cr1, cr2] = find.up ? [lo, hi] : [hi, lo];
  const ir = rng.pick([50, 60, 80, 100]);
  const dr1 = rng.pick([10, 12, 16, 20, 24, 30, 40]);
  const ar = (ir * cr1 * dr1) / 10_000;
  const dr2 = (dr1 * cr1) / cr2;
  const whole = (n: number) => Math.abs(n * 2 - Math.round(n * 2)) < 1e-9;
  if (!whole(ar) || !whole(dr2) || ar > 6 || ar < 1 || dr2 > 60) return null;
  const more = dr2 < dr1;
  return sheet({
    story: `For the ${rng.pick(AREAS)} of ${rng.pick(FIRMS)}, the auditor can accept an audit risk of ${pc(ar)}. Inherent risk is ${ir}%, and control risk was planned at ${cr1}%. Tests of controls then show ${find.text}, and control risk is set at ${cr2}%.`,
    parts: [
      { ask: 'Explain the three parts of audit risk, and say of each whether the auditor can change it.', title: 'The three parts', points: PARTS },
      {
        ask: 'Work out the detection risk that could be accepted before and after the tests of controls.',
        title: 'Detection risk',
        points: [
          point('Before', `${pc(ar)} ÷ (${ir}% × ${cr1}%) = ${pc(ar)} ÷ ${pc((ir * cr1) / 100)} = ${pc(dr1)}.`, `before the tests: ${pc(dr1)}`),
          point('After', `${pc(ar)} ÷ (${ir}% × ${cr2}%) = ${pc(ar)} ÷ ${pc((ir * cr2) / 100)} = ${pc(dr2)}.`, `after the tests: ${pc(dr2)}`),
        ],
      },
      {
        ask: 'What does the change mean for the substantive work? Give two examples.',
        title: 'Effect on the work',
        points: [
          point('Conclusion', more ? 'the detection risk has to fall, so the auditor must do more, or better, substantive work.' : 'the detection risk may rise, so the auditor can do less substantive work, but not none on a material balance.', more ? 'detection risk must fall, so more substantive work' : 'detection risk may rise, so less substantive work, but not none'),
          point('Examples', more ? 'a larger sample, and tests at the year end in place of tests at an earlier date.' : 'a smaller sample, and some tests at a date before the year end.', 'two fitting examples'),
        ],
      },
    ],
    conventions: ['Audit risk = inherent risk × control risk × detection risk.', MODEL_NOTE, 'One or two sentences for each point are enough.'],
    watch: [
      'The auditor **assesses** inherent and control risk, but can **change** only detection risk.',
      'Multiply the two risks of the client before you divide.',
      'A low detection risk is a demand for work, not a sign that little work is needed.',
    ],
  });
}
const buildRiskSure = (rng: Rng): DeskSheet => { for (;;) { const s = buildRisk(rng); if (s) return s; } };
function checkRisk(s: DeskSheet): boolean {
  const [ar = NaN, ir = NaN, cr1 = NaN, cr2 = NaN] = [...s.prompt.text.matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]));
  const dr = (cr: number) => pc((ar / (ir * cr)) * 10_000);
  const sums = s.answer[1]?.text ?? '';
  const effect = s.answer[2]?.text ?? '';
  return sums.includes(`= ${dr(cr1)}.`) && sums.includes(`= ${dr(cr2)}.`) && effect.includes(cr2 > cr1 ? 'must do more' : 'can do less');
}

// ---------------------------------------------------------------- d2

/** An office in which one person holds too many duties. Each gap: what is wrong, what it allows, and the remedy. */
interface Office { text: string; area: string; gaps: readonly (readonly [string, string, string])[] }
const OFFICES: readonly Office[] = [
  {
    area: 'cash receipts', text: 'At Tapi Traders, Omkar opens the post, writes the cash book and keeps the accounts of customers. Omkar also makes the bank reconciliation each quarter. Receipts given to customers carry no numbers. Omkar has taken no leave for five years.',
    gaps: [['Post, cash book and customers’ accounts in one hand', 'A cheque can be stolen and hidden in the customer’s account', 'Another person opens the post and lists the cheques; a third keeps the accounts'], ['Reconciliation by the person who writes the cash book', 'It cannot show what that person wants to hide', 'Somebody else makes it, each month'], ['Receipts without numbers', 'A missing receipt is never noticed', 'Use receipts with printed numbers and check the sequence'], ['No leave for five years', 'A fraud that needs daily care stays hidden', 'Make leave a rule, with another person in the post']],
  },
  {
    area: 'wages', text: 'At Manas Mills, foreman Gopal writes down the hours of the workers, prepares the pay sheet and hands out the wages in cash. New workers are added to the sheet on Gopal’s word alone. Wages that nobody collects stay in Gopal’s drawer.',
    gaps: [['Hours, pay sheet and payment in one hand', 'Hours can be made up and the money kept', 'Time office, accounts office and cashier each do one part'], ['New names on one person’s word', 'Wages are drawn for workers who do not exist', 'Add a name only with a signed paper from the staff office'], ['Unclaimed wages in a drawer', 'The money can disappear without a trace', 'Return it to the cashier the same day and keep a list'], ['No outsider at the payment', 'Nobody sees who really collects the pay', 'Someone who knows the workers, but not the sheet, is present']],
  },
  {
    area: 'purchases', text: 'At Vaigai Printers, storekeeper Joseph orders paper, takes it in and approves the supplier’s invoice. Orders are given by phone. Prices are not compared with other offers. The accounts office pays whatever Joseph has signed.',
    gaps: [['Order, receipt and approval in one hand', 'Payment for paper that never came', 'A buyer orders, the store receives, another person approves the invoice'], ['Orders by phone only', 'Nobody can check what was ordered', 'Use written orders with printed numbers'], ['No comparison of prices', 'A friendly supplier can charge too much', 'Ask for several offers and keep them on file'], ['Payment on a signature alone', 'Errors in the invoice are paid as they stand', 'The accounts office matches order, receipt note and invoice first']],
  },
  {
    area: 'cash sales', text: 'At Indira Sweets, each salesperson writes the bill, takes the money and hands over the sweets. All use one cash box. At night the last person to leave counts the money and keeps it at home. Bills carry no numbers.',
    gaps: [['Bill, money and goods in one hand', 'Goods can be sold without a bill', 'One writes the bill, one takes the money, one hands over the goods'], ['One cash box for all', 'Nobody can say whose cash is short', 'Give each cashier a separate box and count it at the end of the shift'], ['Cash kept at home overnight', 'It can be lost, stolen or used', 'Put it in the safe or the night deposit, and bank it daily'], ['Bills without numbers', 'A bill can be torn up unnoticed', 'Use numbered bills and compare their total with the cash']],
  },
];
type Pair = { ask: string; title: string; points: readonly Point[] };
const PAIRS: readonly Pair[] = [
  { ask: 'Distinguish internal check from internal audit on nature and on time.', title: 'Internal check and internal audit', points: [point('Nature', 'internal check is a way of dividing the daily work among the usual staff. Internal audit is a separate review by people who take no part in that work.', 'nature: daily division of work against a separate review'), point('Time', 'internal check works while the transaction is handled. Internal audit comes afterwards, through the year.', 'time: during the work against afterwards')] },
  { ask: 'Distinguish internal control from internal check, and show how the two are related.', title: 'Internal control and internal check', points: [point('Meaning', 'internal control is the whole system of policies and checks for orderly work, safe assets and reliable accounts. Internal check is the division of daily work so that one person’s work is seen by another.', 'both meanings'), point('Relation', 'internal check is one part of internal control, beside approvals, locks, reconciliations and internal audit.', 'internal check is a part of internal control')] },
  { ask: 'State two reasons why even a good system of internal check can fail.', title: 'Limits', points: [point('Collusion', 'two people who should check each other may act together.'), point('Override or error', 'a person in charge may set the rule aside, or a tired clerk may sign without looking.')] },
];

function buildOffice(rng: Rng): DeskSheet {
  const o = rng.pick(OFFICES);
  const pair = rng.pick(PAIRS);
  return sheet({
    story: o.text,
    parts: [
      { ask: 'Point out four weaknesses. For each, say what could go wrong.', title: `Weak points in ${o.area}`, points: o.gaps.map((g) => ({ ...point(g[0], g[1], `${low(g[0])}, with the danger`, 0.5) })), table: { caption: 'Weaknesses and dangers', head: ['Weakness', 'What could go wrong'] } },
      { ask: 'Suggest an improvement for each of the four.', title: 'Improvements', points: rowsOf(o) },
      { ask: `${pair.ask}`, title: pair.title, points: pair.points },
      { ask: 'What should the statutory auditor do about such weaknesses?', title: 'The auditor', points: [point('Tests and report', 'control risk is high, so the auditor does more substantive tests in this area, and reports serious weaknesses in writing to those in charge.', 'more substantive tests, and a written report')] },
    ],
    watch: [
      'Name the **two duties** that should not lie in one hand. “Bad control” is not an answer.',
      'For each weakness, say what a dishonest person could do with it.',
      'Changing the duties helps more than asking the same person to be careful.',
    ],
  });
}
function rowsOf(o: Office): Point[] {
  return o.gaps.map((g, i) => point(`Weakness ${i + 1}`, `${low(g[2])}.`, `a remedy for weakness ${i + 1}`, 0.5));
}
function checkOffice(s: DeskSheet): boolean {
  const o = OFFICES.find((x) => s.prompt.text.startsWith(x.text));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  return o !== undefined && rows.length === 4 && o.gaps.every((g, i) => rows[i]?.[0] === g[0] && rows[i]?.[1] === g[1] && (s.answer[1]?.text ?? '').includes(low(g[2])));
}

export const riskUnit = theoryUnit('U04', 1, 'Theory: audit risk, with a small sum', 'The three parts, the detection risk before and after a test, and the effect on the work', buildRiskSure, checkRisk);
export const officeUnit = theoryUnit('U04', 2, 'Theory: gaps in internal check', 'Four weaknesses in one office, a remedy for each, a distinction and the auditor’s answer', buildOffice, checkOffice);
