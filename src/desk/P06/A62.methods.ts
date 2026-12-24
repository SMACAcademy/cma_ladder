/** A62.d1: one machine with a grant, by the two methods, for two years on a reducing balance. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, money, pickCompany, statement } from './A60.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const pct = rng.pick([10, 15, 20]);
  const { on, months } = rng.pick([{ on: '1 October 2025', months: 6 }, { on: '1 July 2025', months: 9 }] as const);
  const cost = rng.step(16_00_000, 48_00_000, 80_000);
  const grant = (cost * rng.pick([15, 20, 25, 30])) / 100;
  const net = cost - grant;
  const k = pct / 100;
  const part = months / 12;
  const work = (x: number) => {
    const first = x * k * part;
    const second = (x - first) * k;
    return { first, mid: x - first, second, end: x - first - second };
  };
  const [a, b, g] = [work(net), work(cost), work(grant)];
  if (!clean(grant, ...Object.values(a), ...Object.values(b), ...Object.values(g))) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} bought a machine for ${inr(cost)} on ${on} and received a government grant of ${inr(grant)} for it on the same day. The machine was ready for use at once. Depreciation is ${pct}% a year by the reducing balance method. AS 12 allows two methods of showing the grant. Prepare the Machinery Account for the years ended 31 March 2026 and 31 March 2027 if the grant is deducted from the cost. Then prepare the Deferred Government Grant Account for the same years under the other method, and show that both methods charge the same net amount to profit.`,
    },
    conventions: ['In the first year depreciation is charged for the months of use.'],
    checkpoints: [
      money('first', 'Depreciation for 2025-26, grant deducted', a.first, 'On the net cost, for the months from the purchase to 31 March.'),
      money('second', 'Depreciation for 2026-27, grant deducted', a.second, 'On the reduced balance, for a full year.', (o) => (net - (o.first ?? 0)) * k),
      money('full', 'Depreciation for 2026-27, grant deferred', b.second, 'The machine now stands at full cost less the first charge on it.'),
      money('release', 'Grant taken to income in 2026-27', g.second, 'The grant falls by the same proportion as the machine.', (o) => (o.full ?? 0) - (o.second ?? 0)),
      money('left', 'Deferred grant on 31 March 2027', g.end, 'What is left after two releases.', (o) => grant - g.first - (o.release ?? 0)),
    ],
    answer: [
      {
        text: '**1. Grant deducted from cost**',
        tables: [
          account('Machinery Account for the year ended 31 March 2026', ['₹'], [[`${on}: To Bank A/c`, cost]], [[`${on}: By Bank A/c, grant`, grant], ['31 March 2026: By Depreciation A/c', a.first], ['31 March 2026: By Balance c/d', a.mid]]),
          account('Machinery Account for the year ended 31 March 2027', ['₹'], [['1 April 2026: To Balance b/d', a.mid]], [['31 March 2027: By Depreciation A/c', a.second], ['31 March 2027: By Balance c/d', a.end]]),
        ],
      },
      {
        text: '**2. Grant kept as deferred income**',
        tables: [
          account('Deferred Government Grant Account for the year ended 31 March 2026', ['₹'], [['31 March 2026: To Profit and Loss A/c', g.first], ['31 March 2026: To Balance c/d', g.mid]], [[`${on}: By Bank A/c`, grant]]),
          account('Deferred Government Grant Account for the year ended 31 March 2027', ['₹'], [['31 March 2027: To Profit and Loss A/c', g.second], ['31 March 2027: To Balance c/d', g.end]], [['1 April 2026: By Balance b/d', g.mid]]),
        ],
      },
      {
        text: '**3. Net charge to profit**',
        tables: [
          statement('Both methods', [
            ['Depreciation on full cost', b.first, b.second],
            ['Less: Grant taken to income', g.first, g.second],
            ['**Net charge, grant deferred**', a.first, a.second],
            ['**Depreciation, grant deducted**', a.first, a.second],
          ], ['2025-26 ₹', '2026-27 ₹']),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. First year, ${months} months: ${inr(net)} × ${pct}% × ${months}/12 = ${inr(a.first)} on the net cost, and ${inr(cost)} × ${pct}% × ${months}/12 = ${inr(b.first)} on the full cost.`,
          `2. Second year on the full cost: ${inr(b.mid)} × ${pct}% = ${inr(b.second)}.`,
          `3. Grant released in the second year: ${inr(g.mid)} × ${pct}% = ${inr(g.second)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'The grant deducted from the machine before any depreciation'),
      step(1, `Depreciation of ${inr(a.first)} for ${months} months`),
      step(1, `Depreciation of ${inr(a.second)} on the reduced balance`),
      step(0.5, 'The Machinery Account closed and brought down correctly'),
      step(1, `Grant of ${inr(g.first)} released in the first year`),
      step(1, `Grant of ${inr(g.second)} released in the second year`),
      step(0.5, `Deferred grant of ${inr(g.end)} carried down`),
      step(1, 'The net charge shown to be equal in both years'),
    ],
    watch: [
      'The release follows depreciation. On a reducing balance it falls each year.',
      'Under the deferred method the machine stays at full cost. Do not deduct the grant there as well.',
      `The first year has only ${months} months of depreciation, and so only ${months} months of the grant.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cost = NaN, grant = NaN] = inText(s);
  const k = grab(s, /Depreciation is (\d+)%/) / 100;
  const part = /October/.test(s.prompt.text) ? 0.5 : 0.75;
  const later = 1 - k * part;
  const round = (x: number) => Math.round(x * 100) / 100;
  return agrees(s, { first: round((cost - grant) * k * part), second: round((cost - grant) * later * k), full: round(cost * later * k), release: round(grant * later * k), left: round(grant * later * (1 - k)) });
}

export const methodsUnit = unitsFor('A62')(1, 'A machine with a grant, by two methods', 'The Machinery Account and the Deferred Government Grant Account for two years', { build, verify });
