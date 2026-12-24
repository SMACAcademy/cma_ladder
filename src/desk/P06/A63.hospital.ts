/** A63.d1: a hospital built with a loan of its own and with general loans: the capitalisation rate, the asset account and the interest account. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, inText, money, pickCompany, statement } from './A60.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

const LAKH = 1_00_000;

function build(rng: Rng): DeskSheet | null {
  const [i, e] = [rng.pick([9, 10, 11]), rng.pick([5, 6])];
  const own = 5 * LAKH * rng.int(10, 18);
  const p1 = own - 2 * LAKH * rng.int(3, 8);
  const p2 = own - p1 + 2 * LAKH * rng.int(4, 12);
  const p3 = 4 * LAKH * rng.int(3, 9);
  const [ia, ib] = [rng.pick([8, 9, 10]), rng.pick([12, 13, 14, 15])];
  const rate = rng.int(ia + 1, ib - 1);
  // The loans stand in the ratio that gives a whole rate.
  const unit = 5 * LAKH * rng.int(2, 6);
  const [a, b] = [(ib - rate) * unit, (rate - ia) * unit];
  const pool = (a * ia + b * ib) / 100;
  const idle = ((own - p1) * e) / 200;
  const specific = (own * i) / 100 - idle;
  const late = p1 + p2 - own;
  const weighted = late / 2 + p3 / 4;
  const general = (weighted * rate) / 100;
  if (a === b || !clean(idle, specific, weighted, general) || general > 0.8 * pool || late + p3 > a + b || a + b > 200 * LAKH || rate === i || rate === (ia + ib) / 2) return null;
  const all = specific + general;
  const spent = p1 + p2 + p3;
  const rest = pool - general;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `On 1 April 2026 ${who} began to build a hospital, which will take two years. On that day it took a loan of ${inr(own)} at ${i}% a year for the hospital alone. It paid the builder ${inr(p1)} on 1 April 2026, ${inr(p2)} on 1 October 2026 and ${inr(p3)} on 1 January 2027. The part of the loan not needed until 1 October was put in a bank at ${e}% a year. The rest of the money came from the general loans below, which were outstanding all through the year. Work out the borrowing costs to be capitalised for the year ended 31 March 2027. Then prepare the Hospital under Construction Account and the Borrowing Costs Account.`,
      tables: [given([[`Debentures at ${ia}%`, a], [`Term loan at ${ib}%`, b]], ['General loans', '₹'])],
    },
    conventions: ['All interest is paid and received in cash on 31 March 2027. The loan for the hospital is used up before general funds are drawn.'],
    checkpoints: [
      money('specific', 'Borrowing cost on the hospital loan', specific, 'Interest of the year, less what the idle money earned in six months.'),
      { id: 'rate', label: 'Capitalisation rate', unit: 'percent', value: rate, tolerance: 0.01, look: 'Interest on the two general loans over their total. The hospital loan is left out.' },
      money('general', 'Borrowing cost on general loans to be capitalised', general, 'Weigh each payment from general funds by the months to 31 March.', (o) => (weighted * (o.rate ?? 0)) / 100),
      money('all', 'Total borrowing cost capitalised', all, 'The two parts together.', (o) => (o.specific ?? 0) + (o.general ?? 0)),
      money('rest', 'Interest charged to profit and loss', rest, 'Interest on the general loans that is not capitalised.', (o) => pool - (o.general ?? 0)),
    ],
    answer: [
      {
        text: '**1. Borrowing costs to be capitalised**',
        tables: [
          statement('Hospital loan', [['Interest for the year', (own * i) / 100], ['Less: Interest on the bank deposit', idle], ['**Capitalised**', specific]]),
          statement('General loans', [
            ['From the payment of 1 October 2026', late, '6/12', late / 2],
            ['Payment of 1 January 2027', p3, '3/12', p3 / 4],
            ['**Weighted expenditure**', null, null, weighted],
            [`**Capitalised at ${rate}%**`, null, null, general],
          ], ['Amount ₹', 'Time', 'Weighted ₹']),
        ],
      },
      {
        text: '**2. Accounts for the year ended 31 March 2027**',
        tables: [
          account('Hospital under Construction Account', ['₹'],
            [['1 April 2026: To Bank A/c, builder', p1], ['1 October 2026: To Bank A/c, builder', p2], ['1 January 2027: To Bank A/c, builder', p3], ['31 March 2027: To Borrowing Costs A/c', all]],
            [['31 March 2027: By Balance c/d', spent + all]]),
          account('Borrowing Costs Account', ['₹'],
            [['31 March 2027: To Bank A/c, hospital loan', (own * i) / 100], ['31 March 2027: To Bank A/c, debentures', (a * ia) / 100], ['31 March 2027: To Bank A/c, term loan', (b * ib) / 100]],
            [['31 March 2027: By Bank A/c, interest on deposit', idle], ['31 March 2027: By Hospital under Construction A/c', all], ['31 March 2027: By Profit and Loss A/c', rest]]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Idle money: ${inr(own)} − ${inr(p1)} = ${inr(own - p1)}. Interest earned: ${inr(own - p1)} × ${e}% × 6/12 = ${inr(idle)}.`,
          `2. Capitalisation rate: (${inr((a * ia) / 100)} + ${inr((b * ib) / 100)}) ÷ ${inr(a + b)} = ${rate}%.`,
          `3. Of the payment of 1 October, ${inr(own - p1)} came from the hospital loan and ${inr(late)} from general funds.`,
          `4. Limit: the general loans cost ${inr(pool)} in the year. The amount capitalised, ${inr(general)}, is below it.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Income of ${inr(idle)} from idle money deducted from the interest on the hospital loan`),
      step(1, `Capitalisation rate of ${rate}%, without the hospital loan`),
      step(1, `Of the payment of 1 October, only ${inr(late)} taken as drawn from general funds`),
      step(1, `Weighted expenditure of ${inr(weighted)}`),
      step(1, `Borrowing cost of ${inr(general)} on general loans, compared with the limit`),
      step(1, `Hospital under Construction Account, closing at ${inr(spent + all)}`),
      step(1, `Borrowing Costs Account, with ${inr(rest)} charged to profit and loss`),
    ],
    watch: [
      'The interest earned on idle money reduces the cost of the hospital. It is not other income.',
      'The hospital loan does not enter the capitalisation rate.',
      'A payment made in January has been financed for three months only.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [own = NaN, p1 = NaN, p2 = NaN, p3 = NaN] = inText(s);
  const [i, e] = [grab(s, /at (\d+)% a year for the hospital/), grab(s, /in a bank at (\d+)%/)];
  const loans = (s.prompt.tables?.[0]?.rows ?? []).map(([l, x]) => [Number(/(\d+)%/.exec(l ?? '')?.[1]), Number((x ?? '').replace(/,/g, ''))] as [number, number]);
  const pool = loans.reduce((t, [r, x]) => t + (r * x) / 100, 0);
  const rate = pool / loans.reduce((t, [, x]) => t + x, 0);
  const specific = (own * i) / 100 - ((own - p1) * e) / 200;
  // Drawn from general funds: so much for two quarters, and the last payment for one.
  const drawn = p1 + p2 - own;
  const general = ((drawn + (drawn + p3)) * rate) / 4;
  return agrees(s, { specific, rate: rate * 100, general, all: specific + general, rest: pool - general }) && general < pool;
}

export const hospitalUnit = unitsFor('A63')(1, 'A hospital built with specific and general loans', 'The capitalisation rate, the asset account and the interest account', { build, verify });
