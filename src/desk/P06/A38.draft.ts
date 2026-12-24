/** A38.d3: a draft balance sheet put right through a Profit and Loss Adjustment Account, with a manager's commission. */
import { commissionOn } from '@/engine/accounting/finalAccounts';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, noteFigures, notePercents, pickPerson, twoSided, type Line } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const L = { capital: 'Capital, with the draft profit and less drawings', loan: 'Loan', creditors: 'Creditors', machinery: 'Machinery', stock: 'Stock', debtors: 'Debtors', bank: 'Bank' } as const;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const pct = rng.pick([5, 10]);
  const rate = rng.pick([10, 20]);
  const machine = k(20_000, 50_000, 2000);
  const worn = (machine * rate) / 200;
  const [rent, transit, wages] = [k(9000, 24_000, 1000), k(8000, 24_000), k(3000, 9000)];
  const cost = k(9000, 18_000);
  const fetch = cost - k(1500, 6000);
  const before = (pct === 10 ? 11_000 : 10_500) * rng.int(9, 18);
  const fee = commissionOn(before, pct, 'after');
  const profit = before - fee;
  const draft = before - machine + worn - rent + (cost - fetch) + wages;
  const v = { loan: k(30_000, 80_000, 5000), creditors: k(24_000, 60_000), machinery: k(1_20_000, 2_40_000, 2000), stock: k(50_000, 90_000), debtors: k(40_000, 80_000), bank: k(12_000, 40_000) };
  const capital = v.machinery + v.stock + v.debtors + v.bank - v.loan - v.creditors;
  if (!clean(worn, fee, draft, fetch) || draft < 30_000 || capital < draft + 40_000) return null;
  const total = v.machinery + machine - worn + v.stock + transit - (cost - fetch) + v.debtors + v.bank;
  const who = pickPerson(rng);
  const right: Line[] = [[L.machinery, v.machinery], [L.stock, v.stock], [L.debtors, v.debtors], [L.bank, v.bank]];

  return {
    prompt: {
      text: `The draft accounts of ${who} for the year ended 31 March 2026 show a net profit of ${inr(draft)} and the balance sheet below. The points listed were then found.\n\nPrepare (a) a Profit and Loss Adjustment Account that shows the correct net profit, and (b) the corrected balance sheet.`,
      tables: [twoSided('Draft balance sheet at 31 March 2026', [[L.capital, capital], [L.loan, v.loan], [L.creditors, v.creditors], ['—', 0]], right)].map((t) => ({ ...t, rows: t.rows.map((r) => r.map((c) => (c === '' ? '—' : c.replace(/\*\*/g, '')))) })),
    },
    conventions: [
      `A machine bought for ${inr(machine)} on 1 October 2025 was debited to Purchases. Machinery is depreciated by ${rate}% a year on cost, by months, and the depreciation of the other machines has been entered.`,
      `Rent of ${inr(rent)} for the flat of the proprietor was debited to Rent.`,
      `Goods bought on credit for ${inr(transit)} were still on the way on 31 March. They are neither in purchases nor in the stock.`,
      `Goods that cost ${inr(cost)} are in the stock at cost, but can now be sold for only ${inr(fetch)}.`,
      `Wages of ${inr(wages)} for March are unpaid and not entered.`,
      `The manager is entitled to a commission of ${pct}% of the correct net profit after charging the commission. It is not entered.`,
    ],
    checkpoints: [
      check('worn', 'Depreciation of the new machine', worn, `${rate}% a year for the six months from October to March.`),
      check('before', 'Correct profit before the commission', before, 'Add back the machine and the private rent. Charge depreciation, the fall in value of the stock and the unpaid wages.', (o) => draft + machine + rent - (o.worn ?? 0) - (cost - fetch) - wages),
      check('fee', 'Commission of the manager', fee, `The profit before the commission × ${pct} ÷ ${100 + pct}.`, (o) => commissionOn(o.before ?? 0, pct, 'after')),
      check('profit', 'Correct net profit', profit, 'Profit before the commission, less the commission.', (o) => (o.before ?? 0) - (o.fee ?? 0)),
      check('total', 'Total of the corrected balance sheet', total, 'Capital changes by the correction of the profit and by the private rent. The assets must give the same total.', (o) => capital - draft + (o.profit ?? 0) - rent + v.loan + v.creditors + transit + wages + (o.fee ?? 0)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          account('Profit and Loss Adjustment Account', ['₹'],
            [['To Depreciation of the new machine', worn], [`To Stock written down, ${num(cost)} − ${num(fetch)}`, cost - fetch], ['To Outstanding wages', wages], ['To Commission to the manager', fee], ['To Correct net profit', profit]],
            [['By Net profit, draft', draft], ['By Machinery, wrongly in Purchases', machine], ['By Drawings, private rent', rent]]),
        ],
      },
      {
        text: '**(b)**',
        tables: [
          twoSided(
            'Corrected balance sheet at 31 March 2026',
            [['Capital, draft', capital], ['Less: Draft net profit', draft], ['Add: Correct net profit', profit], ['Less: Private rent, drawings', rent], ['Loan', v.loan], [`Creditors, ${num(v.creditors)} + ${num(transit)}`, v.creditors + transit], ['Outstanding wages', wages], ['Commission due to the manager', fee]],
            [[`Machinery, ${num(v.machinery)} + ${num(machine)} − ${num(worn)}`, v.machinery + machine - worn], [`Stock, ${num(v.stock)} − ${num(cost - fetch)}`, v.stock - (cost - fetch)], ['Goods in transit', transit], ['Debtors', v.debtors], ['Bank', v.bank]],
          ),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Depreciation: ${inr(machine)} × ${rate}% × 6/12 = ${inr(worn)}.`,
          `2. Goods in transit raise purchases and closing stock alike, so the profit does not change. Creditors and stock both rise by ${inr(transit)}.`,
          `3. Profit before the commission: ${inr(draft)} + ${inr(machine)} + ${inr(rent)} − ${inr(worn)} − ${inr(cost - fetch)} − ${inr(wages)} = ${inr(before)}.`,
          `4. Commission: ${inr(before)} × ${pct} ÷ ${100 + pct} = ${inr(fee)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'The machine credited back, and shown as an asset'),
      step(0.5, `Depreciation of ${inr(worn)} for six months`),
      step(1, 'Private rent added to the profit, and charged to capital'),
      step(1, 'Goods in transit in stock and creditors, without a change of profit'),
      step(0.5, 'Stock written down to what it can fetch'),
      step(0.5, 'Wages outstanding charged, and shown as a liability'),
      step(1, `Commission of ${inr(fee)}, worked on the after basis`),
      step(0.5, `Correct net profit of ${inr(profit)}`),
      step(1, `Both sides of the balance sheet agreeing at ${inr(total)}`),
    ],
    watch: [
      'Private rent changes two places: the profit rises, and drawings lower the capital.',
      'Work the commission last, when every other correction has been made.',
      'Goods in transit are both a purchase and a stock. Entering only one of the two changes the profit.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const n = (x: string | undefined) => Number((x ?? '').replace(/[—,]/g, ''));
  const side = (i: number) => rows.slice(0, -1).reduce((a, r) => a + n(r[i]), 0);
  if (side(1) !== side(3)) return false;
  const draft = Number((/net profit of ₹ ([\d,]+)/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const [machine = NaN, rent = NaN, transit = NaN, cost = NaN, fetch = NaN, wages = NaN] = noteFigures(s);
  const [rate = NaN, pct = NaN] = notePercents(s);
  const worn = ((machine * rate) / 100) * 0.5;
  const before = draft + machine - worn + rent + fetch - cost - wages;
  const profit = (before * 100) / (100 + pct);
  const total = side(3) + machine - worn + transit + fetch - cost;
  return total === side(1) + profit - draft - rent + transit + wages + (before - profit) && agrees(s, { worn, before, fee: before - profit, profit, total });
}

export const draftUnit = unitsFor('A38')(3, 'A draft put right, with the manager’s commission', 'A Profit and Loss Adjustment Account and a corrected balance sheet', { build, verify });
