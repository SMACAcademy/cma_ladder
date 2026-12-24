/** A42.d1 and A42.d2: the Appropriation Account of a year with current accounts, and with a commission and a guarantee. */
import { appropriate, commissionAfterItself, interestOnDrawings, shareOut, withGuarantee } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, listed, money, partnersAccount, partnersTable, people, ratioIn, row, sum } from './A42.kit';
import { account, agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('A42');
type Pair = [number, number];

// ---------------------------------------------------------------- d1

const LOANS = [['1 July 2025', 9], ['1 August 2025', 8], ['1 October 2025', 6], ['1 December 2025', 4]] as const;
const L1 = { capital: 'Fixed capital, 1 April 2025', current: 'Current account, 1 April 2025', drawn: 'Drawings' } as const;

function buildYear(rng: Rng): DeskSheet | null {
  const names = people(rng, 2) as [string, string];
  const [a, b] = names;
  const ratio = rng.pick([[3, 2], [2, 1], [5, 3], [3, 1], [4, 3]] as const) as unknown as Pair;
  const cap: Pair = [rng.step(3_00_000, 6_00_000, 50_000), rng.step(1_50_000, 3_50_000, 50_000)];
  const open: Pair = [rng.step(5000, 20_000, 500), -rng.step(2000, 9000, 500)];
  const rate = rng.pick([6, 8, 10]);
  const [monthly, quarterly] = [rng.step(3000, 7000, 500), rng.step(8000, 18_000, 1000)];
  const iodRate = rng.pick([8, 10, 12]);
  const salary = rng.step(2000, 5000, 500);
  const [date, m] = rng.pick(LOANS);
  const lent = rng.step(60_000, 1_50_000, 10_000);
  const reserve = rng.step(10_000, 30_000, 5000);
  const left = (ratio[0] + ratio[1]) * rng.step(12_000, 26_000, 1000);
  const drawn: Pair = [monthly * 12, quarterly * 4];
  const iod: Pair = [interestOnDrawings(drawn[0], iodRate, 6.5), interestOnDrawings(drawn[1], iodRate, 4.5)];
  const ioc = cap.map((c) => (c * rate) / 100) as Pair;
  const loanInterest = (lent * 6 * m) / 1200;
  const net = left + sum(ioc) + salary * 12 + reserve - sum(iod);
  const profit = net + loanInterest;
  const y = appropriate({ profit: net - reserve, ratio, interestOnCapital: ioc, salaries: [0, salary * 12], interestOnDrawings: iod });
  const close = y.credit.map((c, i) => c + (open[i] ?? 0) - (drawn[i] ?? 0)) as Pair;
  if (!clean(...iod, ...ioc, loanInterest, ...close) || cap[0] <= cap[1] || y.divisible !== left || close[0] === close[1]) return null;
  const firm = pickFirm(rng);
  const shareOf = (i: 0 | 1, d: number) => (d * ratio[i]) / (ratio[0] + ratio[1]);

  return {
    prompt: {
      text: `${a} and ${b} are partners in ${firm}. They share profits ${ratio.join(':')} and keep fixed capitals. The deed allows interest on capital at ${rate}% a year and a salary of ${inr(salary)} a month to ${b}, and charges interest on drawings at ${iodRate}% a year. ${inr(reserve)} is transferred to general reserve each year.\n\n${a} lent the firm ${inr(lent)} on ${date}. The deed says nothing about interest on loans. The profit for the year to 31 March 2026 is ${inr(profit)}, before interest on this loan and before all the items above.\n\nPrepare (a) the Profit and Loss Appropriation Account and (b) the partners’ current accounts for the year.`,
      tables: [partnersTable(names, [[L1.capital, ...cap], [L1.current, `${num(open[0])} (Cr.)`, `${num(-open[1])} (Dr.)`], [L1.drawn, `${num(monthly)} at the beginning of each month`, `${num(quarterly)} at the end of each quarter`]])],
    },
    conventions: ['Interest is counted by months.', 'Salary and interest due to the partners were not paid in the year. Interest on the loan is credited to the Loan Account.'],
    checkpoints: [
      money('loan', `Interest on the loan of ${a}`, loanInterest, 'The Act gives the rate when the deed is silent. Count from the date of the loan.'),
      money('iod', `Interest on the drawings of ${a}`, iod[0], 'Total drawings for the average time of the first and the last drawing.'),
      money('left', 'Profit left to share', left, 'Net profit and interest on drawings, less interest on capital, salary and the reserve.', (o) => profit - (o.loan ?? 0) + (o.iod ?? 0) + iod[1] - sum(ioc) - salary * 12 - reserve),
      money('first', `Closing balance of the Current Account of ${a}`, close[0], 'Opening credit, interest on capital and share, less drawings and the interest on them.', (o) => open[0] + ioc[0] + shareOf(0, o.left ?? 0) - drawn[0] - (o.iod ?? 0)),
      money('second', `Closing balance of the Current Account of ${b}`, close[1], 'Begin with the debit balance. Do not forget the salary.', (o) => open[1] + ioc[1] + salary * 12 + shareOf(1, o.left ?? 0) - drawn[1] - iod[1]),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          account('Profit and Loss Appropriation Account, year to 31 March 2026', ['₹'], [
            [`To Interest on capital: ${a}`, ioc[0]], [`To Interest on capital: ${b}`, ioc[1]], [`To Salary: ${b}`, salary * 12], ['To General reserve', reserve],
            [`To Share of profit: ${a}`, y.shares[0] ?? 0], [`To Share of profit: ${b}`, y.shares[1] ?? 0],
          ], [
            ['By Profit and Loss A/c, net profit', net], [`By Interest on drawings: ${a}`, iod[0]], [`By Interest on drawings: ${b}`, iod[1]],
          ]),
        ],
      },
      {
        text: '**(b)**',
        tables: [
          partnersAccount('Partners’ Current Accounts (₹)', names, [
            row('To Balance b/d', [0, -open[1]]), row('To Drawings', drawn), row('To Interest on drawings', iod),
          ], [
            row('By Balance b/d', [open[0], 0]), row('By Interest on capital', ioc), row('By Salary', [0, salary * 12]), row('By Share of profit', y.shares),
          ]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Interest on the loan, a charge at 6% under the Partnership Act: ${inr(lent)} × 6% × ${m}/12 = ${inr(loanInterest)}. Net profit: ${inr(profit)} − ${inr(loanInterest)} = ${inr(net)}.`,
          `2. Interest on drawings: ${a} ${inr(drawn[0])} × ${iodRate}% × 6½/12 = ${inr(iod[0])}; ${b} ${inr(drawn[1])} × ${iodRate}% × 4½/12 = ${inr(iod[1])}.`,
          `3. Left to share: ${inr(net)} + ${inr(sum(iod))} − ${inr(sum(ioc))} − ${inr(salary * 12)} − ${inr(reserve)} = ${inr(left)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Interest on the loan at 6%, ${inr(loanInterest)}, charged before the net profit`),
      step(1, `Interest on drawings of ${inr(iod[0])} and ${inr(iod[1])}, each for its average time`),
      step(1, 'Appropriation Account: interest on capital, salary for twelve months and the reserve on the debit side'),
      step(1, `Profit left to share of ${inr(left)}, divided ${ratio.join(':')}`),
      step(0.5, 'Current accounts: opening balances on the right sides'),
      step(1, 'Current accounts: interest on capital, salary and shares credited'),
      step(0.5, 'Current accounts: drawings and interest on them debited'),
      step(1, `Closing balances of ${inr(close[0])} and ${inr(close[1])}`),
    ],
    watch: [
      'Interest on a partner’s loan is an expense. It never appears in the Appropriation Account.',
      'A debit balance of a Current Account is brought down on the debit side.',
      'With fixed capitals, leave the capital accounts alone: nothing of this year belongs there.',
    ],
  };
}

function verifyYear(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [x = NaN, y = NaN] = ratioIn(s);
  const m = LOANS.find(([d]) => s.prompt.text.includes(`on ${d}`))?.[1] ?? NaN;
  const rate = g(/capital at (\d+)%/) / 100;
  const [dr, year] = [g(/drawings at (\d+)%/) / 100, g(/salary of ₹ ([\d,]+) a month/) * 12];
  const loan = g(/firm ₹ ([\d,]+) on/) * 0.005 * m;
  // Month by month, for the drawings that are out at the start of each month.
  const iodA = sum(Array.from({ length: 12 }, (_, i) => (figure(s, L1.drawn, 1) * dr * (12 - i)) / 12));
  const iodB = sum([9, 6, 3, 0].map((k) => (figure(s, L1.drawn, 2) * dr * k) / 12));
  const [ca, cb] = [figure(s, L1.capital, 1), figure(s, L1.capital, 2)];
  const left = g(/2026 is ₹ ([\d,]+)/) - loan + iodA + iodB - (ca + cb) * rate - year - g(/₹ ([\d,]+) is transferred/);
  const first = figure(s, L1.current, 1) + ca * rate + (left * x) / (x + y) - 12 * figure(s, L1.drawn, 1) - iodA;
  const second = cb * rate + year + (left * y) / (x + y) - figure(s, L1.current, 2) - 4 * figure(s, L1.drawn, 2) - iodB;
  return agrees(s, Object.fromEntries(Object.entries({ loan, iod: iodA, left, first, second }).map(([k, v]) => [k, Math.round(v * 100) / 100])));
}

export const yearUnit = unitOf(1, 'Appropriation of a year’s profit', 'A Profit and Loss Appropriation Account and current accounts', { build: buildYear, verify: verifyYear });

// ---------------------------------------------------------------- d2

const L2 = { capital: 'Capital, 1 April 2025', drawn: 'Drawings of the year' } as const;

function buildGuarantee(rng: Rng): DeskSheet | null {
  const names = people(rng, 3) as [string, string, string];
  const [a, b, c] = names;
  const ratio = rng.pick([[3, 2, 1], [5, 3, 2], [4, 3, 1], [2, 2, 1], [5, 4, 1]] as const) as readonly number[];
  const bear = rng.pick([[3, 1], [2, 1], [1, 1], [3, 2]] as const) as unknown as Pair;
  const parts = sum(ratio);
  const rate = rng.pick([5, 6, 8, 10]);
  const cap = [rng.step(2_50_000, 5_00_000, 50_000), rng.step(1_50_000, 3_00_000, 50_000), rng.step(50_000, 1_50_000, 25_000)];
  const ioc = cap.map((x) => (x * rate) / 100);
  const pct = rng.pick([5, 10]);
  const lack = rng.step(4000, 16_000, 1000);
  const [fees, got] = ((f: number): Pair => [f, f - lack])(rng.step(50_000, 90_000, 5000));
  // Profit after the commission, chosen so that the commission and the shares are exact.
  const after = 1000 * parts * rng.int(14, 34);
  const left = after - sum(ioc);
  const commission = (after * pct) / 100;
  const pool = after + commission;
  const profit = pool - lack;
  const shares = shareOut(left, ratio);
  const gap = (bear[0] + bear[1]) * rng.step(1000, 4000, 500);
  const least = (shares[2] ?? 0) + gap;
  const g = withGuarantee(shares, 2, least, [...bear, 0]);
  const drawn = [rng.step(20_000, 50_000, 5000), rng.step(15_000, 40_000, 5000), rng.step(10_000, 25_000, 5000)];
  if (!clean(...ioc, commission, ...shares, ...g.shares, least, left) || profit < 1_20_000 || commissionAfterItself(pool, pct) !== commission) return null;
  if (ratio[0] === bear[0] && ratio[1] === bear[1]) return null;
  const pay = [commission, 0, 0];
  const lost = [0, lack, 0];
  const close = names.map((_, i) => (cap[i] ?? 0) + (ioc[i] ?? 0) + (pay[i] ?? 0) + (g.shares[i] ?? 0) - (lost[i] ?? 0) - (drawn[i] ?? 0));
  if (!clean(...close)) return null;
  const shareA = (d: number, i: number) => (d * (ratio[i] ?? 0)) / parts;
  const gapOf = (d: number) => Math.max(0, least - shareA(d, 2));

  return {
    prompt: {
      text: `${listed(names)} share the profits of ${pickFirm(rng)} ${ratio.join(':')}. Their capitals fluctuate. The terms of the deed are:\n- ${a} manages the firm for a commission of ${pct}% on the profit left after charging this commission.\n- Interest on capital is allowed at ${rate}% a year.\n- ${b} promises the firm that the fees which ${b} earns for it will be at least ${inr(fees)} a year, and makes good any shortfall.\n- ${a} and ${b} promise ${c} a share of profit of at least ${inr(least)} a year, apart from interest on capital, and bear any shortfall in the ratio ${bear.join(':')}.\n\nThe net profit for the year to 31 March 2026 is ${inr(profit)}. It includes fees of ${inr(got)} earned by ${b}.\n\nPrepare (a) the Profit and Loss Appropriation Account and (b) the partners’ capital accounts.`,
      tables: [partnersTable(names, [[L2.capital, ...cap], [L2.drawn, ...drawn]], 'Amounts in ₹')],
    },
    conventions: [`What ${b} makes good is charged to the Capital Account of ${b} and added to the profit before the commission is worked out.`, 'The commission is worked out before interest on capital. No interest is charged on drawings.'],
    checkpoints: [
      money('commission', `Commission of ${a}`, commission, 'Add the missing fees to the profit first. The profit before the commission is more than 100 parts.'),
      money('left', 'Profit left to share', left, 'Profit with the missing fees, less commission and interest on capital.', (o) => pool - (o.commission ?? 0) - sum(ioc)),
      money('gap', `Shortfall in the share of ${c}`, gap, 'The promised amount less the share by the ratio.', (o) => gapOf(o.left ?? 0)),
      money('first', `Share of profit of ${a}, after the promise to ${c}`, g.shares[0] ?? 0, 'The share by the ratio, less the part of the shortfall that this partner bears.', (o) => shareA(o.left ?? 0, 0) - ((o.gap ?? 0) * bear[0]) / (bear[0] + bear[1])),
      money('closing', `Closing capital of ${b}`, close[1] ?? 0, 'The missing fees are debited here, besides the drawings.', (o) => (cap[1] ?? 0) + (ioc[1] ?? 0) + shareA(o.left ?? 0, 1) - ((o.gap ?? 0) * bear[1]) / (bear[0] + bear[1]) - lack - (drawn[1] ?? 0)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          account('Profit and Loss Appropriation Account, year to 31 March 2026', ['₹'], [
            [`To Commission: ${a}`, commission], ...names.map((n, i): [string, number] => [`To Interest on capital: ${n}`, ioc[i] ?? 0]),
            ...names.map((n, i): [string, number] => [`To Share of profit: ${n}`, g.shares[i] ?? 0]),
          ], [['By Profit and Loss A/c, net profit', profit], [`By ${b}’s Capital A/c, shortfall of fees`, lack]]),
        ],
      },
      {
        text: '**(b)**',
        tables: [
          partnersAccount('Partners’ Capital Accounts (₹)', names, [row('To Drawings', drawn), row('To Appropriation A/c, shortfall of fees', lost)], [
            row('By Balance b/d', cap), row('By Commission', pay), row('By Interest on capital', ioc), row('By Share of profit', g.shares),
          ]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Shortfall of fees: ${inr(fees)} − ${inr(got)} = ${inr(lack)}. Profit with it: ${inr(profit)} + ${inr(lack)} = ${inr(pool)}.`,
          `2. Commission: ${inr(pool)} × ${pct}/${100 + pct} = ${inr(commission)}.`,
          `3. Left to share: ${inr(pool)} − ${inr(commission)} − ${inr(sum(ioc))} = ${inr(left)}.`,
          `4. By the ratio ${ratio.join(':')}: ${names.map((n, i) => `${n} ${inr(shares[i] ?? 0)}`).join(', ')}. ${c} lacks ${inr(least)} − ${inr(shares[2] ?? 0)} = ${inr(gap)}.`,
          `5. ${a} bears ${inr((gap * bear[0]) / (bear[0] + bear[1]))} of it and ${b} ${inr((gap * bear[1]) / (bear[0] + bear[1]))}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Shortfall of fees of ${inr(lack)} added to the profit and debited to ${b}`),
      step(1, `Commission of ${inr(commission)}, on the profit left after it`),
      step(1, 'Interest on capital of all three partners'),
      step(1, `Profit left to share of ${inr(left)}, first divided ${ratio.join(':')}`),
      step(1, `Shortfall of ${c} of ${inr(gap)}, borne ${bear.join(':')}`),
      step(0.5, `Final shares, with ${inr(least)} for ${c}`),
      step(1, 'Capital accounts with all the credits and debits of the year'),
      step(0.5, 'Closing balances carried down'),
    ],
    watch: [
      'Two promises go in different directions. The first raises the profit; the second only moves it between partners.',
      `The shortfall of ${c} is borne in the ratio named for it, not in the profit-sharing ratio.`,
      '“After charging this commission” means a base of more than 100 parts.',
    ],
  };
}

function verifyGuarantee(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [r, bear] = [ratioIn(s, 0), ratioIn(s, 1)];
  const lack = g(/at least ₹ ([\d,]+) a year, and makes/) - g(/fees of ₹ ([\d,]+) earned/);
  const pool = g(/2026 is ₹ ([\d,]+)/) + lack;
  const after = (pool * 100) / (100 + g(/commission of (\d+)%/));
  const rate = g(/allowed at (\d+)%/) / 100;
  const cap = [1, 2, 3].map((i) => figure(s, L2.capital, i));
  const left = after - sum(cap) * rate;
  const least = g(/of at least ₹ ([\d,]+) a year, apart/);
  const gap = least - (left * (r[2] ?? NaN)) / sum(r);
  const part = (i: 0 | 1) => (left * (r[i] ?? NaN)) / sum(r) - (gap * (bear[i] ?? NaN)) / sum(bear);
  const closing = (cap[1] ?? NaN) * (1 + rate) + part(1) - lack - figure(s, L2.drawn, 2);
  return Math.abs(part(0) + part(1) + least - left) < 1e-6 && agrees(s, Object.fromEntries(Object.entries({ commission: pool - after, left, gap, first: part(0), closing }).map(([k, v]) => [k, Math.round(v * 100) / 100])));
}

export const guaranteeUnit = unitOf(2, 'Commission and two guarantees', 'An Appropriation Account and capital accounts in columns', { build: buildGuarantee, verify: verifyGuarantee });
