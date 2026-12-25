/** F29.d3: value with debt when there is tax, the costs of capital that go with it, and distress costs set against the saving. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, inr, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('F29');
const L = 100_000;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const tax = rng.pick([20, 25, 30, 40]);
  const [k, kd] = [rng.int(12, 16), rng.int(7, 9)];
  const plain = rng.step(100, 300, 20) * L;
  const profit = (plain * k) / (100 - tax);
  const unit = (plain / 100) * rng.pick([15, 20]);
  const debts = [unit, 2 * unit, 3 * unit] as const;
  const saved = debts.map((d) => (d * tax) / 100) as [number, number, number];
  // The middle level is best, or the first or last, by how fast distress costs grow.
  const best = rng.int(0, 2);
  const growth = [rng.pick([0.05, 0.1]), best >= 1 ? 0.4 : 1.4, best >= 2 ? 0.7 : 1.8];
  const costs = growth.reduce<number[]>((xs, g) => [...xs, (xs.at(-1) ?? 0) + Math.round((saved[0] * g) / 10_000) * 10_000], []) as [number, number, number];
  const net = debts.map((_, i) => plain + (saved[i] as number) - (costs[i] as number)) as [number, number, number];
  if (net.indexOf(Math.max(...net)) !== best || Math.max(...net) - ([...net].sort((x, y) => y - x)[1] as number) < 50_000) return null;

  const debt = debts[1];
  const value = plain + saved[1];
  const equity = value - debt;
  const interest = (debt * kd) / 100;
  const left = ((profit - interest) * (100 - tax)) / 100;
  if (!whole(profit, interest, left, ...saved, equity, (profit * tax) / 100, ((profit - interest) * tax) / 100)) return null;
  const [ke, k0] = [(100 * left) / equity, (profit * (100 - tax)) / value];
  const names = ['Level 1', 'Level 2', 'Level 3'];

  return {
    prompt: {
      text: `${firm} has no debt. It has a yearly profit before interest and tax of ${inr(profit)}, which is not expected to change, and its cost of equity is ${k}%. It pays income tax at ${tax}%. It can take permanent debt at ${kd}% and use the money to buy back shares. The table gives three levels of debt, with the present value of the costs of financial distress that an adviser expects at each.\n\n(a) What is the company worth without debt?\n(b) By Modigliani and Miller with tax, and without any distress costs, work out for Level 2 the value of the company, the value and the cost of its equity, and its overall cost of capital after tax.\n(c) Bring in the distress costs. Which of the three levels is best, and what is the company then worth?\n(d) In three or four sentences, say where the gain comes from and why it does not grow without end.`,
      tables: [{ head: ['Level', 'Debt', 'Present value of distress costs'], rows: names.map((n, i) => [n, inr(debts[i] as number), inr(costs[i] as number)]) }],
    },
    conventions: ['Allow for income tax on the company, and not for that of its investors.', 'All profit after tax is paid out.', 'Give rates to two decimal places where they are not whole.'],
    checkpoints: [
      rupeeCheck('plain', 'Value of the company without debt', plain, 'Shareholders get the profit after tax.'),
      rupeeCheck('value', 'Value of the company at Level 2, without distress costs', value, 'Add the present value of the tax that interest saves for ever.', (o) => (o.plain ?? 0) + saved[1]),
      rupeeCheck('equity', 'Value of the equity at Level 2, without distress costs', equity, 'Take off what belongs to the lenders.', (o) => (o.value ?? 0) - debt),
      rupeeCheck('left', 'Yearly profit for equity at Level 2, after interest and tax', left, 'Interest comes off before the tax is worked out.'),
      rupeeCheck('best', 'Value of the company at the best level, with distress costs', Math.max(...net), 'For each level, add the tax saved and take off the distress costs.', (o) => (o.plain ?? 0) + (saved[best] as number) - (costs[best] as number)),
    ],
    answer: [
      { text: `**(a) Without debt**\nProfit after tax: ${inr(profit)} × ${100 - tax}% = ${inr((profit * (100 - tax)) / 100)}. Value: ${inr((profit * (100 - tax)) / 100)} ÷ ${k}% = **${inr(plain)}**.` },
      {
        text: `**(b) Level 2, by Modigliani and Miller with tax**\nTax saved for ever: ${inr(debt)} × ${tax}% = ${inr(saved[1])}. Value: ${inr(plain)} + ${inr(saved[1])} = **${inr(value)}**.\nValue of equity: ${inr(value)} − ${inr(debt)} = **${inr(equity)}**.`,
        tables: [
          statement('Profit for equity at Level 2 (₹)', ['Amount'], [
            ['Profit before interest and tax', profit],
            [`Less: Interest at ${kd}%`, interest],
            [`Less: Income tax at ${tax}%`, ((profit - interest) * tax) / 100],
            ['**Profit for equity**', left],
          ]),
        ],
      },
      {
        text: `Cost of equity: ${inr(left)} ÷ ${inr(equity)} = **${pct(ke)}**. The formula gives the same: ${k}% + (${k}% − ${kd}%) × debt ÷ equity × ${100 - tax}%.\nOverall cost after tax: ${inr((profit * (100 - tax)) / 100)} ÷ ${inr(value)} = **${pct(k0)}**, against ${k}% without debt.`,
      },
      {
        text: '**(c) With distress costs**',
        tables: [
          statement('Value at three levels of debt (₹)', names, [
            ['Value without debt', plain, plain, plain],
            [`Add: Tax saved, ${tax}% of the debt`, ...saved],
            ['Less: Distress costs', ...costs],
            ['**Value of the company**', ...net],
          ]),
        ],
      },
      { text: `${names[best]} is best, with a debt of ${inr(debts[best] as number)}. The company is then worth **${inr(net[best] as number)}**.` },
      {
        text: `**(d) Where the gain comes from, and where it ends**\n- Interest is taken off before tax, and dividends are not. So with debt, less of the same profit goes to the tax office. That is the whole gain. Debt by itself adds nothing.\n- Modigliani and Miller with tax would call for as much debt as possible, because nothing in their model speaks against it.\n- With more debt, customers, suppliers and staff grow careful, assets may have to be sold in haste, and legal costs loom. These costs rise faster and faster.\n- The best level is where one more step of debt would cost as much as it saves. This is the trade-off theory. A company with steady profit and solid assets reaches this point later than others.`,
      },
    ],
    guide: [
      step(1, `Value without debt of ${inr(plain)}, on profit after tax`),
      step(1, `Tax saved of ${inr(saved[1])}, and value with debt of ${inr(value)}`),
      step(1, `Equity of ${inr(equity)} and yearly profit for it of ${inr(left)}`),
      step(1, `Cost of equity of ${pct(ke)} and overall cost of ${pct(k0)}`),
      step(1, `Value at each level with distress costs, and ${names[best]} chosen, at ${inr(net[best] as number)}`),
      step(1, 'Tax on interest named as the only source of the gain'),
      step(1, 'Costs of distress named as the limit, with the idea of a best level'),
    ],
    watch: [
      'Without debt, value the profit after tax and not the profit before it.',
      'Add tax rate × debt, and not the debt itself.',
      'Distress costs belong to part (c) only.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [e, k, t, i] = [g(/tax of ₹ ([\d,]+)/), g(/cost of equity is (\d+)%/) / 100, g(/income tax at (\d+)%/) / 100, g(/debt at (\d+)%/) / 100];
  const level = (n: number) => ({ d: printed(s, `Level ${n}`, 1)[0] ?? NaN, c: printed(s, `Level ${n}`, 2)[0] ?? NaN });
  const plain = (e / k) * (1 - t);
  const two = level(2);
  return agrees(s, {
    plain,
    value: plain + t * two.d,
    equity: plain - (1 - t) * two.d,
    left: (e - i * two.d) * (1 - t),
    best: Math.max(...[1, 2, 3].map((n) => plain + t * level(n).d - level(n).c)),
  });
}

export const taxedUnit = unitOf(3, 'How much debt, when interest saves tax?', 'Value and costs of capital by Modigliani and Miller with tax, and the best level once distress costs count', { build, verify });
