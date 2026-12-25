/** R01.d1: a whole question. Value at risk of a trading desk with two holdings, over the days it takes to sell, against its limit, checked on past results, with advice on what to cut. */
import { averageBeyond, historicalVar, normalVar, together } from '@/engine/markets/riskMeasures';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, at, near, patient, tidy } from './V32.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const L = 1_00_000;
const FIRMS = ['Vajra Capital', 'Agastya Securities', 'Kaustubh Investments', 'Dhruva Capital', 'Mandakini Securities', 'Triveni Capital'] as const;
const SECOND = [{ what: 'gold', spread: [0.8, 0.9, 1] }, { what: 'silver', spread: [1.5, 1.6, 1.8] }, { what: 'dollars', spread: [0.4, 0.5, 0.6] }] as const;
const ROOTS = [[4, 2], [5, 2.236], [9, 3], [10, 3.162]] as const;
/** Squares and roots are printed in lakh, as the sums are long. */
const inLakh = (x: number) => toDecimals(x / L, 4);
/** Past results: from thousands of rupees to lakh with two decimals. */
const day = (x: number) => toDecimals(x / 100, 2);

function build(rng: Rng): DeskSheet | null {
  const second = rng.pick(SECOND);
  const [a, b] = [rng.step(100, 400, 20), rng.step(80, 400, 20)];
  const [sa, sb] = [rng.pick([1.2, 1.3, 1.4, 1.5, 1.6]), rng.pick(second.spread)];
  const r = rng.pick([-0.3, -0.2, 0.1, 0.2, 0.3, 0.4]);
  const [days, root] = rng.pick(ROOTS);
  const one = (value: number, s: number) => tidy(normalVar(value * L, s, 2.33));
  const [va, vb] = [one(a, sa), one(b, sb)];
  if (vb < 0.2 * va || vb > 0.95 * va || !clean(va, vb)) return null;
  const both = near(together(va, vb, r));
  const more = near(both * root);
  const over = rng.bool(0.6);
  const limit = Math.round((more * (over ? 0.8 + rng.next() * 0.12 : 1.08 + rng.next() * 0.15)) / 50_000) * 50_000;
  // Half of the shares sold: the whole again.
  const half = near(near(together(va / 2, vb, r)) * root);
  if (Math.abs(more - limit) < 60_000 || (over && half > limit)) return null;
  // Past results: 1% of 200 days are two days.
  const harsh = rng.bool();
  const base = Math.round((both * (harsh ? 1.25 + rng.next() * 0.35 : 0.88 + rng.next() * 0.16)) / 1000);
  const list = [base + rng.int(120, 420), base + rng.int(30, 110), base, base - rng.int(8, 30), base - rng.int(35, 60)];
  const border = historicalVar(list.map((x) => -x * 1000), 2);
  const beyond = near(averageBeyond(list.map((x) => -x * 1000), 2));
  if (Math.abs(border - both) < 0.03 * both || !Number.isInteger(((list[0] as number) + (list[1] as number)) / 2)) return null;
  const sign = r < 0 ? `(−${-r})` : String(r);
  const shown = rng.shuffle(list);
  const worse = border > both;
  return {
    prompt: {
      text: `${rng.pick(FIRMS)} trades for its own account. Its desk holds shares worth ${inr(a * L)} and ${second.what} worth ${inr(b * L)}. The daily returns have standard deviations of ${sa}% for the shares and ${sb}% for ${second.what}. Their correlation is ${r < 0 ? `−${-r}` : `+${r}`}. In a bad market it would take ${days} trading days to sell both holdings. The board has set a limit of ${inr(limit)} for the value at risk over these ${days} days, at a confidence level of 99%.\n\n(a) Find the value at risk for one day at 99%, for each holding alone and for both together.\n(b) Find it for ${days} days and compare it with the limit.\n(c) The desk has also worked out what today’s holdings would have gained or lost on each of the last 200 trading days. The five largest losses, in ₹ lakh, were ${shown.map(day).join(', ')}. Read the value at risk for one day at 99% off this list, and find the average loss on the days that were worse.\n(d) Compare the two methods for one day. What may explain the gap?\n(e) Advise the board. Say what the desk should do about its holdings now, and what else the board should ask for.`,
    },
    conventions: [
      'For losses on one side, 99% belongs to z = 2.33. The average daily result is taken as nil. Both holdings are owned.',
      `Results of the days are unrelated. √${days} = ${root}. Round to the nearest rupee.`,
      'By the historical method, the value at risk is the loss that was exceeded on exactly 1% of the days.',
    ],
    checkpoints: [
      amount('shares', 'Value at risk of the shares, one day', va, 'Value × standard deviation × 2.33.'),
      amount('both', 'Value at risk of both holdings, one day', both, 'Squares, plus twice the product with the correlation, all under the root.', (o) => together(o.shares ?? 0, vb, r)),
      amount('more', `Value at risk of both holdings, ${days} days`, more, 'Risk grows with the root of time.', (o) => (o.both ?? 0) * root),
      amount('border', 'Value at risk of one day from the list', border, '1% of 200 days are two days. So two losses are larger.'),
      amount('beyond', 'Average loss on the days that were worse', beyond, 'Leave the border itself out.'),
    ],
    answer: [
      {
        text: '**(a) One day at 99%**',
        tables: [{ head: ['Holding', 'Working', 'Value at risk'], rows: [['Shares', `${inr(a * L)} × ${sa}% × 2.33`, `**${inr(va)}**`], [`${second.what[0]?.toUpperCase()}${second.what.slice(1)}`, `${inr(b * L)} × ${sb}% × 2.33`, `**${inr(vb)}**`]] }],
      },
      { text: `Together, in ₹ lakh: √(${inLakh(va)}² + ${inLakh(vb)}² + 2 × ${sign} × ${inLakh(va)} × ${inLakh(vb)}), or **${inr(both)}**.\nThis is ${inr(va + vb - both)} less than the plain sum, as both holdings do not have their worst days together.` },
      { text: `**(b) ${days} days**\n${inr(both)} × ${root} = **${inr(more)}**. The limit is ${inr(limit)}. The desk is **${more > limit ? 'above' : 'within'} its limit** by ${inr(Math.abs(more - limit))}.` },
      { text: `**(c) From the list**\nIn order: ${list.map(day).join(', ')}. 1% of 200 days are 2 days, so two losses are larger than the value at risk: it is **${inr(border)}**.\nAverage of the worse days: (${day(list[0] as number)} + ${day(list[1] as number)}) ÷ 2 lakh = **${inr(beyond)}**.` },
      { text: `**(d) The gap**\nThe list gives ${inr(Math.abs(border - both))} ${worse ? 'more' : 'less'} than the normal method. ${worse ? 'Real markets have more very bad days than the normal curve allows for. In such days, the correlation is often higher as well.' : 'The last 200 days may have been calmer than usual, so the list holds few very bad days.'} With 200 days, the figure rests on two or three days only, so chance plays a part too.` },
      {
        text: more > limit
          ? `**(e) Advice: cut the shares.** They carry most of the risk. If half of them are sold, the same steps give ${inr(half)} for ${days} days, which is within the limit. Until then the breach has to be reported to the board. Raising the limit to fit the holdings would be wrong.\nThe board should also ask for the loss in an extreme case (stress test), for a limit on the size of holdings, and for a count of the days on which the loss passed the figure (back-testing).`
          : `**(e) Advice: the holdings may stay.** The limit is kept, with ${inr(limit - more)} to spare. ${border * root > limit ? `But the figure from the list gives ${inr(border)} × ${root} = ${inr(near(border * root))} for the ${days} days, which is **above** the limit. So nothing should be added, and the board should learn of both figures and set the method by which the limit is tested.` : `No sale is needed today. The room should not be filled up at once${worse ? ', as the past results show larger losses than the normal method does' : ', as the last 200 days may have been calm'}.`}\nThe board should also ask for the loss in an extreme case (stress test), for a limit on the size of holdings, and for a count of the days on which the loss passed the figure (back-testing).`,
      },
    ],
    guide: [
      step(1, `Each holding alone: ${inr(va)} and ${inr(vb)}`),
      step(1, `Both together, with the correlation: ${inr(both)}`),
      step(1, `${days} days by the root of time: ${inr(more)}, set against the limit`),
      step(1, `From the list: ${inr(border)}, with two larger losses`),
      step(1, `Average of the worse days: ${inr(beyond)}`),
      step(1, 'Gap between the methods explained: shape of the curve, choice of days, few days'),
      step(1, more > limit ? 'Advice: sell a part of the shares, report the breach, and add a stress test' : border * root > limit ? 'Advice: the limit is kept by the normal method only, so add nothing, report both figures, and add a stress test' : 'Advice: keep the holdings, leave some room, and add a stress test'),
    ],
    watch: [
      'Do not add the two figures. That would be right only for a correlation of +1.',
      `Multiply by √${days}, not by ${days}.`,
      'On the list, count the losses that are larger than the border. The border itself is not among them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const money = (re: RegExp) => Number((re.exec(t)?.[1] ?? '').replace(/,/g, ''));
  const [a, b] = [...t.matchAll(/worth ₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, ''))) as [number, number];
  const [, sa, sb] = (/deviations of ([\d.]+)% for the shares and ([\d.]+)%/.exec(t) ?? []).map(Number) as [number, number, number];
  const r = Number((/correlation is ([−+][\d.]+\d)/.exec(t)?.[1] ?? '').replace('−', '-'));
  const root = Number(/√\d+ = ([\d.]*\d)/.exec(s.conventions.join(' '))?.[1]);
  const [va, vb] = [a * sa * 0.0233, b * sb * 0.0233];
  const both = Math.sqrt((va + vb) ** 2 - 2 * (1 - r) * va * vb);
  const more = near(both) * root;
  const list = (/lakh, were ([\d., ]+)\. Read/.exec(t)?.[1] ?? '').split(', ').map((x) => near(Number(x) * L)).sort((x, y) => y - x);
  const above = more > money(/limit of ₹ ([\d,]+)/);
  const words = s.answer.map((p) => p.text).join('\n');
  return words.includes(above ? 'cut the shares' : 'the holdings may stay') && agrees(s, { shares: near(va), both: near(both), more: near(more), border: at(list, 2), beyond: near((at(list, 0) + at(list, 1)) / 2) });
}

export const deskUnit = wholeQuestion(unitsFor('R01')(1, 'How much can the desk lose?', 'Value at risk of two holdings by the normal method, over several days and against a limit, a check on past results, and advice to the board', { build: patient(build, 600), verify }));
