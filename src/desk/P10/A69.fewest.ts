/** A69.d2: the least new issue under both rules for the premium, with the journal of the first. */
import type { Rng } from '@/generators/rng';
import { fewestShares } from '@/generators/A/A69.shared';
import type { DeskSheet } from '../types';
import { grab, inText, journal, money, pickCompany, statement } from './company.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const n = 1000 * rng.int(10, 45);
  const q = rng.pick([1, 2, 4, 5]);
  const redeem = 10_000 * rng.int(40, 99);
  const premium = redeem / 10;
  const sp = 1000 * rng.int(3, 15);
  const profits = redeem + premium - sp - n * (10 + q);
  const short = premium - sp - n * q;
  if (short < 3000 || profits < 1_00_000 || (redeem + premium - profits) % 10 !== 0) return null;
  const shares = fewestShares({ redeem, premium, profits, securitiesPremium: sp, face: 10, usable: q });
  if (shares !== n) return null;
  const strict = fewestShares({ redeem, premium, profits, securitiesPremium: 0, face: 10, usable: 0 });
  const crr = redeem - n * 10;
  const [paid, spUsed] = [redeem + premium, sp + n * q];
  return {
    prompt: {
      text: `${who} will redeem fully paid preference shares of ${inr(redeem)} at a premium of 10%. Its General Reserve is ${inr(profits)}, and it has no other free profits. Securities Premium stands at ${inr(sp)}. For the redemption it will issue equity shares with a face value of ₹ 10, at a price of ${inr(10 + q)}, and as few as possible.\n\n(a) The company may use Securities Premium for the premium on redemption. Find the number of new shares, and give the journal entries.\n(b) How many new shares would be needed if the law bound the company to charge the premium on redemption to profits?`,
    },
    conventions: ['In part (a), Securities Premium is used as far as it goes, with the premium on the new shares. General Reserve bears the rest.', 'There is enough money in the bank.'],
    checkpoints: [
      { id: 'a', label: '(a) New equity shares (number)', unit: 'plain', value: n, tolerance: 0.4, look: 'Each new share adds its face value to capital, and its premium saves profits.' },
      money('sp', '(a) Securities Premium available for the redemption', spUsed, 'The old balance and what the new shares bring.', (o) => sp + (o.a ?? 0) * q),
      money('short', '(a) Premium on redemption borne by General Reserve', short, 'What Securities Premium cannot bear.', (o) => premium - (o.sp ?? 0)),
      money('crr', '(a) Transfer to Capital Redemption Reserve', crr, 'Face value that the new shares do not replace.', (o) => redeem - (o.a ?? 0) * 10),
      { id: 'b', label: '(b) New equity shares (number)', unit: 'plain', value: strict, tolerance: 0.4, look: 'Take the premium on redemption out of the profits first.' },
    ],
    answer: [
      {
        text: [
          '**(a) Number of new shares**',
          `Let N be the number. Premium on redemption: ${inr(premium)}.`,
          `1. General Reserve bears ${inr(premium)} − ${inr(sp)} − ${inr(q)} × N.`,
          `2. New capital and the rest of General Reserve must reach ${inr(redeem)}: ₹ 10 × N + ${inr(profits)} − (${inr(premium - sp)} − ${inr(q)} × N) = ${inr(redeem)}.`,
          `3. ${inr(10 + q)} × N = ${inr(n * (10 + q))}, so N = **${num(n)}**.`,
        ].join('\n'),
        tables: [
          statement('Proof', [
            ['Face value of the new shares', n * 10],
            [`General Reserve less premium borne (${num(profits)} − ${num(short)})`, crr],
            ['**Face value redeemed**', redeem],
          ]),
        ],
      },
      {
        text: '**Entries for (a)**',
        tables: [
          journal(`Journal of ${who}`, [
            { dr: [['Bank', n * (10 + q)]], cr: [['Equity Share Capital', n * 10], ['Securities Premium', n * q]], being: `${num(n)} shares issued at ${inr(10 + q)} for the redemption` },
            { dr: [['Preference Share Capital', redeem], ['Premium on Redemption of Preference Shares', premium]], cr: [['Preference Shareholders', paid]], being: 'sum due on redemption' },
            { dr: [['Securities Premium', spUsed], ['General Reserve', short]], cr: [['Premium on Redemption of Preference Shares', premium]], being: 'premium on redemption provided for' },
            { dr: [['General Reserve', crr]], cr: [['Capital Redemption Reserve', crr]], being: 'face value not replaced by new share capital' },
            { dr: [['Preference Shareholders', paid]], cr: [['Bank', paid]], being: 'holders paid' },
          ]),
        ],
      },
      {
        text: `**(b) Premium out of profits**\nProfits left for the face value: ${inr(profits)} − ${inr(premium)} = ${inr(profits - premium)}.\nNew shares: (${inr(redeem)} − ${inr(profits - premium)}) ÷ ₹ 10 = **${num(strict)}**. The premium that the new shares bring does not help here.`,
      },
    ],
    guide: [
      step(1, 'Condition set up with the unknown number of shares'),
      step(1, `(a) ${num(n)} new shares`),
      step(1, 'Entry for the new issue, with capital and premium apart'),
      step(1, `Sum due of ${inr(paid)}, and its payment`),
      step(1, `Premium borne by Securities Premium, ${inr(spUsed)}, and General Reserve, ${inr(short)}`),
      step(1, `Capital Redemption Reserve of ${inr(crr)}`),
      step(1, `(b) ${num(strict)} new shares`),
    ],
    watch: [
      'Do not take the whole General Reserve for the face value before you know who bears the premium.',
      'After the redemption, General Reserve and Securities Premium are both nil in part (a). This is a quick test of the number.',
      'In part (b) only the face value of a new share counts.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [redeem, profits, sp] = inText(s) as [number, number, number];
  const price = grab(s, /at a price of ₹ (\d+)/);
  const enough = (n: number, charged: number) => n * 10 + profits - charged >= redeem;
  let a = 0;
  while (!enough(a, Math.max(0, redeem / 10 - sp - a * (price - 10)))) a += 500;
  let b = 0;
  while (!enough(b, redeem / 10)) b += 10;
  const have = sp + a * (price - 10);
  return agrees(s, { a, sp: have, short: redeem / 10 - have, crr: redeem - a * 10, b });
}

export const fewestUnit = unitsFor('A69')(2, 'The least new issue of shares', 'Number of shares under both rules, and the journal', { build, verify });
