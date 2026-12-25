/** V22.d3: a convertible bond against the shares: worths, premiums, break-even period, the call, two cases, and advice within a limit. */
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { paybackYears, premiumOver } from '@/engine/investment/convertibles';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, factorText, grab, near, patient, plainCheck } from './V01.kit';
import { paise } from './V21.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const PEOPLE = ['Anjali', 'Bashir', 'Chandni', 'Deepak', 'Farida', 'Govind', 'Meenakshi', 'Stephen'] as const;
const FIRMS = ['Ganga Batteries', 'Lakshadweep Marine', 'Aravalli Solar', 'Mandovi Pharma', 'Sone Machine Tools', 'Kolleru Fisheries'] as const;
const pct = (x: number) => `${toDecimals(x, 1)}%`;

function build(rng: Rng): DeskSheet | null {
  const [who, firm] = [rng.pick(PEOPLE), rng.pick(FIRMS)];
  const k = rng.pick([40, 50, 100, 125, 200]);
  const ratio = 1000 / k;
  const share = near(k * rng.pick([0.8, 0.84, 0.88, 0.92, 0.96]));
  const [c, n] = [rng.int(5, 7), rng.int(5, 8)];
  const r = c + rng.int(3, 4);
  const asShares = ratio * share;
  const [af, pf] = [annuityFactor(r, n, 3), pvFactor(r, n, 3)];
  const plain = near(c * 10 * af + 1000 * pf);
  const price = near((asShares * (1 + rng.int(8, 24) / 100)) / 10) * 10;
  const dividend = near(share * rng.pick([0.01, 0.015, 0.02, 0.025]) * 2) / 2;
  const call = 1000 + rng.pick([20, 30, 40, 50]);
  const count = rng.step(60, 240, 20);
  const [up, down] = [rng.pick([40, 50, 60]), rng.pick([35, 40, 50])];
  const cap = rng.pick([5, 8, 10, 12, 15]);
  if (price <= plain + 40 || dividend <= 0) return null;
  const more = c * 10 - ratio * dividend;
  const years = paybackYears({ price, ratio, coupon: c * 10 }, { price: share, dividend });
  const months = near(years * 12);
  const money = count * price;
  const pieces = money / share;
  // Two years of income, and the worth at the end.
  const [bondUp, bondDown] = [near(count * (asShares * (1 + up / 100) + 2 * c * 10 - price)), near(count * (plain + 2 * c * 10 - price))];
  const [shareUp, shareDown] = [near(money * (up / 100) + 2 * dividend * pieces), near(money * (-down / 100) + 2 * dividend * pieces)];
  const limit = near((money * cap) / 100);
  const enough = -bondDown <= limit;
  if (more < 15 || months < 9 || months > 84 || Math.abs(months - 24) < 4 || Math.abs(years * 12 - Math.floor(years * 12) - 0.5) < 0.03 || asShares * (1 + up / 100) < call * 1.1 || asShares * (1 - down / 100) > plain || bondDown >= 0 || Math.abs(-bondDown - limit) < 0.012 * money || shareUp <= bondUp || !Number.isInteger(limit)) return null;
  const early = months < 24;
  const part = near((limit / -bondDown) * 100);
  const trigger = call / ratio;
  const sg = (x: number) => (x < 0 ? `−${num(-x)}` : `+${num(x)}`);
  return {
    prompt: {
      text: `${who} has ${inr(money)} and likes ${firm}. The money buys ${num(count)} convertible bonds of this company at ${inr(price)} each, or shares at ${inr(share)} each.\n\n**The bond:** face value ₹ 1,000, coupon rate ${c}%, repaid at face value in ${n} years, conversion price ${inr(k)} reckoned on the face value. After two years the company may call it at ${inr(call)}, and holders may then still choose the shares.\n**The share:** yearly dividend of ${paise(dividend)}.\nPlain bonds of this quality yield ${r}%.\n\n(a) Find the worth of one bond as shares and as a plain bond, and the premium of its price over each of them.\n(b) After how many months has the higher income of the bond paid for its premium over the shares?\n(c) From which share price on would a call make the holders choose the shares?\n(d) Look two years ahead. Work out the gain or loss for the bonds and for the shares, income included, if the share is then ${up}% higher, and if it is ${down}% lower.\n(e) ${who} hopes for the shares to rise, but must not lose more than ${inr(limit)}. What do you advise?`,
      tables: [{ caption: 'Factors', head: ['Rate', `₹ 1 a year for ${n} years`, `₹ 1 after ${n} years`], rows: [[`${r}%`, factorText(af), factorText(pf)]] }],
    },
    conventions: [
      'Coupons and dividends are paid once a year, and no interest is reckoned on them. Parts of a share can be bought. Ignore tax and costs.',
      `If the share has risen, the company calls after two years and a bond is worth its shares. If it has fallen, a bond is worth as much as a plain bond is **today**, which keeps the sum simple.`,
      'Round the worth of a bond and all results to the nearest rupee, and the time in (b) to the nearest month.',
    ],
    checkpoints: [
      amount('shares', 'Worth of one bond as shares', asShares, 'The conversion price tells you the number of shares.'),
      amount('plain', 'Worth of one bond as a plain bond', plain, `Coupons and repayment at ${r}%.`),
      plainCheck('months', 'Months until the premium is paid for', months, 'Compare one bond with the shares for which it can be exchanged.', (own) => near(((price - (own.shares ?? 0)) / more) * 12), 0.4),
      amount('bondUp', 'Gain with the bonds if the share rises', bondUp, 'Two coupons count as well.', (own) => count * ((own.shares ?? 0) * (1 + up / 100) + 20 * c - price), 0.002),
      amount('bondDown', 'Loss with the bonds if the share falls', -bondDown, 'Which of the two worths holds the price now?', (own) => count * (price - 20 * c - (own.plain ?? 0)), 0.002),
      amount('shareDown', 'Loss with the shares if they fall', -shareDown, 'How many shares does the money buy?', undefined, 0.002),
    ],
    answer: [
      { text: `**(a) Worths and premiums**\nOne bond brings 1,000 ÷ ${num(k)} = ${num(ratio)} shares, worth ${num(ratio)} × ${num(share)} = **${inr(asShares)}**. The price of ${inr(price)} is ${pct(premiumOver(price, asShares))} higher.\nAs a plain bond: ${c * 10} × ${factorText(af)} + 1,000 × ${factorText(pf)} = **${inr(plain)}**. The price is ${pct(premiumOver(price, plain))} higher.` },
      { text: `**(b) Break-even period**\nPremium: ${num(price)} − ${num(asShares)} = ${inr(price - asShares)}. Higher income a year: ${c * 10} − ${num(ratio)} × ${toDecimals(dividend, 2)} = ${paise(more)}.\n${num(price - asShares)} ÷ ${toDecimals(more, 2)} × 12 = **${months} months**. ${early ? 'This is over before the first call.' : 'The call may come after 24 months. By then only a part of the premium has been earned back.'}` },
      { text: `**(c) Forced conversion**\n${inr(call)} ÷ ${num(ratio)} = **${paise(trigger)}**. Above this price the shares are worth more than the cash.` },
      {
        text: '**(d) After two years**',
        tables: [{
          head: ['Line (₹)', `Share ${up}% higher`, `Share ${down}% lower`],
          rows: [
            ['Worth of one bond', num(near(asShares * (1 + up / 100))), num(plain)],
            ['Two coupons', num(20 * c), num(20 * c)],
            ['**All bonds, gain or loss**', `**${sg(bondUp)}**`, `**${sg(bondDown)}**`],
            ['Change of all shares', sg(near((money * up) / 100)), sg(-near((money * down) / 100))],
            ['Two dividends', sg(near(2 * dividend * pieces)), sg(near(2 * dividend * pieces))],
            ['**All shares, gain or loss**', `**${sg(shareUp)}**`, `**${sg(shareDown)}**`],
          ],
        }],
      },
      {
        text: [
          '**(e) Advice**',
          `The shares win if they rise, by ${inr(shareUp - bondUp)}. But they could lose ${inr(-shareDown)}, far more than the ${inr(limit)} that ${who} can bear. So putting all the money into shares is out.`,
          enough
            ? `**${who} can put all the money into the bonds.** Their loss of ${inr(-bondDown)} stays within the limit, and they take part in a rise with ${inr(bondUp)}.`
            : `**${who} should put only a part of the money into the bonds.** With all of it, ${inr(-bondDown)} could be lost, which is also too much. About ${part}% of the money keeps the loss at the limit. The rest belongs in a safe deposit.`,
          `The premium of ${pct(premiumOver(price, asShares))} is the price for this shelter. ${early ? 'The higher income pays for it before a call can come.' : 'If the company calls after two years, the higher income will not have paid for all of it.'}`,
          `The floor is not firm. It sinks if market yields rise, and it breaks if ${firm} gets into trouble, which is just when the share falls most.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Worth as shares ${inr(asShares)}, premium ${pct(premiumOver(price, asShares))}`),
      step(1, `Worth as a plain bond ${inr(plain)}, premium ${pct(premiumOver(price, plain))}`),
      step(0.5, `Break-even period of ${months} months, dividends taken off`),
      step(0.5, `Shares chosen above ${paise(trigger)}`),
      step(1, `Bonds: gain of ${inr(bondUp)}, loss of ${inr(-bondDown)}`),
      step(1, `Shares: gain of ${inr(shareUp)}, loss of ${inr(-shareDown)}`),
      step(1, `Advice within the limit: ${enough ? 'bonds for all the money' : `bonds for about ${part}% of the money`}`),
      step(1, 'Break-even period set against the call, and a floor that can sink'),
    ],
    watch: [
      'One bond stands for all the shares that it can be exchanged for. Take off the dividends of all of them.',
      'After a fall, the worth as a plain bond counts, and not the few rupees that the shares would bring.',
      'Answer the question of the limit with rupees, and not with a feeling.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [money, count, price, share, c, n, k, dividend, r, up, down, limit] = [/has ₹ ([\d,]+\d) and likes/, /buys ([\d,]+) convertible/, /company at ₹ ([\d,]+\d) each/, /shares at ₹ ([\d,]+\d) each/, /coupon rate (\d+)%/, /face value in (\d+) years/, /conversion price ₹ ([\d,]+\d)/, /dividend of ₹ ([\d.]+\d)/, /quality yield (\d+)%/, /then (\d+)% higher/, /is (\d+)% lower/, /lose more than ₹ ([\d,]+\d)/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number, number, number, number, number, number];
  const row = s.prompt.tables?.[0]?.rows[0] ?? [];
  const plain = near(10 * c * Number(row[1]) + 1000 * Number(row[2]));
  const worth = (1000 * share) / k;
  // Months: the premium for one share, over the higher income for one share in a month.
  const months = near((price * k - 1000 * share) / ((10 * c * k - 1000 * dividend) / 12));
  const loss = near(count * (price - plain - 20 * c));
  const text = s.answer[4]?.text ?? '';
  return row[0] === `${r}%` && n > 2 && money === count * price && text.includes(loss <= limit ? 'can put all the money into the bonds' : 'only a part of the money')
    && agrees(s, { shares: worth, plain, months, bondUp: near(count * ((worth * (100 + up)) / 100 + 20 * c - price)), bondDown: loss, shareDown: near(money * (down / 100 - (2 * dividend) / share)) });
}

export const convertUnit = unitsFor('V22')(3, 'A bond that can become shares', 'Worths and premiums, break-even period, forced conversion, two cases beside the shares, and advice within a limit', { build: patient(build, 600), verify });
