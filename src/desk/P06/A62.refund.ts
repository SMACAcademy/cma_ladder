/** A62.d2: the refund of a grant for a machine, under both methods of AS 12: entries, accounts and later depreciation. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, journal, money, pickCompany } from './A60.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const life = rng.pick([8, 10, 12]);
  const used = rng.pick([2, 3, 4]);
  const left = life - used;
  const grant = life * left * rng.step(5000, 12_000, 1000);
  const net = life * rng.step(1_20_000, 3_00_000, 10_000);
  const cost = net + grant;
  const book = (net * left) / life;
  const later = (book + grant) / left;
  const deferred = (grant * left) / life;
  const charge = grant - deferred;
  if (!clean(book, later, deferred, charge, cost / life) || deferred === charge) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `On 1 April ${2026 - used} ${who} bought a machine for ${inr(cost)} and received a government grant of ${inr(grant)} for it. The machine has a life of ${life} years. On 1 April 2026 a condition was found to be broken, and the whole grant was refunded on that day. Show the effect under AS 12 (a) if the grant had been deducted from the cost, and (b) if it had been kept as deferred income. In each case pass the entry for the refund and find the depreciation for 2026-27. Prepare the Machinery Account for 2026-27 for case (a).`,
    },
    conventions: ['Depreciation is by the straight-line method, with no residual value.'],
    checkpoints: [
      money('book', '(a) Machine in the books just before the refund', book, `The net cost, less ${used} years of depreciation on it.`),
      money('later', '(a) Depreciation for 2026-27', later, 'Add the refund to the machine, and spread the new amount over the years left.', (o) => ((o.book ?? 0) + grant) / left),
      money('deferred', '(b) Deferred grant just before the refund', deferred, `${used} parts out of ${life} have been taken to income.`),
      money('charge', '(b) Refund charged to profit and loss', charge, 'The part of the refund that the deferred balance cannot cover.', (o) => grant - (o.deferred ?? 0)),
      money('same', '(b) Depreciation for 2026-27', cost / life, 'Was the machine itself touched by the grant in this case?'),
    ],
    answer: [
      {
        text: '**1. Case (a): grant deducted from the cost**',
        tables: [
          journal('Journal, 1 April 2026', [{ dr: [['Machinery', grant]], cr: [['Bank', grant]], being: 'grant refunded and added to the machine' }]),
          account('Machinery Account for the year ended 31 March 2027', ['₹'], [['1 April 2026: To Balance b/d', book], ['1 April 2026: To Bank A/c, grant refunded', grant]], [['31 March 2027: By Depreciation A/c', later], ['31 March 2027: By Balance c/d', book + grant - later]]),
        ],
      },
      {
        text: '**2. Case (b): grant kept as deferred income**',
        tables: [journal('Journal, 1 April 2026', [{ dr: [['Deferred Government Grant', deferred], ['Profit and Loss (extraordinary item)', charge]], cr: [['Bank', grant]], being: 'grant refunded, first out of the deferred balance' }])],
      },
      {
        text: [
          '**Working notes**',
          `1. Net cost: ${inr(cost)} − ${inr(grant)} = ${inr(net)}. A year’s depreciation: ${inr(net / life)}. Book value: ${inr(net)} − ${used} × ${inr(net / life)} = ${inr(book)}.`,
          `2. Case (a): (${inr(book)} + ${inr(grant)}) ÷ ${left} = ${inr(later)}. Past years are not worked again.`,
          `3. Case (b): deferred grant ${inr(grant)} × ${left}/${life} = ${inr(deferred)}. The machine stands at full cost less depreciation, so the charge stays at ${inr(cost)} ÷ ${life} = ${inr(cost / life)}. No more grant is taken to income.`,
          `4. The refund is an extraordinary item. In case (b) ${inr(charge)} is disclosed separately in the statement of profit and loss.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Book value of ${inr(book)} before the refund`),
      step(1, 'The refund debited to the Machinery Account'),
      step(1, `Depreciation of ${inr(later)} over the ${left} years left`),
      step(1, 'The Machinery Account prepared and balanced'),
      step(1, `Deferred grant of ${inr(deferred)} used first`),
      step(1, `The other ${inr(charge)} charged to profit and loss, as an extraordinary item`),
      step(1, `Depreciation in case (b) unchanged at ${inr(cost / life)}`),
    ],
    watch: [
      'In case (a) nothing is charged at once. The higher book value passes through depreciation.',
      'Do not charge arrears of depreciation for the past years. That is the rule of Ind AS 20, not of AS 12.',
      'In case (b) the machine is not touched, as the grant was never deducted from it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cost = NaN, grant = NaN] = inText(s);
  const life = grab(s, /life of (\d+) years/);
  const left = life - (2026 - grab(s, /^On 1 April (\d+)/));
  const book = ((cost - grant) / life) * left;
  const deferred = (grant / life) * left;
  const r = Math.round;
  return agrees(s, { book: r(book), later: r((book + grant) / left), deferred: r(deferred), charge: r(grant - deferred), same: r(cost / life) });
}

export const refundUnit = unitsFor('A62')(2, 'A grant that has to be refunded', 'Entries and depreciation under both methods of AS 12', { build, verify });
