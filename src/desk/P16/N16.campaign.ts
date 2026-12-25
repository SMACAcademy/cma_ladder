/** N16.d4: a sales campaign in one region and none in the other. Season out, the growth that would have come anyway, extra units, and whether to repeat it. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { QUARTERS, at, drawUntil, grab, plainCheck, rupeeCheck } from './N16.kit';

const SHOPS = [
  { firm: 'Ritusandhi Stoves', goods: 'camping stoves', one: 'stove', yes: 'the hills', no: 'the coast', shape: [130, 60, 90, 120], other: 'A chain of rivals closed two of its shops in the hills in the same quarter.', way: 'posters and a stand at two fairs' },
  { firm: 'Anjora Lamps', goods: 'study lamps', one: 'lamp', yes: 'the north', no: 'the south', shape: [90, 110, 75, 125], other: 'Many schools in the north moved their examinations into this quarter.', way: 'radio spots' },
  { firm: 'Kritika Carpets', goods: 'carpets', one: 'carpet', yes: 'the cities', no: 'the villages', shape: [70, 80, 150, 100], other: 'In the cities, a large block of new flats was handed over in the same quarter.', way: 'advertisements in newspapers' },
  { firm: 'Bhagirath Pumps', goods: 'garden pumps', one: 'pump', yes: 'the west', no: 'the east', shape: [140, 60, 80, 120], other: 'The west had much less rain than usual in the same quarter.', way: 'visits to garden clubs' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(SHOPS);
  const q = rng.int(0, 2);
  const [s1, s2] = [at(k.shape, q), at(k.shape, q + 1)];
  // Levels without the season, in tens, so that sales are whole.
  const [n1, w1] = [rng.step(400, 1200, 20), rng.step(300, 900, 20)];
  const g = rng.pick([5, 10, 15, -5, 20]);
  const w2 = (w1 * (100 + g)) / 100;
  const anyway = (n1 * (100 + g)) / 100;
  const lift = rng.int(4, 18);
  const n2 = Math.round((anyway * (100 + lift)) / 1000) * 10;
  const units = [n1 * s1, n2 * s2, w1 * s1, w2 * s2].map((x) => x / 100);
  if (!units.every(Number.isInteger) || !Number.isInteger(w2) || !Number.isInteger(anyway)) return null;
  const [N1, N2, W1, W2] = units as [number, number, number, number];
  const expected = (anyway * s2) / 100;
  const extra = N2 - expected;
  if (!Number.isInteger(expected) || extra < 15) return null;
  const each = rng.step(120, 480, 20);
  const need = Math.round((extra * rng.int(55, 170)) / 100);
  const cost = need * each;
  const claimed = N2 - N1;
  if (Math.abs(need - extra) < 6 || Math.abs(claimed - extra) < 12) return null;
  const net = extra * each - cost;
  const worth = net > 0;
  const [before, after] = [at(QUARTERS, q), at(QUARTERS, q + 1)];
  const bigger = claimed > extra;
  const sold = (x: number) => (x > 0 ? 'grew' : 'fell');
  return {
    prompt: {
      text: `${k.firm} sells ${k.goods} in ${k.yes} and in ${k.no}. From ${after}, it spent ${inr(cost)} on ${k.way}, but only in ${k.yes}. Each ${k.one} brings a contribution of ${inr(each)}. Prices did not change. The table shows the units sold in both quarters of the same year. The seasonal indices are the same in both regions.\n\n${claimed > 0
        ? `The marketing head reports: “Sales in ${k.yes} rose by ${num(claimed)} units, and all of this is the work of the campaign. We should repeat it.”`
        : `The marketing head reports: “Sales in ${k.yes} fell by ${num(-claimed)} units in spite of the campaign. We should never do it again.”`} A note in the file says: “${k.other}”\n\n(a) Take the season out of all four figures.\n(b) How did business develop in ${k.no}? What would ${k.yes} have sold from ${after} without the campaign, if business there had changed at the same rate?\n(c) How many extra units did the campaign bring, and was it worth its cost?\n(d) How many extra units does such a campaign need to pay for itself?\n(e) What is wrong with the report of the marketing head? Which doubt remains after your own calculation?\n(f) Should the campaign be repeated? Advise the firm.`,
      tables: [{ head: ['Figure', before.replace(' to ', ' – '), after.replace(' to ', ' – ')], rows: [['Seasonal index (%)', String(s1), String(s2)], [`Units in ${k.yes}`, num(N1), num(N2)], [`Units in ${k.no}`, num(W1), num(W2)]] }],
    },
    conventions: ['The parts are multiplied. An average quarter has the index 100.', `Take the growth in ${k.no}, without the season, as the growth that ${k.yes} would have had without the campaign.`],
    checkpoints: [
      plainCheck('n1', `Units in ${k.yes} from ${before}, without the season`, n1, 'Divide by the index of this quarter.'),
      plainCheck('n2', `Units in ${k.yes} from ${after}, without the season`, n2, 'Divide by the index of the second quarter.'),
      plainCheck('expected', `Units in ${k.yes} from ${after} without the campaign`, expected, `First the growth of ${k.no}, then the season of this quarter.`, (own) => ((own.n1 ?? 0) * (100 + g) * s2) / 10000),
      plainCheck('extra', 'Extra units from the campaign', extra, 'What was really sold, less what would have been sold anyway.', (own) => N2 - (own.expected ?? 0)),
      rupeeCheck('net', worth ? 'Gain from the campaign' : 'Loss from the campaign', Math.abs(net), 'Contribution of the extra units against the money spent.', (own) => Math.abs((own.extra ?? 0) * each - cost)),
      plainCheck('need', 'Extra units needed to pay for it', need, 'Cost divided by the contribution of one unit.'),
    ],
    answer: [
      {
        text: '**(a) Without the season**',
        tables: [{ head: ['Region', before.replace(' to ', ' – '), after.replace(' to ', ' – ')], rows: [[`In ${k.yes}`, `${num(N1)} ÷ ${s1}% = ${num(n1)}`, `${num(N2)} ÷ ${s2}% = ${num(n2)}`], [`In ${k.no}`, `${num(W1)} ÷ ${s1}% = ${num(w1)}`, `${num(W2)} ÷ ${s2}% = ${num(w2)}`]] }],
      },
      { text: `**(b) What would have come anyway**\nIn ${k.no}, business ${sold(g)} from ${num(w1)} to ${num(w2)}, that is, by ${Math.abs(g)}%. There was no campaign there.\nWith the same rate, ${k.yes} would have reached ${num(n1)} × ${100 + g}% = ${num(anyway)} without the season. With the season: ${num(anyway)} × ${s2}% = **${num(expected)}** units.` },
      { text: `**(c) Effect of the campaign**\nExtra units: ${num(N2)} − ${num(expected)} = **${num(extra)}**.\nContribution: ${num(extra)} × ${inr(each)} = ${inr(extra * each)}. Cost: ${inr(cost)}. The campaign brought a **${worth ? 'gain' : 'loss'} of ${inr(Math.abs(net))}**.` },
      { text: `**(d) Break-even**\n${inr(cost)} ÷ ${inr(each)} = **${num(need)}** extra units. The campaign brought ${num(extra)}, which is ${worth ? 'enough' : 'too few'}.` },
      { text: `**(e) The report**\n${claimed > 0
        ? `The rise of ${num(claimed)} units mixes three things: the season, the general change of business and the campaign. The index goes from ${s1} to ${s2}. ${bigger ? `So the report counts ${num(claimed - extra)} units too many.` : `Here they pull in different directions, and the report even counts ${num(extra - claimed)} units too few.`}`
        : `The fall of ${num(-claimed)} units comes from the season: the index goes from ${s1} to ${s2}.${g < 0 ? ` Business in general was ${-g}% weaker as well.` : ''} Compared with what would have been sold anyway, the campaign brought ${num(extra)} units more.`}\nA doubt remains. The file says: “${k.other}” This may have raised sales in ${k.yes} without any campaign, and ${k.no} did not have it. Then the true effect is smaller than ${num(extra)} units.` },
      { text: worth
        ? `**(f) Advice**\nThe figures speak for a repetition: the gain is ${inr(net)}, and the campaign would still pay with ${num(extra - need)} fewer extra units. Because of the note in the file, the firm should not spend more at once. It should repeat the campaign once, with the same budget, and again keep one region without it. If more than ${num(need)} extra units come again, it can become a habit.`
        : `**(f) Advice**\nDo not repeat the campaign in this form. It brought extra units, but ${num(need - extra)} too few to pay for itself, and the note in the file may make its effect smaller still. It could pay only if it cost less than ${inr(extra * each)}, or if buyers come back in later quarters. This can be seen in the figures of the next quarters, once their season has been taken out.` },
    ],
    guide: [
      step(1, 'Four figures without the season'),
      step(0.5, `Change of ${Math.abs(g)}% in ${k.no}`),
      step(1, `${num(expected)} units without the campaign, with growth and season`),
      step(1, `${num(extra)} extra units, ${worth ? 'gain' : 'loss'} of ${inr(Math.abs(net))}`),
      step(0.5, `Break-even of ${num(need)} units`),
      step(1, 'Mistake of the report: season and general change are left in'),
      step(1, 'Doubt that remains, taken from the file'),
      step(1, 'Advice that follows from the figures and the doubt'),
    ],
    watch: [
      'Do not compare two quarters before their season is out.',
      'Put the season back in before you count extra units. They are sold in one real quarter.',
      `The growth of ${k.no} shows what would have happened anyway. Without it, the campaign gets praise or blame for the state of trade.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const n = (r: number, c: number) => Number(at(at(s.prompt.tables ?? [], 0).rows, r)[c]?.replace(/,/g, ''));
  const [cost, each] = [grab(s, /spent ₹ ([\d,]+)/), grab(s, /contribution of ₹ ([\d,]+)/)];
  // The season cancels out if the two regions are compared within each quarter.
  const expected = (n(1, 1) * n(2, 2)) / n(2, 1);
  const extra = n(1, 2) - expected;
  return agrees(s, { n1: (100 * n(1, 1)) / n(0, 1), n2: (100 * n(1, 2)) / n(0, 2), expected, extra, net: Math.abs(extra * each - cost), need: cost / each });
}
export const campaignUnit = unitsFor('N16')(4, 'Did the campaign work?', 'Season out in two regions, the growth that would have come anyway, extra units, and whether to repeat a campaign', { build: drawUntil(build, 20000), verify });
