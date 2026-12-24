/** A79.d1: provisions on all advances with a guaranteed export credit, and the charge for the year. */
import { at, doubtfulProvision } from '@/engine/accounting/bankAccounts';
import type { Rng } from '@/generators/rng';
import { NPA_RATES } from '@/generators/A/A78.shared';
import type { DeskSheet } from '../types';
import { count, given, grab } from './company.kit';
import { lakh, lines, pickBank } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A79');
const C = {
  std: 'Standard, other loans', sub: 'Sub-standard, secured', bare: 'Sub-standard, unsecured from the start', d1: 'Doubtful for up to one year', d2: 'Doubtful for one to three years', d3: 'Doubtful for more than three years', loss: 'Loss',
} as const;
type Key = keyof typeof C;
const RATE: Record<Key, number> = { std: 0.4, sub: 15, bare: 25, d1: 25, d2: 40, d3: 100, loss: 100 };
const KEYS = Object.keys(C) as Key[];
const AGE = { '9 months': ['upToOne', 25], '26 months': ['oneToThree', 40], '44 months': ['overThree', 100] } as const;

function build(rng: Rng): DeskSheet | null {
  const x: Record<Key, number> = { std: 1000 * rng.int(10, 60), sub: 20 * rng.int(10, 60), bare: 20 * rng.int(3, 20), d1: 20 * rng.int(5, 30), d2: 20 * rng.int(4, 25), d3: 20 * rng.int(2, 10), loss: 10 * rng.int(2, 12) };
  const months = rng.pick(Object.keys(AGE) as (keyof typeof AGE)[]);
  const [age, rate] = AGE[months];
  const loan = 40 * rng.int(4, 12);
  const security = 20 * Math.max(1, Math.round((loan * (0.2 + 0.3 * rng.next())) / 20));
  const cover = rng.pick([50, 60, 75]);
  const e = doubtfulProvision({ outstanding: loan, security, cover }, age);
  const p = Object.fromEntries(KEYS.map((k) => [k, at(x[k], RATE[k])])) as Record<Key, number>;
  const bad = KEYS.filter((k) => k !== 'std').reduce((s, k) => s + p[k], 0);
  const total = p.std + bad + e.provision;
  const off = 10 * rng.int(4, 15);
  const held = 10 * Math.round((total * (0.6 + 0.25 * rng.next())) / 10) + off;
  const charge = total - (held - off);
  if (!clean(e.guaranteed, e.bare, e.onSecured, total, charge) || charge < 50 || x.sub === x.d1) return null;
  const bank = pickBank(rng);
  return {
    prompt: {
      text: `${bank} classifies its advances on 31 March 2026 as shown. They do not include an export credit of ${lakh(loan)}, which has been doubtful for ${months}. The security for it would fetch ${lakh(security)}, and the Export Credit Guarantee Corporation covers ${cover}% of the loss.\n\nOn 1 April 2025 the bank held provisions of ${lakh(held)} for all its advances. Loans of ${lakh(off)} were written off against them during the year.\n\nPrepare a statement of the provisions needed on 31 March 2026, and find the charge to the Profit and Loss Account for the year.`,
      tables: [given(KEYS.map((k) => [C[k], x[k]] as const), ['Class', '₹ lakh'])],
    },
    conventions: [`${NPA_RATES} Standard, other loans: 0.40%.`, 'The doubtful advances in the list are fully secured and have no guarantee.'],
    checkpoints: [
      count('std', 'Provision on standard advances, in ₹ lakh', p.std, 'The general rate of 0.40%.'),
      count('bad', 'Provision on the listed sub-standard, doubtful and loss advances, in ₹ lakh', bad, 'Six lines, each with its own rate.'),
      count('exp', 'Provision on the export credit, in ₹ lakh', e.provision, 'Security first, then the guarantee on the rest. The secured part needs its own rate.'),
      count('total', 'Total provisions needed, in ₹ lakh', total, 'Add the three figures.', (own) => (own.std ?? 0) + (own.bad ?? 0) + (own.exp ?? 0)),
      count('charge', 'Charge for the year, in ₹ lakh', charge, 'What was left of the opening provisions after the write-off?', (own) => (own.total ?? 0) - held + off),
    ],
    answer: [
      {
        text: `**Statement of provisions of ${bank} on 31 March 2026**`,
        tables: [lines('Listed advances', [...KEYS.map((k) => [C[k], x[k], `${RATE[k] === 0.4 ? '0.40' : RATE[k]}%`, p[k]] as const), ['**Total**', null, null, p.std + bad]], ['₹ lakh', 'Rate', 'Provision'], 'Class')],
      },
      {
        text: `Standard advances need ${num(p.std)} and the other listed advances ${num(bad)}.`,
        tables: [
          lines('Export credit', [
            ['Balance', loan],
            ['Less: security', -security],
            ['Not covered by security', e.uncovered],
            [`Less: guarantee, ${cover}%`, -e.guaranteed],
            ['Without any cover, provided at 100%', e.bare],
            [`Secured part: ${num(security)} × ${rate}%`, e.onSecured],
            ['**Provision on the export credit**', e.provision],
          ]),
          lines('Charge for the year', [
            ['Total provisions needed', total],
            [`Provisions held on 1 April 2025: ${num(held)}, less written off ${num(off)}`, -(held - off)],
            ['**Charged under Provisions and Contingencies**', charge],
          ]),
        ],
      },
    ],
    guide: [
      step(0.5, `Standard advances: ${lakh(p.std)}`),
      step(1, 'Two rates for the sub-standard advances, on the whole balance'),
      step(1, 'Three rates for the doubtful advances by age'),
      step(0.5, 'Loss assets in full'),
      step(1, `Security taken off the export credit before the guarantee: ${lakh(e.uncovered)} left`),
      step(1, `Guarantee of ${lakh(e.guaranteed)}, and the rest at 100%`),
      step(0.5, `Provision on the secured part of the export credit: ${lakh(e.onSecured)}`),
      step(0.5, `Total of ${lakh(total)}`),
      step(1, `Charge of ${lakh(charge)} after the write-off`),
    ],
    watch: [
      'The guarantee is counted on what the security leaves open, not on the whole balance.',
      'The write-off has used up a part of the old provisions, so the charge is more than the increase.',
      'Provisions on standard advances stand among the liabilities. The others are deducted from advances.',
    ],
  };
}

export const provisionsUnit = unitOf(1, 'Provisions on advances, with a guaranteed export credit', 'Statement of provisions by class, and the charge for the year', {
  build,
  verify(s) {
    const v = (k: Key) => figure(s, C[k]);
    const loan = grab(s, /export credit of ₹ ([\d,]+) lakh/);
    const sec = grab(s, /would fetch ₹ ([\d,]+) lakh/);
    const months = grab(s, /doubtful for (\d+) months/);
    const std = v('std') / 250;
    const bad = v('sub') * 0.15 + v('bare') / 4 + v('d1') / 4 + v('d2') * 0.4 + v('d3') + v('loss');
    const exp = ((loan - sec) * (100 - grab(s, /covers (\d+)%/))) / 100 + sec * (months <= 12 ? 0.25 : months <= 36 ? 0.4 : 1);
    const total = std + bad + exp;
    return agrees(s, { std, bad, exp, total, charge: total - grab(s, /held provisions of ₹ ([\d,]+) lakh/) + grab(s, /Loans of ₹ ([\d,]+) lakh/) });
  },
});
