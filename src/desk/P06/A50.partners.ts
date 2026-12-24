/** A50.d2: the profit of an LLP, its use, the current accounts of the partners and the partners' funds. */
import { ratioText } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATIOS3, after, agrees, at, clean, grab, grid, inr, listed, money, only, part, partnersAccount, partnersTable, people, pickFirm, plus, r2, ratioIn, row, step, sum, unitsFor } from './A46.kit';

const [TAX, KEPT] = [30, 20];

function build(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const so = sum(ratio);
  const names = people(rng, 3) as [string, string, string];
  const [a, b, c] = names;
  const llp = `${pickFirm(rng)} LLP`;
  const given = [rng.step(2_00_000, 5_00_000, 50_000), rng.step(2_00_000, 5_00_000, 50_000), rng.step(1_00_000, 3_00_000, 50_000)];
  const rate = rng.pick([6, 8, 10]);
  const interest = given.map((x) => (x * rate) / 100);
  const months = [rng.step(6000, 12_000, 1000), rng.step(4000, 10_000, 1000), 0];
  const pay = months.map((x) => 12 * x);
  const pbt = so * 1000 * Math.round(rng.step(1_50_000, 3_50_000, 10_000) / so / 1000);
  const before = pbt + sum(interest) + sum(pay);
  const tax = (pbt * TAX) / 100;
  const pat = pbt - tax;
  const kept = (pat * KEPT) / 100;
  const share = [0, 1, 2].map((i) => part(pat - kept, ratio, i));
  const debit = rng.step(3000, 9000, 1000);
  const open = [rng.step(10_000, 40_000, 2000), rng.step(8000, 30_000, 2000), -debit];
  const drawn = [rng.step(60_000, 1_20_000, 5000), rng.step(40_000, 90_000, 5000), rng.step(10_000, 30_000, 5000)];
  const close = plus(plus(plus(plus(open, interest), pay), share), drawn, -1);
  const reserve = rng.step(20_000, 80_000, 5000);
  const funds = sum(given) + sum(close) + reserve + kept;
  if (!clean(...share, ...interest, tax, kept, ...close) || Math.min(...close) < 3000 || new Set(given).size < 2) return null;

  return {
    prompt: {
      text: `${listed(names)} are the partners of ${llp} and share profits ${ratioText(ratio)}. For the year ended 31 March 2026 the LLP has a profit of ${inr(before)} before interest on contributions, remuneration of partners and tax. The agreement provides:\n- interest of ${rate}% a year on contributions\n- a remuneration of ${inr(at(months, 0))} a month to ${a} and of ${inr(at(months, 1))} a month to ${b}\n- ${KEPT}% of the profit after tax goes to the general reserve, and the partners share the rest.\n\nThe general reserve was ${inr(reserve)} on 1 April 2025. The balances and drawings of the partners are given below.\n\nPrepare (a) a statement of the profit after tax and its use, (b) the partners’ current accounts and (c) the partners’ funds on 31 March 2026.`,
      tables: [partnersTable(names, [['Contribution, fixed', ...given], ['Current account on 1 April 2025', at(open, 0), at(open, 1), `${debit.toLocaleString('en-IN')} (debit)`], ['Drawings of the year', ...drawn]], 'Partners (₹)')],
    },
    conventions: [`Tax is ${TAX}% of the profit after interest and remuneration.`, 'No interest is counted on current accounts or drawings.'],
    checkpoints: [
      money('pbt', 'Profit before tax', pbt, 'Interest is counted on the contributions, and remuneration for twelve months.'),
      money('pat', 'Profit after tax', pat, 'Deduct the tax from the profit before tax.', (o) => ((o.pbt ?? 0) * (100 - TAX)) / 100),
      money('first', `Current account of ${a} at the end`, at(close, 0), 'Opening balance, interest, remuneration and share, less drawings.', (o) => at(open, 0) + at(interest, 0) + at(pay, 0) - at(drawn, 0) + part(((o.pat ?? 0) * (100 - KEPT)) / 100, ratio, 0)),
      money('third', `Current account of ${c} at the end`, at(close, 2), 'This account starts with a debit balance.', (o) => at(open, 2) + at(interest, 2) - at(drawn, 2) + part(((o.pat ?? 0) * (100 - KEPT)) / 100, ratio, 2)),
      money('funds', 'Partners’ funds', funds, 'Contributions, all three current accounts and the reserve.'),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [{
          caption: 'Statement of the profit and its use, year ended 31 March 2026',
          head: ['Particulars', '₹', '₹'],
          rows: [
            ['Profit before interest, remuneration and tax', '', n(before)], ...names.map((x, i) => [`Interest on contribution: ${x}`, n(at(interest, i)), '']), ['Less interest on contributions', '', n(sum(interest))], ['Profit before remuneration and tax', '', n(before - sum(interest))],
            [`Remuneration: ${a}`, n(at(pay, 0)), ''], [`Remuneration: ${b}`, n(at(pay, 1)), ''], ['Less remuneration of partners', '', n(sum(pay))], ['Profit before tax', '', n(pbt)], [`Less tax at ${TAX}%`, '', n(tax)], ['**Profit after tax**', '', `**${n(pat)}**`],
            [`General reserve, ${KEPT}%`, n(kept), ''], ...names.map((x, i) => [`Share of ${x}`, n(at(share, i)), '']),
          ],
        }],
      },
      {
        text: '**(b)**',
        tables: [partnersAccount('Partners’ Current Accounts (₹)', names, [row('To Balance b/d', only(2, debit)), row('To Drawings', drawn)], [
          row('By Balance b/d', [at(open, 0), at(open, 1), 0]), row('By Interest on contribution', interest), row('By Remuneration', pay), row('By Share of profit', share),
        ])],
      },
      { text: '**(c)**', tables: [grid('Partners’ funds on 31 March 2026 (₹)', [...names, 'Total'], [['Contributions', ...given, sum(given)], ['Current accounts', ...close, sum(close)], ['General reserve', '—', '—', '—', reserve + kept], ['**Partners’ funds**', '—', '—', '—', `**${n(funds)}**`]])] },
      {
        text: [
          '**Working notes**',
          `1. Profit before tax: ${inr(before)} − ${inr(sum(interest))} − ${inr(sum(pay))} = ${inr(pbt)}. Tax: ${inr(tax)}.`,
          `2. To the reserve: ${inr(pat)} × ${KEPT}% = ${inr(kept)}. For the partners: ${inr(pat - kept)}, shared ${ratioText(ratio)}.`,
          `3. General reserve: ${inr(reserve)} + ${inr(kept)} = ${inr(reserve + kept)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Interest of ${inr(sum(interest))} on the contributions`),
      step(1, `Remuneration of ${inr(sum(pay))} for twelve months`),
      step(1, `Profit after tax of ${inr(pat)}`),
      step(1, `${inr(kept)} to the general reserve before the shares are found`),
      step(1, `The rest divided ${ratioText(ratio)} and credited to the current accounts`),
      step(1, `Debit balance of ${c} carried in on the debit side, and drawings debited`),
      step(1, `Partners’ funds of ${inr(funds)}, with contributions, current accounts and reserve apart`),
    ],
    watch: [
      'Without the agreement there would be no interest, no remuneration and equal shares.',
      'The contributions do not change. Only the current accounts move during the year.',
      'Interest and remuneration are deducted before the tax here, because the question says so.',
    ],
  };
}
const n = (x: number): string => inr(x).replace('₹ ', '');

function verify(s: DeskSheet): boolean {
  const cells = (l: string): number[] => {
    const xs = (s.prompt.tables?.[0]?.rows ?? []).find((x) => (x[0] ?? '').startsWith(l))?.slice(1) ?? [];
    return xs.map((x) => Number(x.replace(/[^\d]/g, '')) * (x.includes('debit') ? -1 : 1));
  };
  const o = ratioIn(s);
  const [given, open, drawn] = [cells('Contribution'), cells('Current'), cells('Drawings')];
  const rate = grab(s, /interest of (\d+)% a year/) / 100;
  const pay = [12 * after(s, 'a remuneration of'), 12 * after(s, 'a month to \\w+ and of'), 0];
  const pbt = after(s, 'has a profit of') - rate * sum(given) - sum(pay);
  const pat = pbt * (1 - grab(s, /Tax is (\d+)%/) / 100);
  const close = given.map((g, i) => at(open, i) + g * rate + at(pay, i) + part(pat * 0.8, o, i) - at(drawn, i));
  // What came in and stayed: opening funds, all that was credited or kept, less drawings.
  const funds = sum(given) + sum(open) + after(s, 'general reserve was') + rate * sum(given) + sum(pay) + pat - sum(drawn);
  return agrees(s, r2({ pbt, pat, first: at(close, 0), third: at(close, 2), funds }));
}

export const partnersUnit = unitsFor('A50')(2, 'Profit and partners’ funds of an LLP', 'Interest, remuneration, tax and reserve, then current accounts and partners’ funds', { build, verify });
