/** A63.d2: a plant built with a dollar loan: how much of the exchange loss is borrowing cost, with the journal and the loan account. */
import { rate } from '@/generators/A/A60.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, journal, money, pickCompany, statement } from './A60.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const usd = (n: number) => `US$ ${num(n)}`;

function build(rng: Rng): DeskSheet | null {
  const x = rng.step(40_000, 1_80_000, 10_000);
  const f = rng.pick([3, 4, 5]);
  const l = rng.pick([8, 9, 10]);
  const high = l + rng.int(3, 5);
  const open = rng.step(84, 92, 1);
  const close = open + rng.step(4, 9, 0.5);
  const interest = (x * f * close) / 100;
  const loss = x * (close - open);
  const local = (x * open * l) / 100;
  const saved = local - interest;
  const over = loss - saved;
  const highSaved = (x * open * high) / 100 - interest;
  if (!clean(interest, loss, local, saved, highSaved) || saved < 0.25 * local || over < 0.1 * loss || highSaved <= loss) return null;
  const who = pickCompany(rng);
  const cost = x * open;
  const plant = 'Plant under Construction';
  return {
    prompt: {
      text: `On 1 April 2026 ${who} borrowed ${usd(x)} at ${f}% a year and paid the whole sum to a builder on the same day for a plant that will take two years. Interest is paid in dollars on 31 March of each year, and the principal is due after six years. The company could have borrowed the same sum in India at ${l}% a year. The rate for a dollar was ${rate(open)} on 1 April 2026 and ${rate(close)} on 31 March 2027. The company has not taken the option of AS 11 for long-term foreign currency items. Work out the borrowing cost to be capitalised for the year ended 31 March 2027 and pass the journal entries of the year. Prepare the Foreign Currency Loan Account. State what changes if the rate of interest in India had been ${high}% a year.`,
    },
    conventions: ['Building work went on all through the year. Interest is translated at the rate of the day on which it is paid.'],
    checkpoints: [
      money('loss', 'Exchange loss on the principal', loss, 'The dollars owed, by the rise in the rate from the first day to the last.'),
      money('saved', 'Interest saved by borrowing abroad', saved, 'Interest in India on the rupee value of the first day, less the interest paid in dollars.'),
      money('capital', 'Borrowing cost capitalised', interest + saved, 'Interest paid, and the exchange loss up to the interest saved.', (o) => interest + Math.min(o.loss ?? 0, o.saved ?? 0)),
      money('over', 'Exchange loss charged to profit and loss', over, 'What is left of the exchange loss.', (o) => Math.max(0, (o.loss ?? 0) - (o.saved ?? 0))),
      money('high', `Borrowing cost capitalised if the rate in India were ${high}%`, interest + loss, 'Work out the interest saved again. Is the exchange loss still above it?', (o) => interest + Math.min(o.loss ?? 0, highSaved)),
    ],
    answer: [
      {
        text: '**1. Borrowing cost under AS 16**',
        tables: [
          statement('Year ended 31 March 2027', [
            ['Interest on a loan in India', local, (x * open * high) / 100],
            ['Less: Interest paid on the dollar loan', interest, interest],
            ['**Interest saved: the limit**', saved, highSaved],
            ['Exchange loss on the principal', loss, loss],
            ['Part regarded as borrowing cost', saved, loss],
            ['Interest paid', interest, interest],
            ['**Borrowing cost capitalised**', interest + saved, interest + loss],
            ['**Charged to profit and loss under AS 11**', over, 0],
          ], [`At ${l}% ₹`, `At ${high}% ₹`]),
        ],
      },
      {
        text: '**2. Journal entries**',
        tables: [
          journal('Journal', [
            { on: '1 April 2026', dr: [[plant, cost]], cr: [['Foreign Currency Loan', cost]], being: 'builder paid out of the dollar loan' },
            { on: '31 March 2027', dr: [['Interest', interest]], cr: [['Bank', interest]], being: 'interest of the year paid in dollars' },
            { on: '31 March 2027', dr: [['Exchange Difference', loss]], cr: [['Foreign Currency Loan', loss]], being: 'loan shown at the closing rate' },
            { on: '31 March 2027', dr: [[plant, interest + saved]], cr: [['Interest', interest], ['Exchange Difference', saved]], being: 'borrowing cost added to the plant' },
            { on: '31 March 2027', dr: [['Profit and Loss', over]], cr: [['Exchange Difference', over]], being: 'rest of the exchange loss charged' },
          ]),
          account('Foreign Currency Loan Account for the year ended 31 March 2027', ['₹'],
            [['31 March 2027: To Balance c/d', x * close]],
            [[`1 April 2026: By ${plant} A/c`, cost], ['31 March 2027: By Exchange Difference A/c', loss]]),
        ],
      },
      {
        text: [
          `**3. If the rate in India were ${high}%**`,
          `The interest saved would be ${inr(highSaved)}, more than the exchange loss of ${inr(loss)}. All of the loss would then be borrowing cost, and nothing would be charged under AS 11.`,
          '**Working notes**',
          `1. Interest paid: ${usd(x)} × ${f}% × ${rate(close)} = ${inr(interest)}.`,
          `2. Exchange loss: ${usd(x)} × ${rate(close - open)} = ${inr(loss)}.`,
          `3. Interest in India: ${usd(x)} × ${rate(open)} × ${l}% = ${inr(local)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Interest of ${inr(interest)} at the rate of the day of payment`),
      step(1, `Exchange loss of ${inr(loss)} on the principal`),
      step(1, `Interest saved of ${inr(saved)}, with the principal at the opening rate`),
      step(1, `Borrowing cost of ${inr(interest + saved)} added to the plant`),
      step(1, 'Journal entries with dates and narrations'),
      step(1, `Foreign Currency Loan Account, closing at ${inr(x * close)}`),
      step(1, `The effect of a rate of ${high}% in India`),
    ],
    watch: [
      'The interest saved is a limit. It is not a cost to be added to the exchange loss.',
      'For the loan in India, take the rupees received on 1 April. For the interest paid abroad, take the rate of 31 March.',
      'The loan is shown at the closing rate, whatever part of the loss goes to the plant.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [open = NaN, close = NaN] = inText(s);
  const x = grab(s, /borrowed US\$ ([\d,]+)/);
  const [f, l, high] = [grab(s, /US\$ [\d,]+ at (\d+)%/), grab(s, /in India at (\d+)%/), grab(s, /in India had been (\d+)%/)];
  const paid = (x * f * close) / 100;
  const loss = x * close - x * open;
  // All that the loan cost, capped at the interest on a loan at home.
  const capital = (rateAtHome: number) => Math.min(paid + loss, (x * open * rateAtHome) / 100);
  return agrees(s, { loss, saved: (x * open * l) / 100 - paid, capital: capital(l), over: paid + loss - capital(l), high: capital(high) }) && capital(high) === paid + loss;
}

export const dollarUnit = unitsFor('A63')(2, 'A plant built with a dollar loan', 'The part of the exchange loss that is borrowing cost, the journal and the loan account', { build, verify });
