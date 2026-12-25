/** V26.d1: a whole question. Two schemes and their index: growth, rolling periods, falls, and a choice for a holder with a limit. */
import { largestFall, rolling, yearlyGrowth } from '@/engine/investment/schemes';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { BP, agrees, amount, grab, inPoints, inr, near, patient, points, rateCheck, step, unitsFor } from './V25.kit';

const NAMES = ['Dhanush', 'Sharmila', 'Kabir', 'Mridula', 'Ngawang', 'Celine'] as const;
const FUNDS = ['Palash Fund', 'Ketaki Fund', 'Mogra Fund', 'Bakul Fund', 'Champa Fund', 'Juhi Fund'] as const;
const d2 = (x: number) => toDecimals(x, 2);
const walk = (start: number, moves: readonly number[]) => moves.reduce<number[]>((xs, m) => [...xs, roundTo((xs[xs.length - 1] as number) * (1 + m / 100), 2)], [start]);

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(NAMES);
  const [f, g] = rng.shuffle([...FUNDS]).slice(0, 2) as [string, string];
  const calmMoves = () => [rng.int(8, 16), rng.int(9, 17), rng.pick([-6, -5, -4, -3]), rng.int(10, 18), rng.int(8, 16)];
  const wildMoves = () => [rng.int(18, 34), rng.int(-24, -12), rng.int(14, 30), rng.int(16, 32), rng.int(-9, 12)];
  const firstWild = rng.bool();
  const [a, b] = [walk(rng.int(16, 60), firstWild ? wildMoves() : calmMoves()), walk(rng.int(16, 60), firstWild ? calmMoves() : wildMoves())];
  const index = walk(100, [rng.int(10, 18), rng.int(-8, 4), rng.int(6, 14), rng.int(12, 20), rng.int(3, 11)]).map((x) => roundTo(x, 1));
  const sum = rng.int(2, 10) * 50_000;
  const limit = rng.pick([10, 12, 20, 25]);
  const worth = (n: readonly number[]) => near((sum * (n[5] as number)) / (n[0] as number));
  const [wa, wb] = [worth(a), worth(b)];
  const [ga, gb, gi] = [a, b, index].map((n) => yearlyGrowth(n[0] as number, n[5] as number, 5)) as [number, number, number];
  const [ra, rb, ri] = [a, b, index].map((n) => rolling(n, 3)) as [number[], number[], number[]];
  const [fa, fb] = [largestFall(a), largestFall(b)];
  const [la, lb] = [Math.min(...ra), Math.min(...rb)];
  const won = (r: readonly number[]) => r.filter((x, i) => x > (ri[i] as number)).length;
  const tight = [...ra, ...rb].some((x, i) => Math.abs(x - (ri[i % 3] as number)) < 0.25);
  const pass = [fa <= limit, fb <= limit] as const;
  if (tight || la < 2 || lb < 2 || Math.abs(ga - gb) < 0.6 || ga > 24 || gb > 24 || Math.min(ga, gb) < gi + 0.3 || (!pass[0] && !pass[1]) || Math.min(Math.abs(fa - limit), Math.abs(fb - limit)) < 0.7) return null;
  // Within the limit the higher growth decides, if both pass.
  const pickA = pass[0] && (!pass[1] || ga > gb);
  const both = pass[0] && pass[1];
  const [best, other, fallBest, fallOther, gBest, gOther, lBest, lOther] = pickA ? [f, g, fa, fb, ga, gb, la, lb] : [g, f, fb, fa, gb, ga, lb, la];
  // Both within the limit: growth and the lowest period have to agree, or the choice is not clear.
  if (both && lBest < lOther) return null;
  const row = (r: readonly number[]) => r.map((x) => `${d2(x)}%`);
  return {
    prompt: {
      text: `${who} wants to put ${inr(sum)} into one of two schemes of the same category. The table shows their NAVs and the total return index of their benchmark at the end of each year. ${who} may need the money after about three years, on a day that nobody knows today, and could not bear a fall of more than ${limit}% from a peak.\n\n(a) What would ${inr(sum)} have become in each scheme from year 0 to year 5? Find the compound yearly growth of both schemes and of the index.\n(b) Find the compound yearly returns for all rolling periods of three years, for the schemes and for the index. In how many periods was each scheme ahead?\n(c) Find the largest fall of each scheme from a peak, by the figures of the table.\n(d) Which scheme fits ${who}? Give reasons, and name two things to find out before the money is paid in.`,
      tables: [{ head: ['End of year', `${f} (₹)`, `${g} (₹)`, 'Index'], rows: a.map((x, i) => [String(i), d2(x), d2(b[i] as number), toDecimals(index[i] as number, 1)]) }],
    },
    conventions: ['Round money to the nearest rupee and rates to two decimal places.', BP, 'NAVs are those of the growth option, after all costs. Leave tax and loads out.'],
    checkpoints: [
      amount('worthA', `Worth of the money after five years in ${f}`, wa, 'Multiply by the NAV at the end and divide by the one at the start.'),
      amount('worthB', `Worth of the money after five years in ${g}`, wb, 'Multiply by the NAV at the end and divide by the one at the start.'),
      rateCheck('growA', `Compound yearly growth of ${f} over five years`, ga, 'Take the fifth root of the growth factor.', (o) => points(yearlyGrowth(sum, o.worthA ?? 0, 5))),
      rateCheck('growB', `Compound yearly growth of ${g} over five years`, gb, 'Take the fifth root of the growth factor.', (o) => points(yearlyGrowth(sum, o.worthB ?? 0, 5))),
      rateCheck('low', `Lowest yearly return of ${f} over three years`, la, 'Three periods fit into the table: from year 0, from year 1 and from year 2.'),
      rateCheck('fall', `Largest fall of ${firstWild ? f : g} from a peak`, firstWild ? fa : fb, 'The low has to come after the peak.'),
    ],
    answer: [
      {
        text: `**(a) Five years**\n${f}: ${inr(sum)} × ${d2(a[5] as number)} ÷ ${d2(a[0] as number)} = **${inr(wa)}**. Growth: ${inPoints(ga)} a year.\n${g}: ${inr(sum)} × ${d2(b[5] as number)} ÷ ${d2(b[0] as number)} = **${inr(wb)}**. Growth: ${inPoints(gb)} a year.\nIndex: (${toDecimals(index[5] as number, 1)} ÷ 100)^(1/5) − 1 = ${d2(gi)}% a year. Both schemes were ahead of it.`,
      },
      {
        text: '**(b) Rolling periods of three years**',
        tables: [{
          head: ['Period', f, g, 'Index'],
          rows: [0, 1, 2].map((i) => [`Year ${i} to ${i + 3}`, row(ra)[i] as string, row(rb)[i] as string, row(ri)[i] as string]),
        }],
      },
      { text: `${f} was ahead of the index in ${won(ra)} of 3 periods. Its lowest return was ${inPoints(la)}. ${g} was ahead in ${won(rb)} of 3 periods, with ${d2(lb)}% as its lowest return.` },
      { text: `**(c) Largest fall**\n${f}: ${firstWild ? inPoints(fa) : `${d2(fa)}%`}. ${g}: ${firstWild ? `${d2(fb)}%` : inPoints(fb)}. Yearly figures hide what happened within a year, so the true falls were at least as deep.` },
      {
        text: [
          `**(d) ${who} should choose ${best}.**`,
          both
            ? `Both schemes stayed within the limit of ${limit}%. ${best} grew faster, by ${d2(gBest)}% against ${d2(gOther)}% a year, and its worst period of three years was better as well: ${d2(lBest)}% against ${d2(lOther)}%.`
            : `${other} once fell by ${d2(fallOther)}%, more than the ${limit}% that ${who} can bear. ${best} never fell by more than ${d2(fallBest)}%. ${gOther > gBest ? `The higher growth of ${other}, ${d2(gOther)}% against ${d2(gBest)}%, is of no use to a holder who would have to sell in the slump.` : `Its growth was also higher, at ${d2(gBest)}% against ${d2(gOther)}% a year.`}`,
          'To be found out first:',
          '- **Falls within the years**, from daily NAVs, and the results in a longer record with a real slump.',
          '- **Whether the scheme is still the same:** the manager, the style, the size, the expense ratio and the exit load.',
          'If the money is needed for sure in three years, a part of it should not go into shares at all.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Money after five years: ${inr(wa)} and ${inr(wb)}`),
      step(1, `Growth of ${d2(ga)}% and ${d2(gb)}% a year, against ${d2(gi)}% for the index`),
      step(1, 'Three rolling periods for each scheme and for the index'),
      step(1, `Lowest returns of ${d2(la)}% and ${d2(lb)}%, and the count of periods ahead`),
      step(1, `Largest falls of ${d2(fa)}% and ${d2(fb)}%, with the low after the peak`),
      step(1, `Choice of ${best}, tied to the limit of ${limit}% and to the three years`),
      step(1, 'Two things to find out, such as falls within a year and a change of manager'),
    ],
    watch: ['Six NAVs at yearly distance give three periods of three years, not five or six.', 'A fall is measured on the peak, not on the first NAV.', 'Test the limit first. Only schemes that pass it are compared by growth.'],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const [a, b] = [1, 2].map((k) => rows.map((r) => Number(r[k]))) as [number[], number[]];
  const [f, g] = (s.prompt.tables?.[0]?.head ?? []).slice(1, 3).map((h) => h.replace(' (₹)', '')) as [string, string];
  const sum = grab(s, /to put ₹ ([\d,]+) into/);
  const limit = grab(s, /more than (\d+)% from a peak/);
  const v = (n: number[], i: number) => n[i] as number;
  const cagr = (n: number[], i: number, j: number) => (Math.exp(Math.log(v(n, j) / v(n, i)) / (j - i)) - 1) * 100;
  const low = (n: number[]) => Math.min(cagr(n, 0, 3), cagr(n, 1, 4), cagr(n, 2, 5));
  const deep = (n: number[]) => Math.max(...n.flatMap((x, i) => n.slice(i).map((y) => 100 - (100 * y) / x)));
  const [fa, fb] = [deep(a), deep(b)];
  const pickA = fa <= limit && (fb > limit || cagr(a, 0, 5) > cagr(b, 0, 5));
  const wild = s.checkpoints.find((c) => c.id === 'fall')?.label.includes(f) ? fa : fb;
  return (s.answer[4]?.text ?? '').includes(`should choose ${pickA ? f : g}.**`) && wild === Math.max(fa, fb)
    && agrees(s, { worthA: near((sum / v(a, 0)) * v(a, 5)), worthB: near((sum / v(b, 0)) * v(b, 5)), growA: points(cagr(a, 0, 5)), growB: points(cagr(b, 0, 5)), low: points(low(a)), fall: points(wild) });
}

export const wholeUnit = wholeQuestion(unitsFor('V26')(1, 'Two schemes, one holder', 'Growth over five years, rolling periods of three years, the largest fall, and a choice for a holder with a limit', { build: patient(build, 3000), verify }));
