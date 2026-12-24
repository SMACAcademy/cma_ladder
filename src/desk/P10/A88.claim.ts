/** A88.d2: damages payable after three years: present value and unwinding under Ind AS 37, the full sum under AS 29, and the settlement. */
import { toDecimals } from '@/engine/math/round';
import { unwind } from '@/engine/accounting/provisions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, money, pickCompany, statement } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const rate = rng.pick([5, 8, 10, 12]);
  const pv = 125_000 * rng.int(4, 40);
  const years = unwind(pv, rate, 3);
  const due = Math.round(years[2]!.closing * 100) / 100;
  const [i1, i2, i3] = years.map((y) => Math.round(y.interest * 100) / 100) as [number, number, number];
  const more = rng.bool();
  const gap = 5000 * rng.int(6, 24);
  const paid = Math.round((due + (more ? gap : -gap)) / 1000) * 1000;
  const diff = Math.abs(paid - due);
  if (!clean(pv, due, i1, i2, i3, diff) || paid <= 0 || diff < 10_000 || diff > due / 5 || diff % 10 !== 0) return null;
  const f = toDecimals(1 + rate / 100, 2);
  const sign = more ? 1 : -1;
  return {
    prompt: {
      text: `In March 2024 a fire at a plant of ${who} damaged the shops around it. The company accepted that it has to pay. On 31 March 2024 its best estimate was a single payment of ${inr(due)} on 31 March 2027. The discount rate before tax for the risks of this debt is ${rate}%, and the effect of time is material. The estimate and the rate did not change until the last day. On 31 March 2027 the company settled the matter for ${inr(paid)}.\n\n(a) Show the provision and the finance cost for each year under Ind AS 37.\n(b) Give the journal entry for the settlement under Ind AS 37.\n(c) Compare the charges of the four years 2023-24 to 2026-27 with those under AS 29.`,
    },
    conventions: [`Find the present value by dividing three times by ${f}.`, 'Money is rounded to whole rupees where needed.'],
    checkpoints: [
      money('pv', 'Provision on 31 March 2024 under Ind AS 37', pv, 'Take the sum due back by three years.'),
      money('i2', 'Finance cost of 2025-26', i2, 'Interest runs on the opening provision of the year.', (o) => ((o.pv ?? 0) * (1 + rate / 100) * rate) / 100),
      money('p2', 'Provision on 31 March 2026', years[2]!.opening, 'Two years of interest have been added by then.', (o) => (o.pv ?? 0) * (1 + rate / 100) ** 2),
      money('i3', 'Finance cost of 2026-27', i3, 'One more year of interest.', (o) => ((o.p2 ?? 0) * rate) / 100),
      money('diff', more ? 'Further expense on settlement' : 'Income on settlement', diff, 'Compare what was paid with the provision on that day.'),
    ],
    answer: [
      {
        text: `**(a) Ind AS 37**\nProvision on 31 March 2024: ${num(due)} ÷ ${f} ÷ ${f} ÷ ${f} = **${inr(pv)}**. Each year it grows by ${rate}% of its opening amount.`,
        tables: [
          statement('Provision for damages', years.map((y, i): [string, number, number, number] => [['2024-25', '2025-26', '2026-27'][i]!, y.opening, y.interest, y.closing]), ['Opening ₹', 'Finance cost ₹', 'Closing ₹'], 'Year'),
        ],
      },
      {
        text: `**(b) Settlement on 31 March 2027**\nThe provision has reached ${inr(due)}. The company paid ${inr(diff)} ${more ? 'more' : 'less'}, and this goes to profit or loss.`,
        tables: [
          journal('Journal', [{
            on: '31 March 2027',
            dr: [['Provision for Damages', due], ['Damages (Profit and Loss)', more ? diff : 0]],
            cr: [['Bank', paid], ['Provision no longer needed (Profit and Loss)', more ? 0 : diff]],
            being: 'damages settled',
          }]),
        ],
      },
      {
        text: `**(c) Comparison**\nAS 29 does not discount a claim for damages. It charges the whole ${inr(due)} in 2023-24, and nothing more until the settlement.`,
        tables: [
          statement('Charges to profit or loss', [
            ['2023-24: provision made', pv, due],
            ['2024-25: finance cost', i1, 0],
            ['2025-26: finance cost', i2, 0],
            ['2026-27: finance cost', i3, 0],
            [`2026-27: ${more ? 'further expense' : 'income'} on settlement`, sign * diff, sign * diff],
            ['**Total: the sum paid**', paid, paid],
          ], ['Ind AS 37 ₹', 'AS 29 ₹']),
        ],
      },
      { text: 'Over the four years both charge the sum paid. The years in which they charge it differ, and under Ind AS 37 a part of it is a finance cost.' },
    ],
    guide: [
      step(1, `Present value on 31 March 2024: ${inr(pv)}`),
      step(1, 'Interest worked on the opening provision of each year'),
      step(1, `Provision back at ${inr(due)} on 31 March 2027`),
      step(1, `Entry: provision debited, ${inr(paid)} paid, and the difference of ${inr(diff)}`),
      step(1, more ? 'Difference shown as an expense' : 'Difference shown as income'),
      step(1, 'AS 29: the full sum in 2023-24, with no discounting'),
      step(1, 'Comparison by year, with the same total under both'),
    ],
    watch: [
      'Do not take the same interest each year. The provision grows, and the interest with it.',
      'The rise of the provision is a finance cost, and not a new estimate.',
      'AS 29 does discount decommissioning and similar liabilities in the cost of an asset. A claim for damages is not one of them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [due, paid, q] = [g(/payment of ₹ ([\d,]+)/), g(/matter for ₹ ([\d,]+)/), 1 + g(/debt is (\d+)%/) / 100];
  const near = (x: number) => Math.round(x * 1000) / 1000;
  // Backwards from the day of payment.
  return agrees(s, { pv: near(due / q ** 3), i2: near(due / q - due / q ** 2), p2: near(due / q), i3: near(due - due / q), diff: Math.abs(paid - due) });
}

export const claimUnit = unitsFor('A88')(2, 'Damages payable after three years', 'Provision by year, the settlement, and AS 29 compared', { build, verify });
