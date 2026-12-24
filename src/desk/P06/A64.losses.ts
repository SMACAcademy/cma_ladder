/** A64.d3: a loss carried forward: no asset at first, an asset when an order gives evidence, and its reversal. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, money, pickCompany, statement } from './A60.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

const LAKH = 1_00_000;

function build(rng: Rng): DeskSheet | null {
  const t = rng.pick([25, 30]);
  const k = (x: number) => (x * t) / 100;
  const loss = LAKH * rng.int(30, 80);
  const p2 = LAKH * rng.int(5, 25);
  const rest = loss - p2;
  const order = LAKH * rng.int(6, 40);
  const p3 = rest + LAKH * rng.int(5, 40);
  if (order > 0.8 * rest || order === p2 || p3 > 2 * loss) return null;
  const asset = k(order);
  const cur = k(p3 - rest);
  const [after2, after3] = [p2 + asset, p3 - cur - asset];
  if (!clean(asset, cur, after2, after3, k(loss), k(p2), k(p3)) || cur === asset) return null;
  const who = pickCompany(rng);
  const cols = ['2024-25 ₹', '2025-26 ₹', '2026-27 ₹'];
  return {
    prompt: {
      text: `${who} made a loss of ${inr(loss)} in 2024-25, a profit before tax of ${inr(p2)} in 2025-26 and a profit before tax of ${inr(p3)} in 2026-27. The rate of tax is ${t}%. The loss can be carried forward for tax and set off against later profits. On 31 March 2025 the company had only its own forecast to show that profits would come. On 20 March 2026 it won a binding export order for 2026-27, with heavy damages for cancelling. This made a taxable income of ${inr(order)} in 2026-27 virtually certain, and there was no evidence of more. State with reasons what deferred tax asset is recognised on 31 March 2025 and on 31 March 2026. Prepare the Deferred Tax Asset Account and a statement of the profit after tax for the three years. Show also what the statement would be if virtual certainty of enough income had existed from the start.`,
    },
    conventions: ['Apart from the loss carried forward, taxable income equals the profit of the books. The profit of 2025-26 was not foreseen with certainty on 31 March 2025.'],
    checkpoints: [
      money('asset', 'Deferred tax asset on 31 March 2026', asset, 'Only the income made certain by the order supports an asset.'),
      money('after2', 'Profit after tax for 2025-26', after2, 'No current tax, as the loss covers the profit. The asset is a credit.', (o) => p2 + (o.asset ?? 0)),
      money('cur', 'Current tax for 2026-27', cur, 'Set off what is left of the loss after 2025-26.'),
      money('expense', 'Total tax expense for 2026-27', cur + asset, 'Current tax, and the asset that has now been used.', (o) => (o.cur ?? 0) + (o.asset ?? 0)),
      money('after3', 'Profit after tax for 2026-27', after3, 'Profit before tax, less the total tax expense.', (o) => p3 - (o.expense ?? 0)),
    ],
    answer: [
      {
        text: [
          '**1. What is recognised**',
          'The company has losses carried forward for tax. So a deferred tax asset needs **virtual certainty** of enough future taxable income, supported by convincing evidence.',
          `- **31 March 2025:** a forecast of the company is not convincing evidence by itself. No asset is recognised.`,
          `- **31 March 2026:** the company looks again. The binding order, with heavy damages for cancelling, is evidence in a concrete form for ${inr(order)}. The loss still to be set off is ${inr(rest)}. The asset is ${inr(order)} × ${t}% = ${inr(asset)}.`,
          `- **Notes:** the nature of the evidence is disclosed, as there are losses carried forward.`,
        ].join('\n'),
      },
      {
        text: '**2. Deferred Tax Asset Account**',
        tables: [
          account('Deferred Tax Asset Account for the year ended 31 March 2026', ['₹'], [['31 March 2026: To Profit and Loss A/c', asset]], [['31 March 2026: By Balance c/d', asset]]),
          account('Deferred Tax Asset Account for the year ended 31 March 2027', ['₹'], [['1 April 2026: To Balance b/d', asset]], [['31 March 2027: By Profit and Loss A/c, asset used', asset]]),
        ],
      },
      {
        text: '**3. Profit after tax**',
        tables: [
          statement('As the evidence stood', [
            ['Profit or loss before tax', -loss, p2, p3],
            ['Current tax', null, null, -cur],
            ['Deferred tax', null, asset, -asset],
            ['**Profit or loss after tax**', -loss, after2, after3],
          ], cols),
          statement('If virtual certainty had existed from the start', [
            ['Profit or loss before tax', -loss, p2, p3],
            ['Current tax', null, null, -cur],
            ['Deferred tax', k(loss), -k(p2), -k(rest)],
            ['**Profit or loss after tax**', -loss + k(loss), p2 - k(p2), p3 - k(p3)],
          ], cols),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Loss left on 31 March 2026: ${inr(loss)} − ${inr(p2)} = ${inr(rest)}.`,
          `2. Current tax for 2026-27: (${inr(p3)} − ${inr(rest)}) × ${t}% = ${inr(cur)}.`,
          `3. Tax expense for 2026-27: ${inr(cur)} + ${inr(asset)} = ${inr(cur + asset)}.`,
          `4. Over the three years both statements bear the same tax, ${inr(cur)}. Only its years differ.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'The test of virtual certainty named, with the reason for it'),
      step(1, 'No asset on 31 March 2025, as a forecast is not convincing evidence'),
      step(1, `Asset of ${inr(asset)} on 31 March 2026, limited to the income from the order`),
      step(1, `Current tax of ${inr(cur)} after setting off what is left of the loss`),
      step(1, 'The Deferred Tax Asset Account, with the asset reversed in 2026-27'),
      step(1, `Profit after tax of ${inr(after2)} and ${inr(after3)}`),
      step(1, 'The second statement, with the tax effect in the year of the loss'),
    ],
    watch: [
      'The asset is measured on the income from the order, and not on the whole of the loss that is left.',
      'Setting off the loss saves tax in 2025-26 too, though no asset stood for it. No entry is needed for that.',
      'The accounts of 2024-25 are not reopened. The decision was right on the evidence of that day.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [loss = NaN, p2 = NaN, p3 = NaN, order = NaN] = inText(s);
  const t = grab(s, /rate of tax is (\d+)%/) / 100;
  // Tax of all three years together falls on their total income.
  const cur = Math.round((p2 + p3 - loss) * t);
  const asset = Math.round(Math.min(order, loss - p2) * t);
  return agrees(s, { asset, after2: p2 + asset, cur, expense: cur + asset, after3: p2 + p3 - cur - (p2 + asset) });
}

export const lossesUnit = unitsFor('A64')(3, 'A loss carried forward for tax', 'When a deferred tax asset is recognised, and the result of three years', { build, verify });
