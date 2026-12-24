/** A71.d2: own debentures bought cum-interest, held as an investment over an interest date, and cancelled at the year end. */
import type { Rng } from '@/generators/rng';
import { debentureInterest, marketPurchase } from '@/engine/accounting/debentures';
import type { DeskSheet } from '../types';
import { simple } from '../P06/A55.kit';
import { grab, journal, money, pickCompany } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const DAYS = [['31 May 2026', 2], ['30 June 2026', 3], ['31 July 2026', 4]] as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const nominal = 1_00_000 * rng.int(10, 40);
  const n = rng.step(1000, 4000, 200);
  const own = n * 100;
  const r = rng.pick([8, 9, 10, 12]);
  const [day, m] = rng.pick(DAYS);
  const cum = rng.bool();
  const price = cum ? rng.pick([95, 96, 97, 98]) : rng.pick([92, 93, 94, 95]);
  const x = marketPurchase({ nominal: own, price, quoted: cum ? 'cum-interest' : 'ex-interest', rate: r, months: m });
  const half = debentureInterest(nominal, r, 6);
  const first = debentureInterest(own, r, 6 - m);
  const second = debentureInterest(own, r, 6);
  const year = 2 * half;
  if (!clean(x.interest, x.cost, first, second, half) || own > nominal / 3) return null;
  const outSep = half - x.interest - first;
  const outMar = half - second;
  const debs = `${r}% Debentures`;
  const quoted = cum ? 'cum-interest' : 'ex-interest';
  return {
    prompt: {
      text: `On 1 April 2026, ${who} had ${debs} of ${inr(nominal)}, in papers of ₹ 100 each. Interest is paid on 30 September and 31 March. On ${day} the company bought ${num(n)} of these debentures in the market at ₹ ${price} ${quoted}, to keep them as an investment. It cancelled them on 31 March 2027, after the interest of that day.\n\nGive the journal entries for the year. Prepare Own Debentures Account and Debenture Interest Account.`,
    },
    conventions: ['Count whole months. Ignore tax and brokerage.', 'The debentures were issued at par and are redeemable at par. A profit on cancellation goes to Capital Reserve.'],
    checkpoints: [
      money('interest', 'Interest paid to the sellers of the debentures', x.interest, 'From the last interest date to the day of purchase.'),
      money('cost', 'Cost of the own debentures', x.cost, cum ? 'The price contains the interest.' : 'The price leaves the interest out.', cum ? (o) => own * (price / 100) - (o.interest ?? 0) : undefined),
      money('own', 'Interest on Own Debentures for the year', first + second, 'From the day of purchase to 31 March.', (o) => debentureInterest(own, r, 12) - (o.interest ?? 0)),
      money('paid', 'Paid to other holders on 30 September', outSep, 'Six months on the debentures that other people hold on that day.'),
      money('profit', 'Profit on cancellation', x.profit, 'What the debt was, against what the papers cost.', (o) => own - (o.cost ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Workings**',
          `1. Interest up to the purchase: ${inr(own)} × ${r}% × ${m}/12 = ${inr(x.interest)}.`,
          cum ? `2. Paid: ${num(n)} × ₹ ${price} = ${inr(x.paid)}. Cost: ${inr(x.paid)} − ${inr(x.interest)} = ${inr(x.cost)}.` : `2. Cost: ${num(n)} × ₹ ${price} = ${inr(x.cost)}. Paid: ${inr(x.cost)} + ${inr(x.interest)} = ${inr(x.paid)}.`,
          `3. 30 September: interest on the whole issue for six months is ${inr(half)}. The sellers had ${inr(x.interest)} already. Own debentures: ${inr(first)} for ${6 - m} months. Others: ${inr(nominal - own)} × ${r}% × 6/12 = ${inr(outSep)}.`,
          `4. 31 March: own debentures ${inr(second)}, others ${inr(outMar)}.`,
        ].join('\n'),
      },
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}`, [
            { on: day, dr: [['Own Debentures', x.cost], ['Debenture Interest', x.interest]], cr: [['Bank', x.paid]], being: `${num(n)} own debentures bought at ₹ ${price} ${quoted}` },
            { on: '30 September 2026', dr: [['Debenture Interest', half - x.interest]], cr: [['Bank', outSep], ['Interest on Own Debentures', first]], being: 'interest for the rest of the half-year' },
            { on: '31 March 2027', dr: [['Debenture Interest', half]], cr: [['Bank', outMar], ['Interest on Own Debentures', second]], being: 'interest for the second half-year' },
            { on: '31 March 2027', dr: [[debs, own]], cr: [['Own Debentures', x.cost], ['Profit on Cancellation of Debentures', x.profit]], being: 'own debentures cancelled' },
            { on: '31 March 2027', dr: [['Profit on Cancellation of Debentures', x.profit]], cr: [['Capital Reserve', x.profit]], being: 'profit on cancellation transferred' },
            { on: '31 March 2027', dr: [['Statement of Profit and Loss', year]], cr: [['Debenture Interest', year]], being: 'interest on the whole issue charged' },
            { on: '31 March 2027', dr: [['Interest on Own Debentures', first + second]], cr: [['Statement of Profit and Loss', first + second]], being: 'interest on own debentures credited' },
          ]),
        ],
      },
      {
        text: '**Ledger**',
        tables: [
          simple('Own Debentures Account', [[`${day.replace(' 2026', '')}: To Bank A/c`, x.cost]], [[`31 March: By ${debs} A/c`, x.cost]]),
          simple('Debenture Interest Account',
            [[`${day.replace(' 2026', '')}: To Bank A/c`, x.interest], ['30 September: To Bank A/c', outSep], ['30 September: To Interest on Own Debentures A/c', first], ['31 March: To Bank A/c', outMar], ['31 March: To Interest on Own Debentures A/c', second]],
            [['31 March: By Statement of Profit and Loss', year]]),
        ],
      },
    ],
    guide: [
      step(1, `Interest of ${inr(x.interest)} ${cum ? 'taken out of the price' : 'paid on top of the price'}, and a cost of ${inr(x.cost)}`),
      step(1, 'Entry for the purchase, with the interest apart'),
      step(1, `30 September: ${inr(outSep)} to other holders and ${inr(first)} on own debentures`),
      step(1, `31 March: ${inr(outMar)} to other holders and ${inr(second)} on own debentures`),
      step(1, `Cancellation at face value, with a profit of ${inr(x.profit)}`),
      step(0.5, 'Profit transferred to Capital Reserve'),
      step(0.5, 'Own Debentures Account closed at cost'),
      step(1, `Debenture Interest Account: ${inr(year)} on the whole issue`),
    ],
    watch: [
      'The debentures exist until 31 March, so interest is charged on the whole issue.',
      'Interest on own debentures starts on the day of purchase, not on the last interest date.',
      'Compare the face value with the cost without interest.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [r, nominal, n, price] = [/had (\d+)% Deb/, /Debentures of ₹ ([\d,]+)/, /bought ([\d,]+) of/, /market at ₹ (\d+) /].map((re) => grab(s, re)) as [number, number, number, number];
  const months = DAYS.find(([d]) => s.prompt.text.includes(`On ${d} the company`))?.[1] ?? NaN;
  const cost = n * price - (s.prompt.text.includes('cum-interest') ? (n * r * months) / 12 : 0);
  return agrees(s, { interest: (n * r * months) / 12, cost, own: (n * r * (12 - months)) / 12, paid: ((nominal - n * 100) * r) / 200, profit: n * 100 - cost });
}

export const ownUnit = unitsFor('A71')(2, 'Own debentures, held and then cancelled', 'Journal, Own Debentures Account and Debenture Interest Account', { build, verify });
