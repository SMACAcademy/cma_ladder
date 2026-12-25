/** A66.d3: sweat equity shares: the limit for the year, the entry at fair value, and the effect on profit and Balance Sheet. */
import { sweatEquityEntry } from '@/engine/accounting/shareCapital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, money, pickCompany, pickPerson, statement } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A66');
const ASSETS = ['a process for recycling dyes', 'a design for a water meter', 'a program for planning routes', 'a formula for a heat-proof paint'] as const;

function build(rng: Rng): DeskSheet | null {
  const capital = 10_000_000 * rng.int(4, 12);
  const n = 1000 * rng.int(20, 90);
  const fair = 5 * rng.int(14, 40);
  const price = rng.pick([5, 6, 8, 20, 25, 30]);
  const life = rng.pick([4, 5, 8, 10]);
  const gap = n * (fair - price);
  const asset = life * 20_000 * Math.round((gap * (0.35 + 0.35 * rng.next())) / (life * 20_000));
  const e = sweatEquityEntry({ shares: n, face: 10, fair, price, asset });
  const off = asset / life;
  const [byCapital, byValue] = [(0.15 * capital) / 10, 50_000_000 / price];
  if (!clean(asset, e.expense, off, byCapital) || e.expense < 100_000 || e.expense === asset || byCapital === byValue) return null;
  const [company, who] = [pickCompany(rng), pickPerson(rng)];
  const what = rng.pick(ASSETS);
  const most = Math.floor(Math.max(byCapital, byValue));
  return {
    prompt: {
      text: `${company}, an unlisted company, has a paid-up equity capital of ${inr(capital)} in shares of ₹ 10 each. On 1 April 2026 it issued ${num(n)} sweat equity shares of ₹ 10 each to ${who}, its head of research, at ${inr(price)} a share in cash. It had never issued such shares before. The fair value of a share was ${inr(fair)}.\n\nIn return ${who} also handed over ${what}, which a registered valuer put at ${inr(asset)}. The company records it as an intangible asset and writes it off evenly over ${life} years.\n\n(a) State whether the number of shares is within the limit for a year.\n(b) Pass the journal entries for the issue and for the first year’s charge.\n(c) Show the effect on the profit of the year ended 31 March 2027 and on the Balance Sheet at that date.\n(d) Name two other conditions for such an issue.`,
    },
    conventions: ['The shares are recorded at fair value. Leave out tax.', 'Any part of the value that is not matched by cash or by the asset is pay for past work, charged at once.'],
    checkpoints: [
      money('value', 'Fair value of the shares issued', e.value, 'All shares issued, at fair value, whatever was paid.'),
      money('expense', 'Employee cost', e.expense, 'Fair value, less cash, less the asset at the valuer’s amount.', (own) => (own.value ?? 0) - e.cash - asset),
      money('premium', 'Credited to Securities Premium', e.premium, 'Fair value above the face value.', (own) => (own.value ?? 0) - e.capital),
      money('charge', 'Total charge to the profit of the year', e.expense + off, 'The pay, and one year of the asset.', (own) => (own.expense ?? 0) + off),
    ],
    answer: [
      {
        text: [
          `**(a) Limit.** In a year a company may issue sweat equity shares of 15% of its paid-up equity capital, or shares with an issue value of ₹ 5 crore, whichever is higher.`,
          `By capital: ${inr(0.15 * capital)} ÷ ₹ 10 = ${num(byCapital)} shares. By value: ₹ 5,00,00,000 ÷ ${inr(price)} = ${num(Math.floor(byValue))} shares.`,
          `The higher is ${num(most)}, and ${num(n)} shares are well within it. They are also below 25% of the paid-up equity capital, the limit on all such shares.`,
        ].join('\n'),
      },
      {
        text: `**(b) Journal.** Fair value: ${num(n)} × ${num(fair)} = ${inr(e.value)}. Cash: ${num(n)} × ${price} = ${inr(e.cash)}. Employee cost: ${num(e.value)} − ${num(e.cash)} − ${num(asset)} = ${inr(e.expense)}.`,
        tables: [
          journal(`Journal of ${company}`, [
            { on: '1 April 2026', dr: [['Bank', e.cash], ['Intangible Asset', asset], ['Employee Compensation Expense', e.expense]], cr: [['Equity Share Capital', e.capital], ['Securities Premium', e.premium]], being: `${num(n)} sweat equity shares issued at a fair value of ${inr(fair)}` },
            { on: '31 March 2027', dr: [['Amortisation', off]], cr: [['Intangible Asset', off]], being: `one year of ${life} written off` },
            { on: '31 March 2027', dr: [['Statement of Profit and Loss', e.expense + off]], cr: [['Employee Compensation Expense', e.expense], ['Amortisation', off]], being: 'charges of the year transferred' },
          ]),
        ],
      },
      {
        text: '**(c) Effect on the accounts**',
        tables: [
          statement('Charge to profit', [['Employee cost', e.expense], [`Intangible asset written off (${num(asset)} ÷ ${life})`, off], ['**Profit is lower by**', e.expense + off]]),
          statement('Balance Sheet on 31 March 2027 (extract)', [['Equity Share Capital: increase', e.capital], ['Securities Premium: increase', e.premium], ['Intangible asset', asset - off], ['Bank: increase', e.cash]]),
        ],
      },
      {
        text: `**(d) Other conditions** (any two)\n- A special resolution that states the number of shares, the price and the class of directors or employees.\n- Allotment within 12 months of the resolution.\n- Shares and know-how valued by a registered valuer.\n- Shares locked in for three years from allotment.\n- The shares rank equally with the other equity shares.${price < 10 ? '\n\nThe price is below the face value. Section 54 allows this for sweat equity shares, as an exception to section 53.' : ''}`,
      },
    ],
    guide: [
      step(1, 'Both limits worked, and the higher one used'),
      step(1, `Fair value of ${inr(e.value)} for the whole issue`),
      step(1, `Asset recorded at the valuer’s ${inr(asset)}`),
      step(1, `Employee cost of ${inr(e.expense)}`),
      step(1, `Share capital of ${inr(e.capital)} and premium of ${inr(e.premium)} credited`),
      step(1, `Charge of the year of ${inr(e.expense + off)}, with ${inr(off)} of the asset written off`),
      step(0.5, `Asset shown at ${inr(asset - off)} in the Balance Sheet`),
      step(0.5, 'Two other conditions named'),
    ],
    watch: [
      'The limit for a year is the higher of the two figures, not the lower.',
      'Do not record the asset at the value of the shares. It enters at the amount in the valuer’s report.',
      'The premium is worked from the fair value, not from the cash paid.',
    ],
  };
}

export const sweatUnit = unitOf(3, 'Shares for know-how', 'Limit, journal, and effect of sweat equity shares on the accounts', {
  build,
  verify(s) {
    const n = grab(s, /issued ([\d,]+) sweat equity shares/);
    const price = grab(s, /at ₹ (\d+) a share in cash/);
    const fair = grab(s, /fair value of a share was ₹ ([\d,]+)/);
    const asset = grab(s, /valuer put at ₹ ([\d,]+)/);
    const expense = n * (fair - price) - asset;
    return agrees(s, { value: n * fair, expense, premium: n * (fair - 10), charge: expense + asset / grab(s, /over (\d+) years/) });
  },
});
