/** K25.d3: may two works change to backflush accounting? The time in the works decides, and a quicker flow has its price. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, percentCheck, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './K21.kit';

const GOODS = [['locks', 'hinges'], ['taps', 'valves'], ['sandals', 'boots'], ['toys', 'games'], ['trays', 'jugs'], ['belts', 'purses']] as const;
const DAYS = 25;

interface Works { place: string; goods: string; d: number; t: number; m: number; c: number; now: number; simple: number; quick: number; price: number }
/** What the books leave out, the best way that keeps to the limit, and what it brings in a month. */
function judge(w: Works, maxDays: number) {
  const missing = (w.d * w.t * w.c) / 2;
  const interest = (w.d * (w.t - w.quick) * (w.m + w.c / 2)) / 100;
  const books = w.now - w.simple;
  const ready = w.t <= maxDays;
  return { missing, interest, books, ready, gain: ready ? books : books + interest - w.price };
}

function build(rng: Rng): DeskSheet | null {
  const [ga, gb] = rng.pick(GOODS);
  const limit = rng.pick([4, 6, 8, 10]);
  const maxDays = limit / 2;
  const works = (place: string, goods: string): Works => {
    const t = rng.int(1, 12);
    return { place, goods, d: rng.step(40, 400, 20), t, m: rng.step(100, 600, 20), c: rng.step(80, 400, 20), now: rng.step(30_000, 90_000, 1000), simple: rng.step(12_000, 60_000, 1000), quick: rng.int(1, Math.max(1, Math.min(maxDays, t - 1))), price: rng.step(4000, 50_000, 1000) };
  };
  const [a, b] = [works('North works', ga), works('South works', gb)];
  const [ja, jb] = [judge(a, maxDays), judge(b, maxDays)];
  for (const [w, j] of [[a, ja], [b, jb]] as const) {
    // A quicker flow never pays by itself, so it matters only as the way to simple books.
    if (w.t < 2 || w.t === maxDays || w.simple >= w.now || j.interest >= w.price * 0.9 || ![j.missing, j.interest].every(Number.isInteger) || Math.abs(j.gain) < 1500 || w.quick >= w.t) return null;
  }
  if ((ja.ready && jb.ready) || a.d === b.d || a.t === b.t) return null;
  const total = Math.max(0, ja.gain) + Math.max(0, jb.gain);
  if (total === 0 || Math.abs(ja.gain) === Math.abs(jb.gain)) return null;
  // Two works that both win without any change of flow or both need one are common; keep a mixture.
  if (!ja.ready && !jb.ready && rng.bool(0.4)) return null;
  const share = (w: Works) => (100 * w.t) / (2 * DAYS);
  const [small, large] = a.d < b.d ? [a, b] : [b, a];
  const pair = [[a, ja], [b, jb]] as const;
  const word = (j: typeof ja) => (j.gain > 0 ? 'gain' : 'loss');
  const say = (j: typeof ja) => `${word(j)} of ${inr(Math.abs(j.gain))}`;

  return {
    prompt: {
      text: `${pickFirm(rng)} has two works. The North works makes ${ga}, the South works ${gb}. Both follow each step in their cost books. The board thinks of backflush accounting with the purchase of material and the completion of good units as trigger points. It has set one condition: at the end of a month the conversion cost of units in process, which these books leave out, may not be above **${limit}%** of the conversion cost charged in a month to finished units.\n\nIn each works the flow could be made quicker by smaller lots. This costs the sum in the table every month and brings the time in the works down. Money tied up in units in process costs 1% a month.\n\nThe chairperson says: “The works with the smaller output has less stock, so it should begin.”\n\n(a) Work out the conversion cost that the new books would leave out in each works today. How many days may a unit stay in the works at most?\n(b) What would the change bring in a month in each works, in a way that keeps to the condition?\n(c) Advise the board for each works, and answer the chairperson.`,
      tables: [
        {
          head: ['Particulars', 'North works', 'South works'],
          rows: [
            ['Units finished a day', num(a.d), num(b.d)],
            ['Working days that a unit is in the works today', String(a.t), String(b.t)],
            ['Material of a unit', inr(a.m), inr(b.m)],
            ['Conversion cost of a unit', inr(a.c), inr(b.c)],
            ['Present cost books, a month', inr(a.now), inr(b.now)],
            ['Simple books with their counts, a month', inr(a.simple), inr(b.simple)],
            ['Days in the works with a quicker flow', String(a.quick), String(b.quick)],
            ['Cost of the quicker flow, a month', inr(a.price), inr(b.price)],
          ],
        },
      ],
    },
    conventions: [`A month has ${DAYS} working days, and output is even. Units in process = daily output × days in the works. They hold all their material and, on average, half of their conversion cost. The output and all other cost stay the same. Each works can change by itself, and the only quicker flow is the one in the table.`],
    checkpoints: [
      rupeeCheck('missA', 'North works: conversion cost left out today', ja.missing, 'Units in process × half of the conversion cost of a unit.'),
      percentCheck('shareA', 'North works: this as a percentage of the conversion cost of a month', share(a), `Compare with ${DAYS} days of output at the full conversion cost.`, (own) => (100 * (own.missA ?? 0)) / (a.d * DAYS * a.c)),
      plainCheck('days', 'Most days in the works that keep to the condition', maxDays, `Set the conversion cost in process against that of ${DAYS} days of output. The daily output and the rate fall out.`),
      rupeeCheck('gainA', `North works: monthly ${word(ja)} by the change`, Math.abs(ja.gain), 'Saving on the books. If the flow must be quicker first, take its cost and the lower stock into account.'),
      rupeeCheck('gainB', `South works: monthly ${word(jb)} by the change`, Math.abs(jb.gain), 'Saving on the books. If the flow must be quicker first, take its cost and the lower stock into account.'),
      rupeeCheck('total', 'Monthly gain of the group with your advice', total, 'Change only where it brings a gain.', (own) => Math.max(0, (own.gainA ?? 0) * Math.sign(ja.gain)) + Math.max(0, (own.gainB ?? 0) * Math.sign(jb.gain))),
    ],
    answer: [
      {
        text: '**(a) What the new books would leave out**',
        tables: [
          {
            caption: 'Units in process today',
            head: ['Particulars', 'North works', 'South works'],
            rows: [
              ['Units in process', ...pair.map(([w]) => `${num(w.d)} × ${w.t} = ${num(w.d * w.t)}`)],
              ['Conversion cost in them (₹)', ...pair.map(([w, j]) => `× ${num(w.c / 2)} = **${num(j.missing)}**`)],
              ['Conversion cost of a month (₹)', ...pair.map(([w]) => `${num(w.d * DAYS)} × ${num(w.c)} = ${num(w.d * DAYS * w.c)}`)],
              ['Share', ...pair.map(([w]) => `${share(w)}%`)],
              [`Within ${limit}%?`, ...pair.map(([, j]) => (j.ready ? 'Yes' : 'No'))],
            ],
          },
        ],
      },
      {
        text: `Most days: units in process hold daily output × days × half the rate. A month’s conversion cost is daily output × ${DAYS} × the rate. The share is therefore days ÷ ${2 * DAYS}, whatever the output and the rate are. ${limit}% × ${2 * DAYS} = **${maxDays} days**.`,
      },
      {
        text: '**(b) What the change brings**',
        tables: [
          {
            caption: 'A month (₹)',
            head: ['Particulars', 'North works', 'South works'],
            rows: [
              ['Saved on the books', ...pair.map(([w, j]) => `${num(w.now)} − ${num(w.simple)} = ${num(j.books)}`)],
              ['Quicker flow needed?', ...pair.map(([w, j]) => (j.ready ? 'No' : `Yes, ${w.quick} instead of ${w.t} days`))],
              ['Cost of the quicker flow', ...pair.map(([w, j]) => (j.ready ? '—' : `(${num(w.price)})`))],
              ['Saved on money in process', ...pair.map(([w, j]) => (j.ready ? '—' : `1% × ${num(w.d * (w.t - w.quick))} × ${num(w.m + w.c / 2)} = ${num(j.interest)}`))],
              ['**Gain or (loss)**', ...pair.map(([, j]) => `**${j.gain > 0 ? num(j.gain) : `(${num(-j.gain)})`}**`)],
            ],
          },
        ],
      },
      {
        text: [
          '**(c) Advice**',
          ...pair.map(([w, j], i) => {
            const own = `${i + 1}. **${w.place}: ${j.gain <= 0 ? 'keep the present books' : j.ready ? 'change now' : 'make the flow quicker, then change'}.**`;
            if (j.ready) return `${own} With ${w.t} ${w.t === 1 ? 'day' : 'days'} in the works it keeps to the condition, and the change brings a ${say(j)} a month. A quicker flow is not needed, and would cost ${inr(w.price)} to save ${inr(j.interest)}.`;
            return j.gain > 0
              ? `${own} Today its books would leave out ${share(w)}%. With ${w.quick} ${w.quick === 1 ? 'day' : 'days'} it keeps to the condition. Both steps together bring a ${say(j)} a month. The quicker flow alone would cost ${inr(w.price)} and save only ${inr(j.interest)}.`
              : `${own} Today its books would leave out ${share(w)}%. The quicker flow that they need costs more than it saves together with them: a ${say(j)} a month. If the flow gets quicker for other reasons, look at this again.`;
          }),
          `3. **To the chairperson:** the size of the output does not decide. The share that is left out follows only from the days in the works. The ${small.place} has the smaller output${small.t > large.t ? `, and its units stay longer: ${small.t} days against ${large.t}. It must not begin as it stands today.` : `. Its books would leave out the smaller share too, but the reason is that its units stay ${small.t} days, against ${large.t} in the other works.`}`,
          `The group gains **${inr(total)}** a month. In a works that changes, counts have to go on, since material is then only worked back from the output.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `North works leaves out ${inr(ja.missing)} today`),
      step(1, `South works leaves out ${inr(jb.missing)} today`),
      step(1, `At most ${maxDays} days, whatever output and rate are`),
      step(1, `North works: ${say(ja)}`),
      step(1, `South works: ${say(jb)}`),
      step(1, `Advice for each works, together ${inr(total)} a month`),
      step(1, 'Answer to the chairperson: days in the works, not output'),
    ],
    watch: [
      'Units in process hold only half of their conversion cost.',
      'Count the quicker flow only where the condition asks for it.',
      'A quicker flow also sets money free. Its saving is 1% a month of material and half the conversion cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const col = (c: number) => { const f = (r: number) => at(s, 0, r, c); return { d: f(0), t: f(1), m: f(2), c: f(3), now: f(4), simple: f(5), quick: f(6), price: f(7) }; };
  const limit = grab(s, /above \*\*(\d+)%\*\*/) / 100;
  let days = 0;
  while ((days + 1) / 2 <= limit * DAYS + 1e-9) days += 1;
  const tied = (w: ReturnType<typeof col>, t: number) => w.d * t * (w.m + w.c / 2);
  // All four ways for each works; those with simple books must keep to the condition.
  const ways = (w: ReturnType<typeof col>) => {
    const ok = (t: number) => (w.d * t * w.c) / 2 <= limit * w.d * DAYS * w.c + 1e-6;
    const flow = 0.01 * (tied(w, w.t) - tied(w, w.quick)) - w.price;
    return { stay: 0, flow, books: ok(w.t) ? w.now - w.simple : -Infinity, both: ok(w.quick) ? w.now - w.simple + flow : -Infinity };
  };
  const [a, b] = [col(1), col(2)];
  const [wa, wb] = [ways(a), ways(b)];
  const best = (x: typeof wa) => Math.max(...Object.values(x));
  const change = (x: typeof wa) => Math.max(x.books, x.both);
  if (wa.flow >= 0 || wb.flow >= 0) return false;
  const text = allText(s);
  const fits = ([['North works', wa], ['South works', wb]] as const).every(([p, x]) => {
    const said = new RegExp(`\\*\\*${p}: (keep|change|make)`).exec(text)?.[1];
    return said === (best(x) <= 0 ? 'keep' : x.books >= x.both ? 'change' : 'make');
  });
  return fits && agrees(s, { missA: (a.d * a.t * a.c) / 2, shareA: (100 * a.t * 0.5) / DAYS, days, gainA: Math.abs(change(wa)), gainB: Math.abs(change(wb)), total: best(wa) + best(wb) });
}

export const plantsUnit = unitsFor('K25')(3, 'Two works, one condition', 'Conversion cost that simple books leave out, the days in the works that they allow, the gain with a quicker flow, and advice for two works', { build: patient(build, 2000), verify });
