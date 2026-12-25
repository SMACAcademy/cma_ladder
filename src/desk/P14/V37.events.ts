/** V37.d1: a whole question. An event study of three companies, its three parts (before, on and after the day), a client who buys after the news, and the form of efficiency it touches. */
import { abnormal } from '@/engine/investment/efficiency';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { LAKH, amount, at, bare, dec, near, patient, rate, readRate, sum, tidy } from './V32.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

type Shape = 'quick' | 'leak' | 'drift';
const STORIES = [
  { news: 'a buyback of shares', plural: 'buybacks' },
  { news: 'a takeover of a smaller rival', plural: 'takeovers' },
  { news: 'profits above all forecasts', plural: 'good results' },
  { news: 'a large order from abroad', plural: 'export orders' },
  { news: 'a merger of two divisions', plural: 'mergers of divisions' },
] as const;
const NAMES = [['Rohini Textiles', 'Swati Paints', 'Chitra Motors'], ['Ashvini Foods', 'Revati Steels', 'Magha Drugs'], ['Hasta Cement', 'Mriga Chemicals', 'Ardra Cables'], ['Pushya Power', 'Anuradha Tyres', 'Shravana Tools']] as const;
const DAYS = [-2, -1, 0, 1, 2] as const;
const day = (d: number) => (d === 0 ? '0' : d < 0 ? `−${-d}` : `+${d}`);
/** Averages of the five days in tenths of a point. */
const averages = (rng: Rng, shape: Shape): number[] =>
  shape === 'quick' ? [rng.int(-1, 1), rng.int(1, 3), rng.int(28, 48), rng.int(-1, 1), rng.int(1, 2)]
  : shape === 'leak' ? [rng.int(9, 16), rng.int(12, 22), rng.int(15, 26), rng.int(-1, 1), rng.int(1, 2)]
  : [rng.int(-1, 1), rng.int(1, 3), rng.int(18, 32), rng.int(10, 16), rng.int(9, 14)];
const sg = (x: number) => (x === 0 ? '0' : `${x < 0 ? '−' : '+'}${bare(Math.abs(x))}`);

function build(rng: Rng): DeskSheet | null {
  const shape = rng.pick(['quick', 'leak', 'drift'] as const);
  const [story, names] = [rng.pick(STORIES), rng.pick(NAMES)];
  const betas = rng.shuffle([0.5, 1, 1.5, 2]).slice(0, 3);
  const market = DAYS.map(() => rng.pick([-2, -1.6, -1, -0.8, -0.4, 0.4, 0.6, 1, 1.2, 1.8, 2]));
  const mean = averages(rng, shape).map((x) => x / 10);
  // Single companies scatter around the average; the three gaps add up to nil.
  const own = mean.map((m) => {
    const [p, q] = [rng.int(-6, 6) / 10, rng.int(-6, 6) / 10];
    return [m + p, m + q, m - p - q].map(tidy);
  });
  const returns = own.map((r, i) => r.map((x, k) => tidy(x + at(betas, k) * at(market, i))));
  const cost = rng.pick([0.2, 0.25, 0.3]);
  const points = [sum(mean.slice(0, 2)), at(mean, 2), sum(mean.slice(3)), sum(mean)].map(tidy) as [number, number, number, number];
  const [before, now, after, total] = points.map((x) => near(x * 1000)) as [number, number, number, number];
  const gross = 3 * after;
  const fees = near(3 * LAKH * ((2 * cost) / 100));
  const net = gross - fees;
  const error = 0.3;
  if (!clean(before, now, after, total, Math.abs(net)) || returns.flat().includes(0) || Math.abs(net) < 300 || own.flat().some((x) => Math.abs(x) > 6)) return null;
  const verdict = {
    quick: '**The price was quick.** Nearly the whole reaction came on Day 0. This is what the semi-strong form expects.',
    leak: '**The news leaked.** A large part of the reaction came before the public knew. This speaks against the strong form: the secret was not yet fully in the price, and those who knew it could gain. After Day 0 there is no drift, so nothing speaks against the semi-strong form.',
    drift: '**The price was slow.** A large part of the reaction came after everybody knew the news. This speaks against the semi-strong form, and with it against the strong form. Nothing is said about the weak form, as the news is no past price.',
  }[shape];
  const plus = (x: number) => `${x < 0 ? '−' : ''}${inr(Math.abs(x))}`;
  return {
    prompt: {
      text: `The research desk of a bank studies how prices answer to ${story.plural}. Three listed companies announced ${story.news} in the last year. For each of them, the day of the announcement is Day 0. In quiet times, the return of each share was its beta × the return of the market, with no fixed part. The betas are ${names.map((n, i) => `${at(betas, i)} for ${n}`).join(', ')}. All three announcements were made on the same day.\n\n(a) Find the abnormal return of each share on each day, and the average abnormal return of each day.\n(b) Express the averages as gains on ${inr(LAKH)} invested in each share: before Day 0, on Day 0, after Day 0, and in all.\n(c) The standard error of the average of one day is ${error} points. On which days is the average more than chance explains?\n(d) A client reads the news on Day 0, puts ${inr(LAKH)} into each of the three shares at the close of that day and sells at the close of Day +2. Each purchase and each sale costs ${cost}% of ${inr(LAKH)}. What is left of the abnormal gain?\n(e) What does the study say about the forms of market efficiency? Name two reasons for care.`,
      tables: [{ caption: 'Daily returns', head: ['Day', ...names, 'Market'], rows: DAYS.map((d, i) => [day(d), ...(returns[i] as number[]).map((x) => rate(x)), rate(at(market, i))]) }],
    },
    conventions: ['Abnormal return = actual return − beta × return of the market. Add the returns of several days up, without compounding.', 'An average more than 2 standard errors from nil counts as more than chance.'],
    checkpoints: [
      amount('before', `Average abnormal gain before Day 0, on ${inr(LAKH)}`, before, 'Average the three shares for Day −2 and for Day −1, then add. One point on this sum is ₹ 1,000.'),
      amount('now', `Average abnormal gain of Day 0, on ${inr(LAKH)}`, now, 'Take beta × market off each share first.'),
      amount('after', `Average abnormal gain after Day 0, on ${inr(LAKH)}`, after, 'Day +1 and Day +2 together. One of them may be below nil.'),
      amount('total', `Average abnormal gain of all five days, on ${inr(LAKH)}`, total, 'Add up the three parts.', (o) => (o.before ?? 0) + (o.now ?? 0) + (o.after ?? 0)),
      amount('net', 'Result of the client after costs, without its sign', Math.abs(net), 'Only the days after the purchase count. There are three purchases and three sales.', (o) => Math.abs(3 * (o.after ?? 0) - fees)),
    ],
    answer: [
      {
        text: '**(a) Abnormal returns, in points**',
        tables: [{ head: ['Day', ...names, '**Average**'], rows: DAYS.map((d, i) => [day(d), ...(own[i] as number[]).map(sg), `**${sg(at(mean, i))}**`]) }],
      },
      { text: `Example for ${names[0]} on Day 0: ${rate(at(returns[2] as number[], 0))} − ${at(betas, 0)} × ${at(market, 2) < 0 ? `(${rate(at(market, 2))})` : rate(at(market, 2))} = ${sg(at(own[2] as number[], 0))} points.` },
      {
        text: '**(b) Gains by part**',
        tables: [{ head: ['Part', 'Points', `On ${inr(LAKH)}`], rows: [['Before Day 0', sg(points[0]), `**${inr(before)}**`], ['Day 0', sg(points[1]), `**${inr(now)}**`], ['After Day 0', sg(points[2]), `**${inr(after)}**`], ['**All five days**', `**${sg(points[3])}**`, `**${inr(total)}**`]] }],
      },
      { text: `**(c) More than chance?**\nThe limit is 2 × ${error} = ${bare(2 * error)} points. The average lies beyond it on ${DAYS.filter((_, i) => Math.abs(at(mean, i)) > 2 * error).map((d) => `Day ${day(d)}`).join(', ').replace(/, ([^,]+)$/, ' and $1')}. On the other days, chance is a fair explanation.` },
      { text: `**(d) The client**\nAbnormal gain on three shares: 3 × ${inr(after)} = ${inr(gross)}. Costs: 6 deals × ${inr(LAKH)} × ${cost}% = ${inr(fees)}. What is left: **${plus(net)}**.\n${net > 0 ? 'Even a buyer who only read the news gained more than the risk called for.' : 'The news was in the price when the client bought, and the costs were lost.'}` },
      { text: `**(e) What the study says**\n${verdict}\n**Reasons for care:**\n- Three companies are very few. One odd case moves the average. A sound study takes dozens, from different days.\n- “Abnormal” depends on the model. If beta is wrong, or misses a risk, part of the gap is no fault of the price. The study tests the market and the model together.` },
    ],
    guide: [
      step(1, 'Abnormal returns: beta × market taken off for each share and day'),
      step(1, `Average abnormal return of each day, with ${sg(points[1])} points on Day 0`),
      step(1, `Gains before, on and after Day 0, and ${inr(total)} in all`),
      step(1, 'Limit of 2 standard errors applied day by day'),
      step(1, `Client: ${inr(gross)} less costs of ${inr(fees)}`),
      step(1, { quick: 'Verdict: a quick price, in line with the semi-strong form', leak: 'Verdict: a leak, against the strong form only', drift: 'Verdict: a slow price, against the semi-strong and the strong form' }[shape]),
      step(1, 'Two reasons for care: few companies, and the model behind “abnormal”'),
    ],
    watch: [
      'With a falling market, taking off beta × market adds to the return of the share.',
      'A jump on Day 0 is no sign of a bad market. Look at the days before and after it.',
      'The client bought at the close of Day 0, so the gain of that day belongs to others.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(readRate));
  const list = /The betas are (.+?)\. All three/.exec(s.prompt.text)?.[1] ?? '';
  const betas = [...list.matchAll(/([\d.]+) for/g)].map((m) => Number(m[1]));
  const mean = rows.map((r) => betas.reduce((t, b, k) => t + abnormal(at(r, k), 0, b, at(r, 3)), 0) / 3);
  const cost = dec(s, /each sale costs ([\d.]+)%/);
  const k = (...i: number[]) => near(i.reduce((t, x) => t + at(mean, x), 0) * 1000);
  const after = k(3, 4);
  const text = s.answer.map((p) => p.text).join('\n');
  const word = after > 1500 ? 'The price was slow' : k(0, 1) > 1500 ? 'The news leaked' : 'The price was quick';
  return betas.length === 3 && text.includes(word) && agrees(s, { before: k(0, 1), now: k(2), after, total: k(0, 1, 2, 3, 4), net: near(Math.abs(3 * after - 6 * 1000 * cost)) });
}

export const eventsUnit = wholeQuestion(unitsFor('V37')(1, 'How fast does the news get into the price?', 'Abnormal returns of three companies around an announcement, a test against chance, a client who buys after the news, and a verdict on the forms of efficiency', { build: patient(build, 400), verify }));
