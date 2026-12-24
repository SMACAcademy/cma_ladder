/** A59.d1: a draft profit put right for a new stock formula, a new life of a machine, rent left out last year and a profit hoped for. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, journal, money, pickCompany, statement } from './A60.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const draft = rng.step(18_00_000, 60_00_000, 50_000);
  const fifo = rng.step(4_00_000, 12_00_000, 20_000);
  const average = fifo - rng.step(20_000, 90_000, 5000);
  const life = rng.pick([8, 10, 12]);
  const used = rng.pick([3, 4, 5]);
  const left = rng.int(2, life - used - 1);
  const cost = life * rng.step(40_000, 1_60_000, 10_000);
  const rent = rng.step(15_000, 80_000, 5000);
  const hope = rng.step(60_000, 3_00_000, 20_000);
  const old = cost / life;
  const book = cost - used * old;
  const now = book / left;
  const fall = fifo - average;
  const before = draft - fall - (now - old) - hope;
  const profit = before - rent;
  if (!clean(now, before, profit) || !Number.isInteger(now / 100) || now > 3 * old || new Set([fall, now - old, rent, hope]).size < 4) return null;
  const who = pickCompany(rng);
  const bought = `1 April ${2026 - used}`;
  return {
    prompt: {
      text: `${who} follows the Accounting Standards (AS). Its draft accounts show a profit of ${inr(draft)} for the year ended 31 March 2027. These matters have now been found. (a) The cost of goods has always been found by FIFO, and the draft uses it. The directors have decided on the weighted average from this year, as it gives a more appropriate presentation. The closing stock is ${inr(fifo)} by FIFO and ${inr(average)} by the weighted average. (b) A machine was bought on ${bought} for ${inr(cost)}. It has been written off evenly over ${life} years, and the draft charges a further year on that basis. On 1 April 2026 its remaining life was put at ${left} years. (c) Rent of ${inr(rent)} for March 2026 was left out of the books by an oversight. It is still unpaid. (d) The draft includes a profit of ${inr(hope)} on an order that the company hopes to sign in May 2027. State how each matter is treated under AS 1 and AS 5. Then pass the entries to correct the draft, prepare a statement of the corrected profit, and write the notes that are needed.`,
    },
    conventions: ['The machine has no residual value. The effect of the new formula on the opening stock is not known. All amounts are material. Tax is left out.'],
    checkpoints: [
      money('now', 'Depreciation of the machine for 2026-27', now, 'The book value on 1 April 2026, spread over the years that are left.'),
      money('extra', 'Extra depreciation to be charged', now - old, 'Compare it with the charge already in the draft.', (o) => (o.now ?? 0) - old),
      money('before', 'Profit before the prior period item', before, 'Take off the fall in stock, the extra depreciation and the profit hoped for.', (o) => draft - fall - (o.extra ?? 0) - hope),
      money('profit', 'Profit for the year', profit, 'The rent of last year comes off as a separate line.', (o) => (o.before ?? 0) - rent),
    ],
    answer: [
      {
        text: [
          '**1. Treatment**',
          '- **(a) Change of accounting policy.** It is allowed, as it gives a more appropriate presentation. The new formula is used for this year. The change and the amount of its effect are disclosed.',
          '- **(b) Change of accounting estimate.** The life was judged afresh. The book value is spread over the years that are left. Earlier years are not touched.',
          '- **(c) Prior period item.** Last year’s accounts left it out by an oversight. It is shown separately in this year’s statement, and the old accounts are not reopened.',
          '- **(d) Prudence.** A profit is not anticipated. It is taken out of the draft.',
        ].join('\n'),
      },
      {
        text: '**2. Entries on 31 March 2027**',
        tables: [
          journal('Journal', [
            { on: '31 March 2027', dr: [['Profit and Loss', fall]], cr: [['Closing Stock', fall]], being: 'closing stock brought to weighted average cost' },
            { on: '31 March 2027', dr: [['Depreciation', now - old]], cr: [['Machinery', now - old]], being: 'extra depreciation for the shorter life' },
            { on: '31 March 2027', dr: [['Prior Period Rent', rent]], cr: [['Outstanding Rent', rent]], being: 'rent for March 2026 now recorded' },
            { on: '31 March 2027', dr: [['Profit on Expected Order', hope]], cr: [['Expected Order', hope]], being: 'profit not yet earned taken out' },
          ]),
        ],
      },
      {
        text: '**3. Corrected profit**',
        tables: [
          statement('Year ended 31 March 2027', [
            ['Profit in the draft', draft],
            ['Less: Lower closing stock', -fall],
            ['Less: Extra depreciation', -(now - old)],
            ['Less: Profit not yet earned', -hope],
            ['**Profit before the prior period item**', before],
            ['Less: Prior period item, rent for March 2026', -rent],
            ['**Profit for the year**', profit],
          ]),
        ],
      },
      {
        text: [
          '**4. Notes to the accounts**',
          `- **Inventories:** the cost of goods is now found by the weighted average formula, and was found by FIFO until last year. The change gives a more appropriate presentation. It has reduced the closing stock and the profit of the year by ${inr(fall)}. The effect on the opening stock could not be ascertained.`,
          `- **Machinery:** the remaining life of a machine was put at ${left} years on 1 April 2026. Depreciation of the year is higher by ${inr(now - old)}, and later years are affected as well.`,
          `- **Prior period item:** rent of ${inr(rent)} for March 2026, left out of last year’s accounts, is shown separately.`,
        ].join('\n'),
      },
      {
        text: [
          '**Working note**',
          `Book value on 1 April 2026: ${inr(cost)} − ${used} × ${inr(old)} = ${inr(book)}. New charge: ${inr(book)} ÷ ${left} = ${inr(now)}. The draft has ${inr(old)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'The new formula named as a change of policy, with its ground'),
      step(1, 'The new life named as a change of estimate, with no change to earlier years'),
      step(0.5, 'The rent named as a prior period item'),
      step(0.5, 'The profit hoped for taken out, as prudence requires'),
      step(1, `Depreciation of ${inr(now)} on the book value over the remaining life`),
      step(1, 'Entries passed with narrations'),
      step(1, `Statement showing ${inr(before)} before, and ${inr(profit)} after, the prior period item`),
      step(1, 'Notes giving each change and the amount of its effect'),
    ],
    watch: [
      'Spread the book value, and not the cost, over the years that are left.',
      'Do not reopen the accounts of 2025-26 for the rent.',
      'A note that says only “the method has been changed” is not enough. The amount is needed.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [draft = NaN, fifo = NaN, average = NaN, cost = NaN, rent = NaN, hope = NaN] = inText(s);
  const life = grab(s, /evenly over (\d+) years/);
  const left = grab(s, /remaining life was put at (\d+) years/);
  const gone = 2026 - grab(s, /bought on 1 April (\d+)/);
  const now = Math.round((cost * (life - gone)) / life / left);
  const extra = now - cost / life;
  // All that comes off the draft, from the end backwards.
  const profit = draft + average - fifo - extra - hope - rent;
  return agrees(s, { now, extra, before: profit + rent, profit });
}

export const changesUnit = unitsFor('A59')(1, 'A draft profit put right, with the notes', 'A change of policy, a change of estimate, a prior period item and prudence', { build, verify });
