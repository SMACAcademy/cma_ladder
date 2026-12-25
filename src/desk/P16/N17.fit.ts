/** N17.d3: a printed line with a high share explained, the weeks with a fair as a third cause, the line for the other weeks, and what one more spot is worth. */
import { fitLine } from '@/engine/operations/forecast';
import { shareExplained } from '@/engine/operations/multiRegression';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, column, drawUntil, grab, plainCheck, rupeeCheck, signed, total } from './N17.kit';

const FIRMS = [
  { firm: 'Lopamudra Lamps', goods: 'lamps', one: 'lamp', event: 'the lamp fair', short: 'fair', crowd: 'The fair brings buyers from other towns, with or without radio', gain: [80, 240, 10] },
  { firm: 'Sharvari Silks', goods: 'saris', one: 'sari', event: 'the wedding season', short: 'wedding season', crowd: 'Families buy for weddings, with or without radio', gain: [150, 400, 10] },
  { firm: 'Utkarsh Kites', goods: 'kites', one: 'kite', event: 'the kite festival', short: 'festival', crowd: 'Everybody wants a kite for the festival, with or without radio', gain: [30, 80, 5] },
  { firm: 'Trisha Toys', goods: 'toys', one: 'toy', event: 'the school holidays', short: 'holidays', crowd: 'Children have time and parents buy in the holidays, with or without radio', gain: [40, 120, 5] },
] as const;
const clean = (n: number, d: number) => { const x = Math.abs(n) * 10 ** d; return Math.abs(x - Math.floor(x) - 0.5) > 0.04; };

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(FIRMS);
  // Four or five usual weeks on a gentle line, two weeks of the event far up on the right.
  const mid = rng.int(4, 6);
  const own = rng.int(3, 12);
  const level = rng.step(100, 260, 10);
  const wobble = rng.pick([[2, -4, 0, 4, -2], [-3, 3, 3, -3, 0], [-1, 4, -4, 0, 1], [3, -5, 1, 1, 0], [1, 0, -2, 0, 1]] as const);
  const usual = [-2, -1, 0, 1, 2].map((d, i) => ({ x: mid + d, y: level + own * d, e: at(wobble, i) }));
  // The wobble must leave the slope whole: its sum and its sum with the deviations are nil.
  const tilt = total(usual.map((u) => u.e * (u.x - mid)));
  if (total(usual.map((u) => u.e)) !== 0 || tilt % 10 !== 0) return null;
  const slope = own + tilt / 10;
  const top = Math.max(...usual.map((u) => u.x));
  const xs = [top + rng.int(3, 4), top + rng.int(5, 7)];
  const jump = rng.step(60, 180, 5);
  const fair = xs.map((x) => ({ x, y: level + own * (x - mid) + jump + rng.int(-8, 8) }));
  const weeks = rng.shuffle([...usual.map((u) => ({ x: u.x, y: u.y + u.e, f: false })), ...fair.map((u) => ({ ...u, f: true }))]);
  const [x, y] = [weeks.map((w) => w.x), weeks.map((w) => w.y)];
  const all = fitLine(x, y);
  const share = shareExplained(y, x.map((v) => all.a + all.b * v)).share;
  if (share < 0.8 || !clean(all.a, 1) || !clean(all.b, 1) || !clean(100 * share, 0) || slope < 2 || all.b < 1.6 * slope || all.a < 10) return null;
  const [a1, b1] = [Number(toDecimals(all.a, 1).replace(/,/g, '')), Number(toDecimals(all.b, 1).replace(/,/g, ''))];
  const gain = rng.step(k.gain[0], k.gain[1], k.gain[2]);
  const spot = rng.step(Math.max(50, Math.round((slope * gain * 0.4) / 50) * 50), Math.round((b1 * gain * 0.92) / 50) * 50, 50);
  const worth = slope * gain;
  const by = b1 * gain;
  if (Math.abs(worth - spot) < 0.15 * spot || by - spot < 0.05 * spot || !Number.isInteger(Math.round(by * 10) / 10)) return null;
  if (worth <= 120) return null;
  const pays = worth > spot;
  const constant = level - slope * mid;
  if (constant <= 0) return null;
  const low = mid - 2;
  const planned = rng.int(Math.max(...x) + 3, Math.max(...x) + 9);
  const claimed = Math.round(a1 + b1 * planned);
  const dev = usual.map((u) => ({ x: u.x, y: u.y + u.e, dx: u.x - mid, dy: u.y + u.e - level }));
  const sxy = 10 * slope;
  return {
    prompt: {
      text: `${k.firm} buys spots on the local radio. The table shows seven weeks. Two of them were weeks of ${k.event}, and the firm bought many spots for them. Somebody in the shop remarks: “${k.crowd}.”\n\nA program has fitted a line through all seven weeks: **y = ${toDecimals(all.a, 1)} + ${toDecimals(all.b, 1)}x**, with r² = ${toDecimals(100 * share, 0)}%. A spot costs ${inr(spot)}, and each ${k.one} brings a contribution of ${inr(gain)}.\n\nThe sales head says:\n1. “The line is right in ${toDecimals(100 * share, 0)} of 100 weeks.”\n2. “Every spot brings ${toDecimals(all.b, 1)} ${k.goods}, so spots pay in any week.”\n3. “With ${planned} spots next week, which is a week without ${k.event}, we will sell ${num(claimed)} ${k.goods}.”\n\n(a) What is wrong with the first sentence? What else does r² not prove?\n(b) Fit a line by least squares through the five weeks without ${k.event}. Compare the two slopes and explain the difference.\n(c) What is one more spot worth in a usual week by each line, after its cost?\n(d) What do you say to the third sentence?\n(e) Recommend how many spots the firm should buy in the next usual weeks, and how it can learn more.`,
      tables: [{ head: ['Week', 'Spots (x)', `Sales in ${k.goods} (y)`, `${k.short.charAt(0).toUpperCase()}${k.short.slice(1)}`], rows: weeks.map((w, i) => [String(i + 1), String(w.x), num(w.y), w.f ? 'yes' : 'no']) }],
    },
    conventions: ['The line of the program is rounded to one decimal place, and r² to a whole per cent. The line for the five weeks has whole numbers.'],
    checkpoints: [
      plainCheck('b', 'Slope for the weeks without the event', slope, 'Take the deviations of these five weeks from their own averages.'),
      plainCheck('a', 'Constant of this line', constant, 'Average of y less slope times average of x.', (o) => level - (o.b ?? 0) * mid),
      rupeeCheck('worth', 'Contribution of one more spot by this line, before its cost', worth, 'Slope times contribution of one piece.', (o) => (o.b ?? 0) * gain),
    ],
    answer: [
      { text: `**(a) What r² says**\nr² is no share of right weeks. It says that the line explains ${toDecimals(100 * share, 0)}% of the **variation** of the sales in these seven weeks. No week need lie exactly on the line. A high r² does not prove either that the spots are the **cause** of the sales. And it does not prove that the line holds in **other** weeks or for other numbers of spots.` },
      {
        text: `**(b) The five usual weeks**\nAverages: ${mid} spots and ${num(level)} ${k.goods}.`,
        tables: [{ head: ['x', 'y', 'dx', 'dy', 'dx²', 'dx × dy'], rows: [...dev.map((d) => [String(d.x), num(d.y), signed(d.dx), signed(d.dy), String(d.dx ** 2), signed(d.dx * d.dy + 0)]), ['', '', '**0**', '**0**', '**10**', `**${num(sxy)}**`]] }],
      },
      { text: `Slope: ${num(sxy)} ÷ 10 = **${slope}**. Constant: ${num(level)} − ${slope} × ${mid} = **${constant}**. So y = ${constant} + ${slope}x.\nThe program has ${toDecimals(all.b, 1)} for each spot, this line only ${slope}. The remark from the shop explains it: buyers come in the weeks of ${k.event} anyway. As the firm also bought most spots in just these two weeks, the line of the program gives the spots the credit for ${k.event}. It is a third cause that moves both columns.` },
      {
        text: '**(c) One more spot in a usual week**',
        tables: [{ head: ['₹', 'Line of the program', 'Five usual weeks'], rows: [['Contribution', `${toDecimals(b1, 1)} × ${gain} = ${num(Math.round(by))}`, `${slope} × ${gain} = **${num(worth)}**`], ['Cost of the spot', num(spot), num(spot)], ['**Left**', `**${num(Math.round(by - spot))}**`, `**${signed(worth - spot)}**`]] }],
      },
      { text: `${pays ? `By both lines, a spot pays. But by the line for usual weeks, it leaves only ${inr(worth - spot)} and not ${inr(Math.round(by - spot))}.` : `By the line for usual weeks, each spot **loses** ${inr(spot - worth)}. The second sentence is wrong for such weeks.`}` },
      { text: `**(d) ${planned} spots next week**\nThe figure of ${num(claimed)} fails twice. The line behind it carries the effect of ${k.event}, and next week is a usual one. And ${planned} spots lie outside the data: usual weeks had ${low} to ${top}, and no week had more than ${Math.max(...x)}. Listeners who have heard a spot many times may not buy more. Even the line for usual weeks may not be carried on so far.` },
      {
        text: `**(e) Advice**\n${pays
          ? `In usual weeks, buy **${top} spots**, the most that has been tried in such weeks. Each spot up to there leaves about ${inr(worth - spot)}. Then go up by one or two spots at a time and see whether the sales follow. Do not jump to ${planned}.`
          : `In usual weeks, buy **${low} spots**, the fewest that have been tried in such weeks. Each spot above this costs more than it brings. Then try fewer in single weeks and see whether the sales fall by about ${slope} ${k.goods} a spot. Below ${low} spots, the line has no data either.`}\nTo learn more, the firm should change the number of spots in usual weeks on purpose and not only for ${k.event}. With more weeks, it can fit one equation with two causes: the spots, and whether it is a week of ${k.event}. Five weeks are few, so the slope of ${slope} is itself unsure.`,
      },
    ],
    guide: [
      step(1, 'r² as a share of the variation, with no proof of a cause or for other weeks'),
      step(1, `Line for the five usual weeks: ${constant} + ${slope}x`),
      step(1, `The difference explained by ${k.event}, which moves both columns`),
      step(1, `Value of a spot by both lines, less ${inr(spot)}`),
      step(1, `Third sentence: a wrong line, and ${planned} spots outside the data`),
      step(1, `Advice of ${pays ? top : low} spots in usual weeks, tied to the figures`),
      step(1, 'A test on purpose, or an equation with two causes'),
    ],
    watch: [
      'A high r² and a wrong conclusion can stand side by side.',
      'Use the averages of the five weeks, not of all seven.',
      `Compare a spot with the contribution of the ${k.goods} that it brings, not with their price.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const keep = rows.map((r) => r[3] === 'no');
  const [x, y] = [column(s, 1), column(s, 2)];
  const f = fitLine(x.filter((_, i) => at(keep, i)), y.filter((_, i) => at(keep, i)));
  return keep.filter(Boolean).length === 5 && agrees(s, { b: f.b, a: f.a, worth: f.b * grab(s, /contribution of ₹ ([\d,]+)/) });
}
export const fitUnit = unitsFor('N17')(3, 'What does the radio really sell?', 'A high r², a third cause behind the line, a line for the usual weeks, the value of one more spot, and a plan outside the data', { build: drawUntil(build, 20000), verify });
