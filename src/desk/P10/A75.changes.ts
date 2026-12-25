/** A75.d3: a Statement of Changes in Equity in two parts, with an old error, an issue of shares and shares sold out of the reserve. */
import type { Rng } from '@/generators/rng';
import { nos } from '@/generators/A/company.shared';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const shares = rng.step(3_00_000, 6_00_000, 50_000);
  const fresh = rng.step(50_000, 1_50_000, 10_000);
  const premium = rng.pick([12, 15, 18, 20]);
  const [sp0, gr0, re0] = [rng.step(6_00_000, 12_00_000, 50_000), rng.step(8_00_000, 15_00_000, 50_000), rng.step(15_00_000, 28_00_000, 50_000)];
  const cost = rng.step(5_00_000, 9_00_000, 50_000);
  const fair = cost + rng.step(80_000, 2_40_000, 20_000);
  const price = fair + rng.step(30_000, 1_20_000, 10_000);
  const kept0 = rng.step(1_00_000, 3_00_000, 20_000);
  const kept = rng.step(40_000, 1_40_000, 20_000);
  const error = rng.step(80_000, 2_40_000, 8000);
  const profit = rng.step(12_00_000, 24_00_000, 50_000);
  const gratuity = rng.step(40_000, 1_40_000, 10_000);
  const dividend = rng.step(3_00_000, 7_00_000, 50_000);
  const transfer = rng.step(1_00_000, 3_00_000, 50_000);
  const net = error * 0.75;
  const ins0 = fair - cost + kept0;
  const gain = price - fair + kept;
  const moved = price - cost;
  const restated = re0 - net;
  const re = restated + profit - gratuity - dividend - transfer + moved;
  const ins = ins0 + gain - moved;
  const [sp, gr] = [sp0 + fresh * premium, gr0 + transfer];
  const other = sp + gr + re + ins;
  const capital = (shares + fresh) * 10;
  if (!clean(net, restated, re, ins)) return null;
  const who = pickCompany(rng);
  const row = (label: string, xs: readonly number[]) => [label, ...xs, xs.reduce((a, b) => a + b, 0)] as [string, ...number[]];
  return {
    prompt: {
      text: `${who} follows Ind AS. On 1 April 2026 it had ${nos(shares)} equity shares of ₹ 10 each, fully paid, and the reserves listed below. Prepare the Statement of Changes in Equity for the year ended 31 March 2027, in both parts, from these facts:\n\n- An error came to light: wages of an earlier year of ${inr(error)} had been left out. The sum is material. Take the tax saved on it at 25%.\n- The profit after tax for 2026-27, worked out correctly, is ${inr(profit)}.\n- Other comprehensive income after tax: a loss of ${inr(gratuity)} on remeasuring the gratuity obligation, and a gain of ${inr(gain)} on shares.\n- During the year the company sold some of these shares for ${inr(price)}. They had cost ${inr(cost)}, and the whole gain on them has passed through other comprehensive income. It is now moved to retained earnings.\n- ${nos(fresh)} equity shares were issued at ₹ ${10 + premium}, fully paid.\n- A dividend of ${inr(dividend)} was paid, and ${inr(transfer)} was moved to General Reserve.`,
      tables: [given([['Securities Premium', sp0], ['General Reserve', gr0], ['Retained earnings, before the error was corrected', re0], ['Equity instruments through other comprehensive income', ins0]], ['Other equity on 1 April 2026', '₹'])],
    },
    conventions: ['Include the remeasurement of the gratuity obligation in retained earnings. Ignore tax on the shares sold. The columns for the year before are not needed.'],
    checkpoints: [
      money('restated', 'Retained earnings on 1 April 2026, restated', restated, 'Take the error after its tax effect.'),
      money('retained', 'Retained earnings on 31 March 2027', re, 'Profit and the gain moved in are added. The remeasurement, the dividend and the transfer are deducted.', (o) => (o.restated ?? 0) + profit - gratuity - dividend - transfer + moved),
      money('instruments', 'Equity instruments through other comprehensive income', ins, 'Add the gain of the year, and take out the whole gain on the shares sold, from cost to sale price.'),
      money('other', 'Total of other equity', other, 'All four columns.', (o) => sp + gr + (o.retained ?? 0) + (o.instruments ?? 0)),
      money('equity', 'Total equity', capital + other, 'Part A and part B together.', (o) => capital + (o.other ?? 0)),
    ],
    answer: [
      {
        text: `**Workings**\n- Error after tax: ${inr(error)} − 25% = ${inr(net)}.\n- Premium on the issue: ${nos(fresh)} × ₹ ${premium} = ${inr(fresh * premium)}.\n- Gain on the shares sold: ${inr(price)} − ${inr(cost)} = ${inr(moved)}.`,
      },
      {
        text: '**A. Equity share capital**',
        tables: [statement('Equity share capital', [['Balance on 1 April 2026', shares * 10], ['Changes due to errors of earlier periods', 0], ['Restated balance on 1 April 2026', shares * 10], [`Shares issued: ${nos(fresh)} of ₹ 10 each`, fresh * 10], ['**Balance on 31 March 2027**', capital]])],
      },
      {
        text: '**B. Other equity**',
        tables: [
          statement('Other equity (₹)', [
            row('Balance on 1 April 2026', [sp0, gr0, re0, ins0]),
            row('Error of an earlier period, after tax', [0, 0, -net, 0]),
            row('Restated balance on 1 April 2026', [sp0, gr0, restated, ins0]),
            row('Profit for the year', [0, 0, profit, 0]),
            row('Other comprehensive income, after tax', [0, 0, -gratuity, gain]),
            row('Premium on shares issued', [fresh * premium, 0, 0, 0]),
            row('Dividend', [0, 0, -dividend, 0]),
            row('Transfer to General Reserve', [0, transfer, -transfer, 0]),
            row('Gain on shares sold, moved to retained earnings', [0, 0, moved, -moved]),
            row('**Balance on 31 March 2027**', [sp, gr, re, ins]),
          ], ['Securities Premium', 'General Reserve', 'Retained earnings', 'Shares, through OCI', 'Total']),
        ],
      },
      { text: `Total equity on 31 March 2027: ${inr(capital)} + ${inr(other)} = ${inr(capital + other)}. OCI stands for other comprehensive income. Total comprehensive income of the year is ${num(profit)} − ${num(gratuity)} + ${num(gain)} = ${inr(profit - gratuity + gain)}.` },
    ],
    guide: [
      step(1, `Part A, from ${inr(shares * 10)} to ${inr(capital)}`),
      step(1, `Error after tax of ${inr(net)} deducted, with a restated balance of ${inr(restated)}`),
      step(0.5, `Premium of ${inr(fresh * premium)} in its own column`),
      step(1, 'Profit and each item of other comprehensive income in the right column'),
      step(1, 'Dividend deducted, and the transfer shown in both columns that it touches'),
      step(1, `Gain of ${inr(moved)} on the shares sold moved between two columns`),
      step(1, `Closing balances of ${inr(re)} for retained earnings and ${inr(ins)} for the shares`),
      step(0.5, `Total of other equity of ${inr(other)}, equal down and across`),
    ],
    watch: [
      'The error is not charged to the profit of 2026-27. Under Ind AS 8 it is corrected in the opening balance.',
      'The gain on the shares sold never enters profit or loss. It only changes its column.',
      'Transfers between columns leave the last column at nil. Use this as a check.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (l: string) => figure(s, l);
  const g = (re: RegExp) => grab(s, re);
  const moved = g(/shares for ₹ ([\d,]+)\./) - g(/had cost ₹ ([\d,]+)/);
  const restated = v('Retained earnings, before the error was corrected') - g(/earlier year of ₹ ([\d,]+)/) * 0.75;
  const retained = restated + g(/correctly, is ₹ ([\d,]+)/) - g(/loss of ₹ ([\d,]+) on remeasuring/) - g(/dividend of ₹ ([\d,]+)/) - g(/and ₹ ([\d,]+) was moved/) + moved;
  const instruments = v('Equity instruments through other comprehensive income') + g(/gain of ₹ ([\d,]+) on shares/) - moved;
  const fresh = g(/([\d,]+) equity shares were issued/);
  const other = v('Securities Premium') + fresh * (g(/issued at ₹ (\d+)/) - 10) + v('General Reserve') + g(/and ₹ ([\d,]+) was moved/) + retained + instruments;
  return agrees(s, { restated, retained, instruments, other, equity: other + 10 * (g(/had ([\d,]+) equity/) + fresh) });
}

export const changesUnit = unitsFor('A75')(3, 'Statement of Changes in Equity', 'Both parts of the statement, with an old error corrected', { build, verify });
