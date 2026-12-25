/** A75.d2: from profit before tax to total comprehensive income, with a discontinued operation and earnings per share. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { nos } from '@/generators/A/company.shared';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, step, unitsFor } from './kit';

const each = (profit: number, shares: number) => toDecimals(profit / shares, 2);

function build(rng: Rng): DeskSheet | null {
  const income = rng.step(3_00_00_000, 6_00_00_000, 10_00_000);
  const before = rng.step(60_00_000, 1_10_00_000, 2_00_000);
  const expenses = income - before;
  const closing = rng.step(6_00_000, 14_00_000, 2_00_000);
  const loss = rng.step(4_00_000, 12_00_000, 80_000);
  const gratuity = rng.step(1_20_000, 3_60_000, 40_000);
  const land = rng.step(6_00_000, 14_00_000, 80_000);
  const held = rng.step(1_60_000, 5_60_000, 80_000);
  const bonds = rng.step(1_20_000, 4_00_000, 40_000);
  const abroad = rng.step(80_000, 2_80_000, 40_000);
  const dividend = rng.step(8_00_000, 16_00_000, 1_00_000);
  const shares = rng.pick([2_50_000, 5_00_000, 10_00_000]);
  const pbt = before - closing;
  const continuing = pbt * 0.75;
  const stopped = loss * 0.75;
  const profit = continuing - stopped;
  const never = land + held - gratuity;
  const later = bonds - abroad;
  const total = profit + (never + later) * 0.75;
  if (!clean(continuing, profit, never / 4, later / 4, total)) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} follows Ind AS. From these figures for 2026-27 prepare its Statement of Profit and Loss in the form of Division II, from total income down to earnings per share. Expenses may be shown in one line.`,
      tables: [
        given([
          ['Revenue from operations and other income', income], ['All expenses of continuing operations, without the next item', expenses], ['Cost of closing one of several factories, exceptional in size', closing],
          ['Loss before tax of the paints division, which was sold during the year', loss], ['Loss on remeasuring the gratuity obligation', gratuity], ['Rise on revaluing land', land],
          ['Gain on shares, measured at fair value through other comprehensive income', held], ['Gain on bonds, measured at fair value through other comprehensive income', bonds],
          ['Loss on translating the accounts of a foreign operation', abroad], ['Equity dividend paid', dividend],
        ]),
      ],
    },
    conventions: [
      'Tax is 25% on every item, and a loss reduces tax at the same rate. All figures in the list are before tax.',
      `There were ${nos(shares)} equity shares throughout the year. Diluted earnings per share are the same as basic. The paints division is a discontinued operation.`,
    ],
    checkpoints: [
      money('continuing', 'Profit from continuing operations', continuing, 'The exceptional item belongs here. Take tax on what is left.'),
      money('profit', 'Profit for the period', profit, 'Bring in the loss of the division after its tax effect.', (o) => (o.continuing ?? 0) - stopped),
      money('never', 'Items never reclassified, before tax', never, 'Land, chosen shares and the gratuity obligation.'),
      money('later', 'Items to be reclassified, before tax', later, 'Bonds and the foreign operation.'),
      money('total', 'Total comprehensive income', total, 'Profit for the period, and both groups after tax. The dividend is no part of it.', (o) => (o.profit ?? 0) + 0.75 * ((o.never ?? 0) + (o.later ?? 0))),
    ],
    answer: [
      {
        text: '**The statement**',
        tables: [
          statement(`Statement of Profit and Loss of ${who} for the year ended 31 March 2027`, [
            ['**III. Total income**', income],
            ['IV. Total expenses', expenses],
            ['**V. Profit before exceptional items and tax**', before],
            ['VI. Exceptional items: cost of closing a factory', closing],
            ['**VII. Profit before tax**', pbt],
            ['VIII. Tax expense', pbt / 4],
            ['**IX. Profit from continuing operations**', continuing],
            ['X. Loss from discontinued operations', -loss],
            ['XI. Tax on discontinued operations: a saving', loss / 4],
            ['**XII. Loss from discontinued operations, after tax**', -stopped],
            ['**XIII. Profit for the period (IX + XII)**', profit],
            ['XIV. Other comprehensive income', null],
            ['A. (i) Not to be reclassified: revaluation of land', land],
            ['Gain on shares', held],
            ['Remeasurement of the gratuity obligation', -gratuity],
            ['Items not to be reclassified, before tax', never],
            ['A. (ii) Tax on these items', -never / 4],
            ['B. (i) To be reclassified: gain on bonds', bonds],
            ['Translation of a foreign operation', -abroad],
            ['Items to be reclassified, before tax', later],
            ['B. (ii) Tax on these items', -later / 4],
            ['Other comprehensive income, after tax', (never + later) * 0.75],
            ['**XV. Total comprehensive income (XIII + XIV)**', total],
          ]),
          statement('Earnings per equity share, basic and diluted', [
            ['XVI. Continuing operations', `${inr(continuing)} ÷ ${nos(shares)}`, each(continuing, shares)],
            ['XVII. Discontinued operations: a loss', `${inr(stopped)} ÷ ${nos(shares)}`, `(${each(stopped, shares)})`],
            ['XVIII. Both together', `${inr(profit)} ÷ ${nos(shares)}`, each(profit, shares)],
          ], ['Working', '₹']),
        ],
      },
      { text: `The dividend of ${inr(dividend)} is a distribution to the owners. It is shown in the Statement of Changes in Equity, and not here.` },
    ],
    guide: [
      step(1, `Exceptional item of ${inr(closing)} on its own line, giving a profit before tax of ${inr(pbt)}`),
      step(1, `Tax at 25%, and ${inr(continuing)} from continuing operations`),
      step(1, `Loss of the division shown separately, after tax at ${inr(stopped)}`),
      step(0.5, `Profit for the period of ${inr(profit)}`),
      step(1, 'Land, shares and the gratuity obligation in the group that is never reclassified, with tax on a line of its own'),
      step(1, 'Bonds and the foreign operation in the group to be reclassified, with tax on a line of its own'),
      step(0.5, `Total comprehensive income of ${inr(total)}`),
      step(0.5, 'Earnings per share for continuing, discontinued and both operations, on profit'),
      step(0.5, 'The dividend kept out of the statement'),
    ],
    watch: [
      'Shares and bonds stand in different groups, though both are measured at fair value through other comprehensive income.',
      'There is no line for extraordinary items. The cost of closing the factory is an exceptional item.',
      'Earnings per share are based on profit. Do not use total comprehensive income.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const v = (start: string) => figure(s, rows.find((r) => r[0]?.startsWith(start))?.[0] ?? '');
  const continuing = 0.75 * (v('Revenue') - v('All expenses') - v('Cost of closing'));
  const profit = continuing - 0.75 * v('Loss before tax');
  const never = v('Rise on') + v('Gain on shares') - v('Loss on remeasuring');
  const later = v('Gain on bonds') - v('Loss on translating');
  return grab(s, /were ([\d,]+) equity/) > 0 && agrees(s, { continuing, profit, never, later, total: profit + never + later - (never + later) / 4 });
}

export const incomeUnit = unitsFor('A75')(2, 'From profit to total comprehensive income', 'The Statement of Profit and Loss under Division II', { build, verify });
