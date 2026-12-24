/** V09.d2: research in stages. Test, field trial, plant or sale of the patent, against an offer for the idea today. */
import type { Rng } from '@/generators/rng';
import { cash, chance, choice, stop, worthToday, type Step } from '@/engine/investment/projectTree';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, patient } from '../P16/K16.kit';
import { LAKH, d3, f3, signed, tidy } from './V07.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Sanjivani Remedies', idea: 'a cream against burns', test: 'a test in the laboratory', trial: 'a trial in five hospitals' },
  { firm: 'Krishi Sensors', idea: 'a sensor that tells when a field needs water', test: 'a test in the workshop', trial: 'a trial on thirty farms' },
  { firm: 'Varuna Filters', idea: 'a filter that takes salt out of well water', test: 'a test in the laboratory', trial: 'a trial in four villages' },
  { firm: 'Anala Stoves', idea: 'a stove that needs half the wood', test: 'a test in the workshop', trial: 'a trial in two hundred kitchens' },
  { firm: 'Sushruta Tools', idea: 'a light splint for broken arms', test: 'a test with dummies', trial: 'a trial in three clinics' },
  { firm: 'Tvashtar Bearings', idea: 'a ball bearing that needs no oil', test: 'a test on the bench', trial: 'a trial in twenty mills' },
] as const;

interface Plan { test: number; p: number; trial: number; q: number; plant: number; strong: number; weak: number; patent: number }
function planTree(t: Plan): Step {
  const run = (x: number) => cash(2, -t.plant, cash(3, x, cash(4, x, cash(5, x))));
  const after = (x: number) => choice(['build', run(x)], ['sell', cash(2, t.patent)]);
  return cash(0, -t.test, chance([t.p, choice(['stop', stop], ['trial', cash(1, -t.trial, chance([t.q, after(t.strong)], [1 - t.q, after(t.weak)]))])], [1 - t.p, stop]));
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.int(9, 15);
  const [f1, f2, a, b, d] = [1, 2, 3, 4, 5].map((n) => f3(k, n)) as [number, number, number, number, number];
  const A = tidy(a + b + d);
  const t: Plan = { test: rng.int(3, 9) * LAKH, p: rng.pick([0.3, 0.4, 0.5, 0.6]), trial: rng.int(6, 16) * LAKH, q: rng.pick([0.4, 0.5, 0.6, 0.7]), plant: rng.int(40, 80) * LAKH, strong: rng.int(40, 75) * LAKH, weak: rng.int(18, 40) * LAKH, patent: rng.int(5, 20) * LAKH };
  const strong = tidy(t.strong * A - t.plant * f2);
  const weakBuild = tidy(t.weak * A - t.plant * f2);
  const patent = tidy(t.patent * f2);
  const builds = weakBuild > patent;
  const weak = Math.max(weakBuild, patent);
  const mix = tidy(t.q * strong + (1 - t.q) * weak);
  const later = tidy(mix - t.trial * f1);
  const top = tidy(t.p * later);
  const npv = tidy(top - t.test);
  const offer = rng.int(4, 40) * LAKH;
  if (strong < patent + 5 * LAKH || t.weak >= 0.75 * t.strong || Math.abs(weakBuild - patent) < 1.2 * LAKH || weakBuild < -25 * LAKH || later < 6 * LAKH || npv < 2 * LAKH || !clean(strong, weak, later, top, npv)) return null;
  const take = offer > npv;
  if (builds !== rng.pick([true, false]) || take !== rng.pick([true, false]) || Math.abs(offer - npv) < 0.8 * LAKH || Math.abs(offer - npv) > 12 * LAKH) return null;
  const s = (x: number) => String(tidy(x));
  const built = tidy(100 * t.p * (builds ? 1 : t.q));
  const lost = tidy(t.test + t.trial * f1);
  const lead = tidy(Math.abs(npv - offer));
  return {
    prompt: {
      text: `${c.firm} has ${c.idea}. The plan has three steps:\n- **Now:** ${c.test} for ${inr(t.test)}. It is passed with a chance of ${s(t.p)}. If not, the plan ends.\n- **End of year 1:** ${c.trial} for ${inr(t.trial)}. It takes a year. The result is strong with a chance of ${s(t.q)}, otherwise weak.\n- **End of year 2:** the firm builds a plant for ${inr(t.plant)}, or sells its patent for ${inr(t.patent)}. The plant brings ${inr(t.strong)} a year after a strong result and ${inr(t.weak)} a year after a weak one, in years 3 to 5.\n\nThe firm may stop after each step. A large company offers ${inr(offer)} today for the idea and all rights. The rate is ${k}%. Factors: ${d3(f1)} for year 1, ${d3(f2)} for year 2, and ${d3(A)} for years 3 to 5 together.\n\n(a) What is the step at the end of year 2 worth today, after a strong and after a weak result?\n(b) What is the plan worth today if the test is passed? What is its expected NPV now?\n(c) What is the most that the test may cost?\n(d) How likely is it that the plant is ever built? Advise the firm on the offer.`,
    },
    conventions: ['Each cost is paid at the date given, each flow comes at the end of its year.', 'The firm takes the way with the higher expected worth.'],
    checkpoints: [
      amount('strong', 'Step at the end of year 2 after a strong result, in money of today', strong, 'Three yearly flows with the factor for years 3 to 5, less the plant with the factor of year 2.'),
      amount('weak', 'The same step after a weak result', weak, 'Compare the plant with the sale of the patent. Take the better one.'),
      amount('later', 'Worth today once the test is passed', later, 'Weigh both results, then take off the cost of the trial, brought to today.', (own) => tidy(t.q * (own.strong ?? 0) + (1 - t.q) * (own.weak ?? 0)) - tidy(t.trial * f1)),
      amount('top', 'Most that the test may cost', top, 'What does the test open up, and how often is it passed?', (own) => tidy(t.p * (own.later ?? 0))),
      amount('npv', 'Expected NPV of the plan', npv, 'Take off the cost of the test in full.', (own) => tidy((own.top ?? 0) - t.test)),
    ],
    answer: [
      {
        text: [
          '**(a) End of year 2, in money of today**',
          `Cost of the plant: ${num(t.plant)} × ${d3(f2)} = ${num(tidy(t.plant * f2))}. Patent: ${num(t.patent)} × ${d3(f2)} = ${num(patent)}.`,
          `Strong: ${num(t.strong)} × ${d3(A)} − ${num(tidy(t.plant * f2))} = **${inr(strong)}**. Build.`,
          `Weak: ${num(t.weak)} × ${d3(A)} − ${num(tidy(t.plant * f2))} = ${signed(weakBuild)} with the plant, ${num(patent)} with the sale. **${builds ? 'Build' : 'Sell the patent'}**: **${inr(weak)}**.`,
        ].join('\n'),
      },
      { text: `**(b) Back to today**\nAfter a passed test: ${s(t.q)} × ${num(strong)} + ${s(1 - t.q)} × ${num(weak)} − ${num(t.trial)} × ${d3(f1)} = **${inr(later)}**. The trial is worth its cost.\nNow: ${s(t.p)} × ${num(later)} − ${num(t.test)} = **${inr(npv)}**.` },
      { text: `**(c) Most for the test**\n${s(t.p)} × ${num(later)} = **${inr(top)}**. At this cost the expected NPV is nil.` },
      {
        text: [
          '**(d) The offer**',
          `The plant is built ${builds ? 'after every passed test' : 'only after a passed test and a strong result'}: a chance of ${toDecimals(built, 0)}%.`,
          take
            ? `**Accept the offer.** ${inr(offer)} for sure is ${inr(lead)} more than the expected NPV of the plan. The firm would also be free of the risk.`
            : `**Refuse the offer.** The plan is worth ${inr(npv)} on average, ${inr(lead)} more than the offer.`,
          `With a chance of ${toDecimals(100 * (1 - t.p), 0)}% the plan ends with the test and costs ${inr(t.test)}. Later steps are paid only after good news. ${take ? `Before it signs, the firm should ask for more, since the plan can also end very well.` : `If the owners cannot bear the doubt, the sure ${inr(offer)} may still suit them better. They would pay ${inr(lead)} for this safety.`}`,
          `Trial and test together cost ${inr(lost)} in money of today. The chances come from the people who like the idea. An outside view would help.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `After a strong result: plant, ${inr(strong)}`),
      step(1, `After a weak result: ${builds ? 'plant' : 'sale of the patent'}, ${inr(weak)}`),
      step(1, `Trial discounted with the factor of year 1; worth after a passed test ${inr(later)}`),
      step(1, `Expected NPV of ${inr(npv)}, with the test paid in full`),
      step(1, `Most for the test: ${inr(top)}`),
      step(0.5, `Chance of ${toDecimals(built, 0)}% for the plant`),
      step(1, take ? `Accept: the offer is ${inr(lead)} higher` : `Refuse: the plan is worth ${inr(lead)} more`),
      step(0.5, 'A point on the risk: what is lost after a failure, or how sure the chances are'),
    ],
    watch: [
      'Begin at the end of year 2 and work back to the test.',
      'The plant is paid at the end of year 2, the trial at the end of year 1. Each has its own factor.',
      'The test is paid in every case. Do not weigh it with a chance.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [test = NaN, trial = NaN, plant = NaN, patent = NaN, strong = NaN, weak = NaN, offer = NaN] = (s.prompt.text.match(/₹ [\d,]+\d/g) ?? []).map((x) => Number(x.replace(/[^\d]/g, '')));
  const [p, q] = [grab(s, /passed with a chance of (0\.\d)/), grab(s, /strong with a chance of (0\.\d)/)];
  const [f1, f2, A] = [grab(s, /Factors: (0\.\d+) for year 1/), grab(s, /(0\.\d+) for year 2/), grab(s, /and (\d\.\d+) for years 3 to 5/)];
  const w = Math.max(weak * A - plant * f2, patent * f2);
  const g = Math.max(strong * A - plant * f2, patent * f2);
  // The whole tree once more, with the three later factors put into the first of them.
  const npv = worthToday(planTree({ test, p, trial, q, plant, strong, weak, patent }), [f1, f2, A, 0, 0]);
  const later = (npv + test) / p;
  return (s.answer[s.answer.length - 1]?.text ?? '').includes(offer > npv ? '**Accept the offer.**' : '**Refuse the offer.**') && agrees(s, { strong: tidy(g), weak: tidy(w), later: tidy(later), top: tidy(p * later), npv: tidy(npv) });
}

export const stagesUnit = unitsFor('V09')(2, 'Test, trial and plant', 'A plan in three stages with a sale of the patent, the most to pay for the test, and an offer for the idea', { build: patient(build, 8000), verify });
