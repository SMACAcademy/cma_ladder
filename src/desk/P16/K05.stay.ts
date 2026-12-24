/** K05.d2: what better quality is worth in a market, through buyers who stay; compared with an advertising campaign. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, at, patient, plain, total } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Shravani Milk', what: 'milk to homes', buyers: 'homes', leave: 'milk that comes late or has turned sour', plan: 'cool boxes for all riders and a second round at noon', rivals: 'Two rivals ring at the same doors.' },
  { firm: 'Nirjhar Water', what: 'drinking water in cans', buyers: 'offices', leave: 'cans that leak and bills with mistakes', plan: 'new caps and a bill from the rider’s phone', rivals: 'A larger rival has just opened a depot in the town.' },
  { firm: 'Tulika Laundry', what: 'washing for hotels and homes', buyers: 'customers', leave: 'lost pieces and late returns', plan: 'a code on each piece and a fixed hour for returns', rivals: 'Three new laundries have opened within a year.' },
  { firm: 'Samvit Internet', what: 'internet lines', buyers: 'homes', leave: 'long faults and calls that nobody answers', plan: 'better cables and a team that answers at night', rivals: 'Each home can choose among four firms.' },
  { firm: 'Annada Meals', what: 'lunch boxes to offices', buyers: 'customers', leave: 'cold food and wrong boxes', plan: 'warm bags and a label for each box', rivals: 'An app offers food of forty kitchens.' },
] as const;
const Y = 3;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const start = rng.step(2_000, 10_000, 1_000);
  const each = rng.pick([1_200, 1_500, 1_800, 2_000, 2_400, 3_000]);
  const fresh = rng.step(200, 1_500, 100);
  const stay = rng.pick([60, 70, 75, 80]);
  const up = stay + rng.pick([5, 10, 15]);
  const more = rng.step(100, 1_000, 100);
  const run = (s: number, w: number) => {
    const out: number[] = [];
    for (let y = 0, b = start; y < Y; y++) { b = (b * s) / 100 + w; out.push(b); }
    return out;
  };
  const [now, plan, ads] = [run(stay, fresh), run(up, fresh), run(stay, fresh + more)];
  if (!clean(...now, ...plan, ...ads)) return null;
  const extra = [plan, ads].map((x) => total(x) - total(now)) as [number, number];
  const step5 = 50_000;
  const cost = Math.round((extra[0] * each * rng.pick([0.4, 0.5, 0.6, 0.7, 0.8])) / Y / step5) * step5;
  const gain = extra.map((x) => x * each - Y * cost) as [number, number];
  const diff = gain[0] - gain[1];
  if (cost < 1_00_000 || gain[0] <= 0 || Math.abs(diff) < 0.1 * extra[0] * each || !clean((extra[0] * each) / Y)) return null;
  const quality = diff > 0;
  const lost = (start * (100 - stay)) / 100;
  const after = [at(plan, 2), at(ads, 2)] as const;
  const minus = (x: number) => (x < 0 ? `a loss of ${inr(-x)}` : `a gain of ${inr(x)}`);
  return {
    prompt: {
      text: `${c.firm} supplies ${c.what}. ${c.rivals} At the start, ${c.firm} has ${num(start)} ${c.buyers}. Of those served in one year, only ${stay}% are still there in the next. Those who leave name ${c.leave}. ${num(fresh)} new ${c.buyers} come each year. Each brings a contribution of ${inr(each)} in a year in which it is served.\n\nThe board will spend ${inr(cost)} a year for ${Y} years on **one** of two plans:\n\n- **Plan Q:** ${c.plan}. The service desk guesses that ${up}% instead of ${stay}% would stay from the first year on.\n- **Plan R:** advertising. ${num(more)} more new ${c.buyers} a year would come, from the first year on. They would leave as quickly as the others.\n\n(a) How many ${c.buyers} would be served in each of the three years without a plan, with plan Q and with plan R?\n(b) What does each plan gain or lose over the three years, compared with doing nothing?\n(c) What is the most that plan Q may cost in a year without a loss over the three years?\n(d) Advise the board. Look beyond the three years and at the rivals, too.`,
    },
    conventions: [`${c.buyers.charAt(0).toUpperCase()}${c.buyers.slice(1)} of a year = those of the year before × share that stays + new ones of the year. The start counts as the year before year 1.`, 'Contribution before the cost of the plan. Ignore interest and tax.'],
    checkpoints: [
      plain('now', `Without a plan: ${c.buyers} served in year 3`, at(now, 2), 'Go year by year: share that stays, plus new ones.'),
      plain('q', `Plan Q: ${c.buyers} served in year 3`, at(plan, 2), 'The higher share holds from year 1 on.'),
      plain('r', `Plan R: ${c.buyers} served in year 3`, at(ads, 2), 'The share is the old one, but more new ones come each year.'),
      plain('extra', `Plan Q: more ${c.buyers} served over three years than without a plan`, extra[0], 'Add up the three years with the plan and without it, and compare.'),
      amount('gain', 'Plan Q: gain over three years', gain[0], 'More served in all, times contribution, less three payments.', (own) => (own.extra ?? 0) * each - Y * cost),
      amount('most', 'Plan Q: highest cost in a year', (extra[0] * each) / Y, 'Extra contribution of the three years, divided by three.', (own) => ((own.gain ?? 0) + Y * cost) / Y),
    ],
    answer: [
      {
        text: `**(a) ${c.buyers.charAt(0).toUpperCase()}${c.buyers.slice(1)} served**`,
        tables: [{
          caption: `Number of ${c.buyers}`,
          head: ['Plan', 'Year 1', 'Year 2', 'Year 3', 'Sum', 'More than now'],
          rows: [['None', ...now.map(num), num(total(now)), 'Nil'], ['Plan Q', ...plan.map(num), num(total(plan)), num(extra[0])], ['Plan R', ...ads.map(num), num(total(ads)), num(extra[1])]],
        }],
      },
      { text: `Example: plan Q, year 1: ${num(start)} × ${up}% + ${num(fresh)} = ${num(at(plan, 0))}. Year 2: ${num(at(plan, 0))} × ${up}% + ${num(fresh)} = ${num(at(plan, 1))}.` },
      { text: `**(b) Gain over three years**\nPlan Q: ${num(extra[0])} × ${inr(each)} = ${inr(extra[0] * each)}. Less 3 × ${inr(cost)} = ${inr(Y * cost)}: **${minus(gain[0])}**.\nPlan R: ${num(extra[1])} × ${inr(each)} = ${inr(extra[1] * each)}. Less ${inr(Y * cost)}: **${minus(gain[1])}**.` },
      { text: `**(c) Highest cost of plan Q**\n${inr(extra[0] * each)} ÷ 3 = **${inr((extra[0] * each) / Y)}** a year.` },
      {
        text: [
          '**(d) Advice**',
          quality
            ? `**Choose plan Q.** It is better than plan R by ${inr(diff)} over the three years.`
            : gain[1] > 0
              ? `**On these figures, choose plan R.** It is better than plan Q by ${inr(-diff)} over the three years. At the price of plan Q, better service pays as well, but the board can afford only one plan.`
              : '',
          `**Beyond the three years:** in year 3, plan Q serves ${num(after[0])} ${c.buyers} and plan R ${num(after[1])}. ${quality ? `The habit of staying goes on as long as the service is kept up. If the payments of plan R end, no more than the usual ${num(fresh)} new ones come.` : `But plan R leaves the cause in place: ${100 - stay}% still leave each year because of ${c.leave}. When the advertising ends, only the usual ${num(fresh)} new ones come, and the same share leaves as before. Plan Q should be next.`}`,
          `**The rivals:** ${c.rivals} Others can copy an advertisement at once, while a better service takes longer. And ${num(lost)} ${c.buyers} that leave in the first year may tell others about ${c.leave}. No figure in the table shows this.`,
          `**What to check first:** the share of ${up}% is a guess. A trial with some of the ${c.buyers} for a year would show whether people really stay.`,
        ].filter(Boolean).join('\n'),
      },
    ],
    guide: [
      step(1, `Numbers of three years without a plan, ending with ${num(at(now, 2))}`),
      step(1, `Numbers with plan Q and plan R, ending with ${num(after[0])} and ${num(after[1])}`),
      step(1, `Plan Q: ${minus(gain[0])}`),
      step(1, `Plan R: ${minus(gain[1])}`),
      step(1, `Highest cost of plan Q: ${inr((extra[0] * each) / Y)} a year`),
      step(1, `Clear advice for plan ${quality ? 'Q' : 'R'}, with the lead of ${inr(Math.abs(diff))}`),
      step(1, 'A look beyond three years, at the rivals and at the guess behind the figures'),
    ],
    watch: [
      'The share that stays works on the number of the year before, not on that of the start.',
      `Compare with doing nothing. The ${c.buyers} that would have come anyway are no gain of a plan.`,
      'The plan is paid for in each of the three years.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const start = g(/has ([\d,]+) /);
  const [stay, up] = [g(/only (\d+)% are still/), g(/guesses that (\d+)% instead/)];
  const [fresh, more, each, cost] = [g(/\. ([\d,]+) new \w+ come each year/), g(/advertising\. ([\d,]+) more/), g(/contribution of ₹ ([\d,]+)/), g(/spend ₹ ([\d,]+) a year/)];
  // Closed form: b × s^k + w × (1 + s + … + s^(k−1)).
  const after = (k: number, p: number, w: number) => start * (p / 100) ** k + w * Array.from({ length: k }, (_, i) => (p / 100) ** i).reduce((a, b) => a + b, 0);
  const all = (p: number, w: number) => Math.round([1, 2, 3].reduce((a, k) => a + after(k, p, w), 0));
  const extra = all(up, fresh) - all(stay, fresh);
  const gain = extra * each - 3 * cost;
  const other = (all(stay, fresh + more) - all(stay, fresh)) * each - 3 * cost;
  return (s.answer[4]?.text ?? '').includes(gain > other ? '**Choose plan Q.**' : 'choose plan R.**')
    && agrees(s, { extra, now: Math.round(after(3, stay, fresh)), q: Math.round(after(3, up, fresh)), r: Math.round(after(3, stay, fresh + more)), gain, most: (extra * each) / 3 });
}

export const stayUnit = unitsFor('K05')(2, 'Keep buyers or win new ones?', 'Buyers over three years without a plan, with better quality and with advertising; gains, a limit for the cost, and advice', { build: patient(build, 800), verify });
