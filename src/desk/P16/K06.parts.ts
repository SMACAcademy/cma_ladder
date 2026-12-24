/** K06.d3: two suppliers, with or without a test on arrival, and an offer to help the cheaper one. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, at, patient, plain } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Vaijayanti Pumps', part: 'seals', one: 'seal', goods: 'pumps', p: 'Rekha Rubber', q: 'Sudarshan Seals', fact: 'Rekha Rubber also makes seals for a rival of the firm', risk: 'Rekha Rubber works for a rival too, and may use there what it learns here', guard: 'The firm should agree in writing that nothing it shares is passed on', help: 'show its people how to keep the moulds clean' },
  { firm: 'Mayukha Lamps', part: 'switches', one: 'switch', goods: 'lamps', p: 'Bhargavi Plastics', q: 'Nishant Switches', fact: 'Bhargavi Plastics sells half of its output to one other buyer', risk: 'Bhargavi Plastics lives by one other buyer, and may fail if that buyer leaves', guard: 'The firm should ask Nishant Switches for a fresh offer each year, so that it can change over quickly', help: 'set up a better way of fixing the springs' },
  { firm: 'Chandrika Bags', part: 'zips', one: 'zip', goods: 'bags', p: 'Jyotsna Metals', q: 'Vikram Zips', fact: 'The lorries of Jyotsna Metals cross a pass that is closed for some weeks in the rains', risk: 'no zips come from Jyotsna Metals while the pass is closed', guard: 'The firm should build up a stock of zips before the rains', help: 'teach its people to check the teeth of each roll' },
  { firm: 'Anindita Clocks', part: 'coils', one: 'coil', goods: 'clocks', p: 'Tanuja Wires', q: 'Omkar Coils', fact: 'Tanuja Wires has had three works managers in two years', risk: 'works managers do not stay long at Tanuja Wires, so good habits may be lost with the next change', guard: 'The firm should watch the share of faulty coils each month', help: 'put the winding machines in good order' },
  { firm: 'Sagarmala Fans', part: 'bearings', one: 'bearing', goods: 'fans', p: 'Lohita Steel Parts', q: 'Pinaki Bearings', fact: 'Lohita Steel Parts wants to be paid within ten days, Pinaki Bearings within sixty', risk: 'Lohita Steel Parts must be paid 50 days earlier, which ties up money', guard: 'The firm should ask Lohita Steel Parts for a longer time to pay, as it is a steady buyer', help: 'help it to keep dust out of the grinding shop' },
] as const;
const r2 = (x: number) => `₹ ${toDecimals(x, 2)}`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const n = rng.pick([20_000, 40_000, 50_000, 80_000]);
  const harm = rng.pick([80, 100, 120, 150, 200]);
  const test = rng.pick([1.2, 1.5, 1.8, 2, 2.4, 3]);
  const found = rng.pick([75, 80, 90]);
  const [fp, fq] = [rng.pick([4, 5, 6, 7, 8]), rng.pick([0.5, 1, 1.5, 2])];
  const pp = rng.step(14, 30, 0.5);
  const pq = pp + rng.pick([1, 1.5, 2, 2.5, 3, 3.5, 4]);
  const loss = (f: number, share = 1) => Math.round(((n * f) / 100) * share * harm * 100) / 100;
  const missed = 1 - found / 100;
  const cost = { pn: n * pp + loss(fp), pt: n * pp + n * test + loss(fp, missed), qn: n * pq + loss(fq), qt: n * pq + n * test + loss(fq, missed) };
  const turn = (1000 * test * 100) / (harm * found);
  const list = [['P', 'without the test', cost.pn], ['P', 'with the test', cost.pt], ['Q', 'without the test', cost.qn], ['Q', 'with the test', cost.qt]] as const;
  const sorted = [...list].sort((a, b) => a[2] - b[2]);
  const best = at(sorted, 0);
  const f2 = rng.pick([1, 1.5, 2]);
  const plainP = n * pp + loss(f2);
  const tested = n * pp + n * test + loss(f2, missed);
  const base = Math.min(plainP, tested);
  const room = best[2] - base;
  const fee = Math.round((room * rng.pick([0.5, 0.65, 0.8, 1.25, 1.4, 1.6])) / 5000) * 5000;
  const helped = base + fee;
  const useful = helped < best[2];
  const gap = Math.abs(helped - best[2]);
  if (room < 20_000 || fee < 10_000 || !clean(cost.pn, cost.pt, cost.qn, cost.qt, helped, turn, gap, (n * f2) / 100, (n * fq) / 100) || at(sorted, 1)[2] - best[2] < 0.005 * best[2] || gap < 5000 || [fp, fq, f2].some((x) => Math.abs(x * 10 - turn) < 0.5)) return null;
  const name = (s: string) => (s === 'P' ? c.p : c.q);
  const testedToo = tested < plainP;
  const [per1, per2] = [`${num(fp * 10)} in 1,000 at ${c.p}`, `${num(fq * 10)} in 1,000 at ${c.q}`];
  const paysFor = fp * 10 > turn
    ? fq * 10 > turn ? `There are ${per1} and ${per2}, so the test pays for both.` : `There are ${per1}, so the test pays there. With ${per2}, it does not.`
    : `There are ${per1} and ${per2}, so the test pays for neither.`;
  return {
    prompt: {
      text: `${c.firm} needs ${num(n)} ${c.part} a year for its ${c.goods}. **${c.p}** asks ${r2(pp)} for each ${c.one}, and ${fp}% of its ${c.part} are faulty. **${c.q}** asks ${r2(pq)}, with ${toDecimals(fq, 1)}% faulty. A faulty ${c.one} that is built in causes a loss of ${inr(harm)}.\n\nThe ${c.part} could be tested on arrival for ${r2(test)} each. The test finds ${found}% of the faulty ones, and both suppliers exchange these free of charge.\n\nThere is one more idea. An engineer of the firm could go to ${c.p} and ${c.help}. This would cost ${inr(fee)} a year and bring its faulty ${c.part} down to ${toDecimals(f2, 1)}%. ${c.q} does not want such help.\n\n${c.fact}.\n\nThe head of purchasing says: “We are paid to buy cheaply, and ${c.p} is cheaper.”\n\n(a) What do the two suppliers cost in a year, each without and with the test?\n(b) How many ${c.part} in 1,000 must be faulty for the test to pay?\n(c) What would ${c.p} cost with the help of the engineer, and is it the best choice?\n(d) Advise the firm, and answer the head of purchasing.`,
    },
    conventions: [`All ${c.part} come from one supplier, and either all of them are tested or none.`, 'A year has the cost of the parts, of the test and of the faulty ones that are built in.'],
    checkpoints: [
      amount('pn', `${c.p} without the test, cost of a year`, cost.pn, 'Price of all parts, plus the loss from all faulty ones.'),
      amount('pt', `${c.p} with the test, cost of a year`, cost.pt, 'Add the test for all parts. Only the faulty ones that it misses still cause a loss.', (own) => n * pp + n * test + ((own.pn ?? 0) - n * pp) * missed),
      amount('qn', `${c.q} without the test, cost of a year`, cost.qn, 'Price of all parts, plus the loss from all faulty ones.'),
      amount('qt', `${c.q} with the test, cost of a year`, cost.qt, 'Add the test for all parts. Only the faulty ones that it misses still cause a loss.', (own) => n * pq + n * test + ((own.qn ?? 0) - n * pq) * missed),
      plain('turn', 'Faulty parts in 1,000 from which the test pays', turn, 'Cost of 1,000 tests, divided by what the test saves for each faulty part.'),
      amount('help', `${c.p} with the engineer, cost of a year`, helped, 'Lower share of faults, price as before, and the cost of the engineer. Check whether the test still pays.'),
    ],
    answer: [
      {
        text: '**(a) Cost of a year**',
        tables: [{
          caption: 'Four plans (₹)',
          head: ['Plan', 'Parts', 'Test', 'Loss', 'Total'],
          rows: [
            [`${c.p}, no test`, num(n * pp), 'Nil', num(loss(fp)), `**${num(cost.pn)}**`],
            [`${c.p}, test`, num(n * pp), num(n * test), num(loss(fp, missed)), `**${num(cost.pt)}**`],
            [`${c.q}, no test`, num(n * pq), 'Nil', num(loss(fq)), `**${num(cost.qn)}**`],
            [`${c.q}, test`, num(n * pq), num(n * test), num(loss(fq, missed)), `**${num(cost.qt)}**`],
          ],
        }],
      },
      { text: `Faulty ${c.part} in a year: ${num((n * fp) / 100)} from ${c.p} and ${num((n * fq) / 100)} from ${c.q}. With the test, ${100 - found}% of them are still built in. The best of the four is **${name(best[0])}, ${best[1]}**: ${inr(best[2])}.` },
      { text: `**(b) When the test pays**\nFor each faulty ${c.one}, the test saves ${inr(harm)} × ${found}% = ${r2((harm * found) / 100)}. 1,000 tests cost ${inr(test * 1000)}. ${num(test * 1000)} ÷ ${toDecimals((harm * found) / 100, 2)} = **${num(turn)} in 1,000**, or ${toDecimals(turn / 10, 2)}%. ${paysFor}` },
      { text: `**(c) Help for ${c.p}**\nWith ${toDecimals(f2, 1)}% faulty, that is ${num(f2 * 10)} in 1,000, the test ${testedToo ? 'still pays' : 'no longer pays'}. Parts ${num(n * pp)} + ${testedToo ? `test ${num(n * test)} + ` : ''}loss ${num(testedToo ? loss(f2, missed) : loss(f2))} + engineer ${num(fee)} = **${inr(helped)}**. This is ${inr(gap)} ${useful ? 'less' : 'more'} than the best plan so far.` },
      {
        text: [
          '**(d) Advice**',
          useful
            ? `**Send the engineer to ${c.p}${testedToo ? ' and keep the test' : ', and do without the test'}.** This costs ${inr(helped)}, less than any other plan. It avoids faults and does not only sort them out.`
            : `**Take ${name(best[0])}, ${best[1]}.** The engineer would lower the faults, but costs ${inr(gap)} more than this helps. At a cost below ${inr(room)} a year the idea would be worth it.`,
          `**To the head of purchasing:** the price is only one part. A ${c.one} of ${c.p} costs ${r2(pp)} on the bill and ${r2(cost.pn / n)} with the loss that its faults cause, against ${r2(cost.qn / n)} for one of ${c.q}. The office should be judged by this full cost and not by the price alone.`,
          useful || best[0] === 'P'
            ? `**One point without a figure:** ${c.risk}. ${c.guard}.`
            : `**One point without a figure:** ${c.risk}. This also speaks for ${c.q}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${c.p}: ${inr(cost.pn)} without and ${inr(cost.pt)} with the test`),
      step(1, `${c.q}: ${inr(cost.qn)} without and ${inr(cost.qt)} with the test`),
      step(1, `The test pays from ${num(turn)} faulty ${c.part} in 1,000 on`),
      step(1, `With the engineer: ${inr(helped)}, after a new look at the test`),
      step(1, `Clear advice, with the idea of the engineer ${useful ? 'cheaper' : 'dearer'} by ${inr(gap)}`),
      step(1, 'Full cost for each part set against the price, for the head of purchasing'),
      step(1, 'A point without a figure from the case, and what follows from it'),
    ],
    watch: [
      'The test costs money for each part, good or bad. It saves only on the faulty ones that it finds.',
      `Faulty ${c.part} found by the test are exchanged free of charge. Do not add a loss for them.`,
      'After the engineer’s work, ask again whether the test is still worth it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const n = g(/needs ([\d,]+) /);
  const [pp, fp, pq, fq] = [g(/\*\* asks ₹ ([\d.]+) for/), g(/, and (\d+)% of its/), g(/\*\* asks ₹ ([\d.]+), with/), g(/, with ([\d.]+)% faulty/)];
  const [harm, test, found, fee, f2] = [g(/loss of ₹ ([\d,]+)/), g(/arrival for ₹ ([\d.]+) each/), g(/finds (\d+)% of/), g(/would cost ₹ ([\d,]+) a year/), g(/down to ([\d.]+)%/)];
  const each = (p: number, f: number, t: boolean) => Math.round(n * (p + (t ? test : 0) + (f / 100) * harm * (t ? 1 - found / 100 : 1)));
  const four = [each(pp, fp, false), each(pp, fp, true), each(pq, fq, false), each(pq, fq, true)];
  const help = fee + Math.min(each(pp, f2, false), each(pp, f2, true));
  return (s.answer[4]?.text ?? '').includes(help < Math.min(...four) ? '**Send the engineer' : '**Take ')
    && agrees(s, { pn: at(four, 0), pt: at(four, 1), qn: at(four, 2), qt: at(four, 3), turn: Math.round((1000 * test) / ((harm * found) / 100)), help });
}

export const partsUnit = unitsFor('K06')(3, 'Which supplier, and is a test worth it?', 'Four plans to buy a part, the share of faults from which a test pays, help for the cheaper supplier, and advice', { build: patient(build, 300), verify });
