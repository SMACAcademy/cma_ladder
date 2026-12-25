/** V19.d3: a company stops its dividend for two years to pay for a project. Value with and without the dividend that is due, before and after the news, and what it means for one holder. */
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, dec, grab, near, paisa, paise, patient, tidy } from './V17.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Taptijal Bottles Ltd', project: 'a plant that makes glass from scrap', holder: 'a retired teacher' },
  { firm: 'Ranjan Fabrics Ltd', project: 'its own dye house', holder: 'a potter with two children in college' },
  { firm: 'Himkan Dairies Ltd', project: 'cold stores in six districts', holder: 'a former bank clerk' },
  { firm: 'Vriksha Papers Ltd', project: 'a boiler that runs on straw', holder: 'a retired engine driver' },
  { firm: 'Sopan Lifts Ltd', project: 'a training centre and forty service points', holder: 'a retired nurse' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick([12, 13, 14, 15, 16]);
  const [g, h] = [rng.int(3, 6), rng.int(5, 9)];
  const due = rng.int(6, 24);
  const first = rng.int(due + 2, due * 2);
  const f2 = roundTo((1 + k / 100) ** -2, 3);
  const next = paisa(due * (1 + g / 100));
  const raw = [next / ((k - g) / 100), first / ((k - h) / 100)];
  const [old, later] = raw.map(near) as [number, number];
  const fresh = near(later * f2);
  const lot = rng.step(200, 900, 50);
  const effect = lot * Math.abs(fresh - old);
  if (h <= g || k - h < 4 || raw.some((x) => Math.abs((x % 1) - 0.5) < 0.03) || Math.abs(((later * f2) % 1) - 0.5) < 0.03) return null;
  if (Math.abs(fresh - old) < 6 || fresh / old > 1.35 || fresh / old < 0.75) return null;
  const up = fresh > old;
  const even = tidy((old / f2) * ((k - h) / 100));
  const lost = [next, paisa(next * (1 + g / 100))];
  const income = lot * due;
  const sell = Math.ceil(income / fresh);
  return {
    prompt: {
      text: `${c.firm} will pay a dividend of ${inr(due)} a share in a few days. Until this morning, everybody expected dividends to grow from there by ${g}% a year for ever. Now the company announces: after this payment, there will be **no dividend for two years**. The money goes into ${c.project}. At the end of year 3, a dividend of ${inr(first)} is to follow, with growth of ${h}% a year from then on. Holders require ${k}% before and after the news.\n\n(a) What was the share worth this morning, before the news: without the dividend that is due, and with it?\n(b) What is it worth after the news, without the dividend that is due?\n(c) ${c.holder.charAt(0).toUpperCase()}${c.holder.slice(1)} owns ${lot} shares and lives on the dividends. By how much does the news change the value of the holding? How could this holder get cash in the two years?\n(d) “A share that pays nothing is worth nothing.” Answer this remark.\n(e) Should holders welcome the plan? State what your view rests on.`,
    },
    conventions: [
      `Present value factors at ${k}%: ${dec(roundTo(1 / (1 + k / 100), 3), 3)} for year 1, ${dec(f2, 3)} for year 2 and ${dec(roundTo((1 + k / 100) ** -3, 3), 3)} for year 3.`,
      'The few days until the payment need no discounting.',
      'Show dividends to two decimal places and each price or value to the nearest rupee. Go on with the rounded figures.',
    ],
    checkpoints: [
      amount('old', 'Value before the news, without the dividend due', old, 'The formula needs the dividend that comes in a year.'),
      amount('cum', 'Value before the news, with the dividend due', old + due, 'The buyer of this morning still receives the payment.', (o) => (o.old ?? 0) + due),
      amount('later', 'Price at the end of year 2 under the plan', later, 'The formula gives a value one year before the first dividend.'),
      amount('fresh', 'Value after the news, without the dividend due', fresh, 'How many years lie between today and the price that you have just found?', (o) => near((o.later ?? 0) * f2)),
      amount('effect', 'Change in the value of the holding', effect, 'Compare the two values without the dividend due, then multiply by the shares.', (o) => lot * Math.abs((o.fresh ?? 0) - (o.old ?? 0))),
    ],
    answer: [
      { text: `**(a) Before the news**\nNext dividend: ${due} × ${dec(1 + g / 100, 2)} = ${paise(next)}. Value without the dividend due: ${dec(next, 2)} ÷ (${dec(k / 100, 2)} − ${dec(g / 100, 2)}) = **${inr(old)}**. With it: ${inr(old)} + ${inr(due)} = **${inr(old + due)}**.` },
      { text: `**(b) After the news**\nThe first dividend comes at the end of year 3, so the formula gives the price at the end of year 2: ${first} ÷ (${dec(k / 100, 2)} − ${dec(h / 100, 2)}) = **${inr(later)}**. Value today: ${inr(later)} × ${dec(f2, 3)} = **${inr(fresh)}**.` },
      { text: `**(c) The holder**\n${lot} × (${inr(Math.max(old, fresh))} − ${inr(Math.min(old, fresh))}) = **${inr(effect)}** ${up ? 'more' : 'less'}. The dividend due, ${inr(income)} in all, is paid in any case.\nCash can come from the sale of a few shares. To raise ${inr(income)} at ${inr(fresh)}, about ${sell} shares have to be sold. The holder then owns a smaller part of the company, and pays the cost of the sale. Whether the plan suits someone who lives on dividends is another question than its value.` },
      { text: `**(d) “Worth nothing”**\nThe remark looks at two years only. A share is worth the present value of all later dividends, and these start in year 3. Under the plan, all of the ${inr(fresh)} comes from payments after year 2. A share would be worth nothing only if it never paid, neither in dividends nor at a sale or winding up of the company.` },
      {
        text: [
          '**(e) A view on the plan**',
          up
            ? `**Yes, on these figures.** Holders give up ${paise(lost[0] as number)} and ${paise(lost[1] as number)} in the two years and get higher dividends later. The share gains ${inr(fresh - old)}.`
            : `**No, not on these figures.** The later dividends do not make up for the payments of the two years. The share loses ${inr(old - fresh)}.`,
          `The view rests on the first dividend and on the growth of ${h}%. The first dividend has to reach about ${paise(even)} for holders to come out even. The company has announced ${inr(first)}, ${up ? 'so there is some room for a miss' : 'which is not enough'}.`,
          `Also, all payments move further into the future. If the project makes the company riskier, holders may require more than ${k}%, and the value would be lower. The board should show the figures of the project.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Value before the news without the dividend: ${inr(old)}`),
      step(0.5, `Value with the dividend: ${inr(old + due)}`),
      step(1, `Price at the end of year 2 of ${inr(later)}, one year before the first dividend`),
      step(0.5, `Value after the news: ${inr(fresh)}`),
      step(1, `Change of ${inr(effect)} for the holding`),
      step(0.5, 'Sale of a few shares named as a source of cash, with its drawback'),
      step(1, 'Remark answered: later dividends give the value'),
      step(1, `Clear view on the plan: a ${up ? 'gain' : 'loss'} for each share`),
      step(0.5, 'First dividend, growth or risk named as what the view rests on'),
    ],
    watch: [
      'The dividend due belongs to the holder with or without the news. Compare like with like: both values without it.',
      'The first dividend of the plan comes in year 3. The price from the formula is one of year 2.',
      `The ${inr(first)} are the dividend of year 3 already. Do not let them grow once more.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const due = grab(s, /dividend of ₹ (\d+) a share in a few days/);
  const [g, first, h, k, lot] = [grab(s, /from there by (\d+)%/), grab(s, /year 3, a dividend of ₹ (\d+)/), grab(s, /growth of (\d+)% a year from/), grab(s, /require (\d+)%/), grab(s, /owns (\d+) shares/)];
  const f2 = Number(/([\d.]+) for year 2/.exec(s.conventions[0] ?? '')?.[1]);
  const old = near((paisa((due * (100 + g)) / 100) * 100) / (k - g));
  const later = near((first * 100) / (k - h));
  const fresh = near(later * f2);
  return (s.answer[4]?.text ?? '').includes(fresh > old ? '**Yes, on these figures.**' : '**No, not on these figures.**') && s.guide.length === 9
    && agrees(s, { old, cum: old + due, later, fresh, effect: lot * Math.abs(fresh - old) });
}

export const pauseUnit = unitsFor('V19')(3, 'Two years without a dividend', 'Value with and without the dividend due, before and after the news, its effect on one holder, and a view on the plan', { build: patient(build, 2000), verify });
