/** C17.d4: theory. Integrated accounts against separate books, what to settle first, and an answer to an objection. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickFirm, step, unitsFor } from './kit';

interface Point {
  /** The matter in a few words. */
  short: string;
  point: string;
  guide: string;
}

const CONTRASTS: Point[] = [
  { short: 'books and entries', point: '**Books and entries.** With integrated accounts there is one ledger, and a transaction is entered once for both offices. With separate books the accountant and the cost office each keep a ledger, so an invoice is entered twice.', guide: 'Books: one ledger and one entry, against two ledgers and two entries' },
  { short: 'accounts kept', point: '**Accounts kept.** An integrated ledger has the real and personal accounts too: bank, debtors, creditors, assets and capital. Separate cost books do not have them. There, the General Ledger Adjustment Account stands in for all of them.', guide: 'Accounts: real and personal accounts are kept, against a General Ledger Adjustment Account in their place' },
  { short: 'profit', point: '**Profit.** Integrated accounts give one profit, from one Profit and Loss Account, so there is nothing to reconcile. Separate books give a costing profit and a financial profit, and a reconciliation statement has to explain the gap.', guide: 'Profit: one profit and no reconciliation, against two profits that have to be reconciled' },
];

const CONDITIONS: Point[] = [
  { short: 'how far to join the books', point: '**How far to join the books.** The management decides whether to join them completely, or only up to prime cost or factory cost. Beyond that point two records remain, and some reconciliation may still be needed.', guide: 'Extent: complete, or up to prime cost or factory cost only' },
  { short: 'one coding system', point: '**One coding system.** The code on a voucher must lead to the right account for the accountant, and to the right job or department for the cost office.', guide: 'Codes: one system that serves accounts as well as jobs and departments' },
  { short: 'a routine for accruals', point: '**A routine for accruals.** Jobs are costed every month. So outstanding and prepaid expenses must be adjusted every month and not only at the end of the year.', guide: 'Accruals: outstanding and prepaid expenses adjusted in every period' },
  { short: 'staff who work together', point: '**Staff who work together.** Both offices rely on the same vouchers. A voucher that is late or lacks the job number holds up both the accounts and the job costs.', guide: 'People: accounts staff and cost staff share the same papers and must work closely together' },
];

const OBJECTIONS = [
  {
    says: 'With one ledger we shall no longer know the cost of each job.',
    points: [
      { point: '**The cost accounts are still there.** The integrated ledger keeps control accounts for stores, wages, overheads, work in progress and finished goods. Behind them stand the detailed records of each material and each job, as before.', guide: 'the control accounts for costs stay, with the detailed job records behind them' },
      { point: '**Costs are still analysed.** Each voucher is first entered in a control account. The analysis then shows which job or department it belongs to, and the totals of the period are charged to work in progress. This analysis is called the third entry.', guide: 'costs are analysed by job and the totals charged to work in progress (the third entry)' },
    ],
  },
  {
    says: 'One ledger may suit the cost office, but I shall not be able to draw up a balance sheet from it.',
    points: [
      { point: '**All the balances are there.** The ledger holds machinery, debtors, bank, creditors, loans and capital, besides the stocks. The trial balance therefore covers the whole firm.', guide: 'assets, liabilities and capital are in the same ledger, so the trial balance covers the whole firm' },
      { point: '**The stocks come from the same ledger.** Stores, work in progress and finished goods are the balances of their control accounts. The profit comes from the one Profit and Loss Account, which also takes items such as interest and bank charges.', guide: 'stocks are the balances of the control accounts, and one Profit and Loss Account gives the profit' },
    ],
  },
];

function build(rng: Rng): DeskSheet {
  const firm = pickFirm(rng);
  const order = rng.shuffle(CONDITIONS);
  const [two, others] = [order.slice(0, 2), order.slice(2)];
  const objection = rng.pick(OBJECTIONS);
  const who = objection === OBJECTIONS[0] ? 'production manager' : 'accountant';
  return {
    prompt: {
      text: `${firm} keeps its cost books apart from its financial books. It plans to change to integrated accounts.\n\n(a) Give three ways in which integrated accounts differ from separate books. (3 marks)\n(b) Explain two matters that the firm must settle before the change. (2 marks)\n(c) The ${who} says: “${objection.says}” Reply in two points. (2 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Integrated accounts and separate books**', ...CONTRASTS.map((c, i) => `${i + 1}. ${c.point}`)].join('\n') },
      { text: ['**(b) Matters to settle first**', ...two.map((c, i) => `${i + 1}. ${c.point}`), '', `Two other matters would do as well: ${others.map((c) => c.short).join(', and ')}.`].join('\n') },
      { text: [`**(c) Reply to the ${who}**`, ...objection.points.map((c, i) => `${i + 1}. ${c.point}`)].join('\n') },
    ],
    guide: [
      ...CONTRASTS.map((c) => step(1, `Part (a): ${c.guide}`)),
      step(1, 'Part (b): a first matter, with the reason why it must be settled'),
      step(1, 'Part (b): a second matter, with its reason'),
      ...objection.points.map((c) => step(1, `Part (c): ${c.guide}`)),
    ],
    watch: [
      'In part (a) write about both systems in every point. A definition of integrated accounts alone is not a comparison.',
      'In part (b) say why each matter counts. A bare list of headings earns little.',
      'In part (c) answer the objection that was raised. General advantages, such as less writing, do not answer it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l));
  const raised = OBJECTIONS.filter((o) => s.prompt.text.includes(o.says));
  return (
    s.checkpoints.length === 0 &&
    points.length === 7 &&
    new Set(points).size === 7 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1) &&
    raised.length === 1 &&
    raised.every((o) => o.points.every((p) => points.some((l) => l.endsWith(p.point))))
  );
}

export const theoryUnit = unitsFor('C17')(4, 'Theory: one set of books or two', 'Seven separate points in three parts, with reasons', { build, verify });
