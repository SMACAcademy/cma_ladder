/** A80.d2: a substation paid for with a grant and contributions of consumers: capital reserve, release to income, and the other method. */
import { released } from '@/engine/accounting/electricityAccounts';
import { pickSupplier } from '@/generators/A/A80.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, journal } from './company.kit';
import { lakh, lines } from './A78.kit';
import { account, agrees, clean, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A80');

function build(rng: Rng): DeskSheet | null {
  const life = rng.pick([20, 25]);
  const unit = 4 * rng.int(6, 30);
  const cost = life * unit;
  const grant = (cost * rng.pick([20, 25, 30, 40])) / 100;
  const consumers = (cost * rng.pick([10, 15, 20])) / 100;
  const from = grant + consumers;
  const dep1 = unit / 2;
  const out2 = released(from, cost, unit);
  const out1 = out2 / 2;
  const left = from - out1 - out2;
  const book = cost - dep1 - unit;
  const netCharge = unit - out2;
  if (!clean(grant, consumers, out1, out2, netCharge) || grant === consumers || out2 === netCharge) return null;
  const name = pickSupplier(rng);
  return {
    prompt: {
      text: `${name} built a substation for ${lakh(cost)}. The State gave a grant of ${lakh(grant)} for it, and consumers contributed ${lakh(consumers)}. Neither is to be repaid. Both sums were received on 1 October 2024, the day on which the substation came into use. It will last ${life} years and has no salvage value.\n\nThe company credits such money to an account called Capital Reserve for Contributions and releases it to income in proportion to depreciation.\n\n(a) Prepare this account for 2024-25 and 2025-26.\n(b) Pass the journal entries of 31 March 2026.\n(c) Show how the items stand in the Balance Sheet on 31 March 2026.\n(d) Show that the profit of 2025-26 would be the same if the money had been deducted from the cost.`,
    },
    conventions: ['Straight-line depreciation, in proportion to time. The accounts are kept in ₹ lakh.'],
    checkpoints: [
      count('dep', 'Depreciation for 2025-26, in ₹ lakh', unit, 'The whole cost, for a whole year.'),
      count('out', 'Released to income in 2025-26, in ₹ lakh', out2, 'The same share of the depreciation as of the cost.', (own) => ((own.dep ?? 0) * from) / cost),
      count('left', 'Balance of the reserve on 31 March 2026, in ₹ lakh', left, 'One and a half years have been released.', (own) => from - 1.5 * (own.out ?? 0)),
      count('book', 'Substation in the Balance Sheet, in ₹ lakh', book, 'Cost less the depreciation of both years.', (own) => cost - 1.5 * (own.dep ?? 0)),
      count('net', 'Net cost to the profit of 2025-26, in ₹ lakh', netCharge, 'Depreciation less what is released.', (own) => (own.dep ?? 0) - (own.out ?? 0)),
    ],
    answer: [
      {
        text: `**Workings**\nDepreciation of a year: ${num(cost)} ÷ ${life} = ${lakh(unit)}. For 2024-25, six months: ${lakh(dep1)}.\nMoney received: ${num(grant)} + ${num(consumers)} = ${lakh(from)}.\nReleased in 2025-26: ${num(unit)} × ${num(from)} ÷ ${num(cost)} = ${lakh(out2)}. For 2024-25: ${lakh(out1)}.`,
      },
      {
        text: '**(a) Ledger**',
        tables: [
          account('Capital Reserve for Contributions Account, 2024-25', ['₹ lakh'], [['To Statement of Profit and Loss', out1], ['To Balance c/d', from - out1]], [['By Bank, grant', grant], ['By Bank, consumers', consumers]]),
          account('Capital Reserve for Contributions Account, 2025-26', ['₹ lakh'], [['To Statement of Profit and Loss', out2], ['To Balance c/d', left]], [['By Balance b/d', from - out1]]),
        ],
      },
      {
        text: '**(b) Journal, 31 March 2026**',
        tables: [
          journal(`Journal of ${name}, in ₹ lakh`, [
            { on: '31 March 2026', dr: [['Depreciation', unit]], cr: [['Accumulated Depreciation, Substation', unit]], being: `${num(cost)} over ${life} years` },
            { on: '31 March 2026', dr: [['Capital Reserve for Contributions', out2]], cr: [['Statement of Profit and Loss', out2]], being: 'part of grant and contributions released with the depreciation' },
          ]),
        ],
      },
      {
        text: '**(c) Balance Sheet on 31 March 2026, extract**',
        tables: [lines('Extract', [['Reserves and Surplus: Capital Reserve for Contributions', left], [`Property, plant and equipment: substation, ${num(cost)} − ${num(dep1)} − ${num(unit)}`, book]])],
      },
      {
        text: '**(d) Profit of 2025-26 under both methods**',
        tables: [
          lines('Net cost', [['Depreciation', unit, netCharge], ['Less: released to income', -out2, 0], ['**Net cost to the profit**', netCharge, netCharge]], ['Reserve', 'Deducted from cost']),
        ],
      },
      { text: `With the second method the cost is ${num(cost)} − ${num(from)} = ${lakh(cost - from)}, and ${num(cost - from)} ÷ ${life} = ${lakh(netCharge)} a year.` },
    ],
    guide: [
      step(1, `Depreciation of ${lakh(unit)} on the whole cost`),
      step(1, `Release of ${lakh(out2)} in proportion`),
      step(0.5, 'Six months in the first year'),
      step(1, 'Account for 2024-25'),
      step(1, `Account for 2025-26 with a balance of ${lakh(left)}`),
      step(1, 'Two journal entries'),
      step(0.5, `Substation at ${lakh(book)} and the reserve on the other side`),
      step(1, `Net cost of ${lakh(netCharge)} under both methods`),
    ],
    watch: ['The grant and the contributions are not income of the year in which they are received.', 'Depreciation is on the whole cost as long as the reserve is kept apart.', 'A security deposit would not belong in this account, because it is repaid.'],
  };
}

export const contributionsUnit = unitOf(2, 'Grant and contributions for a substation', 'Capital reserve, release with depreciation, and a comparison of two methods', {
  build,
  verify(s) {
    const [cost, grant, consumers] = [...s.prompt.text.matchAll(/₹ ([\d,]+) lakh/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number];
    const life = Number(/last (\d+) years/.exec(s.prompt.text)?.[1]);
    const share = 1.5 / life;
    return agrees(s, { dep: cost / life, out: (grant + consumers) / life, left: (grant + consumers) * (1 - share), book: cost * (1 - share), net: (cost - grant - consumers) / life });
  },
});
