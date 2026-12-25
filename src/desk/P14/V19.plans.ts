/** V19.d2: three plans for the profit: pay out all, keep a part, keep more. Growth, value, value of growth opportunities, and a recommendation. */
import { constantGrowth } from '@/engine/investment/dividendValue';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, cellNumber, cr, dec, grab, near, paise, patient, tidy } from './V17.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Madhukosh Honey Ltd', small: 'new shops in towns where the brand is known', large: 'these shops and a chain of cafés as well' },
  { firm: 'Setubandh Ropes Ltd', small: 'a second line for ship ropes', large: 'this line and a plant for plastic nets as well' },
  { firm: 'Alokita Lamps Ltd', small: 'lamps for hospitals', large: 'these lamps and a brand of solar panels as well' },
  { firm: 'Charkha Yarns Ltd', small: 'finer yarn for its present customers', large: 'finer yarn and its own shirts as well' },
  { firm: 'Pratham Paints Ltd', small: 'a mixing unit near the coast', large: 'this unit and shops for wallpaper as well' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const e = rng.int(12, 60);
  const k = rng.pick([12, 13, 14, 15, 16]);
  const b = rng.pick([20, 25, 30, 40]);
  const more = b + rng.pick([10, 20, 30]);
  const [rb, rc] = [rng.int(k + 1, k + 8), rng.int(k - 5, k + 3)];
  const [gb, gc] = [tidy((b * rb) / 100), tidy((more * rc) / 100)];
  const raw = [e / (k / 100), constantGrowth(e * (1 - b / 100), k, gb), constantGrowth(e * (1 - more / 100), k, gc)];
  const [va, vb, vc] = raw.map(near) as [number, number, number];
  if (rc >= rb || rc === k || gc <= gb || k - gc < 3 || tidy(gb * 10) % 1 !== 0 || tidy(gc * 10) % 1 !== 0) return null;
  if (raw.some((x) => Math.abs((x % 1) - 0.5) < 0.03) || vb - va < 5 || Math.abs(vc - vb) < 6 || Math.abs(vc - va) < 4) return null;
  const extra = tidy((more * rc - b * rb) / (more - b));
  const best = vc > vb ? 'C' : 'B';
  const pay = (x: number) => tidy(e * (1 - x / 100));
  const diff = Math.abs(vc - vb);
  const oppC = vc - va;
  return {
    prompt: {
      text: `${c.firm} expects earnings of ${inr(e)} a share next year. Holders require ${k}%. The board weighs three plans for the profit. Each plan would be kept up for ever.\n- **Plan A:** pay out all profit. Earnings then stay as they are.\n- **Plan B:** keep a part for ${c.small}.\n- **Plan C:** keep more, for ${c.large}.\n\n(a) Work out growth, next dividend and value of a share for each plan.\n(b) What is the value of growth opportunities in plans B and C?\n(c) The managing director prefers plan C: “It makes us grow fastest, so holders gain most.” Is this reasoning sound?\n(d) Which plan do you recommend to the board, and what should be checked first?`,
      tables: [{
        head: ['Plan', 'Part of profit kept', 'Return on all money kept'],
        rows: [['A', '0%', '—'], ['B', `${b}%`, `${rb}%`], ['C', `${more}%`, `${rc}%`]],
      }],
    },
    conventions: ['Dividends are paid once a year. The next one comes in a year.', 'Show values to the nearest rupee, and go on with the rounded figures.'],
    checkpoints: [
      amount('va', 'Value under plan A', va, 'A dividend that stays the same for ever is divided by the required return.'),
      amount('vb', 'Value under plan B', vb, 'Growth is the part kept times the return on it. The dividend is the other part.'),
      amount('vc', 'Value under plan C', vc, 'The same three steps as for plan B.'),
      amount('opp', 'Value of growth opportunities in plan B', vb - va, 'Compare with the plan that brings no growth.', (o) => (o.vb ?? 0) - (o.va ?? 0)),
      amount('diff', 'Difference between plans B and C', diff, 'Take the smaller value off the larger one.', (o) => Math.abs((o.vb ?? 0) - (o.vc ?? 0))),
    ],
    answer: [
      {
        text: '**(a) Three plans**',
        tables: [{
          head: ['Line', 'Plan A', 'Plan B', 'Plan C'],
          rows: [
            ['Growth: part kept × return', '0%', `${cr(gb)}%`, `${cr(gc)}%`],
            ['Next dividend (₹)', dec(e, 2), dec(pay(b), 2), dec(pay(more), 2)],
            ['Required return less growth', `${k}%`, `${cr(k - gb)}%`, `${cr(k - gc)}%`],
            ['**Value of a share**', `**${inr(va)}**`, `**${inr(vb)}**`, `**${inr(vc)}**`],
          ],
        }],
      },
      { text: `Example for plan B: growth ${b}% × ${rb}% = ${cr(gb)}%. Value = ${paise(pay(b))} ÷ ${dec((k - gb) / 100, 3)} = ${inr(vb)}.` },
      { text: `**(b) Value of growth opportunities**\nPlan B: ${inr(vb)} − ${inr(va)} = **${inr(vb - va)}**.\nPlan C: ${inr(vc)} − ${inr(va)} = **${oppC < 0 ? '−' : ''}${inr(Math.abs(oppC))}**.${oppC < 0 ? ' The company grows, and its growth is worth less than nothing to holders.' : ''}` },
      {
        text: [
          '**(c) Is fastest growth best?**',
          best === 'C'
            ? '**The choice is right, the reasoning is not.** Growth alone proves nothing. A company can always grow faster by paying less.'
            : `**No.** Plan C grows fastest, by ${cr(gc)}% a year, and still its share is worth ${inr(diff)} less than under plan B.`,
          `What counts is the return on kept money against the ${k}% that holders require. Plan B earns ${rb}% on it. Plan C earns ${rc}%, ${rc > k ? 'still more than' : 'less than'} ${k}%. Set apart, the further ${more - b}% of profit that plan C keeps earns only ${cr(extra, 1)}%${rc > k ? ', as the average hides' : ''}.`,
          best === 'C' ? `Plan C still wins here. Its earnings grow faster, so in later years more profit is put to work at ${rc}%, and this outweighs the lower dividend. The lead is ${inr(diff)}.` : 'Holders would do better to receive this part and put it to work elsewhere.',
        ].join('\n'),
      },
      {
        text: [
          '**(d) Recommendation**',
          `**Plan ${best}** gives the highest value, ${inr(Math.max(vb, vc))} a share. ${best === 'B' ? `The board should take up ${c.small} and pay out the rest.` : `But its lead rests on growth of ${cr(gc)}% for ever. A small miss would undo it.`}`,
          `To be checked first: whether ${best === 'B' ? `${rb}%` : `${rc}%`} can really be earned on new money year after year, as a high return draws rivals; whether growth of ${cr(best === 'B' ? gb : gc)}% can last for ever; and whether the required return stays at ${k}% if the company enters ${best === 'B' ? 'new business' : 'a trade that it does not know'}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Plan A as a level dividend: ${inr(va)}`),
      step(1, `Plan B: growth of ${cr(gb)}% and value of ${inr(vb)}`),
      step(1, `Plan C: growth of ${cr(gc)}% and value of ${inr(vc)}`),
      step(1, `Growth opportunities of ${inr(vb - va)} in plan B, and those of plan C`),
      step(1, `Return on kept money compared with ${k}%, and growth alone rejected as a yardstick`),
      step(1, `Plan ${best} recommended, drawn from the values`),
      step(1, 'Two or more sensible checks on return, length of growth or risk'),
    ],
    watch: [
      'Growth comes from the part kept, the dividend from the part paid out. Do not exchange the two.',
      'The earnings are those of next year, so the dividend does not grow once more.',
      'A plan can bring growth and still cost value. A growth opportunity can be negative.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const e = grab(s, /earnings of ₹ (\d+)/);
  const k = grab(s, /require (\d+)%/);
  const [, b, c] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => {
    const [part, back] = [cellNumber((r[1] ?? '').replace('%', '')), cellNumber((r[2] ?? '').replace('%', ''))];
    return near((e * (100 - part)) / (k - (part * back) / 100));
  });
  const va = near((e * 100) / k);
  const [vb, vc] = [b ?? NaN, c ?? NaN];
  return (s.answer[4]?.text ?? '').includes(`**Plan ${vc > vb ? 'C' : 'B'}**`) && s.guide.length === 7
    && agrees(s, { va, vb, vc, opp: vb - va, diff: Math.abs(vb - vc) });
}

export const plansUnit = unitsFor('V19')(2, 'Pay out, or keep and grow?', 'Growth and value under three plans, the value of growth opportunities, a claim on growth, and a recommendation', { build: patient(build, 2000), verify });
