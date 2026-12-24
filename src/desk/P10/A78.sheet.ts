/** A78.d3: a whole question: the Balance Sheet of a bank in Form A with its schedules. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { count, given, grab } from './company.kit';
import { lakh, lines, pickBank, withSchedules } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A78');
const L = {
  cap: 'Equity share capital, shares of ₹ 10 fully paid', stat: 'Statutory Reserve', rev: 'Revenue Reserve', pl: 'Balance of profit on 1 April 2025', net: 'Net profit of the year, not yet appropriated',
  cur: 'Current accounts', sav: 'Savings accounts', fix: 'Fixed deposits', rbi: 'Borrowings from the Reserve Bank', oth: 'Borrowings from other banks',
  bills: 'Drafts and other bills payable', acc: 'Interest accrued on fixed deposits, not due', reb: 'Rebate on Bills Discounted', std: 'Provisions on standard advances', bad: 'Provisions for bad loans',
} as const;
const A = {
  cash: 'Cash in hand', cr: 'Current account with the Reserve Bank', bk: 'Current accounts with other banks', call: 'Money at call and short notice', gov: 'Government securities', shr: 'Shares and debentures held',
  bp: 'Bills purchased and discounted', cc: 'Cash credits and overdrafts', tl: 'Term loans', prem: 'Premises, after depreciation', furn: 'Furniture, after depreciation', int: 'Interest accrued on investments', shop: 'Shop taken over from a borrower',
} as const;
type LK = keyof typeof L;
type AK = keyof typeof A;

function build(rng: Rng): DeskSheet | null {
  const t = (a: number, b: number) => 10 * rng.int(a, b);
  const l: Record<LK, number> = {
    cap: t(60, 150), stat: t(50, 120), rev: t(20, 60), pl: t(5, 25), net: 20 * rng.int(10, 40), cur: t(250, 500), sav: t(500, 1000), fix: t(900, 1800), rbi: t(20, 80), oth: t(30, 90),
    bills: t(10, 40), acc: t(8, 30), reb: t(1, 7), std: t(1, 8), bad: t(8, 40),
  };
  const matured = t(3, 20);
  const total = (Object.keys(L) as LK[]).reduce((s, k) => s + l[k], 0);
  const a: Record<AK, number> = {
    cash: t(20, 60), cr: t(100, 220), bk: t(20, 80), call: t(30, 100), gov: 10 * Math.round((total * (0.18 + 0.06 * rng.next())) / 10), shr: t(20, 80), bp: t(60, 160), cc: t(400, 800), tl: 0, prem: t(30, 90), furn: t(5, 25), int: t(8, 30), shop: t(3, 15),
  };
  a.tl = total - (Object.keys(A) as AK[]).reduce((s, k) => s + a[k], 0);
  if (a.tl < 0.2 * total || new Set([a.cash, a.bk, a.call]).size < 3) return null;
  const toStat = l.net / 4;
  const stat = l.stat + toStat;
  const plEnd = l.pl + l.net - toStat;
  const s2 = stat + l.rev + plEnd;
  const demand = l.cur + matured;
  const s3 = l.cur + l.sav + l.fix;
  const s4 = l.rbi + l.oth;
  const s5 = l.bills + l.acc + l.reb + l.std;
  const s6 = a.cash + a.cr;
  const s7 = a.bk + a.call;
  const s8 = a.gov + a.shr;
  const s9 = a.bp + a.cc + a.tl - l.bad;
  const s10 = a.prem + a.furn;
  const s11 = a.int + a.shop;
  const all = l.cap + s2 + s3 + s4 + s5;
  const [acc, gua, coll] = [t(30, 120), t(40, 160), t(12, 29)];
  if (!clean(toStat, demand, s9, all) || all !== s6 + s7 + s8 + s9 + s10 + s11 || matured > l.fix / 5) return null;
  const bank = pickBank(rng);
  return {
    prompt: {
      text: `These are the balances of ${bank} on 31 March 2026. The figures are in ₹ lakh.\n\n1. Fixed deposits include ${lakh(matured)} that matured in March 2026 and have not been claimed.\n2. The provisions for bad loans were made against term loans.\n3. The bank has accepted bills of ${lakh(acc)} and given guarantees of ${lakh(gua)} for customers. It holds bills of ${lakh(coll)} for collection.\n4. Transfer 25% of the net profit to Statutory Reserve.\n\nPrepare the Balance Sheet in Form A, with schedules for reserves, deposits, other liabilities, advances and contingent liabilities. The other schedules may be shown as workings.`,
      tables: [given((Object.keys(L) as LK[]).map((k) => [L[k], l[k]] as const), ['Credit balances', '₹ lakh']), given((Object.keys(A) as AK[]).map((k) => [A[k], a[k]] as const), ['Debit balances', '₹ lakh'])],
    },
    conventions: ['All income and expenses of the year have been taken to the Profit and Loss Account. Figures of the previous year are not asked for.'],
    checkpoints: [
      count('stat', 'Statutory Reserve on 31 March 2026, in ₹ lakh', stat, 'Add the transfer of this year.'),
      count('s2', 'Schedule 2, Reserves and Surplus, in ₹ lakh', s2, 'Two reserves, and what is left of both profits.', (own) => (own.stat ?? 0) + l.rev + plEnd),
      count('demand', 'Demand deposits in Schedule 3, in ₹ lakh', demand, 'A deposit that has matured can be claimed any day.'),
      count('s5', 'Schedule 5, Other Liabilities and Provisions, in ₹ lakh', s5, 'Only one of the two kinds of provisions belongs here.'),
      count('s9', 'Schedule 9, Advances, in ₹ lakh', s9, 'After provisions for bad loans.'),
      count('total', 'Total of the Balance Sheet, in ₹ lakh', all, 'Capital and Schedules 2 to 5 on one side.', (own) => l.cap + (own.s2 ?? 0) + s3 + s4 + (own.s5 ?? 0)),
    ],
    answer: [
      {
        text: '**Schedules**',
        tables: [
          lines('Schedule 2. Reserves and Surplus', [
            [`Statutory Reserve: ${num(l.stat)} + 25% of ${num(l.net)}`, stat], ['Revenue Reserve', l.rev], [`Balance in Profit and Loss Account: ${num(l.pl)} + ${num(l.net)} − ${num(toStat)}`, plEnd], ['**Total**', s2],
          ]),
          lines('Schedule 3. Deposits', [
            [`Demand deposits: ${num(l.cur)} + matured ${num(matured)}`, demand], ['Savings bank deposits', l.sav], [`Term deposits: ${num(l.fix)} − ${num(matured)}`, l.fix - matured], ['**Total**', s3],
          ]),
          lines('Schedule 5. Other Liabilities and Provisions', [['Bills payable', l.bills], ['Interest accrued', l.acc], [`Others: rebate ${num(l.reb)} and provisions on standard advances ${num(l.std)}`, l.reb + l.std], ['**Total**', s5]]),
          lines('Schedule 9. Advances', [['Bills purchased and discounted', a.bp], ['Cash credits and overdrafts', a.cc], [`Term loans: ${num(a.tl)} − provisions ${num(l.bad)}`, a.tl - l.bad], ['**Total**', s9]]),
          lines('Schedule 12. Contingent Liabilities', [['Guarantees given for customers', gua], ['Acceptances and endorsements', acc], ['**Total**', acc + gua]]),
        ],
      },
      {
        text: [
          '**Other schedules**',
          `Schedule 1, Capital: ${num(l.cap)}. Schedule 4, Borrowings: ${num(l.rbi)} + ${num(l.oth)} = ${num(s4)}.`,
          `Schedule 6: ${num(a.cash)} + ${num(a.cr)} = ${num(s6)}. Schedule 7: ${num(a.bk)} + ${num(a.call)} = ${num(s7)}.`,
          `Schedule 8: ${num(a.gov)} + ${num(a.shr)} = ${num(s8)}. Schedule 10: ${num(a.prem)} + ${num(a.furn)} = ${num(s10)}.`,
          `Schedule 11: interest accrued ${num(a.int)} + shop taken over ${num(a.shop)} = ${num(s11)}.`,
        ].join('\n'),
      },
      {
        text: `**Form A: Balance Sheet of ${bank} on 31 March 2026**`,
        tables: [
          withSchedules('Balance Sheet', [
            ['Capital and liabilities', null, null], ['Capital', '1', l.cap], ['Reserves and Surplus', '2', s2], ['Deposits', '3', s3], ['Borrowings', '4', s4], ['Other Liabilities and Provisions', '5', s5], ['**Total**', null, all],
            ['Assets', null, null], ['Cash and Balances with the Reserve Bank', '6', s6], ['Balances with Banks and Money at Call and Short Notice', '7', s7], ['Investments', '8', s8], ['Advances', '9', s9], ['Fixed Assets', '10', s10], ['Other Assets', '11', s11], ['**Total**', null, all],
            ['Contingent Liabilities', '12', acc + gua], ['Bills for collection', null, coll],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Transfer to Statutory Reserve, and Schedule 2 of ${lakh(s2)}`),
      step(1, `Demand deposits of ${lakh(demand)} with those that have matured`),
      step(0.5, `Deposits of ${lakh(s3)} in three groups`),
      step(1, `Schedule 5 of ${lakh(s5)} with the rebate and the general provision`),
      step(1, `Advances of ${lakh(s9)} after provisions for bad loans`),
      step(0.5, 'Schedules 6 to 8'),
      step(0.5, 'Shop taken over under Other Assets, not Fixed Assets'),
      step(0.5, 'Contingent liabilities, with bills for collection stated apart'),
      step(1, `Balance Sheet in Form A with a total of ${lakh(all)}`),
    ],
    watch: ['Form A has no split into current and non-current.', 'Provisions for bad loans leave the credit side and are deducted from advances, so the total is less than the sum of the balances given.', 'The balance with the Reserve Bank and the balances with other banks have different schedules.'],
  };
}

export const sheetUnit = wholeQuestion(
  unitOf(3, 'Balance Sheet of a bank', 'Form A with its schedules, contingent liabilities and bills for collection', {
    build,
    verify(s) {
      const v = (l: string) => figure(s, l);
      const s2 = v(L.stat) + v(L.rev) + v(L.pl) + v(L.net);
      const s9 = v(A.bp) + v(A.cc) + v(A.tl) - v(L.bad);
      return agrees(s, {
        stat: v(L.stat) + v(L.net) / 4, s2, demand: v(L.cur) + grab(s, /include ₹ ([\d,]+) lakh/), s5: v(L.bills) + v(L.acc) + v(L.reb) + v(L.std), s9,
        // From the asset side.
        total: v(A.cash) + v(A.cr) + v(A.bk) + v(A.call) + v(A.gov) + v(A.shr) + s9 + v(A.prem) + v(A.furn) + v(A.int) + v(A.shop),
      });
    },
  }),
);
