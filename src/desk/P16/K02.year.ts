/** K02.d2: a unit cost last year and this year. What prices and volume alone would have done, what the firm did better, what will last, and an answer to the head. */
import { costToBeExpected } from '@/engine/strategic/costProgramme';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, patient } from './K16.kit';
import { agrees, at, clean, grab, inr, num, pickFirm, step, unitsFor } from './K27.kit';

const TRADES = [
  ['blankets', 'blanket', 'wool', 'kg'], ['wooden stools', 'stool', 'wood', 'kg'], ['brass lamps', 'lamp', 'brass', 'kg'], ['cane baskets', 'basket', 'cane', 'kg'], ['cotton rugs', 'rug', 'yarn', 'kg'],
] as const;

function build(rng: Rng): DeskSheet | null {
  const [goods, one, stuff, unit] = rng.pick(TRADES);
  const lucky = rng.bool();
  const n0 = rng.pick([20_000, 24_000, 25_000, 30_000, 40_000, 50_000]);
  const n1 = (n0 * (lucky ? rng.pick([120, 125, 150]) : rng.pick([75, 80]))) / 100;
  const fixedUnit = rng.step(30, 90, 5);
  const fixed = n0 * fixedUnit;
  const [q0, q1] = rng.pick([[4, 3.8], [5, 4.5], [4, 3.5], [5, 4.8], [3, 2.8], [6, 5.5]] as const);
  const k0 = rng.step(20, 60, 5);
  const k1 = k0 + (lucky ? -1 : 1) * rng.step(2, 10, 1);
  const [h0, h1] = rng.pick([[2, 1.8], [2, 2.1], [3, 2.8], [2.5, 2.4], [2, 2.2], [4, 3.6]] as const);
  const wage = rng.step(40, 80, 10);
  const later = rng.int(1, 4) * n1;
  const before = q0 * k0 + h0 * wage + fixed / n0;
  const now = q1 * k1 + h1 * wage + (fixed - later) / n1;
  const r = (x: number) => Math.round(x * 1000) / 1000;
  const expected = r(costToBeExpected({ variable: q0 * k0 + h0 * wage, priceChange: q0 * (k1 - k0), fixed, units: n1 }));
  const better = r(expected - now);
  const lasting = r(better - later / n1);
  const total = r(lasting * n1);
  const [byStuff, byHours] = [r((q0 - q1) * k1), r((h0 - h1) * wage)];
  if (!clean(r(before), r(now), expected, better, lasting, total, fixed / n1, r(q1 * k1), r(h1 * wage), byStuff, Math.abs(byHours)) || Math.abs(before - now) < 5) return null;
  if (lucky ? before - now < lasting + 10 : now <= before + 4) return null;
  const move = Math.abs(r(before - now));
  const claim = lucky
    ? `“Our programme has cut the cost of a ${one} by ${inr(move)}. The work is done, and we can stop the weekly reports.”`
    : `“We ran a cost programme all year, and a ${one} costs ${inr(move)} more than before. The programme has failed, and I will end it.”`;
  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${goods}. It has run a cost programme for a year. The table shows both years.\n\nThe fixed costs are lower this year only because repairs for ${inr(later)} were put off until next year. The output follows the orders of the market, which the programme does not touch.\n\nThe head says: ${claim}\n\n(a) Find the cost of a ${one} in both years.\n(b) What would a ${one} have cost this year without any programme, that is, with the methods of last year, the prices and the output of this year, and the repairs done?\n(c) How much of the change is a lasting cost reduction, for each ${one} and for the output of this year?\n(d) Answer the head. Say in which line the programme has worked, and what the firm should do now.`,
      tables: [{
        caption: 'Two years',
        head: ['Item', 'Last year', 'This year'],
        rows: [
          ['Units made and sold', num(n0), num(n1)],
          [`${stuff.charAt(0).toUpperCase()}${stuff.slice(1)} a unit, in ${unit}`, String(q0), String(q1)],
          [`Price of ${stuff} (₹ a ${unit})`, num(k0), num(k1)],
          ['Hours of labour a unit', String(h0), String(h1)],
          ['Wages an hour (₹)', num(wage), num(wage)],
          ['Fixed costs of the year (₹)', num(fixed), num(fixed - later)],
        ],
      }],
    },
    conventions: ['Quality has not changed. There are no stocks at the start or at the end of a year.'],
    checkpoints: [
      amount('before', `Cost of a ${one} last year`, r(before), 'Material, wages, and fixed costs over the units of the year.'),
      amount('now', `Cost of a ${one} this year`, r(now), 'Use the figures of the second column only.'),
      amount('expected', `Cost of a ${one} to be expected without a programme`, expected, 'Old quantities, new price, full fixed costs, new output.'),
      amount('lasting', `Lasting cost reduction of a ${one}`, lasting, 'What the firm did better, less what will come back.', (o) => (o.expected ?? 0) - (o.now ?? 0) - later / n1),
      amount('total', 'Lasting cost reduction for the output of this year', total, 'Times the units of this year.', (o) => (o.lasting ?? 0) * n1),
    ],
    answer: [
      {
        text: '**(a) and (b) Three costs**',
        tables: [{
          caption: `Cost of a ${one} (₹)`,
          head: ['', 'Last year', 'Expected this year', 'Actual this year'],
          rows: [
            [stuff.charAt(0).toUpperCase() + stuff.slice(1), num(r(q0 * k0)), num(r(q0 * k1)), num(r(q1 * k1))],
            ['Wages', num(r(h0 * wage)), num(r(h0 * wage)), num(r(h1 * wage))],
            ['Fixed costs', num(fixedUnit), num(fixed / n1), num((fixed - later) / n1)],
            ['**Cost of a unit**', num(r(before)), num(expected), num(r(now))],
          ],
        }],
      },
      {
        text: [
          '**(c) What will last**',
          `The firm stands ${inr(expected)} − ${inr(r(now))} = ${inr(better)} better than had to be expected. Of this, ${inr(later)} ÷ ${num(n1)} = ${inr(later / n1)} ${later / n1 === 1 ? 'is' : 'are'} repairs put off, and they come back.`,
          `Lasting: ${inr(better)} − ${inr(later / n1)} = **${inr(lasting)}** a ${one}, or ${num(n1)} × ${inr(lasting)} = **${inr(total)}** in the year.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Answer to the head**',
          lucky
            ? `**The programme has worked, but it saved ${inr(lasting)} and not ${inr(move)} a ${one}.** The rest comes from cheaper ${stuff}, from a year with ${num(n1 - n0)} more units, and from repairs that are still to be paid. If the price and the orders turn, most of it is gone.`
            : `**The programme has not failed.** Without it, a ${one} would have cost ${inr(expected)}. It lowered the cost for good by ${inr(lasting)}. Dearer ${stuff} and ${num(n0 - n1)} fewer units hide this. Neither of them is the fault of the programme.`,
          `- **${stuff.charAt(0).toUpperCase()}${stuff.slice(1)}:** ${q1} in place of ${q0} ${unit}, worth ${inr(byStuff)} a ${one} at the price of this year. Here the programme has worked.`,
          byHours > 0
            ? `- **Labour:** ${h1} in place of ${h0} hours, worth ${inr(byHours)} a ${one}. Here it has worked as well.`
            : `- **Labour:** ${h1} in place of ${h0} hours. This costs ${inr(-byHours)} a ${one} more. The firm should ask whether the saving of ${stuff} takes longer, or whether the work has become slower.`,
          `- **What to do now:** ${lucky ? 'keep the weekly reports. The lower use has to become the standard, and control must hold it.' : 'go on with the programme, and make the lower use the standard, so that control can hold it.'} Do the repairs before they lead to a breakdown.${lucky ? '' : ' For the empty plant the firm needs orders. No cost programme can bring these.'}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Cost of last year: ${inr(r(before))}`),
      step(0.5, `Cost of this year: ${inr(r(now))}`),
      step(1, `Cost to be expected: ${inr(expected)}, with old quantities and the new price`),
      step(0.5, 'Fixed costs spread over the new output, with the repairs in'),
      step(0.5, `Repairs taken off as a saving that comes back: ${inr(later / n1)}`),
      step(1, `Lasting reduction: ${inr(lasting)} a unit and ${inr(total)} in the year`),
      step(1, 'The claim of the head corrected with the figures'),
      step(1, `${stuff.charAt(0).toUpperCase()}${stuff.slice(1)} and labour looked at one by one`),
      step(1, 'Next steps: a new standard, control and the repairs'),
    ],
    watch: [
      'Do not compare the two years as they stand. Price and volume have moved as well.',
      'The expected cost keeps the old quantities. Only what the programme did not cause is changed.',
      'Repairs that are put off are a debt and not a saving.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (row: number, col: number) => at(s, 0, row, col);
  const [n0, n1] = [f(0, 1), f(0, 2)];
  const q = (row: number, col: number) => Number(s.prompt.tables![0]!.rows[row]![col]);
  const later = grab(s, /repairs for ₹ ([\d,]+) were/);
  const r = (x: number) => Math.round(x * 1000) / 1000;
  const before = q(1, 1) * f(2, 1) + q(3, 1) * f(4, 1) + f(5, 1) / n0;
  const now = q(1, 2) * f(2, 2) + q(3, 2) * f(4, 2) + f(5, 2) / n1;
  // Line by line: what less material and fewer hours are worth at the prices of this year.
  const lasting = (q(1, 1) - q(1, 2)) * f(2, 2) + (q(3, 1) - q(3, 2)) * f(4, 2);
  const expected = now + lasting + later / n1;
  const text = s.answer.map((p) => p.text).join('\n');
  if (f(5, 1) - f(5, 2) !== later || text.includes('has not failed') !== now > before) return false;
  return agrees(s, { before: r(before), now: r(now), expected: r(expected), lasting: r(lasting), total: r(lasting * n1) });
}
export const yearUnit = unitsFor('K02')(2, 'Did the programme work?', 'Two years compared after price, volume and late repairs are taken out, and an answer to a head who praises or blames too soon', { build: patient(build, 400), verify });
