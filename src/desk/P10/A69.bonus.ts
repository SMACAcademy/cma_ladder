/** A69.d3: unpaid calls, holders who are not found, and a bonus issue out of Capital Redemption Reserve. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { simple } from '../P06/A55.kit';
import { grab, journal, money, pickCompany } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const n = rng.step(4000, 12_000, 500);
  const unpaid = rng.step(100, 600, 100);
  const call = rng.pick([20, 25, 30]);
  const lost = rng.step(50, 300, 50);
  const b = rng.pick([4, 5, 8, 10]);
  const good = n - unpaid;
  const face = good * 100;
  const fresh = 1000 * Math.round((face * (0.25 + 0.3 * rng.next())) / 10_000);
  const crr = face - fresh * 10;
  const k = rng.pick([4, 5, 8, 10]);
  const old = 10_000 * rng.int(8, 30);
  const bonus = (old + fresh) / k;
  const left = crr - bonus * 10;
  const premium = (face * b) / 100;
  if (!clean(bonus) || left < 20_000) return null;
  const due = face + premium;
  const paid = (good - lost) * (100 + b);
  const open = lost * (100 + b);
  const r = rng.pick([9, 10, 11]);
  return {
    prompt: {
      text: `${who} has ${num(old)} equity shares of ₹ 10 each, fully paid, and ${num(n)} ${r}% Preference Shares of ₹ 100 each, all called up. Holders of ${num(unpaid)} preference shares have not paid the last call of ₹ ${call} a share. The company redeems all the preference shares that may be redeemed, at a premium of ${b}%. For this purpose it issues ${num(fresh)} equity shares of ₹ 10 each at par, and uses General Reserve for the rest. Holders of ${num(lost)} of the redeemed shares cannot be found. The others are paid.\n\nAfterwards the company gives one fully paid bonus share for every ${k} equity shares, new ones included, out of Capital Redemption Reserve. Give the journal entries, and prepare Preference Shareholders Account and Capital Redemption Reserve Account.`,
    },
    conventions: ['The company may use Securities Premium for the premium on redemption. Its balance is large enough.', 'The shares with the unpaid call are not forfeited.'],
    checkpoints: [
      money('face', 'Face value of the shares redeemed', face, 'Only fully paid shares may be redeemed.'),
      money('crr', 'Transfer to Capital Redemption Reserve', crr, 'Face value redeemed, less face value of the new shares.', (o) => (o.face ?? 0) - fresh * 10),
      money('paid', 'Paid to the holders who were found', paid, 'Face value and premium, without the holders who are missing.', (o) => ((o.face ?? 0) / 100 - lost) * (100 + b)),
      money('open', 'Still owed to holders who cannot be found', open, 'Their shares are redeemed too.'),
      money('left', 'Capital Redemption Reserve after the bonus issue', left, 'Old and new equity shares take part.', (o) => (o.crr ?? 0) - bonus * 10),
    ],
    answer: [
      {
        text: [
          '**Workings**',
          `1. Redeemed: ${num(n)} − ${num(unpaid)} = ${num(good)} shares, or ${inr(face)}. Premium: ${inr(premium)}.`,
          `2. Capital Redemption Reserve: ${inr(face)} − ${inr(fresh * 10)} = ${inr(crr)}.`,
          `3. Paid: ${num(good - lost)} × ₹ ${100 + b} = ${inr(paid)}. Still owed: ${num(lost)} × ₹ ${100 + b} = ${inr(open)}.`,
          `4. Bonus: (${num(old)} + ${num(fresh)}) ÷ ${k} = ${num(bonus)} shares, or ${inr(bonus * 10)}.`,
        ].join('\n'),
      },
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}`, [
            { dr: [['Bank', fresh * 10]], cr: [['Equity Share Capital', fresh * 10]], being: `${num(fresh)} equity shares issued at par for the redemption` },
            { dr: [['Preference Share Capital', face], ['Premium on Redemption of Preference Shares', premium]], cr: [['Preference Shareholders', due]], being: `sum due on ${num(good)} fully paid preference shares` },
            { dr: [['Securities Premium', premium]], cr: [['Premium on Redemption of Preference Shares', premium]], being: 'premium on redemption provided for' },
            { dr: [['General Reserve', crr]], cr: [['Capital Redemption Reserve', crr]], being: 'face value not replaced by new share capital' },
            { dr: [['Preference Shareholders', paid]], cr: [['Bank', paid]], being: `holders of ${num(good - lost)} shares paid` },
            { dr: [['Capital Redemption Reserve', bonus * 10]], cr: [['Bonus to Shareholders', bonus * 10]], being: `one bonus share for every ${k} equity shares declared` },
            { dr: [['Bonus to Shareholders', bonus * 10]], cr: [['Equity Share Capital', bonus * 10]], being: `${num(bonus)} bonus shares given` },
          ]),
        ],
      },
      {
        text: '**Ledger**',
        tables: [
          simple('Preference Shareholders Account', [['To Bank A/c', paid], ['To Balance c/d', open]], [['By Preference Share Capital A/c', face], ['By Premium on Redemption of Preference Shares A/c', premium]]),
          simple('Capital Redemption Reserve Account', [['To Bonus to Shareholders A/c', bonus * 10], ['To Balance c/d', left]], [['By General Reserve A/c', crr]]),
        ],
      },
      { text: `The ${inr(open)} is shown as a liability. The ${num(unpaid)} shares with the unpaid call stay in Preference Share Capital, less ${inr(unpaid * call)} of calls in arrears.` },
    ],
    guide: [
      step(1, `${num(good)} shares are redeemed. Those with an unpaid call are left out`),
      step(0.5, 'New issue at par'),
      step(1, `Sum due of ${inr(due)}, with the premium charged to Securities Premium`),
      step(1, `Capital Redemption Reserve of ${inr(crr)}`),
      step(1, `Payment of ${inr(paid)} to the holders who were found`),
      step(1, `${num(bonus)} bonus shares, in two entries`),
      step(1, `Preference Shareholders Account, with a balance of ${inr(open)}`),
      step(0.5, `Capital Redemption Reserve Account, with a balance of ${inr(left)}`),
    ],
    watch: [
      'An unpaid call stops the redemption of a share. A holder who is not found does not.',
      'Capital Redemption Reserve includes the shares of the holders who are not found.',
      'Give the bonus on the old and the new equity shares.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [old, n, unpaid, b, fresh, lost, k] = [/has ([\d,]+) equity/, /and ([\d,]+) \d+% Pref/, /Holders of ([\d,]+) preference/, /premium of (\d+)%/, /issues ([\d,]+) equity/, /Holders of ([\d,]+) of the/, /every (\d+) equity/].map((re) => grab(s, re)) as [number, number, number, number, number, number, number];
  const face = (n - unpaid) * 100;
  const crr = face - fresh * 10;
  return agrees(s, { face, crr, paid: face * (1 + b / 100) - lost * (100 + b), open: lost * (100 + b), left: crr - ((old + fresh) / k) * 10 });
}

export const bonusUnit = wholeQuestion(unitsFor('A69')(3, 'Unpaid calls, missing holders and bonus shares', 'Journal, Preference Shareholders Account and Capital Redemption Reserve Account', { build, verify }));
