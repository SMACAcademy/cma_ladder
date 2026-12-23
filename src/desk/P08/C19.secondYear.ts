/** C19.d6: a contract brought forward, finished in its second year, with the Contractee's Account. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { FRACTION, SHARE_RULE, midway, pickBuilder, pickWork, shareNote, takenFrom, unitOf } from './C19.shared';
import { account, agrees, clean, figure, inr, printed, step } from './kit';

const k = (rng: Rng, from: number, to: number) => 1000 * rng.int(from, to);
const near = (x: number) => 1000 * Math.round(x / 1000);
/** The day the work ended, and the months since 1 April 2025. */
const ENDS = [['30 September 2025', 6], ['30 November 2025', 8], ['31 December 2025', 9], ['31 January 2026', 10]] as const;

function build(rng: Rng): DeskSheet | null {
  const c = midway(rng);
  if (c.done < 45) return null;
  const [day, months] = rng.pick(ENDS);
  const depPct = rng.pick([10, 15, 20]);
  const plant = 6000 * rng.int(20, 60);
  const back = plant - (plant * depPct * months) / 1200;
  const [site, returned] = [k(rng, 21, 60), k(rng, 5, 20)];
  const final = c.reserve + near((c.price - c.certified) * (0.06 + 0.08 * rng.next()));
  const costs = c.price + c.reserve + returned + back - c.certified - c.uncertified - site - plant - final;
  const [wages, direct, office] = [near(costs * 0.36), near(costs * 0.09), near(costs * 0.06)];
  const materials = costs - wages - direct - office;
  const paidInAll = rng.pick([90, 95]);
  const bank = (c.price * paidInAll) / 100 - c.cash;
  const due = c.price - c.cash - bank;
  if (!clean(back, final, materials, bank) || new Set([site, returned, direct, office]).size < 4) return null;
  const [firm, work] = [pickBuilder(rng), pickWork(rng)];
  const total = c.taken + final;
  const before = c.price + returned - c.certified - c.uncertified - site - plant - costs;

  const checkpoints: Checkpoint[] = [
    { id: 'notional', label: 'Notional profit on 31 March 2025', unit: 'rupees', value: c.notional, tolerance: 1, look: 'Work certified and work not yet certified, less the cost of the work done to that day.' },
    {
      id: 'reserve', label: 'Profit held back on 31 March 2025', unit: 'rupees', value: c.reserve, tolerance: 1,
      look: 'Choose the fraction from work certified ÷ contract price, cut it for cash, and take the result off the notional profit.',
      fromOwn: (own) => (own.notional ?? 0) - takenFrom(own.notional ?? 0, c.certified, c.price, c.cash),
    },
    { id: 'back', label: 'Value of plant on return to the store', unit: 'rupees', value: back, tolerance: 1, look: `Take ${depPct}% a year for ${months} months off the value on 1 April 2025.` },
    {
      id: 'final', label: 'Profit of the contract for the second year', unit: 'rupees', value: final, tolerance: 1,
      look: 'Debit the work in progress, the materials and the plant brought down and the new costs. Credit the profit held back, what went back to the store and the full contract price.',
      fromOwn: (own) => before + (own.reserve ?? 0) + (own.back ?? 0),
    },
    {
      id: 'total', label: 'Profit on the whole contract', unit: 'rupees', value: total, tolerance: 1,
      look: 'Add the profit taken in the first year to the profit of the second.',
      fromOwn: (own) => (own.notional ?? 0) - (own.reserve ?? 0) + (own.final ?? 0),
    },
    { id: 'bank', label: 'Cash received from the contractee in the second year', unit: 'rupees', value: bank, tolerance: 1, look: `Payments reach ${paidInAll}% of the contract price in all. Take off what had come in by 31 March 2025.` },
  ];

  return {
    prompt: {
      text: `${firm} began a contract for ${work} on 1 April 2024 and finished it on ${day}. The whole work was then certified, and the contractee made a payment that brought the total paid to ${paidInAll}% of the contract price. The rest is due after one year. On ${day} the plant and the unused materials went back to the store.\n\nPrepare for the year ended 31 March 2026 (a) the Contract Account and (b) the Contractee’s Account, and (c) state the profit on the whole contract. Show your working notes.`,
      tables: [
        {
          caption: 'Position on 31 March 2025',
          head: ['Particulars', '₹'],
          rows: [
            ['Contract price', inr(c.price)],
            ['Cost of work done to date', inr(c.cost)],
            ['Work certified', inr(c.certified)],
            ['Cost of work not yet certified', inr(c.uncertified)],
            ['Cash received', inr(c.cash)],
            ['Materials at the site', inr(site)],
            ['Plant at the site, after depreciation', inr(plant)],
          ],
        },
        {
          caption: 'Year ended 31 March 2026',
          head: ['Particulars', '₹'],
          rows: [
            ['Materials sent to the site', inr(materials)],
            ['Wages', inr(wages)],
            ['Direct expenses', inr(direct)],
            ['Head office overheads', inr(office)],
            ['Materials returned to the store', inr(returned)],
          ],
        },
      ],
    },
    conventions: [
      'The cost of work done to 31 March 2025 leaves out the materials and the plant then at the site.',
      `In the second year plant loses value at ${depPct}% a year on its value on 1 April 2025, counted by the month.`,
      `At the end of the first year: ${SHARE_RULE.charAt(0).toLowerCase()}${SHARE_RULE.slice(1)}`,
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Notional profit on 31 March 2025: ${inr(c.certified)} + ${inr(c.uncertified)} − ${inr(c.cost)} = ${inr(c.notional)}.`,
          `2. Profit taken in the first year: ${shareNote(c)}`,
          `3. Profit held back: ${inr(c.notional)} − ${inr(c.taken)} = ${inr(c.reserve)}.`,
          `4. Plant returned: ${inr(plant)} − ${inr(plant)} × ${depPct}% × ${months} ÷ 12 = ${inr(back)}.`,
          `5. Cash received this year: ${paidInAll}% of ${inr(c.price)} − ${inr(c.cash)} = ${inr(bank)}.`,
        ].join('\n'),
      },
      {
        text: '**(a) Contract Account for the year ended 31 March 2026**\nThe work is finished, so the whole balance is profit. Nothing is held back.',
        tables: [
          account('Contract Account', ['₹'], [
            ['To Work in Progress b/d: work certified', c.certified],
            ['To Work in Progress b/d: work not certified', c.uncertified],
            ['To Materials at site b/d', site],
            ['To Plant at site b/d', plant],
            ['To Materials', materials],
            ['To Wages', wages],
            ['To Direct expenses', direct],
            ['To Head office overheads', office],
            ['To Costing Profit and Loss A/c (profit)', final],
          ], [
            ['By Work in Progress b/d: profit held back', c.reserve],
            ['By Stores (materials returned)', returned],
            ['By Plant returned to store', back],
            ['By Contractee’s A/c (contract price)', c.price],
          ]),
        ],
      },
      {
        text: '**(b) Contractee’s Account**',
        tables: [
          account('Contractee’s Account', ['₹'], [['To Contract A/c', c.price]], [
            ['By Balance b/d (cash received in the first year)', c.cash],
            ['By Bank', bank],
            ['By Balance c/d (due after one year)', due],
          ]),
        ],
      },
      { text: `**(c) Profit on the whole contract**\nFirst year ${inr(c.taken)} + second year ${inr(final)} = ${inr(total)}.` },
    ],
    guide: [
      step(0.5, `Notional profit of ${inr(c.notional)} at the end of the first year`),
      step(1, `First-year share, ${FRACTION[c.thirds]} cut for cash, and so ${inr(c.reserve)} held back`),
      step(1, 'Work certified and uncertified brought down on the debit side, and the profit held back on the credit side'),
      step(0.5, 'Materials and plant at the site brought down on the debit side'),
      step(0.5, 'Costs of the second year debited'),
      step(1, `Plant returned credited at ${inr(back)}, after ${months} months’ depreciation`),
      step(0.5, 'Materials returned credited, and the full contract price credited from the Contractee’s Account'),
      step(0.5, `The whole balance, ${inr(final)}, taken as profit`),
      step(1, `Contractee’s Account with last year’s cash brought down, ${inr(bank)} received and ${inr(due)} still due`),
      step(0.5, `Profit on the whole contract, ${inr(total)}`),
    ],
    watch: [
      'Bring down the profit held back. If you forget it, the second year shows too little profit.',
      'Use no fraction in the year the work ends. The fractions are for contracts still under way.',
      'Cash goes to the Contractee’s Account. The Contract Account is credited with the whole price, paid or not.',
    ],
  };
}

/** The second year's profit is found as the profit of the whole contract less the profit already taken. */
function verify(s: DeskSheet): boolean {
  const f = (label: string) => figure(s, label);
  const months = ENDS.find(([day]) => s.prompt.text.includes(`finished it on ${day}`))?.[1] ?? NaN;
  const rate = Number(/at (\d+)% a year/.exec(s.conventions[1] ?? '')?.[1]) / 100;
  const [price, certified, cash] = [f('Contract price'), f('Work certified'), f('Cash received')];
  const plant = f('Plant at the site, after depreciation');
  const wear = (plant * rate * months) / 12;
  const spent = ['Materials sent to the site', 'Wages', 'Direct expenses', 'Head office overheads'].reduce((t, label) => t + (printed(s, label)[0] ?? NaN), 0);
  const total = price - f('Cost of work done to date') - (f('Materials at the site') + spent - f('Materials returned to the store') + wear);
  const notional = certified + f('Cost of work not yet certified') - f('Cost of work done to date');
  const taken = ((notional * (certified * 2 < price ? 1 : 2)) / 3) * (cash / certified);
  const paid = Number(/total paid to (\d+)%/.exec(s.prompt.text)?.[1]) / 100;
  return certified * 4 >= price && agrees(s, { notional, reserve: notional - taken, back: plant - wear, final: total - taken, total, bank: price * paid - cash });
}

export const secondYearUnit = unitOf(6, 'Contract finished in its second year', 'A Contract Account opened with last year’s work in progress, and the Contractee’s Account', { build, verify });
