/** A61.d1: an import covered by a forward contract that runs over a year-end: journal and the supplier's account. */
import { rate } from '@/generators/A/A60.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, journal, money, pickCompany } from './A60.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const usd = (n: number) => `US$ ${num(n)}`;

function build(rng: Rng): DeskSheet | null {
  const x = rng.step(20_000, 90_000, 4000);
  const spot = rng.step(84, 92, 0.5);
  const p = rng.step(1, 3, 0.5);
  const up1 = rng.step(0.5, 3, 0.5);
  const up2 = rng.step(0.5, 3, 0.5);
  if (up1 === up2 || p === up1) return null;
  const { on, months, now } = rng.pick([{ on: '1 February 2027', months: 4, now: 2 }, { on: '1 January 2027', months: 5, now: 3 }, { on: '1 March 2027', months: 3, now: 1 }] as const);
  const goods = x * spot;
  const [loss1, loss2] = [x * up1, x * up2];
  const all = x * p;
  const share = (all * now) / months;
  if (!clean(goods, loss1, loss2, share, all - share)) return null;
  const [r1, r2, f] = [spot + up1, spot + up1 + up2, spot + p];
  const paid = x * f;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `On ${on} ${who} bought goods for ${usd(x)}, payable on 31 May 2027. On the same day it made a forward contract to buy ${usd(x)} on 31 May 2027 at ${rate(f)}, to cover the debt. The exchange rate was ${rate(spot)} on ${on}, ${rate(r1)} on 31 March 2027 and ${rate(r2)} on 31 May 2027. Pass journal entries for the year ended 31 March 2027, and prepare the Foreign Supplier Account up to its settlement. State what the company pays to its bank in all, and what is charged to profit in 2027-28.`,
    },
    conventions: ['The year ends on 31 March. The premium is spread by months.'],
    checkpoints: [
      money('goods', 'Purchases as first recorded', goods, 'Use the exchange rate of the day of purchase, and not the forward rate.'),
      money('share', 'Premium charged in 2026-27', share, 'The share of the total premium for the months up to 31 March.'),
      money('owed', 'Balance of the Foreign Supplier Account on 31 March 2027', goods + loss1, 'Purchases, with the exchange loss up to that day.', (o) => (o.goods ?? 0) + loss1),
      money('paid', 'Paid to the bank under the contract', paid, 'The cost of the goods and the whole premium.', (o) => (o.goods ?? 0) + all),
      money('rest', 'Net charge to profit in 2027-28', all - share, 'The exchange differences of the debt and of the contract meet. What is left?', (o) => all - (o.share ?? 0)),
    ],
    answer: [
      {
        text: '**1. Journal**',
        tables: [
          journal(`Journal of ${who} for 2026-27`, [
            { on, dr: [['Purchases', goods]], cr: [['Foreign Supplier', goods]], being: `goods for ${usd(x)} bought at ${rate(spot)}` },
            { on, dr: [['Forward Contract Receivable', goods], ['Deferred Premium', all]], cr: [['Forward Contract Payable', paid]], being: `contract to buy ${usd(x)} at ${rate(f)}` },
            { on: '31 March 2027', dr: [['Exchange Loss', loss1]], cr: [['Foreign Supplier', loss1]], being: `debt restated at ${rate(r1)}` },
            { on: '31 March 2027', dr: [['Forward Contract Receivable', loss1]], cr: [['Exchange Gain', loss1]], being: `contract restated at ${rate(r1)}` },
            { on: '31 March 2027', dr: [['Premium on Forward Contract', share]], cr: [['Deferred Premium', share]], being: `premium of ${now} ${now === 1 ? 'month' : 'months'} out of ${months}` },
          ]),
        ],
      },
      {
        text: '**2. The supplier**',
        tables: [
          account('Foreign Supplier Account for the year ended 31 March 2027', ['₹'], [['31 March 2027: To Balance c/d', goods + loss1]], [[`${on}: By Purchases A/c`, goods], ['31 March 2027: By Exchange Loss A/c', loss1]]),
          account('Foreign Supplier Account for 2027-28', ['₹'], [['31 May 2027: To Bank A/c (foreign currency)', goods + loss1 + loss2]], [['1 April 2027: By Balance b/d', goods + loss1], ['31 May 2027: By Exchange Loss A/c', loss2]]),
        ],
      },
      {
        text: [
          '**3. Settlement and the next year**',
          `The bank is paid ${num(x)} × ${rate(f)} = ${inr(paid)}. That is ${inr(goods)} for the goods and ${inr(all)} of premium.`,
          `Premium: ${num(x)} × ${rate(p)} = ${inr(all)}. For 2026-27: ${inr(all)} × ${now}/${months} = ${inr(share)}. For 2027-28: ${inr(all - share)}.`,
          `In 2027-28 the debt loses ${num(x)} × ${rate(up2)} = ${inr(loss2)}, and the contract gains the same sum. So the net charge is the premium of ${inr(all - share)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Purchases recorded at ${inr(goods)}, at the rate of the day`),
      step(1, `The contract recorded, with a premium of ${inr(all)} kept apart`),
      step(1, `Exchange loss of ${inr(loss1)} on the debt at 31 March`),
      step(1, 'An equal exchange gain on the contract at 31 March'),
      step(1, `Premium of ${inr(share)} charged for the year`),
      step(1, 'The supplier’s account balanced, brought down and settled at the last rate'),
      step(0.5, `Payment to the bank of ${inr(paid)}`),
      step(0.5, `Net charge of ${inr(all - share)} in 2027-28`),
    ],
    watch: [
      'The goods stay at the rate of the day of purchase, whatever is paid in the end.',
      'The exchange difference on the contract uses exchange rates only. The forward rate gives the premium.',
      'Show the loss on the debt and the gain on the contract separately, and do not leave both out because they cancel.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [f = NaN, spot = NaN, r1 = NaN, r2 = NaN] = inText(s);
  const x = grab(s, /goods for US\$ ([\d,]+)/);
  const start = /^On 1 (\w+)/.exec(s.prompt.text)?.[1] ?? '';
  const now = { January: 3, February: 2, March: 1 }[start] ?? NaN;
  const debtLater = x * (r2 - r1);
  const contractLater = x * (r2 - r1);
  const share = (x * (f - spot) * now) / (now + 2);
  return agrees(s, { goods: x * spot, share, owed: x * r1, paid: x * f, rest: debtLater - contractLater + x * (f - spot) - share });
}

export const contractUnit = unitsFor('A61')(1, 'An import covered by a forward contract', 'Journal entries, the supplier’s account and the effect on two years', { build, verify });
