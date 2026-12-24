/** A62.d3: five sums from the state in one year: journal entries, and what goes to reserve, to income and to later years. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inNotes, journal, money, pickCompany } from './A60.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const pct = rng.pick([10, 15, 20]);
  const invested = rng.step(1_00_00_000, 3_00_00_000, 10_00_000);
  const promoters = (invested * pct) / 100;
  const land = rng.step(8_00_000, 20_00_000, 1_00_000);
  const life = rng.pick([8, 10]);
  const machine = life * 12 * rng.step(6000, 15_000, 1000);
  const months = rng.pick([6, 9]);
  const start = months === 6 ? '1 October 2026' : '1 July 2026';
  const [now, next, last] = rng.shuffle([rng.step(3_00_000, 6_00_000, 50_000), rng.step(2_00_000, 5_00_000, 50_000), rng.step(1_00_000, 4_00_000, 50_000)]) as [number, number, number];
  const training = (now + next + last) / 2;
  const loss = rng.step(2_00_000, 7_00_000, 50_000);
  const release = ((machine / life) * months) / 12;
  const matched = now / 2;
  const reserve = promoters + land;
  const income = release + matched + loss;
  const carried = machine - release + training - matched;
  if (!clean(promoters, training, release, matched, income, carried) || new Set([promoters, land, machine, training, loss]).size < 5) return null;
  const who = pickCompany(rng);
  const total = promoters + land + machine + training + loss;
  return {
    prompt: {
      text: `${who} received the sums below from the state during the year ended 31 March 2027. It keeps grants for depreciable assets as deferred income. All conditions have been met, and no refund is expected. Pass journal entries under AS 12 for the receipts and for the year-end. Find what goes to capital reserve, what is income of the year, and what is carried forward as deferred income.`,
    },
    conventions: [
      `A subsidy for a new unit, fixed at ${pct}% of the total investment of ${inr(invested)}.`,
      `${inr(land)} for a plot of land, with nothing more to be done.`,
      `${inr(machine)} for a machine that has a life of ${life} years and was ready for use on ${start}. It is written off by the straight-line method, by months, with no residual value.`,
      `${inr(training)} towards a training scheme. The scheme costs ${inr(now)} in 2026-27 and will cost ${inr(next)} in 2027-28 and ${inr(last)} in 2028-29.`,
      `${inr(loss)} as relief for losses in the flood of 2025, with nothing more to be done. It is an extraordinary item.`,
    ],
    checkpoints: [
      money('reserve', 'Credited to capital reserve', reserve, 'Two of the five sums belong here.'),
      money('release', 'Machine grant taken to income', release, 'The release goes with depreciation, month by month.'),
      money('matched', 'Training grant taken to income', matched, 'In the proportion that the cost of this year bears to the whole cost.'),
      money('income', 'Total income from grants in 2026-27', income, 'The two releases, and the relief for past losses.', (o) => (o.release ?? 0) + (o.matched ?? 0) + loss),
      money('carried', 'Deferred grants on 31 March 2027', carried, 'What is left of the grants for the machine and for training.', (o) => machine + training - (o.release ?? 0) - (o.matched ?? 0)),
    ],
    answer: [
      {
        text: '**1. Journal**',
        tables: [
          journal(`Journal of ${who} for 2026-27`, [
            {
              dr: [['Bank', total]],
              cr: [['Capital Reserve (new unit)', promoters], ['Capital Reserve (land)', land], ['Deferred Government Grant (machine)', machine], ['Deferred Government Grant (training)', training], ['Relief for Flood Losses', loss]],
              being: 'sums received from the state',
            },
            { on: '31 March 2027', dr: [['Deferred Government Grant (machine)', release]], cr: [['Income from Government Grants', release]], being: `grant released with ${months} months of depreciation` },
            { on: '31 March 2027', dr: [['Deferred Government Grant (training)', matched]], cr: [['Income from Government Grants', matched]], being: 'grant matched with the training cost of the year' },
          ]),
        ],
      },
      {
        text: [
          '**2. Results**',
          `Capital reserve: ${inr(promoters)} + ${inr(land)} = ${inr(reserve)}.`,
          `Income of the year: ${inr(release)} + ${inr(matched)} + ${inr(loss)} = ${inr(income)}. The relief of ${inr(loss)} is disclosed as an extraordinary item.`,
          `Deferred grants carried forward: ${inr(machine - release)} for the machine and ${inr(training - matched)} for training, together ${inr(carried)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**Working notes**',
          `1. Subsidy for the new unit: ${pct}% of ${inr(invested)} = ${inr(promoters)}. It is in the nature of promoters’ contribution.`,
          `2. Machine: ${inr(machine)} ÷ ${life} × ${months}/12 = ${inr(release)}.`,
          `3. Training: total cost ${inr(now + next + last)}. Share of this year: ${inr(training)} × ${inr(now)} ÷ ${inr(now + next + last)} = ${inr(matched)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `The subsidy of ${inr(promoters)} credited to capital reserve, with the reason`),
      step(1, `The grant for land of ${inr(land)} credited to capital reserve`),
      step(1, `${inr(release)} of the machine grant released with depreciation`),
      step(1, `${inr(matched)} of the training grant matched with cost`),
      step(1, `The relief of ${inr(loss)} taken to income, and disclosed separately`),
      step(1, 'Journal entries with narrations'),
      step(1, `Deferred grants of ${inr(carried)} carried forward`),
    ],
    watch: [
      'Ask first what each sum was given for. The name on the letter does not decide it.',
      'The training grant follows cost, so equal parts for three years would be wrong.',
      'Relief for past losses is income of the year in which it becomes receivable. The accounts of 2025-26 are not opened again.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [invested = NaN, land = NaN, machine = NaN, training = NaN, now = NaN, next = NaN, last = NaN, loss = NaN] = inNotes(s);
  const release = ((machine / grab(s, /life of (\d+) years/)) * (/October/.test(s.conventions[2] ?? '') ? 6 : 9)) / 12;
  const matched = (training * now) / (now + next + last);
  const reserve = (invested * grab(s, /at (\d+)% of the total/)) / 100 + land;
  return agrees(s, { reserve, release, matched, income: release + matched + loss, carried: machine + training - release - matched });
}

export const severalUnit = unitsFor('A62')(3, 'Five grants in one year', 'Journal entries, with capital reserve, income and deferred grants', { build, verify });
