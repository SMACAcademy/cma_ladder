/** Answers of the A26 calculations worked again from the printed question alone. */
import { inText, rowOf, type Solvers } from './A25.shared';

type Q = Parameters<Solvers[string]>[0];

const D = (q: Q) => rowOf(q, 'Sundry debtors');
const B = (q: Q) => rowOf(q, 'Further bad debts to be written off');
const BT = (q: Q) => rowOf(q, 'Bad debts');
const O = (q: Q) => rowOf(q, 'Provision for doubtful debts (opening)');
/** The rate of the provision for doubtful debts, as a fraction. */
const r = (q: Q) => rowOf(q, 'Provision for doubtful debts to be kept') / 100;
const d = (q: Q) => rowOf(q, 'Provision for discount on debtors to be kept') / 100;

/** Debtors good or doubtful after the further bad debts, and what is needed on them. */
const need = (q: Q) => (D(q) - B(q)) * r(q);

export const solvers: Solvers = {
  'A26.first-provision': need,
  'A26.provision-increase': (q) => D(q) * r(q) - O(q),
  'A26.net-debtors': (q) => D(q) * (1 - r(q)),
  'A26.insolvent-customer': (q) => ((inText(q, /owed ₹ ([\d,]+)/) - inText(q, /returned goods worth ₹ ([\d,]+)/)) * (100 - inText(q, /(\d+) paise/))) / 100,
  'A26.provision-decrease': (q) => O(q) - need(q),
  'A26.net-charge': (q) => BT(q) + B(q) + need(q) - O(q),
  'A26.discount-provision': (q) => (D(q) - B(q)) * (1 - r(q)) * d(q),
  'A26.provision-rate': (q) => (100 * rowOf(q, 'Provision for doubtful debts needed')) / (D(q) - B(q)),
  'A26.recovery-net-effect': (q) => BT(q) + D(q) * r(q) - O(q) - rowOf(q, 'Received from a customer written off last year'),
  'A26.both-provisions': (q) => (D(q) - B(q)) * (1 - (1 - r(q)) * (1 - d(q))),
  'A26.creditors-after-discount': (q) => rowOf(q, 'Sundry creditors') * (1 - rowOf(q, 'Provision for discount on creditors to be kept') / 100),
  'A26.opening-provision': (q) => BT(q) + B(q) + need(q) - rowOf(q, 'Net charge to the Profit and Loss Account'),
  'A26.second-year-charge': (q) => rowOf(q, 'Bad debts of the second year') + (rowOf(q, 'Debtors at the end of the second year') - rowOf(q, 'Debtors at the end of the first year')) * r(q),
  'A26.profit-after-adjustments': (q) => rowOf(q, 'Net profit before these adjustments') - B(q) - need(q) + O(q) + rowOf(q, 'Bad debts recovered, not yet recorded'),
};
