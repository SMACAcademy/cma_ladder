/** A34.d3: bad debts found from the debtors' total account, a recovery, and the same rate as last year. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickPerson } from '@/generators/A/A29.shared';
import { given, grab, money, pickTrader } from './A29.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const rate = rng.pick([4, 5, 6]);
  const [start, end] = [rng.step(80_000, 1_40_000, 5000), rng.step(90_000, 1_60_000, 5000)];
  const [open, need] = [(start * rate) / 100, (end * rate) / 100];
  const sales = rng.step(4_00_000, 7_00_000, 5000);
  const [disc, back, bad, cheque, old] = [rng.step(3000, 7000, 100), rng.step(5000, 12_000, 100), rng.step(3000, 8000, 100), rng.step(4000, 9000, 500), rng.step(1000, 3500, 100)];
  const received = start + sales + cheque - disc - back - bad - end;
  const charge = bad + need - open;
  if (!clean(open, need) || charge < 2000 || charge - old < 500 || new Set([bad, need, charge, charge - old, disc, back]).size < 6) return null;
  const [firm, who] = [pickTrader(rng), pickPerson(rng)];
  return {
    prompt: {
      text: `${firm} has lost its list of the debts written off in 2025-26. The figures below are known. The amount received from customers does not include ${inr(old)} that came from ${who}, whose debt was written off in 2023-24.\n\nPrepare for 2025-26 the Total Debtors Account, the Bad Debts Account, the Provision for Doubtful Debts Account and the Bad Debts Recovered Account. By how much do these facts reduce the profit?`,
      tables: [given([
        ['Debtors, 1 April 2025', start],
        ['Provision for doubtful debts, 1 April 2025', open],
        ['Credit sales', sales],
        ['Received from customers', received],
        ['Cheques returned unpaid, included in the receipts', cheque],
        ['Discount allowed', disc],
        ['Returns from customers', back],
        ['Debtors, 31 March 2026', end],
      ])],
    },
    conventions: ['The provision is kept at the percentage of 1 April 2025. Bad debts are charged to the provision, and recoveries are credited straight to the Profit and Loss Account. Discount allowed is not a part of the answer on profit.'],
    checkpoints: [
      money('bad', 'Bad debts written off in 2025-26', bad, 'The missing figure on the credit side of the Total Debtors Account.'),
      money('need', 'Provision needed on 31 March 2026', need, 'Find the percentage of last year first.'),
      money('charge', 'Charge to profit for doubtful debts', charge, 'The provision has to bear the bad debts and still reach its new balance.', (o) => (o.bad ?? 0) + (o.need ?? 0) - open),
      money('effect', 'Net reduction of profit', charge - old, 'One of the facts is an income.', (o) => (o.charge ?? 0) - old),
    ],
    answer: [
      {
        text: '**1. Total Debtors Account**',
        tables: [
          account(
            'Total Debtors Account, 2025-26',
            ['₹'],
            [['To Balance b/d', start], ['To Sales A/c', sales], ['To Bank A/c (cheques returned)', cheque]],
            [['By Bank A/c', received], ['By Discount Allowed A/c', disc], ['By Sales Returns A/c', back], ['By Bad Debts A/c (balancing figure)', bad], ['By Balance c/d', end]],
          ),
        ],
      },
      {
        text: '**2. Bad debts, provision and recovery**',
        tables: [
          account('Bad Debts Account, 2025-26', ['₹'], [['To Total Debtors A/c', bad]], [['By Provision for Doubtful Debts A/c', bad]]),
          account('Provision for Doubtful Debts Account, 2025-26', ['₹'], [['To Bad Debts A/c', bad], ['To Balance c/d', need]], [['By Balance b/d', open], ['By Profit and Loss A/c', charge]]),
          account('Bad Debts Recovered Account, 2025-26', ['₹'], [['To Profit and Loss A/c', old]], [['By Bank A/c', old]]),
        ],
      },
      {
        text: [
          '**3. Effect on profit**',
          `- Percentage: ${inr(open)} ÷ ${inr(start)} = ${rate}%. Provision needed: ${inr(end)} × ${rate}% = ${inr(need)}.`,
          `- The charge of ${inr(charge)} less the recovery of ${inr(old)} reduces the profit by ${inr(charge - old)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Debit side of the Total Debtors Account, with the returned cheques of ${inr(cheque)}`),
      step(1, 'Credit side with receipts, discount and returns'),
      step(1, `Bad debts of ${inr(bad)} as the balancing figure, moved to the provision through their own account`),
      step(1, `Percentage of ${rate}% and new provision of ${inr(need)}`),
      step(1, `Provision account closed with a charge of ${inr(charge)}`),
      step(1, `Recovery of ${inr(old)} kept out of the Total Debtors Account and taken to profit`),
      step(1, `Profit reduced by ${inr(charge - old)}`),
    ],
    watch: [
      'A returned cheque is debited to debtors. The receipt stays on the credit side.',
      `The payment of ${who} has no place among the present debtors.`,
      'The percentage stays the same, not the amount of the provision.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (l: string) => grab(s, new RegExp(`${l} \\| ([\\d,]+)`));
  const debit = v('Debtors, 1 April 2025') + v('Credit sales') + v('Cheques returned unpaid, included in the receipts');
  const bad = debit - v('Received from customers') - v('Discount allowed') - v('Returns from customers') - v('Debtors, 31 March 2026');
  const open = v('Provision for doubtful debts, 1 April 2025');
  const need = (open / v('Debtors, 1 April 2025')) * v('Debtors, 31 March 2026');
  const charge = need - (open - bad);
  return agrees(s, { bad, need, charge, effect: charge - grab(s, /does not include ₹ ([\d,]+)/) });
}

export const recoveryUnit = unitsFor('A34')(3, 'Bad debts found from the debtors', 'Total Debtors, Bad Debts, Provision and Recovery Accounts', { build, verify });
