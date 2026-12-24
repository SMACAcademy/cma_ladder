/** K31.d3: the efficiency ratio of a firm moves one way and the ratios of both its shops the other way, and a manager has read only the first. */
import { jointEfficiency } from '@/engine/strategic/hourRatios';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, at, cap, clean, grab, inr, num, percentCheck, pickFirm, plainCheck, rupeeCheck, statement, step, unitsFor } from './K27.kit';

const unitOf = unitsFor('K31');

const TRADES = [
  { goods: 'iron gates', first: 'Welding', second: 'Painting', change: 'more customers now want their gates painted', back: 'more customers now paint their gates themselves' },
  { goods: 'school bags', first: 'Cutting', second: 'Stitching', change: 'a new bag needs less cutting and much more stitching', back: 'a new bag needs more cutting and much less stitching' },
  { goods: 'wooden toys', first: 'Sawing', second: 'Carving', change: 'more shops now order carved toys', back: 'more shops now order plain toys' },
  { goods: 'brass lamps', first: 'Casting', second: 'Polishing', change: 'hotels now order lamps with a fine polish', back: 'hotels now order lamps without a fine polish' },
  { goods: 'leather belts', first: 'Pressing', second: 'Sewing', change: 'belts sewn by hand now sell better', back: 'belts without a seam now sell better' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const t = rng.pick(TRADES);
  // Either both shops became quicker and the firm slower, or the other way round.
  const quicker = rng.bool();
  const change = quicker ? t.change : t.back;
  const [from, to] = quicker ? [t.first, t.second] : [t.second, t.first];
  const total = rng.step(6000, 16_000, 1000);
  const [quick, slow] = [rng.pick([105, 108, 110, 112, 115]), rng.pick([75, 80, 82, 84, 85])];
  const [upQuick, upSlow] = [rng.pick([1, 2, 3]), rng.pick([1, 2, 3, 4])].map((x) => (quicker ? x : -x)) as [number, number];
  const [large, small] = [rng.pick([0.7, 0.75, 0.8]), rng.pick([0.3, 0.35, 0.4, 0.45])];
  const [share1, share2] = quicker ? [large, small] : [small, large];
  const [h1, h2] = [[total * share1, total * (1 - share1)], [total * share2, total * (1 - share2)]] as [[number, number], [number, number]];
  const s1 = [(h1[0] * quick) / 100, (h1[1] * slow) / 100] as const;
  const s2 = [(h2[0] * (quick + upQuick)) / 100, (h2[1] * (slow + upSlow)) / 100] as const;
  const [r1, r2, r3, r4] = [...h1, ...h2].map(Math.round) as [number, number, number, number];
  const [before, after] = [Math.round((s1[0] + s1[1]) * 1e6) / 1e6, Math.round((s2[0] + s2[1]) * 1e6) / 1e6];
  const expected = (h2[0] * quick + h2[1] * slow) / 100;
  // By the hours moved, and by the pace: the two always pull in opposite ways.
  const [byMove, byPace] = [Math.abs(before - expected), Math.abs(after - expected)];
  const rate = rng.step(40, 120, 10);
  const all = [...h1, ...h2, ...s1, ...s2, expected, byMove, byPace].map((x) => Math.round(x * 1e6) / 1e6);
  if (!clean(...all) || (quicker ? after >= before : after <= before)) return null;
  const [joint1, joint2] = [jointEfficiency([{ worked: h1[0], standard: s1[0] }, { worked: h1[1], standard: s1[1] }]), jointEfficiency([{ worked: h2[0], standard: s2[0] }, { worked: h2[1], standard: s2[1] }])];
  const p = (x: number) => `${Math.round(x * 100) / 100}%`;
  const c = (x: number) => num(Math.round(x));

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${t.goods} in two shops, ${t.first} and ${t.second}. The people of both shops get a bonus that follows the efficiency ratio **of the firm**. ${cap(change)}. So in June people and hours were moved from ${from} to ${to}. The standard times were not changed.\n\nThe general manager reports: ${quicker ? `“The efficiency ratio has fallen, so people have become slower. The bonus will be cut in both shops, and nobody else is to be moved to ${to}.”` : `“The efficiency ratio has risen, so people have become quicker. The bonus will be raised in both shops, and still more people are to be moved to ${to}.”`} Fixed overheads are absorbed at ${inr(rate)} a standard hour.\n\n(a) Work out the efficiency ratio of each shop and of the firm for both months.\n(b) How many standard hours would the hours of June have brought at the ratios of May? Use this to split the change in the output into the effect of moving the hours and the effect of the pace.\n(c) What does the change in pace mean in fixed overheads absorbed?\n(d) Judge both decisions of the general manager.`,
      tables: [
        {
          head: ['Shop and month', 'Hours worked', 'Standard hours of the output'],
          rows: [[`${t.first}, May`, num(r1), c(s1[0])], [`${t.second}, May`, num(r2), c(s1[1])], [`${t.first}, June`, num(r3), c(s2[0])], [`${t.second}, June`, num(r4), c(s2[1])]],
        },
      ],
    },
    conventions: ['Give the ratios of the firm to two decimal places. Efficiency ratio = standard hours of the output ÷ hours worked.'],
    checkpoints: [
      percentCheck('first', `Efficiency ratio of ${t.first} in June`, quick + upQuick, 'Standard hours ÷ hours worked of this shop.'),
      percentCheck('second', `Efficiency ratio of ${t.second} in June`, slow + upSlow, 'Standard hours ÷ hours worked of this shop.'),
      plainCheck('expected', 'Standard hours from the hours of June at the ratios of May, in hours', Math.round(expected), 'Hours of June × ratio of May, for each shop.'),
      plainCheck('moved', `Standard hours ${quicker ? 'lost' : 'gained'} by moving the hours, in hours`, Math.round(byMove), 'Output of May against the figure before.', (own) => Math.abs(before - (own.expected ?? 0))),
      plainCheck('pace', `Standard hours ${quicker ? 'gained by the better' : 'lost by the slower'} pace, in hours`, Math.round(byPace), 'Output of June against what the ratios of May would have brought.', (own) => Math.abs(after - (own.expected ?? 0))),
      rupeeCheck('worth', quicker ? 'Fixed overheads absorbed through the better pace' : 'Fixed overheads not absorbed because of the slower pace', Math.round(byPace) * rate, 'Hours from the pace × fixed overheads a standard hour.', (own) => (own.pace ?? 0) * rate),
    ],
    answer: [
      {
        text: '**(a) Efficiency ratios**',
        tables: [
          statement('Standard hours ÷ hours worked', ['May', 'Ratio', 'June', 'Ratio of June'], [
            [t.first, `${c(s1[0])} ÷ ${num(r1)}`, p(quick), `${c(s2[0])} ÷ ${num(r3)}`, p(quick + upQuick)],
            [t.second, `${c(s1[1])} ÷ ${num(r2)}`, p(slow), `${c(s2[1])} ÷ ${num(r4)}`, p(slow + upSlow)],
            ['**Firm**', `${c(before)} ÷ ${num(total)}`, p(joint1), `${c(after)} ÷ ${num(total)}`, p(joint2)],
          ]),
        ],
      },
      { text: `**Both shops became ${quicker ? 'quicker, and the ratio of the firm fell' : 'slower, and the ratio of the firm rose'}.**` },
      {
        text: `**(b) Hours moved and pace**\nHours of June at the ratios of May: ${num(r3)} × ${p(quick)} + ${num(r4)} × ${p(slow)} = ${c(expected)} standard hours.`,
        tables: [
          statement('Output in standard hours', ['Working', 'Hours'], [
            ['Output of May', null, Math.round(before)],
            [`Hours moved to the shop with the ${quicker ? 'lower' : 'higher'} ratio`, `${c(expected)} − ${c(before)}`, Math.round(expected - before)],
            [`${quicker ? 'Better' : 'Slower'} pace in both shops`, `${c(after)} − ${c(expected)}`, Math.round(after - expected)],
            ['**Output of June**', null, Math.round(after)],
          ]),
        ],
      },
      { text: `**(c) The change in pace in rupees**\n${c(byPace)} standard hours × ${inr(rate)} = ${inr(Math.round(byPace) * rate)} ${quicker ? 'more' : 'less'} of fixed overheads absorbed.` },
      {
        text: [
          '**(d) The two decisions**',
          `- **The ${quicker ? 'cut in the bonus is not fair' : 'higher bonus has not been earned'}.** The people of ${t.first} went from ${p(quick)} to ${p(quick + upQuick)}, and those of ${t.second} from ${p(slow)} to ${p(slow + upSlow)}. The ratio of the firm ${quicker ? 'fell' : 'rose'} only because ${num(Math.abs(r4 - r2))} hours moved to ${to}.`,
          `- **A better rule:** let the bonus of each shop follow its own ratio. Then nobody ${quicker ? 'loses' : 'gains'} by a move that the firm has decided.${quicker ? '' : ' Ask both shops why their pace fell.'}`,
          `- **The ${quicker ? 'stop on moving people does' : 'wish to move still more people does'} not follow from the ratios.** The hours were moved because ${change}. Whether this pays is a question of the contribution of these orders, and a control ratio does not answer it.`,
          `- **Look at the standard times.** One shop lies well above 100% and the other well below. The times may be loose in ${t.first} and tight in ${t.second}. If so, the hours moved look ${quicker ? 'worse' : 'better'} than they are.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Ratios of the shops: ${p(quick)} to ${p(quick + upQuick)}, and ${p(slow)} to ${p(slow + upSlow)}`),
      step(1, `Ratio of the firm: ${p(joint1)} to ${p(joint2)}`),
      step(1, `${c(expected)} standard hours at the ratios of May`),
      step(0.5, `${c(byMove)} standard hours ${quicker ? 'lost' : 'gained'} by moving the hours`),
      step(0.5, `${c(byPace)} standard hours ${quicker ? 'gained' : 'lost'} by the pace`),
      step(0.5, `The change in pace stands for ${inr(Math.round(byPace) * rate)}`),
      step(1, `The ${quicker ? 'cut in the bonus is unfair' : 'higher bonus is not earned'}, with the ratios of both shops as proof`),
      step(0.5, 'A bonus on the ratio of the own shop'),
      step(1, 'The move is judged by the contribution of the orders, or the standard times are questioned'),
    ],
    watch: [
      'The ratio of the firm is all standard hours ÷ all hours worked. It is not the average of the two ratios.',
      'In part (b), use the hours of June with the ratios of May, and not the other way round.',
      `Say plainly that ${quicker ? 'nobody became slower' : 'both shops became slower'}. This is the answer that the general manager needs first.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [h, o] = [1, 2].map((col) => [0, 1, 2, 3].map((r) => at(s, 0, r, col))) as [[number, number, number, number], [number, number, number, number]];
  const [may, june] = [o[0] + o[1], o[2] + o[3]];
  const expected = Math.round((h[2] * o[0]) / h[0] + (h[3] * o[1]) / h[1]);
  // The ratio of the firm moved against the ratios of both shops, as the general manager's words say.
  const way = s.prompt.text.includes('ratio has fallen') ? 1 : -1;
  if (h[0] + h[1] !== h[2] + h[3] || way * (may - june) <= 0 || way * (o[2] / h[2] - o[0] / h[0]) <= 0 || way * (o[3] / h[3] - o[1] / h[1]) <= 0) return false;
  return agrees(s, { first: (100 * o[2]) / h[2], second: (100 * o[3]) / h[3], expected, moved: way * (may - expected), pace: way * (june - expected), worth: way * (june - expected) * grab(s, /absorbed at ₹ ([\d,]+) a standard hour/) });
}
export const shopsUnit = unitOf(3, 'Two shops and one ratio', 'Ratios of two shops and of the firm, the effect of moving hours apart from the pace, and two decisions judged', { build, verify });
