/** T04.d1: factor rating of three sites, the plain average beside it, and a second look with other weights. */
import { weightedScore } from '@/engine/operations/location';
import type { Rng } from '@/generators/rng';
import { pickSeeker } from '@/generators/T/T04.shared';
import type { DeskSheet } from '../types';
import { add, dec, drawUntil, plainCheck } from './T02.kit';
import { agrees, clean, step, unitsFor } from './kit';

const FACTORS = ['Nearness to materials', 'Nearness to customers', 'Skilled labour', 'Power and water', 'Support of the community'];
const S = ['P', 'Q', 'R'];

function build(rng: Rng): DeskSheet | null {
  const s = pickSeeker(rng);
  const got = drawUntil(() => {
    const weights = rng.shuffle([30, 25, 20, 15, 10]);
    const sites = S.map(() => weights.map(() => 10 * rng.int(4, 9)));
    const total = sites.map((x) => weightedScore(weights, x));
    const plain = sites.map((x) => add(x) / 5);
    const [first, second, last] = [0, 1, 2].sort((a, b) => (total[b] as number) - (total[a] as number)) as [number, number, number];
    const [from, to] = [weights.indexOf(30), rng.int(0, 4)];
    if (from === to || !clean(...total, ...plain)) return null;
    const then = weights.map((w, i) => (i === from ? w - 10 : i === to ? w + 10 : w));
    const total2 = sites.map((x) => weightedScore(then, x));
    const gap = (a: number, b: number, t: number[]) => (t[a] as number) - (t[b] as number);
    if (!clean(...total2) || gap(first, second, total) < 1 || gap(first, second, total) > 4 || gap(second, last, total) < 3 || gap(second, last, total2) < 1 || gap(first, last, total2) < 1 || gap(second, first, total2) < 1) return null;
    return { weights, sites, total, plain, first, second, last, from, to, then, total2 };
  });
  if (!got) return null;
  const { weights, sites, total, plain, first, second, last, from, to, then, total2 } = got;
  const fallen = sites.map((x) => (x[from] as number) - (x[to] as number));
  const products = (w: readonly number[], k: number) => w.map((x, i) => `${dec(x / 100)} × ${sites[k]?.[i]}`).join(' + ');
  const order = plain.map((_, i) => i).sort((a, b) => (plain[b] as number) - (plain[a] as number));
  const sameAsPlain = order[0] === first && plain[order[0] as number] !== plain[order[1] as number];
  return {
    prompt: {
      text: `${s.firm} looks for a site for ${s.plans}. The board has weighed five factors and scored three sites, each out of 100.\n\n(a) Work out the weighted score of each site, and name the best one.\n(b) Compare this with the plain average of the scores. Why can the two differ?\n(c) One director wants to move 10 percentage points of weight from “${FACTORS[from]}” to “${FACTORS[to]}”. Work out the scores of the two best sites again.\n(d) What does the result of (c) mean for the decision?`,
      tables: [{ head: ['Factor', 'Weight', ...S.map((x) => `Site ${x}`)], rows: FACTORS.map((f, i) => [f, `${weights[i]}%`, ...sites.map((x) => String(x[i]))]) }],
    },
    conventions: ['A weight of 30% counts as 0.30.'],
    checkpoints: [
      ...S.map((x, k) => plainCheck(`site${x}`, `Weighted score of site ${x}`, total[k] as number, 'Weight × score, factor by factor, then add.')),
      plainCheck('newFirst', `New score of site ${S[first]}`, total2[first] as number, 'Only two weights have changed. What does that take away, and what does it add?', (o) => (o[`site${S[first]}`] ?? 0) - (fallen[first] as number) / 10),
      plainCheck('newSecond', `New score of site ${S[second]}`, total2[second] as number, 'Only two weights have changed. What does that take away, and what does it add?', (o) => (o[`site${S[second]}`] ?? 0) - (fallen[second] as number) / 10),
    ],
    answer: [
      {
        text: '**(a) Weighted scores**',
        tables: [
          {
            caption: 'Weight × score',
            head: ['Factor', 'Weight', ...S.map((x) => `Site ${x}`)],
            rows: [
              ...FACTORS.map((f, i) => [f, `${weights[i]}%`, ...sites.map((x) => dec(((weights[i] as number) * (x[i] as number)) / 100, 1))]),
              ['**Weighted score**', '**100%**', ...total.map((x) => `**${x}**`)],
            ],
          },
        ],
      },
      { text: `Site ${S[first]} is the best, with ${total[first]} points, ${dec((total[first] as number) - (total[second] as number))} more than site ${S[second]}.` },
      { text: `**(b) Plain averages**\n${sites.map((x, k) => `${S[k]}: (${x.join(' + ')}) ÷ 5 = ${plain[k]}`).join('. ')}.\nThe plain average treats all factors alike. The weighted score lets “${FACTORS[from]}” count three times as much as the factor with a weight of 10%. ${sameAsPlain ? `Here site ${S[first]} leads by both measures, but the distances differ.` : `Here the plain average does not put site ${S[first]} clearly in front.`}` },
      { text: `**(c) Other weights**\n“${FACTORS[from]}” now has ${then[from]}%, and “${FACTORS[to]}” ${then[to]}%.\nSite ${S[first]}: ${products(then, first)} = **${total2[first]}**.\nSite ${S[second]}: ${products(then, second)} = **${total2[second]}**.` },
      { text: `**(d) Meaning**\nThe order has turned: site ${S[second]} now leads. A move of 10 points is enough, so the lead of site ${S[first]} in (a) rests on the choice of weights. The board should first agree on the weights, and then look at points that the rating leaves out, such as the price of the plots. Site ${S[last]} is behind in both cases and can be dropped.` },
    ],
    guide: [
      step(1, 'Products of weight and score for all factors'),
      step(1, `Weighted scores of ${total.join(', ')}`),
      step(1, `Site ${S[first]} named as the best`),
      step(1, 'Plain averages, with the reason why they differ'),
      step(1, `New weights that still add up to 100%, and ${total2[first]} for site ${S[first]}`),
      step(1, `${total2[second]} for site ${S[second]}, so the order turns`),
      step(1, 'Meaning: the choice rests on the weights, and what to do about it'),
    ],
    watch: [
      'The weights must add up to 100% after the change as well.',
      'A narrow lead is no proof. Weights are a matter of judgement.',
      'Do not divide the weighted sum by the number of factors.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const w = rows.map((r) => Number((r[1] ?? '').replace('%', '')));
  const site = (k: number) => rows.map((r) => Number(r[k + 2]));
  const score = (x: number[], ws: number[]) => ws.reduce((t, v, i) => t + v * (x[i] as number), 0) / 100;
  const m = /from “(.+?)” to “(.+?)”/.exec(s.prompt.text);
  const [a, b] = [rows.findIndex((r) => r[0] === m?.[1]), rows.findIndex((r) => r[0] === m?.[2])];
  const w2 = w.map((v, i) => (i === a ? v - 10 : i === b ? v + 10 : v));
  const t = [0, 1, 2].map((k) => score(site(k), w));
  const [i, j] = [0, 1, 2].sort((x, y) => (t[y] as number) - (t[x] as number)) as [number, number];
  return add(w) === 100 && add(w2) === 100 && s.checkpoints[3]?.label.endsWith(`site ${S[i]}`) === true && s.checkpoints[4]?.label.endsWith(`site ${S[j]}`) === true
    && agrees(s, { siteP: t[0] as number, siteQ: t[1] as number, siteR: t[2] as number, newFirst: score(site(i), w2), newSecond: score(site(j), w2) });
}

export const ratingUnit = unitsFor('T04')(1, 'Three sites by factor rating', 'Weighted scores, the plain average beside them, and a test with other weights', { build, verify });
