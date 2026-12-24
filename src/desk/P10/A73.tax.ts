/** A73.d2: tax accounts of a company over one year: an earlier year is assessed, and the new year is provided for. */
import { settleTax } from '@/engine/accounting/scheduleThree';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, money, pickCompany, statement } from './company.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const provision = rng.step(9_00_000, 18_00_000, 50_000);
  const less = rng.bool();
  const gap = rng.step(30_000, 90_000, 10_000);
  const assessed = less ? provision - gap : provision + gap;
  const paid = assessed - rng.step(40_000, 1_20_000, 10_000);
  const now = rng.step(12_00_000, 22_00_000, 50_000);
  const advance = now - rng.step(1_30_000, 2_60_000, 10_000);
  const { payable } = settleTax({ provision, assessed, paid });
  const charge = now + assessed - provision;
  if (!clean(paid, payable, advance, charge) || paid === provision) return null;
  const who = pickCompany(rng);
  const pl = 'Statement of Profit and Loss';
  return {
    prompt: {
      text: `On 1 April 2026 the books of ${who} showed a Provision for Tax for 2025-26 of ${inr(provision)} and Advance Tax for 2025-26 of ${inr(paid)}. In September 2026 the tax of 2025-26 was assessed at ${inr(assessed)}, and what was due was paid at once. Advance tax of ${inr(advance)} was paid for 2026-27, and a provision of ${inr(now)} is made for the tax of that year. Prepare the Provision for Tax Account and the Advance Tax Account for the year ended 31 March 2027, and show how tax appears in the statements of that year.`,
    },
    conventions: ['The company accepts the assessment. There is no interest on tax and no deferred tax.'],
    checkpoints: [
      money('gap', less ? 'Excess provision for 2025-26 written back' : 'Short provision for 2025-26 charged', gap, 'Compare the assessment with the provision, and not with the advance tax.'),
      money('payable', 'Paid on assessment', payable, 'Compare the assessment with what had been paid in advance.'),
      money('charge', 'Tax expense for 2026-27', charge, 'The tax of the year, corrected by the difference on the earlier year.', (o) => now + (less ? -1 : 1) * (o.gap ?? 0)),
      money('net', 'Net provision in the Balance Sheet', now - advance, 'Only the new year’s provision and advance tax are left. The earlier year is settled.', (o) => (o.charge ?? 0) - advance + (less ? 1 : -1) * (o.gap ?? 0)),
    ],
    answer: [
      {
        text: '**1. Ledger accounts**',
        tables: [
          account('Provision for Tax Account', ['₹'],
            [['September 2026: To Advance Tax A/c (2025-26)', paid], ['September 2026: To Bank A/c, paid on assessment', payable], ...(less ? [[`September 2026: To ${pl}, excess written back`, gap] as const] : []), ['31 March 2027: To Balance c/d (2026-27)', now]],
            [['1 April 2026: By Balance b/d (2025-26)', provision], ...(less ? [] : [[`September 2026: By ${pl}, short provision`, gap] as const]), [`31 March 2027: By ${pl} (2026-27)`, now]]),
          account('Advance Tax Account', ['₹'],
            [['1 April 2026: To Balance b/d (2025-26)', paid], ['2026-27: To Bank A/c (2026-27)', advance]],
            [['September 2026: By Provision for Tax A/c (2025-26)', paid], ['31 March 2027: By Balance c/d (2026-27)', advance]]),
        ],
      },
      {
        text: '**2. In the statements of 2026-27**',
        tables: [
          statement('Statement of Profit and Loss: tax expense', [['Current tax for 2026-27', now], [less ? 'Less: Excess provision for 2025-26 written back' : 'Add: Short provision for 2025-26', less ? -gap : gap], ['**Tax expense**', charge]]),
          statement('Balance Sheet: short-term provisions', [['Provision for tax, 2026-27', now], ['Less: Advance tax, 2026-27', -advance], ['**Net provision for tax**', now - advance]]),
        ],
      },
      { text: `Assessed tax ${inr(assessed)} against a provision of ${inr(provision)}: ${less ? 'an excess' : 'short'} by ${inr(gap)}. Assessed tax ${inr(assessed)} − advance tax ${inr(paid)} = ${inr(payable)}, paid on assessment.` },
    ],
    guide: [
      step(1, `${less ? 'Excess' : 'Short'} provision of ${inr(gap)}, found by comparing the assessment with the provision`),
      step(1, `Advance tax of ${inr(paid)} for 2025-26 transferred to the Provision for Tax Account`),
      step(1, `Payment of ${inr(payable)} on assessment`),
      step(1, `New provision of ${inr(now)} credited, and carried down as the only balance`),
      step(1, `Advance Tax Account closed for 2025-26, with ${inr(advance)} carried down for 2026-27`),
      step(1, `Tax expense of ${inr(charge)}, with the correction of the earlier year on a line of its own`),
      step(1, `Net provision of ${inr(now - advance)} under short-term provisions`),
    ],
    watch: [
      'Two comparisons are needed. The provision decides the charge, and the advance tax decides the payment.',
      'Advance tax of 2026-27 is not an expense. It waits in its account until that year is assessed.',
      `The ${less ? 'excess' : 'short'} provision belongs to the profit of 2026-27, the year of assessment. Do not change the figures of 2025-26.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [provision = NaN, paid = NaN, assessed = NaN, advance = NaN, now = NaN] = inText(s);
  if (grab(s, /assessed at ₹ ([\d,]+)/) !== assessed) return false;
  return agrees(s, { gap: Math.abs(provision - assessed), payable: assessed - paid, charge: now - provision + assessed, net: now - advance });
}

export const taxUnit = unitsFor('A73')(2, 'Tax provided, assessed and paid', 'The tax accounts of a year, and what the statements show', { build, verify });
