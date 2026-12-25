/** V36.d1: a whole question. A lead over four classes is taken apart, the better skill is found, and the trust is advised. */
import { effects, effectsOf, wholeReturn, type Sector } from '@/engine/investment/attribution';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { BP, agrees, amount, grab, inPoints, inr, near, num, patient, points, rateCheck, signedRate, step, unitsFor, wholePoints } from './V25.kit';

const TRUSTS = ['Bhagirathi Pension Trust', 'Mandakini School Trust', 'Alaknanda Hospital Trust', 'Tungabhadra Staff Trust', 'Periyar Library Trust'] as const;
const HOUSES = ['Lotus Bridge Advisers', 'Blue Heron Advisers', 'Copper Lamp Advisers', 'Banyan Gate Advisers'] as const;
const NAMES = ['Shares of large firms', 'Shares of small firms', 'Long bonds', 'Treasury bills'] as const;
const LAKH = 100_000;
const pt = (x: number, dp = 2) => signedRate(x, dp).replace('%', '');
const w = (x: number) => toDecimals(x / 100, 2);
const at = <X>(xs: readonly X[], i: number): X => xs[i] as X;
const br = (x: number, dp = 1) => (x < 0 ? `(${pt(x, dp)})` : toDecimals(x, dp));

function build(rng: Rng): DeskSheet | null {
  const [trust, house] = [rng.pick(TRUSTS), rng.pick(HOUSES)];
  const norm = rng.pick([[40, 20, 30, 10], [45, 15, 30, 10], [50, 20, 20, 10], [35, 20, 30, 15]] as const);
  const move = rng.pick([[-10, 15, -10, 5], [10, -10, 5, -5], [5, 10, -15, 0], [-15, 10, 10, -5], [15, 5, -20, 0], [-10, -5, 5, 10]] as const);
  const index = [rng.int(4, 20), rng.int(-6, 28), rng.int(3, 11), rng.int(5, 7)];
  const gap = [rng.int(-4, 4), rng.int(-5, 5), rng.int(-2, 2), 0];
  const xs: Sector[] = norm.map((n, i) => ({ norm: n, own: n + at(move, i), index: at(index, i), got: at(index, i) + at(gap, i) }));
  if (xs.some((x) => x.own < 0) || at(gap, 0) === 0 || at(gap, 1) === 0) return null;
  const all = wholeReturn(xs);
  const e = effects(xs);
  const lead = all.own - all.norm;
  const picking = e.selection + e.interaction;
  const sum = rng.int(20, 90) * 100;
  // Both sources large enough to be measured, and the story clear.
  if ([lead, e.allocation, picking, all.own, all.norm].some((x) => Math.abs(x) < 0.45) || all.own < 2.2 || all.norm < 2.2 || Math.abs(e.interaction) < 0.05 || Math.abs(e.selection) < 0.05 || Math.abs(picking) < 0.45) return null;
  const [good, choice] = [e.allocation > 0, picking > 0];
  if (!good && !choice) return null;
  const rupees = near((Math.abs(lead) / 100) * sum * LAKH);
  const each = xs.map((x) => effectsOf(x, all.norm));
  const bestIs = good && choice ? 'both' : good ? 'weights' : 'choice';
  const cut = good ? -picking : -e.allocation;
  const advice = bestIs === 'both'
    ? ['**(d) Keep the manager with both tasks.**', `The weights brought ${pt(e.allocation)} points and the choice of securities ${pt(picking)}. Neither side lives on the other.`]
    : bestIs === 'weights'
      ? ['**(d) Leave the weights to the manager, but fill the classes with index funds.**', `The weights brought ${pt(e.allocation)} points, while the choice of securities cost ${toDecimals(-picking, 2)}. With index funds in each class the trust would have been ${toDecimals(cut, 2)} points better off, or ${inr(near((cut / 100) * sum * LAKH))}, and would have paid less for research.`]
      : ['**(d) Let the manager choose the securities, but hold the weights at those of the benchmark.**', `The choice of securities brought ${pt(picking)} points, while the weights cost ${toDecimals(-e.allocation, 2)}. The trust can bring the weights back by a fixed rule once or twice a year.`];
  return {
    prompt: {
      text: `${trust} has given ₹ ${num(sum)} lakh to ${house}. The adviser may leave the weights of the benchmark and may choose the securities. The table shows the first full year. The trustees want to know who has earned what.\n\n(a) Find the return of the portfolio and of the benchmark, and the lead or lag in points and in rupees.\n(b) Split it into allocation, selection and interaction effect, class by class.\n(c) Add interaction to selection, as many reports do. Say in words which decisions helped and which did harm.\n(d) Advise the trust on the task of the adviser for the next year. What else should the trustees know before they decide?`,
      tables: [{ head: ['Class', 'Own weight', 'Own return', 'Benchmark weight', 'Benchmark return'], rows: xs.map((x, i) => [at(NAMES, i), `${x.own}%`, `${pt(x.got, 1)}%`, `${x.norm}%`, `${pt(x.index, 1)}%`]) }],
    },
    conventions: ['Allocation effect = (own weight − benchmark weight) × (benchmark return of the class − return of the whole benchmark). Selection effect at benchmark weights.', 'Reckon rupees on the sum at the start of the year. Round points to two decimal places at the end.', BP],
    checkpoints: [
      rateCheck('own', 'Return of the portfolio', all.own, 'Own weights × own returns.'),
      rateCheck('norm', 'Return of the benchmark', all.norm, 'Benchmark weights × benchmark returns.'),
      amount('rupees', `${lead > 0 ? 'Lead' : 'Lag'} of the year in rupees, without its sign`, rupees, 'Difference of the two returns × the sum at the start.', (o) => near((Math.abs((o.own ?? 0) - (o.norm ?? 0)) / 10_000) * sum * LAKH), Math.min(0.0099, 0.011 / Math.abs(lead))),
      ...(Math.abs(e.allocation) >= 2.01 ? [rateCheck('alloc', 'Allocation effect of all classes, without its sign', Math.abs(e.allocation), 'Differences in weight × (class − whole benchmark).')] : [amount('alloc', 'Allocation effect of all classes in rupees, without its sign', near((Math.abs(e.allocation) / 100) * sum * LAKH), 'Differences in weight × (class − whole benchmark), then on the sum at the start.', undefined, 0.0005)]),
      amount('pick', 'Selection and interaction effect together in rupees, without the sign', near((Math.abs(picking) / 100) * sum * LAKH), 'Own weights × (own return − benchmark return of the class). It is also what the allocation effect leaves of the lead or lag.', (o) => { const part = (Math.abs(e.allocation) >= 2.01 ? near(((o.alloc ?? 0) / 10_000) * sum * LAKH) : o.alloc ?? 0) * (good ? 1 : -1); return Math.abs(near((((o.own ?? 0) - (o.norm ?? 0)) / 10_000) * sum * LAKH) - part); }, 0.0005),
    ],
    answer: [
      { text: `**(a) Two returns**\nPortfolio: ${xs.map((x) => `${w(x.own)} × ${br(x.got)}`).join(' + ')} = ${inPoints(all.own)}.\nBenchmark: ${xs.map((x) => `${w(x.norm)} × ${br(x.index)}`).join(' + ')} = ${inPoints(all.norm)}.\n${lead > 0 ? 'Lead' : 'Lag'}: ${pt(lead)} points on ₹ ${num(sum)} lakh, or **${inr(rupees)}**.` },
      {
        text: '**(b) Three effects (points)**',
        tables: [{
          head: ['Class', 'Allocation', 'Selection', 'Interaction', 'Together'],
          rows: [...each.map((x, i) => [at(NAMES, i), pt(x.allocation, 3), pt(x.selection, 3), pt(x.interaction, 3), pt(x.allocation + x.selection + x.interaction, 3)]), ['**All classes**', `**${pt(e.allocation, 3)}**`, `**${pt(e.selection, 3)}**`, `**${pt(e.interaction, 3)}**`, `**${pt(lead, 3)}**`]],
        }],
      },
      { text: `Working for ${at(NAMES, 1).toLowerCase()}: allocation (${w(at(xs, 1).own)} − ${w(at(xs, 1).norm)}) × (${br(at(xs, 1).index)} − ${toDecimals(all.norm, 2)}) = ${pt(at(each, 1).allocation, 3)}; selection ${w(at(xs, 1).norm)} × (${br(at(xs, 1).got)} − ${br(at(xs, 1).index)}) = ${pt(at(each, 1).selection, 3)}; interaction (${w(at(xs, 1).own)} − ${w(at(xs, 1).norm)}) × (${br(at(xs, 1).got)} − ${br(at(xs, 1).index)}) = ${pt(at(each, 1).interaction, 3)}.\nAllocation in all: ${Math.abs(e.allocation) >= 2.01 ? `${pt(e.allocation)} points, or **${num(points(Math.abs(e.allocation)))}** basis points` : `${pt(e.allocation)} points, or **${inr(near((Math.abs(e.allocation) / 100) * sum * LAKH))}**`}.` },
      { text: `**(c) Who did what?**\nChoice of securities with interaction: ${pt(e.selection)} ${e.interaction < 0 ? '−' : '+'} ${toDecimals(Math.abs(e.interaction), 2)} = ${pt(picking)} points, or **${inr(near((Math.abs(picking) / 100) * sum * LAKH))}**${picking < 0 ? ' lost' : ''}.\n- **Weights:** ${good ? 'they helped' : 'they did harm'}. ${xs.map((x, i) => ({ d: x.own - x.norm, a: at(each, i).allocation, n: at(NAMES, i).toLowerCase() })).filter((x) => x.d !== 0).sort((p, q) => Math.abs(q.a) - Math.abs(p.a)).slice(0, 2).map((x) => `${x.d > 0 ? 'More' : 'Less'} than usual in ${x.n}: ${pt(x.a)}`).join('. ')}.\n- **Choice:** ${choice ? 'it helped' : 'it did harm'}. In shares of large firms the adviser was ${wholePoints(at(gap, 0))} ${at(gap, 0) > 0 ? 'ahead of' : 'behind'} the class, in shares of small firms ${wholePoints(at(gap, 1))} ${at(gap, 1) > 0 ? 'ahead' : 'behind'}.` },
      {
        text: [...advice, '**What the trustees should know first:**', '- **One year is no proof.** The same split over several years is needed before anybody is praised or blamed.', '- **Costs and risk:** the fee of the adviser, the turnover, and whether the other weights have brought more risk than the benchmark.', '- **Benchmark:** its weights have to be those that the trust would hold without any adviser.'].join('\n'),
      },
    ],
    guide: [
      step(1, `Returns of ${toDecimals(all.own, 2)}% and ${toDecimals(all.norm, 2)}%, and ${pt(lead)} points or ${inr(rupees)}`),
      step(1, 'Allocation effects, measured against the whole benchmark'),
      step(1, 'Selection effects at benchmark weights'),
      step(1, 'Interaction effects, and the test that all effects add up to the lead or lag'),
      step(1, `Choice with interaction: ${pt(picking)} points; which decisions helped and which did harm`),
      step(1, `Advice that follows from the split: ${bestIs === 'both' ? 'both tasks stay with the adviser' : bestIs === 'weights' ? 'weights to the adviser, index funds inside the classes' : 'choice to the adviser, weights by rule'}`),
      step(1, 'One year is no proof; costs, risk or benchmark named'),
    ],
    watch: ['Test your split: the effects of all classes must add up to the lead.', 'Less weight in a class that lags is a good decision, so its effect is a plus.', 'Give advice on the task, and not only a mark for the past.'],
  };
}

function verify(s: DeskSheet): boolean {
  const read = (x: string | undefined) => Number((x ?? '').replace('%', '').replace('−', '-'));
  const xs = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(read) as [number, number, number, number]);
  const total = (f: (r: [number, number, number, number]) => number) => xs.reduce((a, r) => a + f(r), 0) / 100;
  const [own, norm] = [total((r) => r[0] * r[1]), total((r) => r[2] * r[3])];
  // What the own weights would have made with the returns of the benchmark lies between the two.
  const between = total((r) => r[0] * r[3]);
  const [alloc, pick] = [between - norm, own - between];
  const money = (x: number) => near((Math.abs(x) / 100) * grab(s, /given ₹ ([\d,]+) lakh/) * LAKH);
  const head = s.answer[4]?.text.split('\n')[0] ?? '';
  const told = alloc > 0 && pick > 0 ? 'both tasks' : alloc > 0 ? 'index funds' : 'those of the benchmark';
  return head.includes(told) && agrees(s, { own: points(own), norm: points(norm), rupees: money(own - norm), alloc: Math.abs(alloc) >= 2.01 ? points(Math.abs(alloc)) : money(alloc), pick: money(pick) });
}

export const wholeUnit = wholeQuestion(unitsFor('V36')(1, 'Who has earned the lead?', 'Allocation, selection and interaction effect over four classes, in points and rupees, and advice on what the adviser should decide in future', { build: patient(build, 3000), verify }));
