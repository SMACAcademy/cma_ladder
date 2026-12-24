/** A38.d4: final accounts of a partnership firm from the balances after the Trading Account, with the division of the profit. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { balance, check, noteFigures, notePercents, trialBalance, twoSided } from './A38.kit';
import { account, agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const D = { machinery: 'Machinery', stock: 'Stock, 31 March 2026', debtors: 'Debtors', bank: 'Bank', salaries: 'Salaries and wages', rent: 'Rent and electricity' } as const;
const C = { gross: 'Gross profit', creditors: 'Creditors' } as const;
type Dr = keyof typeof D;
type Cr = keyof typeof C;
const capitalOf = (who: string) => `Capital of ${who}`;
const drawnBy = (who: string) => `Drawings of ${who}`;
const loanOf = (who: string) => `Loan from ${who}, 1 October 2025`;
const PAIRS = [['Leela', 'Naveen'], ['Omar', 'Preeti'], ['Rekha', 'Samuel'], ['Tara', 'Vikram']] as const;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const [a, b] = rng.pick(PAIRS);
  const [x, y] = rng.pick([[3, 2], [2, 1], [3, 1]] as const);
  const [dep, onLoan, onCapital] = [rng.pick([10, 15]), rng.pick([9, 10, 12]), rng.pick([5, 6, 8])];
  const [capA, capB, loan] = [k(1_40_000, 2_40_000, 10_000), k(80_000, 1_60_000, 10_000), k(40_000, 80_000, 10_000)];
  const [dA, dB, home, owing, month] = [k(24_000, 48_000), k(18_000, 40_000), k(4000, 12_000), k(3000, 9000), k(2000, 5000)];
  const cr: Record<Cr, number> = { gross: k(2_00_000, 3_00_000, 1000), creditors: k(30_000, 60_000) };
  const dr: Record<Dr, number> = { machinery: 0, stock: k(50_000, 1_00_000), debtors: k(50_000, 1_00_000), bank: k(12_000, 70_000), salaries: k(50_000, 80_000), rent: k(20_000, 36_000) };
  dr.machinery = cr.gross + cr.creditors + capA + capB + loan - dA - dB - dr.bank - dr.stock - dr.debtors - dr.salaries - dr.rent;

  const [worn, interest, salary] = [(dr.machinery * dep) / 100, (loan * onLoan) / 200, 12 * month];
  const profit = cr.gross - (dr.salaries - home) - (dr.rent + owing) - worn - interest;
  const [iA, iB] = [(capA * onCapital) / 100, (capB * onCapital) / 100];
  const rest = profit - salary - iA - iB;
  const [sA, sB] = [(rest * x) / (x + y), (rest * y) / (x + y)];
  const [endA, endB] = [capA + iA + sA - dA, capB + iB + salary + sB - dB - home];
  const total = endA + endB + loan + interest + cr.creditors + owing;
  if (!clean(worn, interest, iA, iB, sA, sB) || rest < 24_000 || dr.machinery < 1_20_000 || dr.machinery > 3_20_000 || capA === capB || dA === dB) return null;
  const firm = pickFirm(rng);

  return {
    prompt: {
      text: `${a} and ${b} are partners in ${firm} and share profits in the ratio ${x}:${y}. The balances below stood in the books at 31 March 2026, after the Trading Account was closed. Prepare the Profit and Loss Account with the division of the profit, the capital accounts of the partners, and the balance sheet.`,
      tables: [
        trialBalance('Balances after the Trading Account (₹)',
          [...(Object.keys(D) as Dr[]).map((l) => [D[l], dr[l]] as const), [drawnBy(a), dA], [drawnBy(b), dB]],
          [...(Object.keys(C) as Cr[]).map((l) => [C[l], cr[l]] as const), [capitalOf(a), capA], [capitalOf(b), capB], [loanOf(a), loan]]),
      ],
    },
    conventions: [
      `Salaries include ${inr(home)} paid to a driver of the family of ${b}. This is a private expense.`,
      `Rent of ${inr(owing)} is outstanding. Machinery is depreciated by ${dep}%.`,
      `The partners agreed on interest at ${onLoan}% a year for the loan. None has been paid or entered.`,
      `The deed allows interest at ${onCapital}% on the capitals above, and a salary of ${inr(month)} a month to ${b}. Both are credited to the capital accounts, and neither has been entered. No interest is charged on drawings.`,
    ],
    checkpoints: [
      check('profit', 'Net profit before its division', profit, 'Gross profit less salaries without the private part, rent of the whole year, depreciation, and the loan interest of six months.'),
      check('rest', 'Profit left to be shared', rest, `Your net profit less the salary of ${b} for twelve months and the interest on both capitals.`, (o) => (o.profit ?? 0) - salary - iA - iB),
      check('endA', `Closing capital of ${a}`, endA, 'Opening capital, interest on capital and the share of profit, less the drawings. The loan is kept apart.', (o) => capA + iA + ((o.rest ?? 0) * x) / (x + y) - dA),
      check('endB', `Closing capital of ${b}`, endB, 'The salary comes in here, and the private expense goes out beside the drawings.', (o) => capB + iB + salary + ((o.rest ?? 0) * y) / (x + y) - dB - home),
      check('total', 'Total of the balance sheet', total, 'Both capitals, the loan, and three amounts still to be paid. The assets must agree.', (o) => (o.endA ?? 0) + (o.endB ?? 0) + loan + interest + cr.creditors + owing),
    ],
    answer: [
      {
        text: `**Profit and Loss Account of ${firm} for the year ended 31 March 2026, with the division of the profit**`,
        tables: [
          account('Profit and Loss Account', ['₹'],
            [[`To Salaries and wages, ${num(dr.salaries)} − ${num(home)}`, dr.salaries - home], [`To Rent and electricity, ${num(dr.rent)} + ${num(owing)}`, dr.rent + owing], ['To Depreciation of machinery', worn], [`To Interest on the loan from ${a}`, interest], ['To Net profit c/d', profit]],
            [['By Gross profit b/d', cr.gross]]),
          account('Profit and Loss Appropriation Account', ['₹'],
            [[`To Salary of ${b}`, salary], [`To Interest on capital: ${a}`, iA], [`To Interest on capital: ${b}`, iB], [`To Share of ${a}, ${x}/${x + y}`, sA], [`To Share of ${b}, ${y}/${x + y}`, sB]],
            [['By Net profit b/d', profit]]),
        ],
      },
      {
        text: '**Capital accounts**',
        tables: [
          account('Partners’ Capital Accounts', [a, b],
            [['To Drawings', dA, dB], ['To Salaries, private expense', null, home], ['To Balance c/d', endA, endB]],
            [['By Balance b/d', capA, capB], ['By Interest on capital', iA, iB], ['By Salary', null, salary], ['By Share of profit', sA, sB]]),
        ],
      },
      {
        text: '**Balance sheet**',
        tables: [
          twoSided('Balance sheet at 31 March 2026',
            [[capitalOf(a), endA], [capitalOf(b), endB], [`Loan from ${a}`, loan], ['Interest due on the loan', interest], ['Creditors', cr.creditors], ['Outstanding rent', owing]],
            [[`Machinery, ${num(dr.machinery)} − ${num(worn)}`, dr.machinery - worn], ['Stock', dr.stock], ['Debtors', dr.debtors], ['Bank', dr.bank]]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Interest on the loan: ${inr(loan)} × ${onLoan}% × 6/12 = ${inr(interest)}.`,
          `2. Interest on capital: ${inr(capA)} × ${onCapital}% = ${inr(iA)}, and ${inr(capB)} × ${onCapital}% = ${inr(iB)}.`,
          `3. Left to be shared: ${num(profit)} − ${num(salary)} − ${num(iA)} − ${num(iB)} = ${inr(rest)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Private expense of ${inr(home)} taken out of salaries and charged to the capital of ${b}`),
      step(0.5, 'Outstanding rent and depreciation entered'),
      step(1, `Loan interest of ${inr(interest)} charged before the net profit, and shown as a debt`),
      step(1, `Net profit of ${inr(profit)}`),
      step(1, `Salary of ${inr(salary)} and interest on both capitals entered as a division of the profit`),
      step(0.5, `The remaining ${inr(rest)} shared in the ratio ${x}:${y}`),
      step(1, `Closing capitals of ${inr(endA)} and ${inr(endB)}`),
      step(1, `Both sides of the balance sheet agreeing at ${inr(total)}`),
    ],
    watch: [
      'Interest on a partner’s loan is an expense of the firm. Interest on capital and a partner’s salary are a division of the profit.',
      'The loan stays outside the capital account, and carries interest for six months only.',
      `The salary of ${b} is no part of the salaries in the list, and is credited to the capital account.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [, a = '', b = '', x = NaN, y = NaN] = /^(\S+) and (\S+) are .* ratio (\d):(\d)/.exec(s.prompt.text)?.map((t, i) => (i > 2 ? Number(t) : t)) as [string, string, string, number, number];
  const d = (l: Dr) => balance(s, D[l]);
  const [home = NaN, owing = NaN, month = NaN] = noteFigures(s);
  const [dep = NaN, onLoan = NaN, onCapital = NaN] = notePercents(s);
  const [capA, capB, dA, dB, loan] = [balance(s, capitalOf(a)), balance(s, capitalOf(b)), balance(s, drawnBy(a)), balance(s, drawnBy(b)), balance(s, loanOf(a))];
  const interest = (loan * onLoan) / 200;
  const assets = (d('machinery') * (100 - dep)) / 100 + d('stock') + d('debtors') + d('bank');
  // The profit from the growth of both capitals together, as in incomplete records.
  const capitals = assets - loan - interest - balance(s, C.creditors) - owing;
  const profit = capitals - capA - capB + dA + dB + home;
  const rest = profit - 12 * month - ((capA + capB) * onCapital) / 100;
  const endA = (capA * (100 + onCapital)) / 100 + (rest * x) / (x + y) - dA;
  return agrees(s, { profit, rest, endA, endB: capitals - endA, total: assets });
}

export const firmUnit = unitsFor('A38')(4, 'Final accounts of a partnership firm', 'A Profit and Loss Account with the division of profit, capital accounts and a balance sheet', { build, verify });
