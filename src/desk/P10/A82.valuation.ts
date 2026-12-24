/** A82.d2: valuation balance sheet, split of the surplus and the rate of the reversionary bonus. */
import { surplusSplit } from '@/engine/accounting/insuranceAccounts';
import { pickLifeInsurer } from '@/generators/A/A81.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, journal } from './company.kit';
import { lakh, lines } from './A78.kit';
import { agrees, clean, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A82');

function build(rng: Rng): DeskSheet | null {
  const assured = 1000 * rng.int(8, 30);
  const rate = rng.int(25, 60);
  const due = (assured * rate) / 1000;
  // The policyholders' share has to be a multiple of nine for a whole surplus.
  const interim = 27 - (due % 9) + 9 * rng.int(1, 9);
  const parts = ((due + interim) / 9) * 10;
  const keep = 10 * rng.int(4, 20);
  const liability = 100 * rng.int(60, 180);
  const shown = parts + keep - interim;
  const fund = liability + shown;
  const x = surplusSplit({ fund: fund - keep, liability, interimBonus: interim, share: 90 });
  if (!clean(parts, x.shareholders) || interim > due / 2 || x.bonusDue !== due || x.shareholders === interim) return null;
  const name = pickLifeInsurer(rng);
  return {
    prompt: {
      text: `On 31 March 2026 the life fund of ${name} stands at ${lakh(fund)}. The actuary values the net liability under its policies at ${lakh(liability)}. During the year an interim bonus of ${lakh(interim)} was paid out of the fund. The directors carry ${lakh(keep)} of the surplus forward. The rest is split between policyholders and shareholders in the ratio 90 : 10. All policies are with profits, and the sums assured under them are ${lakh(assured)}.\n\n(a) Prepare the valuation balance sheet.\n(b) Show how the surplus is distributed.\n(c) Find the reversionary bonus for each ₹ 1,000 assured, if all that is still due to the policyholders is given in this form.\n(d) Pass the journal entry for the share of the shareholders.`,
    },
    conventions: ['The policies are valued once a year. The last surplus was distributed in full.'],
    checkpoints: [
      count('shown', 'Surplus in the valuation balance sheet, in ₹ lakh', shown, 'Compare the fund with the promises.'),
      count('surplus', 'Surplus of the year with the interim bonus, in ₹ lakh', shown + interim, 'The interim bonus has left the fund already.', (o) => (o.shown ?? 0) + interim),
      count('poly', 'Share of the policyholders, in ₹ lakh', x.policyholders, 'Take off what is carried forward, then split.', (o) => ((o.surplus ?? 0) - keep) * 0.9),
      count('due', 'Still due to the policyholders, in ₹ lakh', due, 'They have had a part of their share.', (o) => (o.poly ?? 0) - interim),
      count('sh', 'Share of the shareholders, in ₹ lakh', x.shareholders, '10% of the same sum.', (o) => ((o.surplus ?? 0) - keep) * 0.1),
      count('rate', 'Reversionary bonus for each ₹ 1,000 assured, in ₹', rate, 'Divide what is due by the sums assured.', (o) => ((o.due ?? 0) * 1000) / assured),
    ],
    answer: [
      {
        text: `**(a) Valuation Balance Sheet of ${name} on 31 March 2026**`,
        tables: [{ caption: 'Valuation Balance Sheet', head: ['Liabilities', '₹ lakh', 'Assets', '₹ lakh'], rows: [['Net liability under the policies', num(liability), 'Life fund', num(fund)], ['Surplus', num(shown), '', ''], ['**Total**', `**${num(fund)}**`, '**Total**', `**${num(fund)}**`]] }],
      },
      {
        text: '**(b) Distribution of the surplus**',
        tables: [
          lines('Distribution', [
            ['Surplus in the valuation balance sheet', shown], ['Add: interim bonus paid', interim], ['**Surplus of the year**', shown + interim], ['Less: carried forward', -keep], ['**To be split**', parts],
            [`Policyholders, 90% of ${num(parts)}`, x.policyholders], ['Less: interim bonus paid', -interim], ['**Still due to the policyholders**', due],
            [`**Shareholders, 10% of ${num(parts)}**`, x.shareholders],
          ]),
        ],
      },
      { text: `**(c) Reversionary bonus**\n${num(due)} ÷ ${num(assured)} × 1,000 = ₹ ${rate} for each ₹ 1,000 assured.` },
      {
        text: '**(d) Journal**',
        tables: [journal(`Journal of ${name}, in ₹ lakh`, [{ on: '31 March 2026', dr: [['Life Fund', x.shareholders]], cr: [['Profit and Loss (Shareholders’)', x.shareholders]], being: `10% of ${num(parts)}, share of the shareholders in the surplus` }])],
      },
      { text: `Check: after this entry the life fund is ${num(fund)} − ${num(x.shareholders)} = ${num(fund - x.shareholders)}. This is the net liability of ${num(liability)}, the new bonus of ${num(due)} and the ${num(keep)} carried forward. A reversionary bonus stays in the fund until the policies are paid.` },
    ],
    guide: [
      step(1, `Valuation balance sheet with a surplus of ${lakh(shown)}`),
      step(1, `Interim bonus added: ${lakh(shown + interim)}`),
      step(1, `Sum carried forward deducted before the split, leaving ${lakh(parts)}`),
      step(1, `Policyholders’ share of ${lakh(x.policyholders)}`),
      step(1, `Interim bonus deducted: ${lakh(due)} still due`),
      step(0.5, `Shareholders’ share of ${lakh(x.shareholders)}`),
      step(1, `Bonus of ₹ ${rate} for each ₹ 1,000 assured`),
      step(0.5, 'Entry for the share of the shareholders'),
    ],
    watch: ['The growth of the fund in the year says nothing about the surplus.', 'The interim bonus is used twice: added before the split, deducted after it.', 'The Insurance Act limits the shareholders to 10% of the surplus on policies with profits.'],
  };
}

export const valuationUnit = unitOf(2, 'Valuation and split of the surplus', 'Valuation balance sheet, distribution, rate of bonus and one entry', {
  build,
  verify(s) {
    const [fund, liability, interim, keep, assured] = [...s.prompt.text.matchAll(/₹ ([\d,]+) lakh/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number, number, number];
    const parts = fund + interim - liability - keep;
    const due = parts - parts / 10 - interim;
    return agrees(s, { shown: fund - liability, surplus: parts + keep, poly: due + interim, due, sh: parts / 10, rate: due / (assured / 1000) });
  },
});
