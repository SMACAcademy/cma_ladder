/** A82.d1: a life fund drawn up with items left out: journal entries and the statement of the correct fund. */
import { pickLifeInsurer } from '@/generators/A/A81.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, journal, money } from './company.kit';
import { lines } from './A78.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A82');

function build(rng: Rng): DeskSheet | null {
  const t = (a: number, b: number) => 2000 * rng.int(a, b);
  const fund = 10_000 * rng.int(400, 900);
  const [prem, int, claims, bonus, sur] = [t(40, 120), t(30, 100), t(60, 180), t(8, 30), t(10, 45)];
  const [cp, rp] = [rng.pick([5, 10]), rng.pick([20, 25, 30, 40])];
  const comm = (prem * cp) / 100;
  const rec = (claims * rp) / 100;
  const own = claims - rec;
  const change = prem - comm + int - own - sur;
  if (!clean(comm, rec, change) || Math.abs(change) < 15_000 || new Set([prem, int, claims, bonus, sur]).size < 5) return null;
  const right = fund + change;
  const name = pickLifeInsurer(rng);
  return {
    prompt: {
      text: `The Revenue Account of ${name} shows a life fund of ${inr(fund)} on 31 March 2026. Then the following is found:\n\n1. Premiums outstanding of ${inr(prem)} have not been entered. Agents will receive a commission of ${cp}% on them.\n2. Interest accrued of ${inr(int)} on the investments of the policyholders has been left out.\n3. Claims of ${inr(claims)} were reported in March 2026 and are not admitted yet. Nothing has been entered. Reinsurers will bear ${rp}% of them.\n4. Policyholders set bonus of ${inr(bonus)} against their premiums. Neither the bonus nor this premium has been entered.\n5. A surrender value of ${inr(sur)} was paid and debited to Loans on Policies.\n\nPass the journal entries, and prepare a statement of the correct life fund.`,
    },
    conventions: ['Pass the entries through the accounts of income and expense. Their transfer to the Revenue Account need not be shown.'],
    checkpoints: [
      money('comm', 'Commission on the outstanding premiums', comm, 'A cost that comes with the income of item 1.'),
      money('rec', 'Due from reinsurers', rec, 'Their percentage of the claims of item 3.'),
      money('own', 'Claims borne by the insurer itself', own, 'What is left after the share of the reinsurers.', (o) => claims - (o.rec ?? 0)),
      money('right', 'Correct life fund', right, 'Four of the five items change the fund.', (o) => fund + prem - (o.comm ?? 0) + int - (o.own ?? 0) - sur),
    ],
    answer: [
      {
        text: '**Journal, 31 March 2026**',
        tables: [
          journal(`Journal of ${name}`, [
            { on: 'Item 1', dr: [['Outstanding Premium', prem]], cr: [['Premium', prem]], being: 'premium due and not received' },
            { on: 'Item 1', dr: [['Commission', comm]], cr: [['Commission Payable', comm]], being: `${cp}% on ${num(prem)}` },
            { on: 'Item 2', dr: [['Interest Accrued', int]], cr: [['Interest on Investments', int]], being: 'interest earned and not received' },
            { on: 'Item 3', dr: [['Claims', claims]], cr: [['Claims Outstanding', claims]], being: 'claims reported in March 2026' },
            { on: 'Item 3', dr: [['Due from Reinsurers', rec]], cr: [['Claims', rec]], being: `${rp}% of the claims to be borne by reinsurers` },
            { on: 'Item 4', dr: [['Bonus in Reduction of Premium', bonus]], cr: [['Premium', bonus]], being: 'premium settled with bonus' },
            { on: 'Item 5', dr: [['Surrenders', sur]], cr: [['Loans on Policies', sur]], being: 'surrender value entered as a loan, now corrected' },
          ]),
        ],
      },
      {
        text: '**Statement of the life fund on 31 March 2026**',
        tables: [
          lines('Life fund', [
            ['Life fund as shown', null, fund],
            ['Add: premiums outstanding', prem, null], ['Add: interest accrued', int, null], ['Add: share of reinsurers in claims', rec, null], ['Add: premium settled with bonus', bonus, prem + int + rec + bonus],
            ['Less: commission on premiums outstanding', -comm, null], ['Less: claims reported', -claims, null], ['Less: surrender value', -sur, null], ['Less: bonus in reduction of premium', -bonus, -(comm + claims + sur + bonus)],
            ['**Correct life fund**', null, right],
          ], ['₹', '₹']),
        ],
      },
      { text: `The claims cost the fund ${num(claims)} − ${num(rec)} = ${inr(own)}. In total the fund ${change > 0 ? 'rises' : 'falls'} by ${inr(Math.abs(change))}. The bonus of ${inr(bonus)} stands on both sides and changes nothing.` },
    ],
    guide: [
      step(1, `Premiums of ${inr(prem)} added, with their entry`),
      step(1, `Commission of ${inr(comm)} deducted`),
      step(0.5, `Interest of ${inr(int)} added`),
      step(1, `Claims of ${inr(claims)} provided for, though not admitted`),
      step(1, `Share of reinsurers of ${inr(rec)}`),
      step(1, 'Bonus shown as premium and as benefit'),
      step(0.5, 'Surrender value moved out of Loans on Policies'),
      step(1, `Correct life fund of ${inr(right)}`),
    ],
    watch: ['The premium in item 1 brings a commission with it.', 'A claim counts from the day on which it is reported.', 'The surrender value ended the policy. It is a benefit paid and not a loan.'],
  };
}

export const fundUnit = unitOf(1, 'Correcting the life fund', 'Journal entries for five items and the statement of the correct fund', {
  build,
  verify(s) {
    const [fund, prem, int, claims, , sur] = inText(s) as [number, number, number, number, number, number];
    const comm = (prem * grab(s, /commission of (\d+)%/)) / 100;
    const own = claims * (1 - grab(s, /bear (\d+)% of them/) / 100);
    return agrees(s, { comm, rec: claims - own, own, right: fund + (prem - comm) + int - own - sur });
  },
});
