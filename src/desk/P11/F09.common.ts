/** F09.d2: common-size balance sheets of a small and a large company, and how each of them is financed. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { PAIRS, agrees, figure, given, inr, num, percentCheck, rupeeCheck, step, unitsFor } from './F10.kit';

const FUNDS = ['Shareholders’ funds', 'Long-term loans', 'Current liabilities'] as const;
const ASSETS = ['Fixed assets', 'Stock', 'Debtors', 'Cash and bank'] as const;

function build(rng: Rng): DeskSheet | null {
  const [small, large] = rng.pick(PAIRS);
  // Whole percentages of each total. One company rests on its owners, the other on lenders and suppliers.
  const steady = { own: rng.int(55, 68), loans: rng.int(12, 22) };
  const risky = { own: rng.int(24, 36), loans: rng.int(26, 36) };
  const smallSteady = rng.bool();
  const [p, q] = smallSteady ? [steady, risky] : [risky, steady];
  const owed = [100 - p.own - p.loans, 100 - q.own - q.loans] as const;
  const side = (isSteady: boolean) => {
    const [fixed, stock, debtors] = isSteady ? [rng.int(48, 58), rng.int(14, 18), rng.int(10, 15)] : [rng.int(58, 68), rng.int(12, 17), rng.int(9, 13)];
    return [fixed, stock, debtors, 100 - fixed - stock - debtors];
  };
  const [a, b] = [side(smallSteady), side(!smallSteady)];
  const [u, v] = [1000 * rng.int(12, 40), 1000 * rng.int(120, 260)];
  if ([a[3]!, b[3]!].some((x) => x < 3) || [...owed].some((x) => x < 12)) return null;
  const f = [p.own, p.loans, owed[0]];
  const h = [q.own, q.loans, owed[1]];
  const current = [100 - a[0]!, 100 - b[0]!] as const;
  const [who, other] = smallSteady ? [small, large] : [large, small];
  const [sIdx, rIdx] = smallSteady ? ([0, 1] as const) : ([1, 0] as const);
  if (owed[rIdx] < owed[sIdx] + 4) return null;
  const cr = (i: 0 | 1) => toDecimals(current[i] / owed[i], 2);
  const rowsOf = (names: readonly string[], x: readonly number[], y: readonly number[]) => names.map((n, i) => [n, x[i]! * u, y[i]! * v] as const);

  return {
    prompt: {
      text: `${small} and ${large} are in the same trade. One is far smaller than the other.\n(a) Prepare their common-size balance sheets.\n(b) Compare how the two are financed and how safe each of them looks. Use the percentages.\n(c) Name two things that a common-size balance sheet does **not** tell you about these companies.`,
      tables: [given('Balance sheets on 31 March 2027', [`${small} (₹)`, `${large} (₹)`], [...rowsOf(FUNDS, f, h), ...rowsOf(ASSETS, a, b)])],
    },
    conventions: ['Take the total of each balance sheet as 100.'],
    checkpoints: [
      rupeeCheck('small', `Total of the balance sheet of ${small}`, 100 * u, 'Add up one side of the balance sheet.'),
      rupeeCheck('large', `Total of the balance sheet of ${large}`, 100 * v, 'Add up one side of the balance sheet.'),
      percentCheck('ownA', `Shareholders’ funds of ${small}, share of the total`, f[0]!, 'Divide by the total of its own balance sheet.', (o) => (f[0]! * u * 100) / (o.small ?? NaN)),
      percentCheck('ownB', `Shareholders’ funds of ${large}, share of the total`, h[0]!, 'Divide by the total of its own balance sheet.', (o) => (h[0]! * v * 100) / (o.large ?? NaN)),
      percentCheck('current', `Current assets of ${other}, share of the total`, current[rIdx], 'Add the shares of stock, debtors, and cash and bank.'),
    ],
    answer: [
      { text: `**(a) Common-size balance sheets**\nTotals: ${inr(100 * u)} for ${small} and ${inr(100 * v)} for ${large}. Each figure is divided by the total of its own company. For example, ${num(f[0]! * u)} ÷ ${num(100 * u)} × 100 = ${f[0]}%.`, tables: [{
        caption: 'Common-size Balance Sheets on 31 March 2027, in percent',
        head: ['Particulars', small, large],
        rows: [...FUNDS.map((n, i) => [n, `${f[i]}%`, `${h[i]}%`]), ['**Total**', '**100%**', '**100%**'], ...ASSETS.map((n, i) => [n, `${a[i]}%`, `${b[i]}%`]), ['**Total**', '**100%**', '**100%**']],
      }] },
      { text: `**(b) How they are financed**\n**${who}** rests on its owners, who gave ${[f[0], h[0]][sIdx]}% of the funds. Its current assets are ${current[sIdx]}% of the total against current liabilities of ${owed[sIdx]}%, a current ratio of ${cr(sIdx)}. Its fixed assets of ${[a[0], b[0]][sIdx]}% are ${[a[0]! <= f[0]!, b[0]! <= h[0]!][sIdx] ? 'covered by the owners’ funds alone' : 'covered by long-term money'}.\n**${other}** has only ${[f[0], h[0]][rIdx]}% from its owners. Loans give ${[f[1], h[1]][rIdx]}%, and short-term creditors ${owed[rIdx]}%. Its current assets are ${current[rIdx]}%, a current ratio of ${cr(rIdx)}. Long-term funds of ${100 - owed[rIdx]}% ${100 - owed[rIdx] >= [a[0]!, b[0]!][rIdx]! ? `cover its fixed assets of ${[a[0], b[0]][rIdx]}%, but much of this money is borrowed` : `do not cover its fixed assets of ${[a[0], b[0]][rIdx]}%, so short-term money pays for a part of them`}.\n${who} looks safer. ${other} may earn more for each rupee of its owners in a good year, but interest and short-term bills will press harder on it in a bad one.` },
      { text: '**(c) What the statement does not tell**\nAny two of these: the size of the companies, as both totals are 100. Growth, as only one date is shown. Profit and interest cover. The age of the debts and the quality of the stock. What the fixed assets are worth today.' },
    ],
    guide: [
      step(1, `Totals of ${inr(100 * u)} and ${inr(100 * v)}`),
      step(1, 'Percentages of funds and liabilities for both companies'),
      step(1, 'Percentages of assets for both companies'),
      step(1, 'Shares of owners and lenders compared'),
      step(1, 'Current assets set against current liabilities in both companies'),
      step(1, 'A clear view on which company looks safer, with the reason'),
      step(1, 'Two things that the statement does not tell'),
    ],
    watch: [
      'Do not divide the figures of one company by the total of the other.',
      'A larger sum in rupees is not a larger share. Compare the percentages here.',
      'A low share of owners’ funds is a risk and not a proof of trouble. Say what else you would look at.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const all = (c: number) => ASSETS.reduce((n, l) => n + f(l, c), 0);
  if ([1, 2].some((c) => FUNDS.reduce((n, l) => n + f(l, c), 0) !== all(c))) return false;
  const own = (c: number) => Math.round((1e8 * f(FUNDS[0], c)) / all(c)) / 1e6;
  const col = own(1) < own(2) ? 1 : 2;
  return agrees(s, { small: all(1), large: all(2), ownA: own(1), ownB: own(2), current: Math.round(1e8 * (1 - f('Fixed assets', col) / all(col))) / 1e6 });
}

export const commonUnit = unitsFor('F09')(2, 'A small and a large company', 'Common-size balance sheets of two companies, how each is financed, and what the statement leaves out', { build, verify });
