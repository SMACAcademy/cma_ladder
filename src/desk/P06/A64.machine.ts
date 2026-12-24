/** A64.d2: the deferred tax liability on one machine for three years, with a new rate of tax in the third. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, money, pickCompany, statement } from './A60.kit';
import { account, agrees, clean, inr, step, unitsFor, type Entry } from './kit';

const YEARS = ['2024-25', '2025-26', '2026-27'] as const;

function build(rng: Rng): DeskSheet | null {
  const { life, w } = rng.pick([{ life: 5, w: 40 }, { life: 8, w: 25 }, { life: 8, w: 40 }, { life: 10, w: 25 }, { life: 5, w: 30 }] as const);
  const t0 = rng.pick([25, 30]);
  const t1 = t0 + rng.pick([-5, -3, -2, 2, 3, 5]);
  const cost = 80_000 * rng.int(10, 60);
  const book = cost / life;
  const allowed: number[] = [];
  let left = cost;
  for (let y = 0; y < 3; y++) {
    allowed.push((left * w) / 100);
    left -= allowed[y] as number;
  }
  const gaps = allowed.map((x) => x - book) as [number, number, number];
  const [g1, g2, g3] = gaps;
  const [c1, c2, c3] = [g1, g1 + g2, g1 + g2 + g3];
  const [b1, b2, b3] = [(c1 * t0) / 100, (c2 * t0) / 100, (c3 * t1) / 100];
  const effect = (c2 * (t1 - t0)) / 100;
  const own = (g3 * t1) / 100;
  const move = b3 - b2;
  if (!clean(book, ...allowed, b1, b2, b3, Math.abs(effect), Math.abs(own), Math.abs(move)) || g2 <= 0 || Math.abs(move) < 1000) return null;
  const who = pickCompany(rng);
  const word = move > 0 ? 'charged' : 'credited';
  const pl = (on: string, x: number): [Entry[], Entry[]] => (x > 0 ? [[], [[`${on}: By Profit and Loss A/c`, x]]] : [[[`${on}: To Profit and Loss A/c`, -x]], []]);
  const [moveDr, moveCr] = pl('31 March 2027', move);
  const name = 'Deferred Tax Liability Account for the year ended';
  return {
    prompt: {
      text: `On 1 April 2024 ${who} bought a machine for ${inr(cost)}. In the books it is depreciated evenly over ${life} years, with no residual value. For tax it is depreciated at ${w}% a year by the reducing balance method. The rate of tax was ${t0}% for 2024-25 and 2025-26. A law passed in January 2027 changed it to ${t1}% for 2026-27 and later years. Work out the timing differences of the three years and prepare the Deferred Tax Liability Account for each year. Show how much of the entry for 2026-27 comes from the new rate.`,
    },
    conventions: ['A full year of depreciation is allowed for tax in the first year. There is no other difference.'],
    checkpoints: [
      money('b1', 'Deferred tax liability on 31 March 2025', b1, 'The extra depreciation allowed for tax in the first year, at the rate of that year.'),
      money('b2', 'Deferred tax liability on 31 March 2026', b2, 'For the second year, tax takes its rate on the reduced balance. Add both differences.'),
      money('effect', 'Effect of the new rate on the opening liability', Math.abs(effect), 'The differences standing on 1 April 2026, by the change in the rate.', (o) => ((o.b2 ?? 0) / t0) * Math.abs(t1 - t0)),
      money('b3', 'Deferred tax liability on 31 March 2027', b3, 'All differences that have not reversed, at the new rate.'),
      money('move', `Deferred tax ${word} to profit and loss for 2026-27`, Math.abs(move), 'The change in the balance during the year.', (o) => Math.abs((o.b3 ?? 0) - (o.b2 ?? 0))),
    ],
    answer: [
      {
        text: '**1. Timing differences**',
        tables: [
          statement('Depreciation of three years', [
            ['Allowed for tax', ...allowed],
            ['Charged in the books', book, book, book],
            ['Difference of the year', ...gaps],
            ['Differences standing at the end', c1, c2, c3],
            ['Rate of tax', `${t0}%`, `${t0}%`, `${t1}%`],
            ['**Deferred tax liability**', b1, b2, b3],
          ], YEARS.map((y) => `${y} ₹`)),
        ],
      },
      {
        text: '**2. Deferred Tax Liability Account**',
        tables: [
          account(`${name} 31 March 2025`, ['₹'], [['31 March 2025: To Balance c/d', b1]], [['31 March 2025: By Profit and Loss A/c', b1]]),
          account(`${name} 31 March 2026`, ['₹'], [['31 March 2026: To Balance c/d', b2]], [['1 April 2025: By Balance b/d', b1], ['31 March 2026: By Profit and Loss A/c', b2 - b1]]),
          account(`${name} 31 March 2027`, ['₹'], [...moveDr, ['31 March 2027: To Balance c/d', b3]], [['1 April 2026: By Balance b/d', b2], ...moveCr]),
        ],
      },
      {
        text: '**3. The entry for 2026-27**',
        tables: [
          statement('Deferred tax of 2026-27: charge, or credit in brackets', [
            [`New rate on the opening differences of ${inr(c2)}`, effect],
            [`Difference of the year at ${t1}%`, own],
            [`**Amount ${word}**`, move],
          ]),
        ],
      },
      { text: `**Note**\nThe effect of the new rate, ${inr(Math.abs(effect))}, is part of the tax expense of 2026-27. The accounts of earlier years are not changed, as they were right at the rate then enacted.` },
    ],
    guide: [
      step(1, 'Depreciation for tax on the reducing balance for three years'),
      step(1, 'Timing difference of each year, with its direction'),
      step(1, `Liability of ${inr(b1)} on 31 March 2025`),
      step(1, `Liability of ${inr(b2)} on 31 March 2026`),
      step(1, `All standing differences measured at ${t1}% on 31 March 2027, giving ${inr(b3)}`),
      step(1, `Effect of ${inr(Math.abs(effect))} from the new rate shown separately`),
      step(1, 'Three accounts closed and brought down correctly'),
    ],
    watch: [
      'The new rate applies to the whole balance, and not only to the difference of the third year.',
      g3 < 0 ? 'In the third year tax allows less than the books charge. A part of the earlier difference reverses.' : 'The extra depreciation for tax grows smaller each year. It will turn round later.',
      'The balance of the account is the liability. Only its change goes to profit and loss.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cost = inText(s)[0] ?? NaN;
  const life = grab(s, /evenly over (\d+) years/);
  const [w, t0, t1] = [grab(s, /depreciated at (\d+)%/) / 100, grab(s, /rate of tax was (\d+)%/) / 100, grab(s, /changed it to (\d+)%/) / 100];
  // The gap between the two book values at the end of each year.
  const gap = (y: number) => cost * (1 - y / life) - cost * (1 - w) ** y;
  const [b1, b2, b3] = [gap(1) * t0, gap(2) * t0, gap(3) * t1].map((x) => Math.round(x * 100) / 100) as [number, number, number];
  return agrees(s, { b1, b2, effect: Math.round(gap(2) * Math.abs(t1 - t0) * 100) / 100, b3, move: Math.round(Math.abs(b3 - b2) * 100) / 100 });
}

export const machineUnit = unitsFor('A64')(2, 'Deferred tax on a machine, with a new rate', 'The Deferred Tax Liability Account for three years', { build, verify });
