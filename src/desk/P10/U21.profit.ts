/** U21.d3: the profit of a bank after the audit. Interest to take back, a provision that is too small, open entries between branches, and what the auditor does if the bank will not correct. */
import { rupees } from '@/generators/C/costing.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit } from './U01.kit';

const BANKS = ['Malhar Bank Ltd.', 'Tarangini Bank Ltd.', 'Shalmali Bank Ltd.', 'Nilambari Bank Ltd.', 'Hamsini Bank Ltd.'] as const;
const BORROWERS = ['Chitra Dyeing Works', 'Pavan Foundry', 'Kamala Spices', 'Surya Tiles', 'Jaldhara Pumps'] as const;
const LAKH = 100_000;

/** All amounts of the case, worked out from the printed ones. */
export interface Facts { balance: number; security: number; months: number; charged: number; received: number; drafts: readonly [number, number]; clearing: readonly [number, number]; profit: number }
export function correct(f: Facts) {
  const rate = f.months <= 12 ? 25 : 40;
  const interest = f.charged - f.received;
  const need = f.balance - f.security + (f.security * rate) / 100;
  const held = (f.balance * 15) / 100;
  const open = [f.drafts, f.clearing].reduce((t, [d, c]) => t + Math.max(0, d - c), 0);
  return { rate, interest, need, held, missing: need - held, open, after: f.profit - interest - (need - held) - open };
}

const NEXT = [
  { ask: 'The management refuses to correct the accounts. What does the auditor do?', title: 'If the bank refuses', points: [point('Weight', 'the auditor judges whether the misstatement is material, on its own and together with others that were found.', 'is it material?'), point('Report', 'if it is, the main report carries a qualified or an adverse opinion, with the amounts. A remark in the long form report alone is not enough.', 'modified opinion in the main report')] },
  { ask: 'The loan was in the wrong class at this branch. What does the auditor examine next?', title: 'Beyond this loan', points: [point('Cause', 'the auditor finds out why it happened: a slip, a system that counts the overdue days wrongly, or a class changed by hand without approval.', 'the cause of the error'), point('Extent', 'if the cause can touch other loans, more of them are tested, in this branch and in others.', 'whether other loans are affected')] },
  { ask: 'How does the auditor test the value of the security?', title: 'Value of the security', points: [point('Valuation', 'the auditor reads the report of an independent valuer, looks at its date and method, and compares it with recent sales.', 'independent and recent valuation'), point('Right to sell', 'the auditor examines whether the charge is valid and whether the bank could really sell the security and at what cost.', 'whether the bank can turn it into money')] },
] as const;

function build(rng: Rng): DeskSheet {
  const balance = LAKH * 20 * rng.int(4, 9);
  const f: Facts = {
    balance,
    security: LAKH * 10 * Math.round((balance * rng.pick([0.4, 0.5, 0.6])) / (LAKH * 10)),
    months: rng.pick([6, 9, 18, 24]),
    charged: 10_000 * rng.int(60, 120),
    received: 10_000 * rng.int(5, 30),
    drafts: [10_000 * rng.int(40, 90), 10_000 * rng.int(10, 35)],
    clearing: [10_000 * rng.int(10, 30), 10_000 * rng.int(35, 60)],
    profit: LAKH * rng.int(190, 420),
  };
  const r = correct(f);
  const bank = rng.pick(BANKS);
  const next = rng.pick(NEXT);
  return sheet({
    story: `The draft accounts of ${bank} for the year to 31 March 2027 show a profit before tax of ${rupees(f.profit)}. The auditor finds:\n- **A loan.** ${rng.pick(BORROWERS)} owes ${rupees(f.balance)}, apart from this year’s interest. The branch calls the loan sub-standard and has provided 15%. In truth it has been doubtful for ${f.months} months. The security would fetch ${rupees(f.security)}.\n- **Interest.** The branch has taken ${rupees(f.charged)} of interest on this loan to income for the year. The borrower paid ${rupees(f.received)} of it.\n- **Entries between branches.** The table shows what has been open for more than six months. Nothing has been provided.`,
    tables: [
      { caption: 'Open entries between branches', head: ['Kind', 'Debit entries', 'Credit entries'], rows: [['Drafts', ...f.drafts.map(rupees)], ['Clearing', ...f.clearing.map(rupees)]] },
      { caption: 'Provision on a doubtful loan', head: ['Part of the balance', 'Rate'], rows: [['Without security', '100%'], ['Secured, doubtful up to one year', '25%'], ['Secured, doubtful for more than one and up to three years', '40%']] },
    ],
    parts: [
      { ask: 'How much interest has to be taken back?', title: 'Interest', points: [point('Interest to take back', `on a non-performing loan only interest received is income. ${rupees(f.charged)} − ${rupees(f.received)} = ${rupees(r.interest)}.`, `interest to take back, ${rupees(r.interest)}`)] },
      {
        ask: 'How much more must be provided on the loan?',
        title: 'Provision on the loan',
        points: [
          point('Provision needed', `without security ${rupees(f.balance)} − ${rupees(f.security)} = ${rupees(f.balance - f.security)} at 100%, and ${rupees(f.security)} × ${r.rate}% = ${rupees((f.security * r.rate) / 100)}. Together ${rupees(r.need)}.`, `provision needed, ${rupees(r.need)}, split into the part without security and the secured part`),
          point('Provision missing', `${rupees(r.need)} − ${rupees(f.balance)} × 15% = ${rupees(r.need)} − ${rupees(r.held)} = ${rupees(r.missing)}.`, `less the 15% held: ${rupees(r.missing)}`),
        ],
      },
      {
        ask: 'What provision is needed on the entries between branches, and what is the profit before tax after all three corrections? Net debits need 100%, and one kind is not set off against another.',
        title: 'Entries between branches, and the corrected profit',
        points: [
          point('Provision', `drafts: ${rupees(f.drafts[0])} − ${rupees(f.drafts[1])} = net debit ${rupees(r.open)}. Clearing has a net credit and needs none. The provision is ${rupees(r.open)}.`, `net debit of drafts alone, ${rupees(r.open)}`),
          point('Corrected profit', `${rupees(f.profit)} − ${rupees(r.interest)} − ${rupees(r.missing)} − ${rupees(r.open)} = ${rupees(r.after)}.`, 'all three corrections taken off the draft profit (own figures earn the mark)'),
        ],
      },
      { ask: next.ask, title: next.title, points: [...next.points] },
    ],
    conventions: ['Ignore tax. The interest received came from the borrower’s own means.', 'The balance of the loan does not include this year’s interest.'],
    watch: [
      'Split the balance first. The part without security needs 100%, not the rate of the secured part.',
      'The question asks for what is missing, so take off the 15% that is already there.',
      'A net credit in clearing does not make the provision for drafts smaller.',
    ],
  });
}

/** Works the figures out again from the printed question. */
function check(s: DeskSheet): boolean {
  const amounts = (t: string) => [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
  const t = s.prompt.text;
  const [profit, balance, security, charged, received] = amounts(t) as [number, number, number, number, number];
  const months = Number(/doubtful for (\d+) months/.exec(t)?.[1]);
  const [drafts] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => amounts(r.join(' ')));
  const need = balance - security + security * (months > 12 ? 0.4 : 0.25);
  const missing = need - balance * 0.15;
  const open = drafts![0]! - drafts![1]!;
  const lines = s.answer.flatMap((a) => a.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const ends = [0, 2, 3, 4].map((i) => amounts(lines[i]!).at(-1));
  return [charged - received, missing, open, profit - (charged - received) - missing - open].every((x, i) => Math.abs(x - ends[i]!) < 0.5);
}
export const profitUnit = theoryUnit('U21', 3, 'The profit of a bank after the audit', 'Interest taken back, a provision set right, open entries, and the auditor’s next step', build, check);
