/** A68.d1: the most shares that can be bought back under section 68. A68.d3: a buy-back paid in part by new preference shares, and a bonus afterwards. */
import { buyBackLimits, redemptionReserveNeeded } from '@/engine/accounting/shareCapital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, given, grab, journal, money, pickCompany, statement, working } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A68');
const L = {
  capital: 'Equity Share Capital in fully paid shares of ₹ 10',
  sp: 'Securities Premium',
  gr: 'General Reserve',
  pl: 'Surplus in the Statement of Profit and Loss',
  rr: 'Revaluation Reserve',
  debt: 'Debentures and loans, secured and unsecured',
} as const;
const down = (x: number) => Math.floor(x + 1e-6);

// ---------------------------------------------------------------- A68.d1

function buildLimits(rng: Rng): DeskSheet | null {
  const shares = 20_000 * rng.int(6, 25);
  const part = () => 20_000 * Math.max(2, Math.round((shares * 10 * (0.25 + 0.7 * rng.next())) / 20_000));
  const [sp, gr, pl, rr] = [part(), part(), part(), 20_000 * rng.int(4, 15)] as const;
  const price = rng.pick([20, 25, 30, 40, 50]);
  const free = sp + gr + pl;
  const capital = shares * 10;
  const funds = capital + free;
  const target = 500 * Math.round((shares * (0.12 + 0.24 * rng.next())) / 500);
  const debt = 2 * (funds - target * (price + 10));
  if (debt < 0.4 * funds) return null;
  const b = buyBackLimits({ shares, face: 10, freeReserves: free, debt, price });
  const sorted = [b.byShares, b.byResources, b.byDebt].sort((x, y) => x - y) as [number, number, number];
  if (sorted[1] - sorted[0] < 0.04 * sorted[0] || sorted[2] === sorted[1] || new Set([sp, gr, pl, rr]).size < 4) return null;
  const most = b.most;
  const paid = most * price;
  const left = funds - most * (price + 10);
  if (!clean(paid, left)) return null;
  const which = most === b.byShares ? 'the number of shares' : most === b.byResources ? 'the money' : 'the debts';
  const company = pickCompany(rng);
  return {
    prompt: {
      text: `These are balances of ${company} on 31 March 2026. The members have passed a special resolution to buy back as many equity shares as section 68 of the Companies Act allows in the year, at ${inr(price)} a share. The articles permit it, and the company is not in default on any debt.\n\nWork out the largest number of shares under each limit, and the number that can be bought back. Then show that the limit on debts is met afterwards.`,
      tables: [given([[L.capital, capital], [L.sp, sp], [L.gr, gr], [L.pl, pl], [L.rr, rr], [L.debt, debt]], ['Balance', '₹'])],
    },
    conventions: ['Free reserves include securities premium. The face value of the shares bought back moves from free reserves to Capital Redemption Reserve, which is not a free reserve.', 'Debts stay the same, and no new shares are issued. Round down to a whole share.'],
    checkpoints: [
      money('funds', 'Paid-up capital and free reserves', funds, 'One of the reserves is not free. Securities premium counts.'),
      count('byMoney', 'Number of shares under the limit on money', b.byResources, '25% of capital and free reserves, divided by the price.', (own) => down((own.funds ?? 0) / 4 / price)),
      count('byDebt', 'Number of shares under the limit on debts', b.byDebt, 'Half of the debts must stay as capital and free reserves. Each share takes away its price and its face value.', (own) => down(((own.funds ?? 0) - debt / 2) / (price + 10))),
      money('paid', 'Paid for the shares bought back', paid, 'The lowest of the three numbers, at the price.', most === b.byShares ? undefined : (own) => Math.min(b.byShares, own.byMoney ?? 0, own.byDebt ?? 0) * price),
      money('left', 'Capital and free reserves afterwards', left, 'Take off the price paid and the transfer to Capital Redemption Reserve.', (own) => (own.funds ?? 0) - ((own.paid ?? 0) / price) * (price + 10)),
    ],
    answer: [
      {
        text: '**Capital and free reserves**',
        tables: [statement('Base for the limits', [[L.capital, capital], [L.sp, sp], [L.gr, gr], [L.pl, pl], ['**Total**', funds]])],
      },
      {
        text: [
          `${L.rr} is left out, as it is not a free reserve.`,
          '',
          `**1. Number of shares.** 25% of paid-up equity capital: ${num(shares)} × 25% = ${num(b.byShares)} shares.`,
          `**2. Money.** 25% of capital and free reserves: ${num(funds)} × 25% = ${inr(funds / 4)}. At ${inr(price)}: ${num(b.byResources)} shares.`,
          `**3. Debts.** Afterwards debts may be at most twice capital and free reserves. So at least ${num(debt)} ÷ 2 = ${inr(debt / 2)} must stay. Room: ${num(funds)} − ${num(debt / 2)} = ${inr(funds - debt / 2)}. Each share uses ${price} + 10 = ${inr(price + 10)}. Shares: ${num(b.byDebt)}.`,
          '',
          `**Largest number:** ${num(most)} shares, the lowest of the three, set by the limit on ${which}. They cost ${num(most)} × ${price} = ${inr(paid)}.`,
        ].join('\n'),
      },
      {
        text: '**Limit on debts afterwards**',
        tables: [
          statement('Capital and free reserves', [
            ['Before the buy-back', funds],
            ['Less: Price paid', -paid],
            ['Less: Transfer to Capital Redemption Reserve', -most * 10],
            ['**Afterwards**', left],
          ]),
        ],
      },
      { text: `Twice this is ${inr(2 * left)}. Debts are ${inr(debt)}, so the limit is met.` },
    ],
    guide: [
      step(1, `Capital and free reserves of ${inr(funds)}, with securities premium and without ${L.rr}`),
      step(1, `Limit on the number of shares: ${num(b.byShares)}`),
      step(1, `Limit on money: ${inr(funds / 4)}, or ${num(b.byResources)} shares`),
      step(0.5, `Least capital and free reserves for these debts: ${inr(debt / 2)}`),
      step(1, `Limit on debts, with the transfer to Capital Redemption Reserve: ${num(b.byDebt)} shares`),
      step(1, `Lowest number taken: ${num(most)} shares for ${inr(paid)}`),
      step(1, `Capital and free reserves afterwards: ${inr(left)}`),
      step(0.5, 'Debts compared with twice that sum'),
    ],
    watch: [
      'The three limits hold together. Take the lowest, not the average or the first.',
      'The limit on money is divided by the price, the limit on debts by the price plus the face value.',
      'Test the debts after the buy-back, not before it.',
    ],
  };
}

export const limitsUnit = unitOf(1, 'The most shares under three limits', 'Three limits of section 68, the largest number, and a check of debts', {
  build: buildLimits,
  verify(s) {
    const price = grab(s, /at ₹ (\d+) a share/);
    const funds = figure(s, L.capital) + figure(s, L.sp) + figure(s, L.gr) + figure(s, L.pl);
    const byMoney = down((funds * 0.25) / price);
    const byDebt = down((2 * funds - figure(s, L.debt)) / (2 * (price + 10)));
    const most = Math.min(figure(s, L.capital) / 40, byMoney, byDebt);
    const left = funds - most * price - most * 10;
    return 2 * left >= figure(s, L.debt) && agrees(s, { funds, byMoney, byDebt, paid: most * price, left });
  },
});

// ---------------------------------------------------------------- A68.d3

const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'] as const;

function buildFresh(rng: Rng): DeskSheet | null {
  const held = rng.pick([3, 4, 5, 6]);
  const rest = 10_000 * held * rng.int(3, 9);
  const n = 5000 * Math.round((rest * (0.14 + 0.16 * rng.next())) / 5000);
  const shares = rest + n;
  if (n > shares / 4 || shares % 10_000 !== 0) return null;
  const price = rng.pick([20, 22, 24, 25, 28, 30]);
  const nominal = n * 10;
  const pref = 10_000 * Math.round((nominal * (0.25 + 0.4 * rng.next())) / 10_000);
  const extra = pref / 10;
  const rate = rng.pick([8, 9, 10]);
  const premium = n * (price - 10);
  const sp = 5000 * Math.round((premium * (0.3 + 0.4 * rng.next())) / 5000);
  const crr = redemptionReserveNeeded(nominal, pref);
  const fromGr = premium - sp - extra;
  const gr = 10_000 * Math.round((n * price * (1.5 + rng.next())) / 10_000);
  const bonus = (rest / held) * 10;
  const bonusGr = bonus - crr;
  const left = gr - fromGr - crr - bonusGr;
  if (fromGr < 10_000 || bonusGr < 5000 || left < 20_000 || crr < 20_000 || crr === pref) return null;
  const company = pickCompany(rng);
  return {
    prompt: {
      text: `${company} has ${num(shares)} equity shares of ₹ 10 each, fully paid, and the reserves shown. It carries out this plan, which is within all the limits of the Companies Act.\n- 1 June 2026: it issues ${rate}% preference shares with a face value of ${inr(pref)} at a premium of 10%, for cash, to pay for a part of the buy-back.\n- 30 June 2026: it buys back ${num(n)} equity shares at ${inr(price)} each and pays the holders.\n- 1 December 2026: it gives one fully paid bonus share for every ${WORDS[held]} equity shares then held.\n\nPass the journal entries.`,
      tables: [given([[L.sp, sp], [L.gr, gr]], ['Reserve on 1 June 2026', '₹'])],
    },
    conventions: ['The premium on the buy-back is charged to Securities Premium as far as it goes, and then to General Reserve.', 'For the bonus shares the company uses Capital Redemption Reserve first, and then General Reserve.'],
    checkpoints: [
      money('premium', 'Premium on the buy-back', premium, 'Price less face value, on the shares bought back.'),
      money('fromGr', 'Premium charged to General Reserve', fromGr, 'Securities Premium has just grown by the premium on the preference shares.', (own) => Math.max(0, (own.premium ?? 0) - sp - extra)),
      money('crr', 'Transferred to Capital Redemption Reserve', crr, 'Face value of the shares bought back, less the face value of the new shares.'),
      money('bonus', 'Face value of the bonus shares', bonus, 'Count the shares that are left after the buy-back.'),
      money('left', 'General Reserve after the bonus issue', left, 'It bore a part of the premium, the transfer, and a part of the bonus.', (own) => gr - (own.fromGr ?? 0) - (own.crr ?? 0) - Math.max(0, (own.bonus ?? 0) - (own.crr ?? 0))),
    ],
    answer: [
      {
        text: [
          '**Working**',
          `Preference shares: ${num(pref)} + 10% = ${inr(pref + extra)} received, with a premium of ${inr(extra)}.`,
          `Buy-back: ${num(n)} × ${price} = ${inr(n * price)}: face value ${num(nominal)} and premium ${num(premium)}.`,
          `Premium: Securities Premium has ${num(sp)} + ${num(extra)} = ${inr(sp + extra)}, and General Reserve bears ${inr(fromGr)}.`,
          `Capital Redemption Reserve: ${num(nominal)} − ${num(pref)} = ${inr(crr)}.`,
          `Bonus: (${num(shares)} − ${num(n)}) ÷ ${held} = ${num(rest / held)} shares, or ${inr(bonus)}. Beyond Capital Redemption Reserve: ${inr(bonusGr)}.`,
          `General Reserve left: ${num(gr)} − ${num(fromGr)} − ${num(crr)} − ${num(bonusGr)} = ${inr(left)}.`,
        ].join('\n'),
      },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            { on: '1 June 2026', dr: [['Bank', pref + extra]], cr: [[`${rate}% Preference Share Capital`, pref], [L.sp, extra]], being: 'preference shares issued at a premium of 10%' },
            { on: '30 June 2026', dr: [['Equity Share Capital', nominal], ['Premium on Buy-back', premium]], cr: [['Equity Shareholders', n * price]], being: `${num(n)} equity shares bought back at ${inr(price)}` },
            { on: '30 June 2026', dr: [['Equity Shareholders', n * price]], cr: [['Bank', n * price]], being: 'holders paid' },
            { on: '30 June 2026', dr: [[L.sp, sp + extra], [L.gr, fromGr]], cr: [['Premium on Buy-back', premium]], being: 'premium on the buy-back charged to reserves' },
            { on: '30 June 2026', dr: [[L.gr, crr]], cr: [['Capital Redemption Reserve', crr]], being: 'face value not replaced by new shares set aside' },
            { on: '1 December 2026', dr: [['Capital Redemption Reserve', crr], [L.gr, bonusGr]], cr: [['Bonus to Shareholders', bonus]], being: `reserves used for ${num(rest / held)} bonus shares` },
            { on: '1 December 2026', dr: [['Bonus to Shareholders', bonus]], cr: [['Equity Share Capital', bonus]], being: 'bonus shares issued, fully paid' },
          ]),
        ],
      },
      {
        text: `The bonus issue comes only five months after the buy-back. This is allowed: for six months the company may not issue new shares of the same kind, but bonus shares are exempt.`,
        tables: [working('Equity shares', ['Step', 'Number'], [['Before', shares], ['Bought back', n], ['Left', rest], ['Bonus shares', rest / held], ['**After**', rest + rest / held]])],
      },
    ],
    guide: [
      step(1, `Preference shares: ${inr(pref + extra)} received, with ${inr(extra)} credited to the premium`),
      step(1, `Buy-back entry with face value and a premium of ${inr(premium)}`),
      step(0.5, 'Payment to the holders'),
      step(1, `Premium charged to both reserves, ${inr(fromGr)} of it to General Reserve`),
      step(1, `Capital Redemption Reserve of ${inr(crr)}, after the new shares are deducted`),
      step(1, `Bonus of ${inr(bonus)}, on the shares left after the buy-back`),
      step(1, `Reserves used for the bonus, with ${inr(bonusGr)} from General Reserve`),
      step(0.5, 'Dates and narrations'),
    ],
    watch: [
      'Only the face value of the new shares lowers the transfer, not their premium.',
      'The shares bought back no longer exist, so they get no bonus shares.',
      'Capital Redemption Reserve may be used for fully paid bonus shares, and for nothing else.',
    ],
  };
}

export const freshUnit = unitOf(3, 'New preference shares, buy-back, bonus', 'Journal for a buy-back paid in part by a fresh issue, and a bonus afterwards', {
  build: buildFresh,
  verify(s) {
    const shares = grab(s, /has ([\d,]+) equity shares/);
    const n = grab(s, /buys back ([\d,]+) equity/);
    const price = grab(s, /equity shares at ₹ (\d+) each/);
    const pref = grab(s, /face value of ₹ ([\d,]+)/);
    const held = (WORDS as readonly string[]).indexOf(/for every (\w+) equity shares then/.exec(s.prompt.text)?.[1] ?? '');
    const premium = n * (price - 10);
    const bonus = ((shares - n) * 10) / held;
    // Every rupee of the reserves is accounted for: premium in, premium out, capital replaced.
    const left = figure(s, L.sp) + pref * 1.1 - pref + figure(s, L.gr) - premium - bonus;
    return agrees(s, { premium, fromGr: premium - figure(s, L.sp) - pref / 10, crr: n * 10 - pref, bonus, left: Math.round(left) });
  },
});
