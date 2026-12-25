/** K06.d1: a whole question. A quality report over three years, what it saved, what it leaves out, and a plan to be judged. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { at, cellsOf, patient, plain, total } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

interface Cast { firm: string; many: string; one: string; fault: string; cure: string; people: string }
const CASTS: readonly Cast[] = [
  { firm: 'Trishul Ladders', many: 'ladders', one: 'ladder', fault: 'a rung that works loose', cure: 'a jig that holds the rungs while they are fixed', people: 'fitters' },
  { firm: 'Komalika Strollers', many: 'strollers', one: 'stroller', fault: 'a wheel that locks', cure: 'a gauge that shows whether the axle is straight', people: 'assemblers' },
  { firm: 'Dhruvika Taps', many: 'taps', one: 'tap', fault: 'a seal that drips', cure: 'a press that seats each seal with the same force', people: 'fitters' },
  { firm: 'Suvidha Wardrobes', many: 'wardrobes', one: 'wardrobe', fault: 'a door that does not close', cure: 'a frame that keeps the hinges in line', people: 'joiners' },
  { firm: 'Kiranmai Lanterns', many: 'lanterns', one: 'lantern', fault: 'a switch that fails', cure: 'a soldering station that keeps its heat', people: 'solderers' },
  { firm: 'Vegavati Bicycles', many: 'bicycles', one: 'bicycle', fault: 'a chain that jumps off', cure: 'a stand that sets the gears before the chain is fitted', people: 'fitters' },
];
const ITEMS = [
  ['Training against faults', 0], ['Help for suppliers', 0],
  ['Tests of incoming parts', 1], ['Final inspection', 1],
  ['Scrap, less its sale value', 2], ['Rework in the works', 2],
  ['Free repairs under warranty', 3], ['Freight for returned goods', 3],
] as const;
const NAMES = ['Prevention', 'Appraisal', 'Internal failure', 'External failure'] as const;
const p1 = (x: number) => `${toDecimals(x, 1)}%`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const avoid = rng.bool();
  // Where the causes were tackled, the finance head is wrong at times and right at others.
  const trial = avoid && rng.bool();
  const s1 = rng.pick([40_000, 60_000, 80_000]);
  const sales = [s1, s1 * 1.1, s1 * 1.25];
  const r = (lo: number, hi: number) => rng.int(lo, hi);
  // Tenths of a per cent of sales for each item and year.
  const k = avoid
    ? [[r(1, 2), r(4, 5), r(7, 9)], [r(1, 2), r(3, 4), r(5, 7)], [r(4, 6), r(4, 6), r(4, 5)], [r(7, 9), r(7, 9), r(6, 8)], [r(15, 19), r(11, 13), r(6, 8)], [r(13, 17), r(9, 11), r(4, 7)], [r(18, 24), r(12, 15), r(5, 8)], [r(7, 10), r(5, 6), r(2, 4)]]
    : [[r(1, 2), r(1, 2), r(1, 2)], [r(1, 2), r(1, 2), r(1, 2)], [r(3, 4), r(6, 7), r(9, 11)], [r(6, 7), r(9, 11), r(13, 15)], [r(9, 11), r(13, 15), r(16, 18)], [r(8, 10), r(11, 13), r(14, 16)], [r(26, 32), r(16, 19), r(8, 11)], [r(12, 14), r(7, 9), r(4, 5)]];
  const v = k.map((row) => row.map((x, y) => Math.round((x * at(sales, y)) / 1000)));
  const groups = [0, 1, 2, 3].map((g) => [0, 1, 2].map((y) => total(ITEMS.map((it, i) => (it[1] === g ? at(at(v, i), y) : 0)))));
  const tot = [0, 1, 2].map((y) => total(groups.map((g) => at(g, y))));
  const share = (g: readonly number[], y: number) => (100 * at(g, y)) / at(sales, y);
  const faulty = avoid ? [r(58, 66), r(38, 44), r(17, 24)] : [r(58, 62), r(59, 63), r(58, 62)];
  const expected = (at(tot, 0) * at(sales, 2)) / at(sales, 0);
  const saved = expected - at(tot, 2);
  const back = rng.step(400, 1200, 100);
  const gone = rng.pick([20, 25, 30, 40]);
  const more = rng.pick([2, 3]);
  const each = rng.pick([400, 500, 600, 800, 1000]);
  const lost = (back * gone * more * each) / 100 / 1000;
  const ext = at(at(groups, 3), 2) + lost;
  const fail = [0, 2].map((y) => at(at(groups, 2), y) + at(at(groups, 3), y));
  if (!clean(expected, saved, lost, ext, ...tot, ...v.flat()) || saved < 0.03 * expected) return null;
  const upPrev = share(at(groups, 0), 2) - share(at(groups, 0), 0);
  const downFail = (100 * at(fail, 0)) / at(sales, 0) - (100 * at(fail, 1)) / at(sales, 2);
  // Half of the final inspection, what a returned piece costs with lost buyers, and how many more of them eat up the saving.
  const half = at(at(v, 3), 2) / 2;
  const perBack = Math.round((ext * 1000) / back);
  const room = Math.floor((half * 1000) / perBack);
  const plan = trial
    ? `halve the final inspection, “as far fewer faulty ${c.many} are made now”`
    : avoid
    ? `cut training and the help for suppliers back to their share of year 1, “as few faults are left”`
    : `double the final inspection once more, “as it has kept faults away from our buyers”`;
  const words = rng.shuffle(ITEMS.map((_, i) => i));
  return {
    prompt: {
      text: `${c.firm} makes ${c.many}. The most frequent fault is ${c.fault}. At the end of year 1 the firm began a quality programme. ${avoid ? `It taught its ${c.people}, bought ${c.cure}, and sent engineers to its suppliers.` : `It hired inspectors and bought testing gear. The way of working stayed as it was. ${c.cure.charAt(0).toUpperCase()}${c.cure.slice(1)} was proposed by the ${c.people}, but not bought.`} The table shows its costs of quality, in ₹ thousand.\n\nIn year 3, ${num(back)} ${c.many} came back from buyers. The sales office reckons that ${gone}% of these buyers will never return, and that each of them would have bought ${more} more ${c.many} with a contribution of ${inr(each)} each. This is not in the table.\n\nThe finance head now wants to ${plan}.\n\n(a) Group the costs and show each group as a percentage of sales for the three years.\n(b) How much lower is the total in year 3 than it would be at the share of year 1?\n(c) What contribution is lost with the buyers of year 3, and what do external failures cost with it?\n(d) What has the programme achieved, and what do you say to the finance head? Give reasons from the figures and from the case.`,
      tables: [{ caption: 'Sales and costs of quality (₹ thousand)', head: ['Item', 'Year 1', 'Year 2', 'Year 3'], rows: [['Sales', ...sales.map(num)], ...words.map((i) => [at(ITEMS, i)[0], ...at(v, i).map(num)]), ['Goods made with a fault', ...faulty.map((f) => `${toDecimals(f / 10, 1)}%`)]] }],
    },
    conventions: ['Percentages of sales to one decimal place. Ignore interest and tax.', 'Prices have not changed over the three years.'],
    checkpoints: [
      plain('t1', 'Total costs of quality in year 1 (₹ thousand)', at(tot, 0), 'All eight items of year 1. The share of faulty goods is not a cost.'),
      plain('t3', 'Total costs of quality in year 3 (₹ thousand)', at(tot, 2), 'All eight items of year 3.'),
      plain('f3', 'Internal and external failures in year 3 (₹ thousand)', at(fail, 1), 'Scrap, rework, repairs and freight.'),
      plain('saved', 'Saving in year 3 against the share of year 1 (₹ thousand)', saved, 'Bring the total of year 1 to the sales of year 3 before you compare.', (own) => ((own.t1 ?? 0) * at(sales, 2)) / at(sales, 0) - (own.t3 ?? 0), 1),
      plain('lost', 'Contribution lost with buyers (₹ thousand)', lost, 'Buyers lost, times pieces, times contribution. Then turn rupees into thousands.'),
      plain('ext', 'External failures of year 3 with lost contribution (₹ thousand)', ext, 'Add the estimate to the two external items.', (own) => at(at(groups, 3), 2) + (own.lost ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Costs by group**',
        tables: [
          { caption: 'Costs of quality (₹ thousand)', head: ['Group', 'Year 1', 'Year 2', 'Year 3'], rows: [...groups.map((g, i) => [at(NAMES, i), ...g.map(num)]), ['**Total**', ...tot.map((t) => `**${num(t)}**`)]] },
          { caption: 'Share of sales', head: ['Group', 'Year 1', 'Year 2', 'Year 3'], rows: [...groups.map((g, i) => [at(NAMES, i), ...[0, 1, 2].map((y) => p1(share(g, y)))]), ['**Total**', ...[0, 1, 2].map((y) => `**${p1(share(tot, y))}**`)]] },
        ],
      },
      { text: `Training and help for suppliers are prevention. Tests of parts and final inspection are appraisal. Scrap and rework are internal failures, and free repairs and freight for returns are external ones. Failures of year 3: ${num(at(at(groups, 2), 2))} + ${num(at(at(groups, 3), 2))} = **${num(at(fail, 1))}** thousand.` },
      { text: `**(b) Saving in year 3**\nAt the share of year 1: ${num(at(tot, 0))} × ${num(at(sales, 2))} ÷ ${num(at(sales, 0))} = ${num(expected)}.\nActual: ${num(at(tot, 2))}. Saving: **${num(saved)}**, that is ${inr(saved * 1000)}.${at(tot, 2) > at(tot, 0) ? ' The plain amounts rose, but only because sales grew by 25%.' : ` The plain amounts differ by ${num(at(tot, 0) - at(tot, 2))} and hide a part of it, as sales have grown by 25%.`}` },
      { text: `**(c) Lost buyers**\n${num(back)} × ${gone}% = ${num((back * gone) / 100)} buyers; × ${more} ${c.many} × ${inr(each)} = ${inr(lost * 1000)}, or **${num(lost)}** thousand.\nExternal failures: ${num(at(at(groups, 3), 2))} + ${num(lost)} = **${num(ext)}** thousand. The contribution is an estimate and belongs in the quality report. It is not taken off the reported profit again.` },
      {
        text: [
          '**(d) What was achieved, and the advice**',
          avoid
            ? `**The causes were tackled.** Prevention rose from ${p1(share(at(groups, 0), 0))} to ${p1(share(at(groups, 0), 2))} of sales. Failures fell from ${p1((100 * at(fail, 0)) / at(sales, 0))} to ${p1((100 * at(fail, 1)) / at(sales, 2))} of sales. Goods with a fault fell from ${toDecimals(at(faulty, 0) / 10, 1)}% to ${toDecimals(at(faulty, 2) / 10, 1)}%. Fewer faults are made, inside and outside.`
            : `**Faults are found, but still made.** Appraisal rose from ${p1(share(at(groups, 1), 0))} to ${p1(share(at(groups, 1), 2))} of sales. External failures fell from ${p1(share(at(groups, 3), 0))} to ${p1(share(at(groups, 3), 2))}, while internal ones rose from ${p1(share(at(groups, 2), 0))} to ${p1(share(at(groups, 2), 2))}. The share of goods with a fault stands at ${toDecimals(at(faulty, 2) / 10, 1)}%, hardly another figure than the ${toDecimals(at(faulty, 0) / 10, 1)}% of year 1. The tests have moved faults from the buyer to the works, where they are cheaper. This explains the saving.`,
          trial
            ? `**Agree, but step by step.** With so few faults, each test finds less for its money. Half of the final inspection is ${num(half)} thousand a year, if it is really no longer paid. A ${c.one} sent back costs ${num(ext)} thousand ÷ ${num(back)} = about ${inr(perBack)}, lost buyers included. So the saving would be gone if about ${num(room)} more ${c.many} a year came back. The firm should begin with a part of the ${c.many} and stop if returns grow.`
            : avoid
            ? `**Do not cut prevention.** Few faults are left because of this work. The cut would save about ${p1(upPrev)} of sales at once. If failures went back to their old share, ${p1(downFail)} of sales would be lost. The harm would come late, so the first report would even look good.`
            : `**Do not double the inspection. Put the next money into prevention**, which gets only ${p1(share(at(groups, 0), 2))} of sales. The first candidate is ${c.cure}, as the ${c.people} proposed. It works on the most frequent fault, ${c.fault}. Its price is not given. The firm must ask for it and set it against failures of ${num(at(fail, 1))} thousand a year. More inspectors would find more, but the ${c.one} would still have to be repaired or thrown away.`,
          trial
            ? `**Leave prevention as it is.** Training and help for suppliers are the reason why fewer faults are made. If they were cut together with the tests, faults would come back and nobody would catch them. The lost buyers, ${num(lost)} thousand, show how dear each fault is that gets out.`
            : avoid
            ? `**What could be cut later is inspection.** With so few faults, each test finds less for its money. The firm can try smaller samples and watch the returns. The lost buyers, ${num(lost)} thousand, show that the most frequent fault, ${c.fault}, is still worth some effort.`
            : `**Keep the present tests for the time being.** They protect buyers, and lost buyers cost another ${num(lost)} thousand. When fewer faults are made, the tests can be made smaller step by step.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Eight items in the right four groups'),
      step(1, 'Totals and shares of sales for three years'),
      step(1, `Total of year 1 brought to the sales of year 3: ${num(expected)} thousand`),
      step(0.5, `Saving of ${num(saved)} thousand`),
      step(0.5, `Lost contribution of ${num(lost)} thousand, at contribution and not at price`),
      step(0.5, 'External failures with the lost contribution, shown as an estimate'),
      step(1, avoid ? 'What was achieved: more prevention, fewer faults made, both failure groups lower' : 'What was achieved: faults caught in the works, but as many made as before'),
      step(1, trial ? 'Clear advice: a smaller inspection as a trial, with the saving set against what a return costs' : avoid ? 'Clear advice against the cut, with prevention and failures compared' : `Clear advice against more inspection and for prevention, such as ${c.cure}, once its price is known`),
      step(0.5, trial ? 'Prevention kept, and returns watched' : avoid ? 'Where money could be saved instead: smaller samples in the tests' : 'Tests kept until fewer faults are made'),
    ],
    watch: [
      'The share of faulty goods is not a cost. Do not add it, but use it in part (d). It tells whether fewer faults are made.',
      'Do not compare the totals of two years with different sales.',
      'Count lost sales at their contribution, not at the price.',
      'Part (d) asks for a decision. A list of figures without one earns half.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const sales = cellsOf(s, 'Sales');
  const y = (i: number, ...names: string[]) => names.reduce((a, name) => a + at(cellsOf(s, name), i), 0);
  const inside = ['Scrap, less its sale value', 'Rework in the works'];
  const outside = ['Free repairs under warranty', 'Freight for returned goods'];
  const rest = ['Training against faults', 'Help for suppliers', 'Tests of incoming parts', 'Final inspection'];
  const all = [...inside, ...outside, ...rest];
  const lost = (grab(s, /year 3, ([\d,]+) /) * (grab(s, /that (\d+)% of these/) / 100) * grab(s, /bought (\d) more/) * grab(s, /contribution of ₹ ([\d,]+)/)) / 1000;
  const t1 = y(0, ...all);
  const t3 = y(2, ...all);
  const fewer = at(cellsOf(s, 'Goods made with a fault'), 2) < 0.6 * at(cellsOf(s, 'Goods made with a fault'), 0);
  const cutsTests = s.prompt.text.includes('halve the final inspection');
  return (!cutsTests || fewer) && (s.answer[4]?.text ?? '').includes(cutsTests ? '**Agree, but step by step.**' : fewer ? '**Do not cut prevention.**' : '**Do not double the inspection.')
    && agrees(s, { t1, t3, f3: y(2, ...inside, ...outside), saved: Math.round((t1 / at(sales, 0) - t3 / at(sales, 2)) * at(sales, 2)), lost, ext: y(2, ...outside) + lost });
}

export const reportUnit = unitsFor('K06')(1, 'Three years of quality costs', 'Report by groups and shares of sales, saving against the old share, lost buyers, and an answer to the finance head', { build: patient(build, 60), verify });
