/** A61.d2: a machine bought with a dollar loan repaid by instalments, with the option for long-term items: Machinery Account for two years. */
import { rate } from '@/generators/A/A60.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, money, pickCompany } from './A60.kit';
import { account, agrees, clean, inr, num, step, unitsFor, type Entry } from './kit';

const usd = (n: number) => `US$ ${num(n)}`;

function build(rng: Rng): DeskSheet | null {
  const terms = rng.pick([4, 5]);
  const life = rng.pick([8, 10]);
  const part = rng.step(8000, 20_000, 1000);
  const x = terms * part;
  const r0 = rng.step(84, 90, 0.5);
  const r1 = r0 + rng.step(1, 3, 0.5);
  const up = rng.step(0.5, 3, 0.5) * (rng.next() < 0.6 ? 1 : -1);
  const r2 = r1 + up;
  const cost = x * r0;
  const d1 = x * (r1 - r0);
  const dep1 = (cost + d1) / life;
  const left1 = cost + d1 - dep1;
  const d2 = (x - part) * up;
  const dep2 = (left1 + d2) / (life - 1);
  const left2 = left1 + d2 - dep2;
  if (!clean(cost, d1, dep1, left1, Math.abs(d2), dep2, left2) || dep1 === dep2 || Math.abs(d2) === d1) return null;
  const who = pickCompany(rng);
  const gain = d2 < 0;
  const word = gain ? 'gain' : 'loss';
  const debit: Entry[] = [['1 April 2026: To Balance b/d', left1], ...(gain ? [] : [['31 March 2027: To Foreign Currency Loan A/c, exchange loss', d2] as Entry])];
  const credit: Entry[] = [...(gain ? [['31 March 2027: By Foreign Currency Loan A/c, exchange gain', -d2] as Entry] : []), ['31 March 2027: By Depreciation A/c', dep2], ['31 March 2027: By Balance c/d', left2]];
  return {
    prompt: {
      text: `On 1 April 2025 ${who} bought a machine for ${usd(x)}, paid for wholly with a dollar loan. The loan is repaid in ${terms} equal instalments, on 31 March of each year from 2026. The machine has a life of ${life} years. The rate for a dollar was ${rate(r0)} on 1 April 2025, ${rate(r1)} on 31 March 2026 and ${rate(r2)} on 31 March 2027. The company has taken the option of AS 11 for long-term foreign currency items. Prepare the Machinery Account for the years ended 31 March 2026 and 31 March 2027. State what would go to profit and loss as exchange difference in each year without the option.`,
    },
    conventions: ['Depreciation is by the straight-line method, with no residual value. The exchange difference of a year is adjusted before depreciation for that year is worked. Interest is left out.'],
    checkpoints: [
      money('d1', 'Exchange loss of 2025-26', d1, 'The whole loan was owed until the last day of the year.'),
      money('dep1', 'Depreciation for 2025-26', dep1, 'On the cost as adjusted by the loss of the year.', (o) => (cost + (o.d1 ?? 0)) / life),
      money('d2', `Exchange ${word} of 2026-27`, Math.abs(d2), 'One instalment had been paid. Only the rest was owed during this year.'),
      money('dep2', 'Depreciation for 2026-27', dep2, 'The adjusted balance over the years of life that are left.', (o) => (cost + (o.d1 ?? 0) - (o.dep1 ?? 0) + Math.sign(d2) * (o.d2 ?? 0)) / (life - 1)),
      money('left', 'Machinery Account: balance on 31 March 2027', left2, `Opening balance, ${gain ? 'less the gain' : 'with the loss'} and less depreciation.`, (o) => cost + (o.d1 ?? 0) - (o.dep1 ?? 0) + Math.sign(d2) * (o.d2 ?? 0) - (o.dep2 ?? 0)),
    ],
    answer: [
      {
        text: '**1. Machinery Account**',
        tables: [
          account('Machinery Account for the year ended 31 March 2026', ['₹'],
            [['1 April 2025: To Foreign Currency Loan A/c', cost], ['31 March 2026: To Foreign Currency Loan A/c, exchange loss', d1]],
            [['31 March 2026: By Depreciation A/c', dep1], ['31 March 2026: By Balance c/d', left1]]),
          account('Machinery Account for the year ended 31 March 2027', ['₹'], debit, credit),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Cost: ${usd(x)} × ${rate(r0)} = ${inr(cost)}.`,
          `2. Loss of 2025-26: ${usd(x)} × ${rate(r1 - r0)} = ${inr(d1)}. Depreciation: (${inr(cost)} + ${inr(d1)}) ÷ ${life} = ${inr(dep1)}.`,
          `3. Loan during 2026-27: ${usd(x)} − ${usd(part)} = ${usd(x - part)}. Exchange ${word}: ${usd(x - part)} × ${rate(Math.abs(up))} = ${inr(Math.abs(d2))}.`,
          `4. Depreciation for 2026-27: (${inr(left1)} ${gain ? '−' : '+'} ${inr(Math.abs(d2))}) ÷ ${life - 1} = ${inr(dep2)}.`,
        ].join('\n'),
      },
      { text: `**2. Without the option**\nThe loss of ${inr(d1)} would be charged to profit and loss in 2025-26, and the ${word} of ${inr(Math.abs(d2))} would be ${gain ? 'credited' : 'charged'} there in 2026-27. The machine would stay at its cost of ${inr(cost)}, less depreciation.` },
    ],
    guide: [
      step(1, `The machine recorded at ${inr(cost)}`),
      step(1, `Loss of ${inr(d1)} on the whole loan added to the machine`),
      step(1, `Depreciation of ${inr(dep1)} on the adjusted cost`),
      step(1, `The ${word} of 2026-27 worked on ${usd(x - part)}, the loan still owed`),
      step(1, `Depreciation of ${inr(dep2)} over ${life - 1} years`),
      step(1, 'Both accounts balanced, with the balance brought down'),
      step(1, 'The effect on profit and loss without the option'),
    ],
    watch: [
      'The instalment paid on 31 March 2026 is outside the exchange difference of 2026-27.',
      'The difference is spread over the life of the machine, and not over the term of the loan.',
      `In the second year divide by the ${life - 1} years that are left. The new difference falls on this year and those after it.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [r0 = NaN, r1 = NaN, r2 = NaN] = inText(s);
  const x = grab(s, /machine for US\$ ([\d,]+)/);
  const life = grab(s, /life of (\d+) years/);
  const owed = x - x / grab(s, /repaid in (\d) equal/);
  const dep1 = (x * r1) / life;
  const dep2 = (x * r1 - dep1 + owed * (r2 - r1)) / (life - 1);
  return agrees(s, { d1: x * (r1 - r0), dep1, d2: Math.abs(owed * (r2 - r1)), dep2, left: x * r1 - dep1 + owed * (r2 - r1) - dep2 });
}

export const loanUnit = unitsFor('A61')(2, 'A machine bought with a dollar loan', 'The Machinery Account for two years, with the option for long-term items', { build, verify });
