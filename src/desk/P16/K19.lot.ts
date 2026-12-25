/** K19.d2: a sample from a lot. Revised chance that the lot is bad, the chance at which checking pays, and a rule for the checker. */
import type { Rng } from '@/generators/rng';
import { roundTo, toDecimals } from '@/engine/math/round';
import { sampleChance } from '@/engine/strategic/doubt';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Lekhani Pens', part: 'clip', many: 'clips', harm: 'A buyer who is annoyed by a loose clip may choose another make next time.' },
  { firm: 'Madhur Radios', part: 'switch', many: 'switches', harm: 'Buyers who had to send back a radio tell others about it.' },
  { firm: 'Gati Scooters', part: 'seat cover', many: 'seat covers', harm: 'A dealer who sees a torn seat cover may doubt the rest of the scooter.' },
  { firm: 'Amit Kitchens', part: 'drawer handle', many: 'drawer handles', harm: 'A handle that comes off in the first week makes the whole kitchen look poor.' },
  { firm: 'Nayana Lamps', part: 'shade', many: 'shades', harm: 'Shops that get many complaints may stop ordering.' },
  { firm: 'Vayu Fans', part: 'speed knob', many: 'speed knobs', harm: 'The good name of the fan suffers with each repair.' },
] as const;
const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const P3 = (x: number) => toDecimals(x, 3);
const WORDS = ['none', 'one', 'two', 'three'] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const [g, b] = rng.pick([[2, 15], [2, 20], [4, 20], [5, 25], [3, 15], [5, 30]] as const);
  const p = rng.pick([10, 15, 20, 25, 30]);
  const n = rng.pick([10, 12, 15, 20]);
  const lot = rng.pick([2000, 4000, 5000, 10000]);
  const late = rng.pick([40, 50, 60, 80, 100, 120]);
  const chk = rng.step(2, 12, 1);
  const turn = ((100 * chk) / late - g) / (b - g);
  if (turn < 0.12 || turn > 0.85) return null;
  const like = [b, g].map((q) => {
    const xs = [0, 1, 2].map((k) => roundTo(sampleChance(n, k, q / 100), 3));
    return [...xs, roundTo(1 - xs.reduce((x, y) => x + y, 0), 3)];
  });
  const joint = [0, 1, 2, 3].map((k) => [near(1000 * p * at(at(like, 0), k)), near(1000 * (100 - p) * at(at(like, 1), k))] as const);
  const now = joint.map(([x, y]) => roundTo((100 * x) / (x + y), 1));
  if (joint.some(([x, y]) => x + y === 0) || now.some((x) => Math.abs(x - 100 * turn) < 3)) return null;
  const from = now.findIndex((x) => x > 100 * turn);
  if (from < 1) return null;
  const k = rng.pick([from - 1, from].filter((x) => x <= 2));
  const q = at(now, k) / 100;
  const share = g + q * (b - g);
  const use = near((lot * share * late) / 100);
  const check = lot * chk;
  const go = at(now, k) > 100 * turn;
  const [jb, jg] = at(joint, k);
  if (!clean(check, use) || (use > check) !== go || Math.abs(use - check) < 0.05 * check) return null;
  const pc = (x: number, dp = 1) => `${toDecimals(x, dp)}%`;
  return {
    prompt: {
      text: `${c.firm} buys ${c.many} in lots of ${num(lot)}. In a good lot ${g}% of the ${c.many} are faulty, in a bad lot ${b}%. So far, ${p}% of the lots have been bad. A checker takes ${n} ${c.many} from each new lot. The table shows how likely each result is.\n\nIf a lot is used unchecked, each faulty ${c.part} costs ${inr(late)} later, when it has to be found and replaced. To check a whole lot costs ${inr(chk)} a piece. Faulty ones are then sent back free of charge.\n\nIn the lot that came today, the checker has found **${at(WORDS, k)}** faulty.\n\n(a) From which chance of a bad lot on does a full check pay?\n(b) What is the chance now that today’s lot is bad?\n(c) Compare the expected cost of using today’s lot unchecked with the cost of a full check, and say what should be done.\n(d) Give the checker a simple rule for all lots.`,
      tables: [{ caption: `Chance of finding so many faulty ${c.many} among ${n}`, head: ['Faulty in the sample', 'From a bad lot', 'From a good lot'], rows: ['0', '1', '2', '3 or more'].map((x, i) => [x, P3(at(at(like, 0), i)), P3(at(at(like, 1), i))]) }],
    },
    conventions: ['Give chances in per cent, rounded to one decimal place, and use the rounded chance in (c).', 'Round amounts to whole rupees.'],
    checkpoints: [
      amount('check', 'Cost of a full check of one lot', check, 'Pieces in the lot × cost of checking one.'),
      { id: 'jb', label: 'Of 1,00,000 lots: bad lots with this sample', unit: 'plain', value: jb, tolerance: 0, look: 'First split the lots into bad and good ones. Then take the line of the table for this sample.' },
      { id: 'jg', label: 'Of 1,00,000 lots: good lots with this sample', unit: 'plain', value: jg, tolerance: 0, look: 'The good lots, times the chance of this sample from a good lot.' },
      { id: 'all', label: 'Of 1,00,000 lots: all lots with this sample', unit: 'plain', value: jb + jg, tolerance: 0, look: 'Both kinds together.', fromOwn: (own) => (own.jb ?? 0) + (own.jg ?? 0) },
      amount('use', 'Expected cost of using today’s lot unchecked', use, 'Weigh the two shares of faulty pieces with the new chances. Then multiply by the pieces and by the cost of a faulty one.', (own) => (lot * late * (g + ((own.jb ?? 0) / (own.all ?? 1)) * (b - g))) / 100, 0.005),
    ],
    answer: [
      { text: `**(a) Chance at which a full check pays**\nA check costs ${inr(chk)} a piece. An unchecked piece costs ${inr(late)} × share of faulty ones. Both are equal at a share of ${chk} ÷ ${late} = ${pc((100 * chk) / late, 2)}.\nWith a chance x of a bad lot, the share is ${g}% + x × (${b}% − ${g}%). So x = (${toDecimals((100 * chk) / late, 2)} − ${g}) ÷ ${b - g} = about **${pc(100 * turn)}**. Above it, a full check pays.` },
      {
        text: '**(b) Chance that today’s lot is bad**',
        tables: [{ caption: 'Out of 1,00,000 lots', head: ['Lot', 'Number', 'Chance of this sample', 'With this sample'], rows: [['Bad', num(1000 * p), P3(at(at(like, 0), k)), num(jb)], ['Good', num(1000 * (100 - p)), P3(at(at(like, 1), k)), num(jg)], ['**All**', '1,00,000', '', `**${num(jb + jg)}**`]] }],
      },
      { text: `Chance of a bad lot: ${num(jb)} ÷ ${num(jb + jg)} = **${pc(at(now, k))}**, after ${p}% before the sample.` },
      { text: `**(c) Today’s lot**\nExpected share of faulty ${c.many}: ${toDecimals(q, 3)} × ${b}% + ${toDecimals(1 - q, 3)} × ${g}% = ${toDecimals(share, 3)}%.\nUnchecked: ${num(lot)} × ${toDecimals(share, 3)}% × ${inr(late)} = **${inr(use)}**.\nFull check: ${num(lot)} × ${inr(chk)} = **${inr(check)}**.\n${go ? `**Check the whole lot.** It saves ${inr(use - check)} on average.` : `**Use the lot unchecked.** This saves ${inr(check - use)} on average.`}` },
      {
        text: `**(d) Rule for the checker**\nThe same sum for each result gives:`,
        tables: [{ caption: 'What to do with a lot', head: ['Faulty in the sample', 'Chance of a bad lot', 'Compared with the turning point', 'What to do'], rows: ['0', '1', '2', '3 or more'].map((x, i) => [x, pc(at(now, i)), i >= from ? 'above' : 'below', i >= from ? 'check the lot' : 'use the lot']) }],
      },
      {
        text: [
          `**Rule: ${from === 1 ? 'check the whole lot as soon as a single piece is faulty' : from === 2 ? 'use the lot with none or one faulty, and check it with two or more' : 'use the lot with up to two faulty, and check it with three or more'}.** The checker needs no sums, only a count.`,
          `The rule holds as long as the ${p}% and the two costs hold. If more lots turn out bad, or the supplier changes, it has to be worked out again.`,
          `${c.harm} The rupees do not show this.`,
          'If a faulty piece could hurt somebody, no such rule would do: every single piece would have to be checked.',

        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Turning point of about ${pc(100 * turn)}, from the cost of a check and of a faulty piece`),
      step(1, 'Lots split into bad and good ones, each with the chance of this sample'),
      step(1, `Revised chance of ${pc(at(now, k))}`),
      step(1, `Expected cost unchecked ${inr(use)}, full check ${inr(check)}`),
      step(1, go ? 'Clear advice: check the whole lot' : 'Clear advice: use the lot unchecked'),
      step(1, `A rule by the number of faulty pieces, with the change at ${from}`),
      step(0.5, 'When the rule must be worked out again'),
      step(0.5, 'A harm that the rupees do not show'),
    ],
    watch: [
      `The share of faulty pieces in the sample is not the chance of a bad lot.`,
      'Work out the turning point first. Then every sample is decided by one look.',
      `Do not forget that ${100 - p}% of the lots are good. They bring false alarms.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [lot, g, b, p, late, chk] = [/lots of ([\d,]+)/, /good lot (\d+)% of/, /bad lot (\d+)%\. So/, /So far, (\d+)% of/, /costs ₹ ([\d,]+) later/, /whole lot costs ₹ ([\d,]+) a piece/].map((x) => grab(s, x)) as [number, number, number, number, number, number];
  const k = WORDS.findIndex((w) => s.prompt.text.includes(`found **${w}** faulty`));
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(Number) as [number, number]);
  // Both columns are chances of one result each.
  if ([0, 1].some((j) => Math.abs(rows.reduce((a, r) => a + (r[j] as number), 0) - 1) > 1e-9)) return false;
  const [x, y] = rows[k] ?? [NaN, NaN];
  const [jb, jg] = [near(1000 * p * x), near(1000 * (100 - p) * y)];
  const q = roundTo((100 * jb) / (jb + jg), 1);
  const use = near((lot * late * (q * b + (100 - q) * g)) / 10000);
  return (s.answer[3]?.text ?? '').includes(use > lot * chk ? '**Check the whole lot.**' : '**Use the lot unchecked.**') && agrees(s, { check: lot * chk, jb, jg, all: jb + jg, use });
}

export const lotUnit = unitsFor('K19')(2, 'A sample, and what it says about the lot', 'Turning point, revised chance of a bad lot, expected cost, and a rule for the checker', { build: patient(build, 400), verify });
