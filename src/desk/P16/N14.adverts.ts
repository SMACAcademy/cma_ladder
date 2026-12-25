/** N14.d4: sales fitted to advertising with a logarithm. The best spending may lie inside the tested range, beyond it, or below what is spent now. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { drawUntil, expr, fig, fnOf, grab, plainCheck, rupeeCheck, peak } from './N14.kit';

const FIRMS = [
  { firm: 'Anmol Pressure Cookers', goods: 'pressure cookers', by: 'radio spots' },
  { firm: 'Sugandh Incense', goods: 'incense sticks', by: 'wall paintings' },
  { firm: 'Tarang Water Filters', goods: 'water filters', by: 'newspaper leaflets' },
  { firm: 'Pakhi Raincoats', goods: 'raincoats', by: 'bus posters' },
  { firm: 'Mitali Hair Oils', goods: 'hair oil', by: 'short films on the web' },
  { firm: 'Akshar Notebooks', goods: 'school notebooks', by: 'cinema slides' },
] as const;
/** Natural logarithms to four places, as printed for the learner. */
const LN: Record<number, number> = { 1.2: 0.1823, 1.25: 0.2231, 1.5: 0.4055, 1.6: 0.47, 2: 0.6931, 2.5: 0.9163 };

function build(rng: Rng): DeskSheet | null {
  const f = rng.pick(FIRMS);
  const kind = rng.pick(['inside', 'beyond', 'less'] as const);
  const now = rng.step(40, 160, 20);
  const m = rng.pick([20, 25, 30, 40]);
  // Best spending over spending now; and the step that is advised over spending now.
  const [far, go] = kind === 'inside' ? rng.pick([[1.25, 1.25], [1.5, 1.5], [1.6, 1.6]] as const) : kind === 'beyond' ? rng.pick([[2, 1.5], [2.5, 1.5], [2, 1.25], [2.5, 1.6]] as const) : rng.pick([[1.25, 1.25], [1.6, 1.6], [2, 2]] as const);
  const up = kind !== 'less';
  const best = up ? now * far : now / far;
  const to = up ? now * go : now / go;
  const k = (best * 100) / m;
  const base = 100 * rng.int(4, 20);
  const [from, until] = kind === 'inside' ? [now / 2, 10 * Math.ceil((best + 20) / 10)] : kind === 'beyond' ? [now / 2, to] : [best - 10, now + 20];
  if (!clean(best, to, k, from, until) || k > 1500 || from < 10) return null;
  const ln = LN[go] as number;
  /** What the change of advertising does to contribution, in rupees. */
  const extra = Math.round((k * m * ln * 1000) / 100);
  const spend = Math.abs(to - now) * 1000;
  const gain = up ? extra - spend : spend - extra;
  const next = (k * m * 10) / now;
  const times = rng.pick([2, 2.5, 4]);
  const agency = best * times;
  const last = 1000 / times;
  if (!clean(next, agency) || agency < 1.4 * until || gain < 500 || next === 1000) return null;
  const lnText = up ? `ln ${num(to)} − ln ${num(now)} = ln ${go}` : `ln ${num(now)} − ln ${num(to)} = ln ${go}`;
  const lakh = (n: number) => inr(n * 1000);
  const advice = {
    inside: `**Advice:** raise the spending to ${lakh(best)} a month. This figure lies within the range that the firm has tried, so the function can be trusted there. The gain is about ${inr(gain)} a month.`,
    beyond: `**Advice:** raise the spending to ${lakh(until)} a month, the highest sum that has been tried, for a gain of about ${inr(gain)} a month. The formula calls for ${lakh(best)}, but nobody has seen what happens beyond ${lakh(until)}. From there, go on in small steps and fit the function again after each. As long as the last ₹ 1,000 bring more than ₹ 1,000 of contribution, the next step is worth a trial.`,
    less: `**Advice:** cut the spending to ${lakh(best)} a month. This figure lies within the range that the firm has tried. Sales fall, but the firm is better off by about ${inr(gain)} a month. The last ₹ 1,000 spent today bring back only ${inr(next)}.`,
  }[kind];
  return {
    prompt: {
      text: `${f.firm} sells ${f.goods} and advertises with ${f.by}. It has varied the monthly spending between ${lakh(from)} and ${lakh(until)} and fitted this function to the results: **S = ${expr([base, ''], [k, ' ln y'])}**. Here y is the spending and S the sales value of a month, both in thousands of rupees. The contribution is ${m}% of sales value, before advertising. At present the firm spends ${lakh(now)} a month.\n\n(a) What do the next ₹ 1,000 of advertising bring in contribution at the present spending, by the slope of the function? What does this tell the firm?\n(b) Find the spending with the highest contribution after advertising, and test that it is a top.\n(c) By how much would the contribution after advertising change if the firm spent ${lakh(to)} instead of ${lakh(now)}?\n(d) The advertising agency recommends ${lakh(agency)} a month, as sales would then be higher than ever. Comment on this, and advise the firm how much to spend.`,
    },
    conventions: [`ln is the logarithm to the base e. Its slope is 1/y, and ln a − ln b = ln (a ÷ b). ${lnText.split(' = ')[1]} is ${ln}.`, 'Round amounts to whole rupees. The firm can make all that is sold.'],
    checkpoints: [
      rupeeCheck('next', 'Contribution from the next ₹ 1,000 of advertising at present', next, 'Take the slope of S, and then only the part that is contribution.'),
      plainCheck('best', 'Best monthly spending by the function, in ₹ thousand', best, 'The last ₹ 1,000 should bring just ₹ 1,000.'),
      rupeeCheck('extra', `Change in contribution before advertising in part (c), without a sign`, extra, 'The fixed part of S drops out. What is left is the difference of two logarithms.', undefined, 2),
      rupeeCheck('gain', 'Gain in contribution after advertising in part (c)', gain, 'Set the change in spending against the change in contribution.', (own) => (up ? 1 : -1) * ((own.extra ?? 0) - spend), 2),
      rupeeCheck('agency', 'Contribution from the last ₹ 1,000 at the spending that the agency recommends', last, 'Use the slope again, at the higher spending.', (own) => ((own.best ?? 0) * 1000) / agency),
    ],
    answer: [
      { text: `**(a) The next ₹ 1,000**\nSlope of S: ${fig(k)}/y. At y = ${num(now)}: ${fig(k)} ÷ ${num(now)} = ${fig(Math.round((k / now) * 100) / 100)}. So ₹ 1,000 more bring ${inr(Math.round((k * 1000) / now))} of sales value, and ${m}% of this, or **${inr(next)}**, is contribution.\nThis is ${up ? 'more' : 'less'} than the ₹ 1,000 spent, so the firm spends too ${up ? 'little' : 'much'} at present, as far as the function can be trusted.` },
      { text: `**(b) The best spending**\nContribution after advertising: Z = ${fig(m / 100)} × (${expr([base, ''], [k, ' ln y'])}) − y = ${expr([(base * m) / 100, ''], [best, ' ln y'], [-1, 'y'])}\ndZ/dy = ${num(best)}/y − 1 = 0, so y = **${num(best)}**, or ${lakh(best)} a month.\nd²Z/dy² = −${num(best)}/y². This is negative for every y, so it is a top.` },
      { text: `**(c) From ${lakh(now)} to ${lakh(to)}**\n${lnText} = ${ln}\nContribution ${up ? 'gained' : 'lost'}: ${num(best * 1000)} × ${ln} = **${inr(extra)}**\nAdvertising ${up ? 'added' : 'saved'}: ${inr(spend)}\nThe firm gains **${inr(gain)}** a month${up ? '' : ', although it sells less'}.` },
      { text: `**(d) The proposal of the agency**\nThe agency looks at sales. The function rises with every rupee spent, so by this measure no sum would ever be too high. At ${lakh(agency)}, the last ₹ 1,000 bring ${num(best)} ÷ ${num(agency)} × ₹ 1,000 = **${inr(last)}** of contribution and cost ₹ 1,000. This is ${times === 2 ? 'twice' : times === 4 ? 'four times' : '2.5 times'} the best spending by the function. It also lies far beyond the highest sum that has been tried, ${lakh(until)}.\n${advice}` },
    ],
    guide: [
      step(0.5, `Slope of S: ${fig(k)}/y`),
      step(1, `The next ₹ 1,000 bring ${inr(next)} of contribution: the firm spends too ${up ? 'little' : 'much'}`),
      step(1, `Best spending of ₹ ${num(best)} thousand`),
      step(0.5, 'Second derivative negative: a top'),
      step(1, `Contribution changes by ${inr(extra)}`),
      step(1, `Gain of ${inr(gain)} after the change in advertising`),
      step(1, 'The agency looks at sales value, and its last ₹ 1,000 bring only ' + inr(last)),
      step(1, `Advice to spend ${lakh(to)}, with a word on the range that has been tried`),
    ],
    watch: [
      'Only the contribution can pay for advertising, not the whole sales value.',
      'The fixed part of S has no slope and drops out of every difference.',
      `A best point of the formula is not yet advice. Look first whether it lies between ${lakh(from)} and ${lakh(until)}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const S = fnOf(s, 'S', 'y');
  const m = grab(s, /contribution is (\d+)%/) / 100;
  const [now, to, agency] = [grab(s, /firm spends ₹ ([\d,]+)/), grab(s, /if the firm spent ₹ ([\d,]+)/), grab(s, /recommends ₹ ([\d,]+)/)].map((x) => x / 1000) as [number, number, number];
  const Z = (y: number) => m * S(y) - y;
  const slope = (y: number) => (m * 1000 * (S(y + 1e-3) - S(y - 1e-3))) / 2e-3;
  const ln = Number(/is (0\.\d+)\./.exec(s.conventions[0] ?? '')?.[1]);
  const best = Math.round(peak(Z, 1, 1500));
  // With four places of the logarithm, the printed amounts may lie some rupees beside the exact ones.
  const extra = Math.round(best * 1000 * ln);
  const gain = (to > now ? 1 : -1) * (extra - (to - now) * (to > now ? 1000 : -1000));
  return Math.abs(Math.abs(m * (S(to) - S(now)) * 1000) - extra) < 40 && Math.abs((Z(to) - Z(now)) * 1000 - gain) < 40
    && agrees(s, { next: Math.round(slope(now) * 100) / 100, best, extra, gain, agency: Math.round(slope(agency) * 100) / 100 });
}
export const advertsUnit = unitsFor('N14')(4, 'How much to spend on advertising', 'The worth of the next ₹ 1,000, the best spending with a logarithm, a change worked out, and a proposal that goes too far', { build: drawUntil(build, 3000), verify });
