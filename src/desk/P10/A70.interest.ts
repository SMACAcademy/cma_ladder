/** A70.d3: interest of a year on two lots of debentures, with tax deducted: journal and two accounts. */
import type { Rng } from '@/generators/rng';
import { debentureInterest, lessTax } from '@/engine/accounting/debentures';
import type { DeskSheet } from '../types';
import { simple } from '../P06/A55.kit';
import { grab, journal, money, pickCompany } from './company.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const old = 1_00_000 * rng.int(8, 30);
  const fresh = 1_00_000 * rng.int(4, 16);
  const r = rng.pick([8, 9, 10, 11, 12]);
  const t = rng.pick([10, 10, 20]);
  const d = rng.pick([2, 4, 5]);
  const [day, m] = rng.pick([['1 October 2026', 6], ['1 December 2026', 4], ['1 January 2027', 3]] as const);
  const [a, b] = [debentureInterest(old, r, 6), debentureInterest(old, r, 6) + debentureInterest(fresh, r, m)];
  const [one, two] = [lessTax(a, t), lessTax(b, t)];
  if (!clean(a, b, one.tax, two.tax, one.net, two.net) || old === fresh) return null;
  return {
    prompt: {
      text: `On 1 April 2026, ${who} had ${r}% Debentures of ${inr(old)}. On ${day} it issued more debentures of the same series with a face value of ${inr(fresh)}, at a discount of ${d}%. Interest is due on 30 September and 31 March, and is paid on the same day. The company deducts tax at ${t}% and pays it to the government on the 5th day of the next month.\n\nGive the journal entries for interest and tax from 30 September 2026 to 31 March 2027, with the transfer to the Statement of Profit and Loss. Prepare the Debenture Interest Account and the Tax Deducted at Source Payable Account for the year.`,
    },
    conventions: [`The new debentures carry interest from the day of issue. No tax was owed on 1 April 2026.`, 'The discount on issue is left out of this answer.'],
    checkpoints: [
      money('a', 'Interest due on 30 September', a, 'Six months on the first lot.'),
      money('paid', 'Paid to the holders on 30 September', one.net, 'The tax is held back from them.', (o) => ((o.a ?? 0) * (100 - t)) / 100),
      money('b', 'Interest due on 31 March', b, 'Six months on the first lot, and the months since issue on the second.', (o) => (o.a ?? 0) + debentureInterest(fresh, r, m)),
      money('year', 'Interest charged for the year', a + b, 'The cost is what the holders earn, before tax.', (o) => (o.a ?? 0) + (o.b ?? 0)),
      money('tax', 'Tax payable on 31 March', two.tax, 'It is paid to the government only in April.', (o) => ((o.b ?? 0) * t) / 100),
    ],
    answer: [
      {
        text: [
          '**Workings**',
          `1. 30 September: ${inr(old)} × ${r}% × 6/12 = ${inr(a)}. Tax: ${inr(one.tax)}.`,
          `2. 31 March, first lot: ${inr(a)}. New lot: ${inr(fresh)} × ${r}% × ${m}/12 = ${inr(b - a)}. Together: ${inr(b)}. Tax: ${inr(two.tax)}.`,
        ].join('\n'),
      },
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}`, [
            { on: '30 September 2026', dr: [['Debenture Interest', a]], cr: [['Debentureholders', one.net], ['Tax Deducted at Source Payable', one.tax]], being: 'interest due for six months, and tax deducted' },
            { on: '30 September 2026', dr: [['Debentureholders', one.net]], cr: [['Bank', one.net]], being: 'interest paid' },
            { on: '5 October 2026', dr: [['Tax Deducted at Source Payable', one.tax]], cr: [['Bank', one.tax]], being: 'tax paid to the government' },
            { on: '31 March 2027', dr: [['Debenture Interest', b]], cr: [['Debentureholders', two.net], ['Tax Deducted at Source Payable', two.tax]], being: 'interest due on both lots, and tax deducted' },
            { on: '31 March 2027', dr: [['Debentureholders', two.net]], cr: [['Bank', two.net]], being: 'interest paid' },
            { on: '31 March 2027', dr: [['Statement of Profit and Loss', a + b]], cr: [['Debenture Interest', a + b]], being: 'interest of the year charged as a finance cost' },
          ]),
        ],
      },
      {
        text: '**Ledger**',
        tables: [
          simple('Debenture Interest Account', [['30 September: To Debentureholders A/c', one.net], ['30 September: To Tax Deducted at Source Payable A/c', one.tax], ['31 March: To Debentureholders A/c', two.net], ['31 March: To Tax Deducted at Source Payable A/c', two.tax]], [['31 March: By Statement of Profit and Loss', a + b]]),
          simple('Tax Deducted at Source Payable Account', [['5 October: To Bank A/c', one.tax], ['31 March: To Balance c/d', two.tax]], [['30 September: By Debenture Interest A/c', one.tax], ['31 March: By Debenture Interest A/c', two.tax]]),
        ],
      },
      { text: `The balance of ${inr(two.tax)} is a current liability in the Balance Sheet.` },
    ],
    guide: [
      step(1, `Interest of the first half-year, ${inr(a)}, with tax of ${inr(one.tax)}`),
      step(1, 'Entry on 30 September with the holders and the tax credited apart, and the payment'),
      step(0.5, 'Tax paid to the government on 5 October'),
      step(1, `New lot charged for ${m} months only: ${inr(b)} due on 31 March`),
      step(1, 'Entries on 31 March for the interest and its payment'),
      step(0.5, `Transfer of ${inr(a + b)} to the Statement of Profit and Loss`),
      step(1, 'Debenture Interest Account closed'),
      step(1, `Tax account with a balance of ${inr(two.tax)}, shown as a current liability`),
    ],
    watch: [
      'Charge the interest before tax. The tax is paid for the holders.',
      'Interest on the new lot runs on the face value and only from the day of issue.',
      'The tax of March is still owed at the year end.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [r, old, fresh, t] = [/had (\d+)% Deb/, /Debentures of ₹ ([\d,]+)/, /face value of ₹ ([\d,]+)/, /tax at (\d+)%/].map((re) => grab(s, re)) as [number, number, number, number];
  const months = s.prompt.text.includes('On 1 October') ? 6 : s.prompt.text.includes('On 1 December') ? 4 : 3;
  const a = (old * r) / 200;
  const b = a + (fresh * r * months) / 1200;
  return agrees(s, { a, paid: a - (a * t) / 100, b, year: a + b, tax: (b * t) / 100 });
}

export const interestUnit = unitsFor('A70')(3, 'Interest of a year with tax deducted', 'Journal, Debenture Interest Account and the tax account', { build, verify });
