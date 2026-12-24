/** F12.d2: Beneish's score from two years of accounts: four figures to work out, four given, and what the warning means. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { BENEISH as W, beneishScore, beneishWarns } from '@/engine/finance/statements';
import { agrees, figure, given, inr, num, percentCheck, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './F10.kit';

const near = (x: number) => Math.abs(x - Math.round(x)) < 1e-6;
const two = (x: number) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 2)}`;
const three = (x: number) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 3)}`;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const loud = rng.bool();
  const s0 = 100_000 * rng.int(20, 60);
  const sgi = loud ? rng.pick([120, 125, 130, 140, 150]) : rng.pick([105, 110, 115]);
  const dsri = loud ? rng.pick([120, 125, 130, 140, 150]) : rng.pick([95, 105, 110]);
  const margins = ([[40, 32], [30, 25], [36, 30], [33, 30], [42, 40], [21, 20], [30, 24], [44, 40]] as const).filter(([a, b]) => (loud ? a / b >= 1.1 : a / b < 1.1));
  const [m0, m1] = rng.pick(margins);
  const gmi = (100 * m0) / m1;
  const tata = loud ? rng.int(4, 11) : rng.int(1, 3);
  const d0 = (s0 * rng.pick([10, 12, 15])) / 100;
  const s1 = (s0 * sgi) / 100;
  const d1 = (d0 * dsri * sgi) / 10_000;
  const [c0, c1] = [(s0 * (100 - m0)) / 100, (s1 * (100 - m1)) / 100];
  const assets = 100_000 * Math.round((s1 * rng.pick([0.8, 0.9, 1])) / 100_000);
  const accruals = (assets * tata) / 100;
  const profit = accruals + 1000 * Math.round((s1 * rng.pick([0.03, 0.04, 0.05])) / 1000);
  const cash = profit - accruals;
  const other = { aqi: rng.pick([1, 1.05, 1.1]), depi: rng.pick([1, 1.04, 1.08]), sgai: rng.pick([0.95, 1, 1.05]), lvgi: rng.pick([1, 1.05, 1.1]) };
  if (![d0, s1, d1, c0, c1, accruals, gmi].every(near) || dsri === sgi) return null;
  const m = beneishScore({ dsri: dsri / 100, gmi: gmi / 100, sgi: sgi / 100, tata: tata / 100, ...other });
  const top = m + 4.84;
  const top100 = Math.round(top * 100);
  const warns = beneishWarns(m);
  if (warns !== loud || Math.abs(m + 1.78) < 0.08 || Math.abs(((top * 100) % 1) - 0.5) < 0.05 || m > 0) return null;
  const rows: [string, number, number, string][] = [
    ['Days’ sales in receivables', dsri / 100, W.dsri, '0.920'], ['Gross margin', gmi / 100, W.gmi, '0.528'], ['Asset quality', other.aqi, W.aqi, '0.404'], ['Sales growth', sgi / 100, W.sgi, '0.892'],
    ['Depreciation', other.depi, W.depi, '0.115'], ['Selling and office expenses', other.sgai, W.sgai, '−0.172'], ['Total accruals ÷ total assets', tata / 100, W.tata, '4.679'], ['Leverage', other.lvgi, W.lvgi, '−0.327'],
  ];

  return {
    prompt: {
      text: `An auditor wants to test the accounts of ${firm}, a manufacturer, by Beneish’s model. Four of the eight figures are ready: asset quality index ${toDecimals(other.aqi, 2)}, depreciation index ${toDecimals(other.depi, 2)}, index of selling and office expenses ${toDecimals(other.sgai, 2)}, and leverage index ${toDecimals(other.lvgi, 2)}.\n(a) Work out the four other figures.\n(b) Work out the M-score, and say on which side of the cut-off it lies.\n(c) What should the auditor do now, and what may **not** be concluded? Answer in three or four lines.`,
      tables: [given('From the accounts', ['Last year', 'This year'], [['Net sales', s0, s1], ['Cost of goods sold', c0, c1], ['Trade debtors at the year end', d0, d1], ['Profit from continuing business', '—', num(profit)], ['Net operating cash', '—', num(cash)], ['Total assets at the year end', '—', num(assets)]])],
    },
    conventions: [
      'M = −4.84 + 0.92 × receivables + 0.528 × gross margin + 0.404 × asset quality + 0.892 × sales growth + 0.115 × depreciation − 0.172 × selling and office expenses + 4.679 × accruals − 0.327 × leverage. The cut-off is −1.78.',
      'Total accruals are the profit from continuing business less net operating cash.',
    ],
    checkpoints: [
      percentCheck('dsri', 'Index of days’ sales in receivables, in percent (1.25 is 125%)', dsri, 'Relate debtors to sales in each year. Then divide this year by last year.'),
      percentCheck('gmi', 'Gross margin index, in percent', gmi, 'Here last year goes above the line.'),
      percentCheck('sgi', 'Sales growth index, in percent', sgi, 'Divide this year by last year.'),
      rupeeCheck('accruals', 'Total accruals', accruals, 'The part of the profit that has not come in as cash.'),
      percentCheck('tata', 'Total accruals, as a percentage of total assets', tata, 'Use the total assets in the table.', (o) => ((o.accruals ?? 0) * 100) / assets),
      plainCheck('top', 'Weighted figures added up, before −4.84, multiplied by 100 (enter 285 for 2.85)', top100, 'Two of the eight weights are below nil.', (o) => 100 * (beneishScore({ dsri: (o.dsri ?? 0) / 100, gmi: (o.gmi ?? 0) / 100, sgi: (o.sgi ?? 0) / 100, tata: (o.tata ?? 0) / 100, ...other }) + 4.84), 1),
    ],
    answer: [
      { text: `**(a) The four figures**\n1. Receivables: (${num(d1)} ÷ ${num(s1)}) ÷ (${num(d0)} ÷ ${num(s0)}) = ${toDecimals(dsri / 100, 2)}, or ${dsri}%.\n2. Gross margin: last year ${m0}% and this year ${m1}% of sales. ${m0} ÷ ${m1} = ${toDecimals(gmi / 100, 2)}, or ${Math.round(gmi)}%.\n3. Sales growth: ${num(s1)} ÷ ${num(s0)} = ${toDecimals(sgi / 100, 2)}, or ${sgi}%.\n4. Accruals: ${num(profit)} − ${num(cash)} = ${inr(accruals)}. Divided by ${num(assets)}, this is ${toDecimals(tata / 100, 2)}, or ${tata}%.` },
      { text: '**(b) The M-score**', tables: [{
        caption: 'M-score',
        head: ['Figure', 'Value', 'Weight', 'Product'],
        rows: [...rows.map(([l, x, w, shown]) => [l, toDecimals(x, 2), shown, three(x * w)]), ['**Weighted figures**', '', '', `**${two(top)}**`], ['Constant', '', '', '−4.84'], ['**M-score**', '', '', `**${two(m)}**`]],
      }] },
      { text: `The weighted figures come to ${two(top)} (${top100} when multiplied by 100), so M = −4.84 + ${two(top)} = **${two(m)}**. This is ${warns ? 'greater than −1.78, so the model **gives a warning**' : 'smaller than −1.78, so the model **gives no warning**'}.` },
      { text: warns
        ? '**(c) What to do**\nThe auditor should look closer at the figures that raised the score. Test the sales of the last weeks of the year and the goods returned after it. Check the age of the debts, and ask why profit is so far above cash.\nIt may **not** be concluded that the accounts are false. The model speaks of likelihood. Fast growth, longer credit and rising costs can have honest reasons.'
        : '**(c) What to do**\nThe auditor can go on with the usual tests. The model gives no reason for special ones. Figures that moved most since last year still deserve a question.\nIt may **not** be concluded that the accounts are right. The model misses some cases, and it knows nothing of false stock or of hidden debts. It lowers the suspicion, and it does not replace the audit.' },
    ],
    guide: [
      step(1, `Index of receivables of ${toDecimals(dsri / 100, 2)}`),
      step(1, `Gross margin index of ${toDecimals(gmi / 100, 2)}, with last year above the line`),
      step(0.5, `Sales growth index of ${toDecimals(sgi / 100, 2)}`),
      step(1, `Accruals of ${inr(accruals)}, or ${tata}% of total assets`),
      step(1, `M-score of ${two(m)}, with all signs right`),
      step(1, `Right side of the cut-off: ${warns ? 'a warning' : 'no warning'}`),
      step(1, 'Part (c): sensible next steps for the auditor'),
      step(0.5, 'Part (c): the score proves nothing by itself'),
    ],
    watch: [
      'The gross margin index has last year above the line. The two others that you work out have this year above it.',
      'A score of −1.50 is greater than −1.78, and it is the worse one.',
      'The accruals have the largest weight. Check them twice.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string, c = 2) => figure(s, l, c);
  const given4 = (re: RegExp) => Number(re.exec(s.prompt.text)?.[1]);
  const debt = (c: number) => f('Trade debtors at the year end', c) / f('Net sales', c);
  const margin = (c: number) => 1 - f('Cost of goods sold', c) / f('Net sales', c);
  const accruals = f('Profit from continuing business') - f('Net operating cash');
  const [dsri, gmi, sgi, tata] = [debt(2) / debt(1), margin(1) / margin(2), f('Net sales', 2) / f('Net sales', 1), accruals / f('Total assets at the year end')];
  const top = 0.92 * dsri + 0.528 * gmi + 0.404 * given4(/asset quality index ([\d.]+\d)/) + 0.892 * sgi + 0.115 * given4(/depreciation index ([\d.]+\d)/) - 0.172 * given4(/office expenses ([\d.]+\d)/) + 4.679 * tata - 0.327 * given4(/leverage index ([\d.]+\d)/);
  const p = (x: number) => Math.round(x * 1e8) / 1e6;
  return agrees(s, { dsri: p(dsri), gmi: p(gmi), sgi: p(sgi), accruals, tata: p(tata), top: Math.round(top * 100) });
}

export const beneishUnit = unitsFor('F12')(2, 'A test for managed profit', 'Four indices, the M-score and its cut-off, and what an auditor may and may not conclude', { build, verify });
