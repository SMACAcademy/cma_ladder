/** A74.d2: the notes on Share Capital and on Reserves and Surplus after a bonus issue and a public issue. */
import type { Rng } from '@/generators/rng';
import { nos } from '@/generators/A/company.shared';
import type { DeskSheet } from '../types';
import { given, grab, money, note, pickCompany, working } from './company.kit';
import { agrees, clean, figure, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const opening = rng.step(2_00_000, 5_00_000, 20_000);
  const per = rng.pick([4, 5]);
  const bonus = opening / per;
  const fresh = rng.step(60_000, 1_50_000, 10_000);
  const premium = rng.pick([4, 5, 6, 8]);
  const each = rng.pick([2, 3]);
  const unpaid = rng.step(2000, 6000, 500);
  const directors = rng.pick([200, 300, 400, 500]);
  const authorised = Math.ceil((opening + bonus + fresh) / 2_00_000 + 0.5) * 2_00_000;
  const sp0 = bonus * 10 + rng.step(1_00_000, 4_00_000, 20_000);
  const costs = rng.step(30_000, 80_000, 5000);
  const gr0 = rng.step(5_00_000, 12_00_000, 50_000);
  const surplus0 = rng.step(3_00_000, 7_00_000, 20_000);
  const profit = rng.step(10_00_000, 20_00_000, 40_000);
  const transfer = rng.step(1_00_000, 3_00_000, 50_000);
  const interim = opening + bonus;
  const shares = opening + bonus + fresh;
  const capital = shares * 10 - unpaid * each;
  const sp = sp0 - bonus * 10 + fresh * premium - costs;
  const gr = gr0 + transfer;
  const surplus = surplus0 + profit - transfer - interim;
  const total = sp + gr + surplus;
  if (!clean(bonus, capital, sp, surplus) || surplus < 2_00_000) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `On 1 April 2026 ${who} had an authorised capital of ${nos(authorised)} equity shares of ₹ 10 each, of which ${nos(opening)} were issued and fully paid. These things happened in 2026-27:\n\n- In June it issued bonus shares, one for every ${per} held, out of Securities Premium.\n- In September it paid an interim dividend of ₹ 1 on each share then issued.\n- In November it issued ${nos(fresh)} shares to the public at ₹ ${10 + premium}, payable in full by March 2027. A call of ₹ ${each} a share is unpaid on ${nos(unpaid)} of them. Directors hold ${nos(directors)} of these shares.\n- It spent ${inr(costs)} on the public issue, and wrote the sum off against Securities Premium.\n\nPrepare the notes on Share Capital and on Reserves and Surplus on 31 March 2027.`,
      tables: [given([['Securities Premium on 1 April 2026', sp0], ['General Reserve on 1 April 2026', gr0], ['Surplus on 1 April 2026', surplus0], ['Profit for 2026-27, after tax', profit], ['To be transferred to General Reserve', transfer]])],
    },
    conventions: ['The premium was received in full with the application. The public issue does not carry the interim dividend. Figures of the year before are not needed.'],
    checkpoints: [
      { id: 'shares', label: 'Shares issued on 31 March 2027', unit: 'units', value: shares, tolerance: 1, look: 'Opening shares, bonus shares and the public issue.' },
      money('capital', 'Share capital', capital, 'All shares at ₹ 10, less the calls unpaid.', (o) => (o.shares ?? 0) * 10 - unpaid * each),
      money('premium', 'Securities Premium', sp, 'Used for the bonus shares and the issue expenses, and increased by the public issue.'),
      money('surplus', 'Surplus', surplus, 'The interim dividend is on the opening shares and the bonus shares.'),
      money('total', 'Reserves and Surplus', total, 'Three balances together: premium, General Reserve and Surplus.', (o) => (o.premium ?? 0) + gr + (o.surplus ?? 0)),
    ],
    answer: [
      {
        text: '**1. Share Capital**',
        tables: [
          note(1, 'Share capital', [
            [`Authorised: ${nos(authorised)} equity shares of ₹ 10 each`, authorised * 10],
            [`Issued, subscribed and called up: ${nos(shares)} equity shares of ₹ 10 each`, shares * 10],
            [`Less: Calls unpaid on ${nos(unpaid)} shares at ₹ ${each}`, -unpaid * each],
            ['**Share capital, to the Balance Sheet**', capital],
          ]),
          working('Reconciliation of the number of shares', ['Equity shares', 'Number', 'Face value ₹'], [
            ['At the beginning of the year', opening, opening * 10],
            [`Bonus shares, 1 for ${per}`, bonus, bonus * 10],
            ['Issued to the public', fresh, fresh * 10],
            ['**At the end of the year**', shares, shares * 10],
          ]),
        ],
      },
      {
        text: `Also stated in this note:\n- Calls unpaid by directors: ${inr(directors * each)}. By others: ${inr((unpaid - directors) * each)}.\n- ${nos(bonus)} shares were issued as fully paid bonus shares during the last five years, on the facts given.\n- Shareholders with more than 5% of the shares, and shares held by promoters, are listed as well. The question gives no facts on them.`,
      },
      {
        text: '**2. Reserves and Surplus**',
        tables: [
          note(2, 'Reserves and surplus', [
            ['Securities Premium: opening balance', sp0], ['Less: Used for bonus shares', -bonus * 10], [`Add: ${nos(fresh)} shares at ₹ ${premium}`, fresh * premium], ['Less: Expenses of the public issue', -costs], ['**(a) Securities Premium**', sp],
            ['General Reserve: opening balance', gr0], ['Add: Transfer from Surplus', transfer], ['**(b) General Reserve**', gr],
            ['Surplus: opening balance', surplus0], ['Add: Profit for the year', profit], [`Less: Interim dividend on ${nos(interim)} shares at ₹ 1`, -interim], ['Less: Transfer to General Reserve', -transfer], ['**(c) Surplus**', surplus],
            ['**Reserves and surplus, to the Balance Sheet (a + b + c)**', total],
          ]),
        ],
      },
    ],
    guide: [
      step(0.5, 'Authorised capital stated, but kept out of the total'),
      step(1, `Reconciliation of the number of shares, from ${nos(opening)} to ${nos(shares)}`),
      step(1, `Calls unpaid deducted, giving share capital of ${inr(capital)}`),
      step(0.5, `Calls unpaid by directors stated separately: ${inr(directors * each)}`),
      step(1, `Securities Premium of ${inr(sp)}, after the bonus issue and the issue expenses`),
      step(0.5, `General Reserve of ${inr(gr)}`),
      step(1, `Interim dividend of ${inr(interim)}, on the shares issued by September`),
      step(1, `Surplus of ${inr(surplus)}, with each addition and deduction on its own line`),
      step(0.5, `Total of ${inr(total)} carried to the Balance Sheet`),
    ],
    watch: [
      'Bonus shares add to the number of shares and to share capital, though no money comes in.',
      'Calls unpaid are deducted from capital. Do not show them among assets.',
      'The dividend was paid in September, so the shares issued in November do not get it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (l: string) => figure(s, l);
  const opening = grab(s, /of which ([\d,]+) were/);
  const bonus = opening / grab(s, /for every (\d+) held/);
  const fresh = grab(s, /issued ([\d,]+) shares to the public/);
  const shares = opening + bonus + fresh;
  const capital = 10 * shares - grab(s, /call of ₹ (\d+)/) * grab(s, /unpaid on ([\d,]+)/);
  const premium = v('Securities Premium on 1 April 2026') + fresh * (grab(s, /public at ₹ (\d+)/) - 10) - 10 * bonus - grab(s, /It spent ₹ ([\d,]+)/);
  const surplus = v('Surplus on 1 April 2026') + v('Profit for 2026-27, after tax') - v('To be transferred to General Reserve') - (opening + bonus);
  // The transfer cancels out in the total.
  const total = premium + v('General Reserve on 1 April 2026') + v('Surplus on 1 April 2026') + v('Profit for 2026-27, after tax') - opening - bonus;
  return agrees(s, { shares, capital, premium, surplus, total });
}

export const capitalUnit = unitsFor('A74')(2, 'Notes on share capital and reserves', 'Two notes after a bonus issue and a public issue', { build, verify });
