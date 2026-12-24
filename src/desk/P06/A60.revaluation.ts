/** A60.d2: land that fell and then rose, and a machine revalued upwards: journal and Revaluation Surplus Account. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, journal, money, pickCompany } from './A60.kit';
import { account, agrees, clean, figure, inr, step, unitsFor } from './kit';

const L = { land: 'Land: cost in 2019', fallen: 'Land: carrying amount after the fall of 31 March 2023', risen: 'Land: fair value on 31 March 2026', machine: 'Machine: cost on 1 April 2022', value: 'Machine: fair value on 31 March 2026' } as const;

function build(rng: Rng): DeskSheet | null {
  const land = rng.step(30_00_000, 60_00_000, 1_00_000);
  const fall = rng.step(2_00_000, 6_00_000, 50_000);
  const over = rng.step(3_00_000, 9_00_000, 50_000);
  const life = rng.pick([10, 12]);
  const machine = life * rng.step(1_00_000, 2_00_000, 10_000);
  const left = life - 4;
  const book = (machine * left) / life;
  const extra = rng.step(20_000, 60_000, 5000);
  const surplus = extra * left;
  const value = book + surplus;
  const dep = value / left;
  const closing = over + surplus - extra;
  if (!clean(book, dep) || over === fall || new Set([fall, over, surplus]).size < 3) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} carries its land at revalued amounts, and from 31 March 2026 its machinery as well. The land fell in value on 31 March 2023, and the fall was charged to the statement of profit and loss. The machine has a life of ${life} years from 1 April 2022 and is revalued for the first time. Its total life has not changed. Pass journal entries for the revaluation of 31 March 2026, and for depreciation and the transfer from surplus on 31 March 2027. Prepare the Revaluation Surplus Account for the year ended 31 March 2027.`,
      tables: [given([[L.land, land], [L.fallen, land - fall], [L.risen, land + over], [L.machine, machine], [L.value, value]])],
    },
    conventions: [
      'Depreciation is by the straight-line method, with no residual value. The Machinery Account is kept at the carrying amount.',
      'Each year the company moves from revaluation surplus to general reserve the part that has been used up.',
    ],
    checkpoints: [
      money('back', 'Rise in the land credited to profit and loss', fall, 'It undoes the charge made in 2023, and no more.'),
      money('landUp', 'Rise in the land credited to revaluation surplus', over, 'The part of the rise that takes the land above its first cost.'),
      money('machineUp', 'Rise in the machine', surplus, 'Compare the fair value with cost less four years of depreciation.'),
      money('dep', 'Depreciation of the machine for 2026-27', dep, 'The new amount over the years that are left.'),
      money('extra', 'Transfer to general reserve', extra, 'Depreciation on the new amount less depreciation on first cost.', (o) => (o.dep ?? 0) - machine / life),
      money('closing', 'Balance of revaluation surplus on 31 March 2027', closing, 'Both rises, less the transfer.', (o) => (o.landUp ?? 0) + (o.machineUp ?? 0) - (o.extra ?? 0)),
    ],
    answer: [
      {
        text: '**1. Journal**',
        tables: [
          journal(`Journal of ${who}`, [
            { on: '31 March 2026', dr: [['Land', fall + over]], cr: [['Profit and Loss', fall], ['Revaluation Surplus', over]], being: 'rise in land, first undoing the fall charged in 2023' },
            { on: '31 March 2026', dr: [['Machinery', surplus]], cr: [['Revaluation Surplus', surplus]], being: 'machine brought to its fair value' },
            { on: '31 March 2027', dr: [['Depreciation', dep]], cr: [['Machinery', dep]], being: 'depreciation on the revalued amount' },
            { on: '31 March 2027', dr: [['Revaluation Surplus', extra]], cr: [['General Reserve', extra]], being: 'surplus used up in the year' },
          ]),
        ],
      },
      {
        text: '**2. Ledger account**',
        tables: [account('Revaluation Surplus Account for the year ended 31 March 2027', ['₹'], [['31 March 2027: To General Reserve A/c', extra], ['31 March 2027: To Balance c/d', closing]], [['1 April 2026: By Balance b/d', over + surplus]])],
      },
      {
        text: [
          '**Working notes**',
          `1. Land: the rise is ${inr(land + over)} − ${inr(land - fall)} = ${inr(fall + over)}. Of this ${inr(fall)} undoes the earlier charge, and ${inr(over)} goes to surplus.`,
          `2. Machine: carrying amount ${inr(machine)} × ${left}/${life} = ${inr(book)}. Rise: ${inr(value)} − ${inr(book)} = ${inr(surplus)}.`,
          `3. Depreciation for 2026-27: ${inr(value)} ÷ ${left} = ${inr(dep)}.`,
          `4. Transfer: ${inr(dep)} − ${inr(machine)} ÷ ${life}, that is ${inr(dep)} − ${inr(machine / life)} = ${inr(extra)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Rise in the land of ${inr(fall + over)} found from the amount in the books`),
      step(1, `${inr(fall)} of it credited to profit and loss`),
      step(0.5, `${inr(over)} of it credited to revaluation surplus`),
      step(1, `Carrying amount of the machine of ${inr(book)}`),
      step(1, `Surplus on the machine of ${inr(surplus)}`),
      step(1, `Depreciation of ${inr(dep)} on the revalued amount`),
      step(1, `Transfer of ${inr(extra)} direct to general reserve`),
      step(0.5, 'The account ruled off, with its balance carried down'),
    ],
    watch: [
      'Measure a rise from the carrying amount, and not from first cost.',
      'The transfer to general reserve never passes through the statement of profit and loss.',
      'The surplus of the land does not change in 2026-27, as land is not depreciated.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (k: keyof typeof L) => figure(s, L[k]);
  const life = grab(s, /life of (\d+) years/);
  const back = Math.min(f('risen') - f('fallen'), f('land') - f('fallen'));
  const landUp = f('risen') - f('fallen') - back;
  const machineUp = f('value') - f('machine') + (4 * f('machine')) / life;
  const dep = f('value') / (life - 4);
  const extra = machineUp / (life - 4);
  return agrees(s, { back, landUp, machineUp, dep, extra, closing: landUp + machineUp - extra });
}

export const revaluationUnit = unitsFor('A60')(2, 'Revaluation of land and of a machine', 'Journal entries and the Revaluation Surplus Account', { build, verify });
