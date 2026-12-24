/** A71.d1: an unlisted company redeems all its debentures in one sum: reserve, deposit, journal and accounts. */
import type { Rng } from '@/generators/rng';
import { debentureInterest, redemptionDeposit, redemptionReserve } from '@/engine/accounting/debentures';
import { RULES } from '@/generators/A/A71.shared';
import type { DeskSheet } from '../types';
import { simple } from '../P06/A55.kit';
import { grab, journal, money, pickCompany } from './company.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const WORK = ['makes ceramic tiles', 'runs cold stores', 'makes office furniture', 'runs two hotels', 'makes copper wire'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const nominal = 2_00_000 * rng.int(6, 25);
  const back = rng.pick([2, 3, 4, 5]);
  const r = rng.pick([8, 9, 10, 11]);
  const need = redemptionReserve(nominal);
  const has = 10_000 * Math.round((need * (0.4 + 0.35 * rng.next())) / 10_000);
  const move = need - has;
  const put = redemptionDeposit(nominal);
  const rate = rng.pick([6, 8]);
  const got = debentureInterest(put, rate, 9);
  const premium = (nominal * back) / 100;
  const due = nominal + premium;
  const general = 10_000 * rng.int(15, 60);
  if (!clean(got, move) || move === has) return null;
  const debs = `${r}% Debentures`;
  return {
    prompt: {
      text: `${who} is an unlisted company that ${rng.pick(WORK)}. On 1 April 2026 its books show ${debs} of ${inr(nominal)}, Premium on Redemption of Debentures of ${inr(premium)}, Debenture Redemption Reserve of ${inr(has)} and General Reserve of ${inr(general)}. All the debentures are redeemed on 31 January 2027 at a premium of ${back}%.\n\nThe company does what the Rules ask, and no more. The transfer to the reserve and a fixed deposit at ${rate}% a year are made on 30 April 2026. On the day of redemption the deposit is closed, and its interest is received. Give the journal entries, and prepare Debenture Redemption Reserve Account and Debentureholders Account.`,
    },
    conventions: [RULES, 'Interest on the debentures is left out of this answer. Interest on the deposit is simple interest for whole months. Ignore tax.'],
    checkpoints: [
      money('move', 'Transfer to Debenture Redemption Reserve', move, 'A percentage of the outstanding debentures, less what is there.'),
      money('put', 'Fixed deposit on 30 April 2026', put, 'All the debentures mature before the next 31 March.'),
      money('got', 'Interest received on the deposit', got, 'Count the months from the deposit to the redemption.', (o) => debentureInterest(o.put ?? 0, rate, 9)),
      money('due', 'Paid to the debentureholders', due, 'Two liabilities are closed on that day.'),
      money('general', 'General Reserve after the redemption', general + need, 'The profits kept back are free again.', (o) => general + has + (o.move ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Workings**',
          `1. Reserve needed: ${inr(nominal)} × 10% = ${inr(need)}. Transfer: ${inr(need)} − ${inr(has)} = ${inr(move)}.`,
          `2. Deposit: ${inr(nominal)} × 15% = ${inr(put)}. Interest: ${inr(put)} × ${rate}% × 9/12 = ${inr(got)}.`,
        ].join('\n'),
      },
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}`, [
            { on: '30 April 2026', dr: [['Surplus in Statement of Profit and Loss', move]], cr: [['Debenture Redemption Reserve', move]], being: 'reserve brought to 10% of the outstanding debentures' },
            { on: '30 April 2026', dr: [['Debenture Redemption Deposit', put]], cr: [['Bank', put]], being: '15% of the debentures that mature put into a fixed deposit' },
            { on: '31 January 2027', dr: [['Bank', put + got]], cr: [['Debenture Redemption Deposit', put], ['Interest on Deposit', got]], being: 'deposit closed, with interest for nine months' },
            { on: '31 January 2027', dr: [[debs, nominal], ['Premium on Redemption of Debentures', premium]], cr: [['Debentureholders', due]], being: 'sum due on redemption' },
            { on: '31 January 2027', dr: [['Debentureholders', due]], cr: [['Bank', due]], being: 'holders paid' },
            { on: '31 January 2027', dr: [['Debenture Redemption Reserve', need]], cr: [['General Reserve', need]], being: 'reserve set free, as no debentures are left' },
          ]),
        ],
      },
      {
        text: '**Ledger**',
        tables: [
          simple('Debenture Redemption Reserve Account', [['31 January: To General Reserve A/c', need]], [['1 April: By Balance b/d', has], ['30 April: By Surplus in Statement of Profit and Loss', move]]),
          simple('Debentureholders Account', [['31 January: To Bank A/c', due]], [[`31 January: By ${debs} A/c`, nominal], ['31 January: By Premium on Redemption of Debentures A/c', premium]]),
        ],
      },
      { text: `General Reserve after the redemption: ${inr(general)} + ${inr(need)} = ${inr(general + need)}.` },
    ],
    guide: [
      step(1, `Reserve needed at 10%, and a transfer of ${inr(move)} out of profits`),
      step(1, `Deposit of 15%: ${inr(put)}`),
      step(1, `Deposit closed with interest of ${inr(got)}`),
      step(1, `Debentures and premium moved to the holders: ${inr(due)}`),
      step(0.5, 'Payment to the holders'),
      step(1, `Reserve of ${inr(need)} transferred to General Reserve`),
      step(1, 'Debenture Redemption Reserve Account'),
      step(0.5, 'Debentureholders Account'),
    ],
    watch: [
      'The holders are paid from the bank. The reserve is not touched by the payment.',
      'The 10% and the 15% have different bases and different purposes.',
      'Do not charge the premium again: it was recorded when the debentures were issued.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [n, premium, has, general, rate] = [/Debentures of ₹ ([\d,]+), Premium/, /Redemption of Debentures of ₹ ([\d,]+)/, /Redemption Reserve of ₹ ([\d,]+)/, /General Reserve of ₹ ([\d,]+)/, /deposit at (\d+)%/].map((re) => grab(s, re)) as [number, number, number, number, number];
  const put = (n * 15) / 100;
  return agrees(s, { move: n / 10 - has, put, got: (((put * rate) / 100) * 3) / 4, due: n + premium, general: general + n / 10 });
}

export const lumpUnit = unitsFor('A71')(1, 'Redemption in one sum by an unlisted company', 'Reserve, deposit, journal and two accounts', { build, verify });
