/** A83.d2: a balance sheet in outline under Ind AS 1: current and non-current items, a loan with or without a right to extend, and equity as what is left. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const P = {
  plant: 'Land, buildings and machines', goods: 'Materials and unfinished boats', owed: 'Owed by customers, before the allowance', allowance: 'Allowance for doubtful debts', pledged: 'Bank deposit pledged until 2030',
  cash: 'Cash and current accounts with banks', suppliers: 'Owed to suppliers of materials', advance: 'Advances from customers for boats', warranty: 'Provision for repairs under warranty, due in 2027-28', term: 'Term loan', second: 'Second loan, due on 30 June 2027', tax: 'Deferred tax liability',
} as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const k = (a: number, b: number) => 10_000 * rng.int(a, b);
  const x = { plant: k(300, 700), goods: k(80, 200), owed: k(60, 160), allowance: k(2, 8), pledged: k(20, 60), cash: k(10, 50), suppliers: k(40, 100), advance: k(20, 70), warranty: k(5, 20), term: 100_000 * rng.int(10, 30), second: k(40, 110), tax: k(10, 40) };
  const n = rng.pick([4, 5]);
  const right = rng.bool();
  const cycle = rng.pick([15, 16, 18]);
  const part = x.term / n;
  const nca = x.plant + x.pledged;
  const ca = x.goods + x.owed - x.allowance + x.cash;
  const cl = x.suppliers + x.advance + x.warranty + part + (right ? 0 : x.second);
  const ncl = x.term - part + (right ? x.second : 0) + x.tax;
  const equity = nca + ca - cl - ncl;
  if (!clean(part, nca, ca, cl, ncl, equity) || equity < 1_000_000) return null;
  return {
    prompt: {
      text: `${who} builds fishing boats and follows Ind AS. Its operating cycle is ${cycle} months. The figures below are those of 31 March 2027. Some of the materials will be used only after thirteen months, and the boats for which customers have paid in advance will be delivered within ${cycle - 1} months. The term loan is repaid in ${n} equal yearly instalments, the first on 31 December 2027. ${right ? 'The agreement on the second loan has given the company the right, since 2025, to extend it until 2031.' : 'On 20 April 2027 the bank agreed to extend the second loan until 2031. Before that day the company had no right to an extension.'} The accounts were approved on 25 May 2027.\n\n(a) Prepare the balance sheet in outline, with current and non-current items.\n(b) Give the reason for the place of the materials, the pledged deposit, the second loan and deferred tax.`,
      tables: [given([[P.plant, x.plant], [P.goods, x.goods], [P.owed, x.owed], [P.allowance, x.allowance], [P.pledged, x.pledged], [P.cash, x.cash], [P.suppliers, x.suppliers], [P.advance, x.advance], [P.warranty, x.warranty], [P.term, x.term], [P.second, x.second], [P.tax, x.tax]])],
    },
    conventions: ['Equity is the balance, as no figure is given for it.', 'Suppliers are paid within the operating cycle.'],
    checkpoints: [
      money('nca', 'Total of non-current assets', nca, 'Is the pledged deposit free to be used in the next twelve months?'),
      money('ca', 'Total of current assets', ca, 'Materials follow the operating cycle. Customers are shown after the allowance.'),
      money('cl', 'Total of current liabilities', cl, 'One instalment of the term loan is due within twelve months. What right existed for the second loan on the last day?'),
      money('ncl', 'Total of non-current liabilities', ncl, 'All liabilities that are not current. Deferred tax is one of them.', (o) => cl + ncl - (o.cl ?? 0)),
      money('equity', 'Equity', equity, 'What is left of the assets after all liabilities.', (o) => (o.nca ?? 0) + (o.ca ?? 0) - (o.cl ?? 0) - (o.ncl ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Balance sheet**\nInstalment of the term loan due within twelve months: ${num(x.term)} ÷ ${n} = ${num(part)}. Customers: ${num(x.owed)} − ${num(x.allowance)} = ${num(x.owed - x.allowance)}.`,
        tables: [
          statement(`Balance sheet of ${who} on 31 March 2027, in outline`, [
            [P.plant, x.plant],
            [P.pledged, x.pledged],
            ['**Non-current assets**', nca],
            [P.goods, x.goods],
            ['Owed by customers', x.owed - x.allowance],
            [P.cash, x.cash],
            ['**Current assets**', ca],
            ['**Total assets**', nca + ca],
            ['**Equity**', equity],
            ['Term loan, later instalments', x.term - part],
            ...(right ? ([['Second loan', x.second]] as [string, number][]) : []),
            [P.tax, x.tax],
            ['**Non-current liabilities**', ncl],
            [P.suppliers, x.suppliers],
            [P.advance, x.advance],
            ['Provision for repairs under warranty', x.warranty],
            ['Term loan, next instalment', part],
            ...(right ? [] : ([['Second loan', x.second]] as [string, number][])),
            ['**Current liabilities**', cl],
            ['**Total equity and liabilities**', equity + ncl + cl],
          ]),
        ],
      },
      {
        text: `**(b) Reasons**\nEach item follows a test of Ind AS 1.\n- **Materials.** They are used in the normal operating cycle of ${cycle} months, so all of them are current, even those used after thirteen months.\n- **Pledged deposit.** The money cannot be used for at least twelve months, so it is non-current.\n- **Second loan.** ${right ? 'On 31 March 2027 the company had the right to put off payment until 2031. So the loan is non-current, although it falls due in June 2027.' : 'On 31 March 2027 the company had no right to put off payment for twelve months. The agreement of 20 April came later and does not change the class. So the loan is current, and the agreement is disclosed.'}\n- **Deferred tax.** Ind AS 1 does not allow it to be shown as current.`,
      },
    ],
    guide: [
      step(1, `Non-current assets of ${inr(nca)}, with the pledged deposit`),
      step(1, `Current assets of ${inr(ca)}, with customers after the allowance`),
      step(1, `Term loan divided: ${inr(part)} current`),
      step(1, right ? 'Second loan non-current' : 'Second loan current'),
      step(1, 'Deferred tax non-current, and totals of liabilities'),
      step(1, `Equity of ${inr(equity)} as the balance`),
      step(1, 'Reasons for the four items'),
    ],
    watch: [
      'Look for rights that existed on the last day of the year. What was agreed later, or what the directors intend, does not decide the class.',
      'The same operating cycle is used for assets and for liabilities.',
      'An allowance for doubtful debts is deducted from the receivables. This is no offsetting.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (k: keyof typeof P) => figure(s, P[k]);
  const part = f('term') / grab(s, /in (\d) equal/);
  const late = s.prompt.text.includes('had no right') ? f('second') : 0;
  const all = f('suppliers') + f('advance') + f('warranty') + f('term') + f('second') + f('tax');
  const cl = f('suppliers') + f('advance') + f('warranty') + part + late;
  const assets = f('plant') + f('goods') + f('owed') - f('allowance') + f('pledged') + f('cash');
  return agrees(s, { nca: f('plant') + f('pledged'), ca: assets - f('plant') - f('pledged'), cl, ncl: all - cl, equity: assets - all });
}

export const sheetUnit = unitsFor('A83')(2, 'A balance sheet in outline under Ind AS 1', 'Current and non-current items, equity as the balance, and reasons', { build, verify });
