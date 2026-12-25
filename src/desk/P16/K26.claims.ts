/** K26.d1: one gap taken apart into mix, pay and way of working, then two offers that touch different parts of it. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, rate, rupeeCheck, step, unitsFor } from './K21.kit';

const DESKS = [
  { doing: 'settles claims', one: 'claim', many: 'claims', easy: 'Small', hard: 'Large' },
  { doing: 'checks loan papers', one: 'loan file', many: 'loan files', easy: 'Simple', hard: 'Difficult' },
  { doing: 'repairs pumps', one: 'pump', many: 'pumps', easy: 'Small', hard: 'Large' },
  { doing: 'tests samples of water', one: 'sample', many: 'samples', easy: 'Simple', hard: 'Difficult' },
  { doing: 'draws up customs papers', one: 'paper', many: 'papers', easy: 'Short', hard: 'Long' },
] as const;

const tidy = (x: number) => Math.round(x * 1e6) / 1e6;

function build(rng: Rng): DeskSheet | null {
  const w = rng.pick(DESKS);
  const [e, h] = [rng.step(14, 30, 2), rng.step(40, 80, 5)];
  const [pe, ph] = [e - rng.step(2, 8, 2), h - rng.step(5, 20, 5)];
  const [own, other] = [rng.pick([30, 40, 50, 60]), rng.pick([10, 20, 30, 40])];
  const [r1, r2] = [rng.int(7, 14), rng.int(5, 12)];
  const n = rng.step(4000, 20_000, 1000);
  if (own <= other || r1 - r2 < 1 || r1 - r2 > 4 || pe < 8 || ph < pe + 10) return null;
  const mean = (x: number, y: number, s: number) => tidy((x * (100 - s) + y * s) / 100);
  const [mine, theirs, like] = [mean(e, h, own), mean(pe, ph, other), mean(pe, ph, own)];
  const parts = { mix: tidy((like - theirs) * r2), pay: tidy(like * (r1 - r2)), way: tidy((mine - like) * r1) };
  const gap = tidy(mine * r1 - theirs * r2);
  const s = rng.pick([40, 50, 60, 75]);
  const [ka, kb] = [rng.step(80_000, 700_000, 20_000), rng.step(80_000, 700_000, 20_000)];
  const won = tidy(((mine - like) * s) / 100);
  const gA = tidy(n * won * r1 - ka);
  const gB = tidy(n * mine * (r1 - r2) - kb);
  const gBoth = tidy(n * (mine * r1 - (mine - won) * r2) - ka - kb);
  const overlap = tidy(gA + gB - gBoth);
  const ways = [0, gA, gB, gBoth];
  const best = Math.max(...ways);
  const which = ways.indexOf(best) as 0 | 1 | 2 | 3;
  if (![gA, gB, gBoth, ...Object.values(parts).map((x) => x * n)].every(Number.isInteger) || ways.filter((x) => best - x < 12_000).length > 1 || Math.abs(gA) < 8000 || Math.abs(gB) < 8000 || Math.abs(gBoth) < 8000) return null;
  if (rng.bool([0.35, 0, 0.6, 0.75][which])) return null;
  const word = (x: number) => (x > 0 ? 'gain' : 'loss');
  const say = (x: number) => `a ${word(x)} of ${inr(Math.abs(x))}`;
  const an = /^[aeiou]/.test(w.one) ? 'an' : 'a';
  const line = (x: number, y: number, k: number) => `${100 - k}% × ${x} + ${k}% × ${y}`;

  return {
    prompt: {
      text: `${pickFirm(rng)} in a large city ${w.doing}, ${num(n)} a year. It compares itself with a benchmarking partner in a small town, whose work is as good. Both work out their costs by the same rules.\n\nTwo offers are on the table. They can be taken alone or together:\n- **Learn from the partner.** Training and a new program cost ${inr(ka)} a year. The team is sure that ${s}% of the extra minutes that come from the way of working would then be saved, for each kind of ${w.one}.\n- **Move this work to the small town.** A minute would then cost as much as at the partner’s. Rent, travel and the line to the head office cost ${inr(kb)} a year more.\n\nThe director says: “The partner is ${rate(gap)} cheaper for ${an} ${w.one}. If we copy it, we save ${rate(gap)} on each of our ${w.many}.”\n\n(a) Split the gap for ${an} ${w.one} into the parts that come from the mix of cases, from pay, and from the way of working.\n(b) What would each offer bring in a year, and what both together?\n(c) Advise the firm, and answer the director.`,
      tables: [
        {
          head: ['Particulars', 'Firm', 'Partner'],
          rows: [
            [`${w.easy} cases, minutes each`, String(e), String(pe)],
            [`${w.hard} cases, minutes each`, String(h), String(ph)],
            [`Share of ${w.hard.toLowerCase()} cases`, `${own}%`, `${other}%`],
            ['Cost of a minute', inr(r1), inr(r2)],
          ],
        },
      ],
    },
    conventions: ['Take the parts in this order: first the mix (at the partner’s minutes and cost of a minute), then pay (at the partner’s minutes with the firm’s mix), then the way of working (at the firm’s cost of a minute). Numbers and mix of cases stay as they are, and the firm pays only for minutes that it needs.'],
    checkpoints: [
      rupeeCheck('mix', 'Part from the mix of cases, for a year', parts.mix * n, 'How many minutes would the partner need on average with the firm’s shares? Compare with its own average.'),
      rupeeCheck('way', 'Part from the way of working, for a year', parts.way * n, 'Average minutes of the firm less those of the partner with the same mix, at the firm’s cost of a minute.'),
      rupeeCheck('gA', `Yearly ${word(gA)} by learning alone`, Math.abs(gA), `${s}% of the part from the way of working, less the yearly cost.`, (o) => Math.abs(((o.way ?? 0) * s) / 100 - ka)),
      rupeeCheck('gB', `Yearly ${word(gB)} by moving alone`, Math.abs(gB), 'All minutes of the firm become cheaper.'),
      rupeeCheck('gBoth', `Yearly ${word(gBoth)} with both`, Math.abs(gBoth), 'After the move a minute that is saved is worth less.', (o) => Math.abs((o.gA ?? 0) * Math.sign(gA) + (o.gB ?? 0) * Math.sign(gB) - overlap)),
    ],
    answer: [
      {
        text: '**(a) The gap in three parts**',
        tables: [
          {
            caption: 'Average minutes',
            head: ['Particulars', 'Sum', 'Minutes'],
            rows: [
              ['Firm', line(e, h, own), String(mine)],
              ['Partner', line(pe, ph, other), String(theirs)],
              ['Partner with the firm’s mix', line(pe, ph, own), String(like)],
            ],
          },
          {
            caption: 'From the firm to the partner',
            head: ['Part', `For ${an} ${w.one}`, 'For a year (₹)'],
            rows: [
              [`Mix: ${tidy(like - theirs)} ${Math.abs(tidy(like - theirs)) === 1 ? 'minute' : 'minutes'} × ${inr(r2)}`, rate(parts.mix), num(parts.mix * n)],
              [`Pay: ${like} minutes × ${inr(r1 - r2)}`, rate(parts.pay), num(parts.pay * n)],
              [`Way of working: ${tidy(mine - like)} ${Math.abs(tidy(mine - like)) === 1 ? 'minute' : 'minutes'} × ${inr(r1)}`, rate(parts.way), num(parts.way * n)],
              ['**Whole gap**', `**${rate(gap)}**`, `**${num(gap * n)}**`],
            ],
          },
        ],
      },
      {
        text: '**(b) The offers**',
        tables: [
          {
            caption: 'A year (₹)',
            head: ['Particulars', 'Learn', 'Move', 'Both'],
            rows: [
              ['Average minutes after it', String(tidy(mine - won)), String(mine), String(tidy(mine - won))],
              ['Cost of a minute after it', inr(r1), inr(r2), inr(r2)],
              ['Saved in minutes and pay', num(n * won * r1), num(n * mine * (r1 - r2)), num(gBoth + ka + kb)],
              ['Cost of the offer', `(${num(ka)})`, `(${num(kb)})`, `(${num(ka + kb)})`],
              ['**Gain or (loss)**', ...[gA, gB, gBoth].map((x) => `**${x > 0 ? num(x) : `(${num(-x)})`}**`)],
            ],
          },
        ],
      },
      {
        text: `Both together bring ${inr(overlap)} less than the two results added up. The minutes that are saved would cost only ${inr(r2)} after the move, and not ${inr(r1)}.`,
      },
      {
        text: [
          '**(c) Advice**',
          which === 0
            ? `1. **Take neither offer.** Learning brings ${say(gA)}, moving ${say(gB)}, and both together ${say(gBoth)}. The gap is real, but closing it in these ways costs more than it brings.`
            : which === 1
              ? `1. **Learn from the partner, and stay in the city.** This brings ${say(gA)} a year. Moving alone would bring ${say(gB)}, and both together ${say(gBoth)}.`
              : which === 2
                ? `1. **Move the work, and leave the program.** This brings ${say(gB)} a year. Learning alone would bring ${say(gA)}, and both together ${say(gBoth)}.`
                : `1. **Take both offers.** Together they bring ${say(gBoth)} a year, against ${say(gA)} by learning alone and ${say(gB)} by moving alone.`,
          `2. **To the director:** ${rate(parts.mix)} of the ${rate(gap)} comes from the mix. The firm gets more ${w.hard.toLowerCase()} cases, and nobody can copy the partner’s customers. ${rate(parts.pay)} comes from pay in the small town. Only ${rate(parts.way)} comes from the way of working, and of this the team expects to win ${s}%.`,
          which === 2 || which === 3
            ? '3. **Before the move:** ask how many skilled people would go along. If many leave, the minutes rise and the gain melts.'
            : which === 1
              ? '3. **After the start:** measure the minutes for each kind of case again after some months, and compare them with those of today.'
              : `3. **What would change this:** a cheaper training. It pays by itself when it costs less than ${inr(n * won * r1)} a year.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Average minutes ${mine}, ${theirs}, and ${like} for the partner with the firm’s mix`),
      step(1, `Mix ${inr(parts.mix * n)} and pay ${inr(parts.pay * n)} a year`),
      step(1, `Way of working ${inr(parts.way * n)} a year`),
      step(1, `Learning: ${say(gA)}`),
      step(1, `Moving: ${say(gB)}`),
      step(1, `Both: ${say(gBoth)}, with minutes saved at ${inr(r2)}`),
      step(1, 'Advice that follows from the figures, and an answer to the director'),
    ],
    watch: [
      'Compare averages only after both have the same mix of cases.',
      'The two savings may not simply be added.',
      'The yardstick is not the target. Only a part of the gap can be learned.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const n = grab(s, /, ([\d,]+) a year\./);
  const [ka, kb] = [grab(s, /program cost ₹ ([\d,]+)/), grab(s, /head office cost ₹ ([\d,]+)/)];
  const part = grab(s, /sure that (\d+)%/) / 100;
  // The year is counted case by case, in two heaps.
  const heaps = [0, 1].map((r) => ({ cases: (n * (r === 1 ? at(s, 0, 2, 1) : 100 - at(s, 0, 2, 1))) / 100, his: (n * (r === 1 ? at(s, 0, 2, 2) : 100 - at(s, 0, 2, 2))) / 100, own: at(s, 0, r, 1), partner: at(s, 0, r, 2) }));
  const [r1, r2] = [at(s, 0, 3, 1), at(s, 0, 3, 2)];
  const total = (f: (x: (typeof heaps)[number]) => number) => heaps.reduce((t, x) => t + f(x), 0);
  const today = total((x) => x.cases * x.own) * r1;
  const learned = total((x) => x.cases * (x.own - part * (x.own - x.partner)));
  const gA = today - learned * r1 - ka;
  const gB = today - total((x) => x.cases * x.own) * r2 - kb;
  const gBoth = today - learned * r2 - ka - kb;
  const text = allText(s);
  const best = Math.max(0, gA, gB, gBoth);
  const said = /\*\*Take neither/.test(text) ? 0 : /\*\*Learn from the partner, and stay/.test(text) ? gA : /\*\*Move the work, and leave/.test(text) ? gB : gBoth;
  return Math.abs(said - best) < 1e-6 && agrees(s, {
    mix: total((x) => (x.cases - x.his) * x.partner) * r2,
    way: total((x) => x.cases * (x.own - x.partner)) * r1,
    gA: Math.abs(gA), gB: Math.abs(gB), gBoth: Math.abs(gBoth),
  });
}

export const claimsUnit = unitsFor('K26')(1, 'One gap, three causes, two offers', 'A gap split into mix, pay and way of working, two offers that touch different parts of it, and an answer to a hasty promise', { build: patient(build, 4000), verify });
