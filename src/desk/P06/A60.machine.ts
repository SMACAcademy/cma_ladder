/** A60.d1: the cost of a machine, depreciation by parts, and an early replacement of one part, with the Machinery Account. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, inText, money, pickCompany, statement } from './A60.kit';
import { account, agrees, clean, figure, inr, step, unitsFor } from './kit';

const L = {
  list: 'List price', gst: 'GST, with input tax credit available', carriage: 'Carriage and unloading', base: 'Foundation and erection',
  trial: 'Materials used in trial runs', samples: 'Sale of samples made in trial runs', training: 'Training of operators', launch: 'Advertising the new product',
} as const;

function build(rng: Rng): DeskSheet | null {
  const disc = rng.pick([5, 10]);
  const list = rng.step(20_00_000, 36_00_000, 2_00_000);
  const net = (list * (100 - disc)) / 100;
  const carriage = rng.step(20_000, 60_000, 5000);
  const base = rng.step(80_000, 2_00_000, 10_000);
  const trial = rng.step(40_000, 90_000, 5000);
  const samples = rng.step(10_000, 35_000, 5000);
  const [training, launch] = [rng.step(20_000, 50_000, 5000), rng.step(30_000, 90_000, 10_000)];
  const cost = net + carriage + base + trial - samples;
  const [life, short] = [10, rng.pick([5, 6])];
  const motor = short * rng.step(80_000, 1_20_000, 10_000);
  const rest = cost - motor;
  const yearly = motor / short + rest / life;
  const opening = cost - 2 * yearly;
  const lost = motor - (2 * motor) / short;
  const life2 = 8;
  const fresh = life2 * rng.step(80_000, 1_20_000, 5000);
  const now = fresh / life2 + rest / life;
  const closing = opening - lost + fresh - now;
  if (!clean(net, yearly, opening, lost, now, closing, rest / life) || now === yearly || fresh === motor) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} bought a machine that was ready for use on 1 April 2024. The amounts are given below. The seller allowed a trade discount of ${disc}% on the list price. The motor made up ${inr(motor)} of the cost of the machine and had a life of ${short} years. The rest of the machine has a life of ${life} years. On 1 April 2026 the motor burnt out. It had no scrap value, and a new motor was fitted for ${inr(fresh)}. The new motor will last ${life2} years. Find the cost of the machine under AS 10, and prepare the Machinery Account for the year ended 31 March 2027.`,
      tables: [given([[L.list, list], [L.gst, net * 0.18], [L.carriage, carriage], [L.base, base], [L.trial, trial], [L.samples, samples], [L.training, training], [L.launch, launch]])],
    },
    conventions: ['Depreciation is by the straight-line method, with no residual value, and is credited to the Machinery Account.'],
    checkpoints: [
      money('cost', 'Cost of the machine on 1 April 2024', cost, 'Net price, and only what was needed to bring the machine into working condition. Trial runs are net of samples.'),
      money('opening', 'Balance of the Machinery Account on 1 April 2026', opening, 'Two years of depreciation have been written off, the motor and the rest each over its own life.', (o) => {
        const c = o.cost ?? 0;
        return c - 2 * (motor / short + (c - motor) / life);
      }),
      money('lost', 'Amount written off for the old motor', lost, 'What was still carried for it on the day it burnt out.'),
      money('now', 'Depreciation for 2026-27', now, 'The new motor over its own life, and the rest of the machine as before.', (o) => fresh / life2 + ((o.cost ?? 0) - motor) / life),
      money('closing', 'Balance of the Machinery Account on 31 March 2027', closing, 'Opening balance, less the old motor, plus the new motor, less depreciation.', (o) => (o.opening ?? 0) - (o.lost ?? 0) + fresh - (o.now ?? 0)),
    ],
    answer: [
      {
        text: '**1. Cost of the machine**',
        tables: [statement('Cost on 1 April 2024', [[`List price less trade discount of ${disc}%`, net], [L.carriage, carriage], [L.base, base], ['Trial runs, less sale of samples', trial - samples], ['**Cost**', cost]])],
      },
      { text: 'GST is a receivable, as credit is available. Training and advertising are charged to the statement of profit and loss.' },
      {
        text: '**2. Machinery Account**',
        tables: [
          account('Machinery Account for the year ended 31 March 2027', ['₹'],
            [['1 April 2026: To Balance b/d', opening], ['1 April 2026: To Bank A/c, new motor', fresh]],
            [['1 April 2026: By Profit and Loss A/c, old motor', lost], ['31 March 2027: By Depreciation A/c', now], ['31 March 2027: By Balance c/d', closing]]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Depreciation for 2024-25 and for 2025-26: motor ${inr(motor)} ÷ ${short} = ${inr(motor / short)}, and the rest ${inr(rest)} ÷ ${life} = ${inr(rest / life)}, together ${inr(yearly)} a year.`,
          `2. Balance on 1 April 2026: ${inr(cost)} − 2 × ${inr(yearly)} = ${inr(opening)}.`,
          `3. Old motor: ${inr(motor)} − 2 × ${inr(motor / short)} = ${inr(lost)}.`,
          `4. Depreciation for 2026-27: ${inr(fresh)} ÷ ${life2} + ${inr(rest / life)} = ${inr(now)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'The price after trade discount, with GST left out'),
      step(1, 'Carriage, foundation and net cost of trial runs included'),
      step(0.5, 'Training and advertising left out, with the reason'),
      step(1, `Depreciation by parts of ${inr(yearly)} a year for the first two years`),
      step(1, `The old motor taken out at ${inr(lost)}`),
      step(1, `The new motor capitalised at ${inr(fresh)}`),
      step(1, `Depreciation for 2026-27 of ${inr(now)}`),
      step(0.5, `The Machinery Account balanced at ${inr(closing)}`),
    ],
    watch: [
      'The motor goes out at what is left of it, and not at its first cost.',
      'The rest of the machine keeps its own yearly charge. The new motor does not change it.',
      'What samples from trial runs bring in reduces the cost of the machine. It is not income.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (k: keyof typeof L) => figure(s, L[k]);
  const [motor = NaN, fresh = NaN] = inText(s);
  const cost = f('list') * (1 - grab(s, /discount of (\d+)%/) / 100) + f('carriage') + f('base') + f('trial') - f('samples');
  const [short, life, life2] = [grab(s, /had a life of (\d+)/), grab(s, /machine has a life of (\d+)/), grab(s, /will last (\d+)/)];
  const others = (year: number) => (cost - motor) * (1 - year / life);
  const lost = motor * (1 - 2 / short);
  const now = fresh / life2 + (cost - motor) / life;
  return agrees(s, { cost: Math.round(cost), opening: Math.round(others(2) + lost), lost: Math.round(lost), now: Math.round(now), closing: Math.round(others(3) + fresh * (1 - 1 / life2)) });
}

export const machineUnit = unitsFor('A60')(1, 'Cost of a machine, depreciation by parts and a new motor', 'A statement of cost and the Machinery Account', { build, verify });
