/** V18.d3: a chart given by its turning points: the trend in Dow theory, a pattern of three peaks (or three lows), its neckline and target, and what would prove the reading wrong. */
import { measuredTarget } from '@/engine/investment/technical';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, at, cellNumber, dec, patient, plainCheck } from './V17.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FIRMS = ['Suvarna Jewels Ltd', 'Vajra Tools Ltd', 'Himadri Woollens Ltd', 'Lahari Music Ltd', 'Padmini Cosmetics Ltd', 'Trishul Alloys Ltd'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const top = rng.bool();
  const dir = top ? 1 : -1;
  // For a pattern at the end of a rise; at the end of a fall all distances turn round.
  const neck0 = rng.step(400, 800, 10);
  const lows = [neck0, neck0 + rng.pick([-4, 4, 6, -6])];
  const neck = (at(lows, 0) + at(lows, 1)) / 2;
  const height = rng.step(50, 110, 5);
  const head = neck + dir * height;
  const shoulders = [neck + dir * rng.int(25, height - 18), neck + dir * rng.int(25, height - 18)];
  const early = [neck - dir * rng.int(150, 180), neck - dir * rng.int(70, 85), neck - dir * rng.int(105, 125)];
  const close = neck - dir * rng.int(6, 14);
  const target = top ? measuredTarget(head, neck) : neck + height;
  const points = [...early, at(shoulders, 0), at(lows, 0), head, at(lows, 1), at(shoulders, 1), close];
  const room = Math.abs(target - close);
  const stop = at(shoulders, 1);
  const risk = Math.abs(stop - close);
  const heavy = rng.bool();
  if (Math.min(...points, target) < 60 || Math.abs(at(shoulders, 0) - at(shoulders, 1)) > 8) return null;
  const [hi, lo] = top ? ['high', 'low'] : ['low', 'high'];
  const kinds = [lo, hi, lo, hi, lo, hi, lo, hi];
  const [up, down] = top ? ['rise', 'fall'] : ['fall', 'rise'];
  const more = top ? 'below' : 'above';
  return {
    prompt: {
      text: `A chart of ${firm} is described by its turning points over eighteen months, in closing prices. The last line is today’s close. Volume was ${top ? 'heaviest at the first of the last three highs and got thinner with each one' : 'heavy at the first two of the last three lows and thin at the third'}. Today’s trading is ${heavy ? 'twice as heavy as the average of the last month' : 'only about half of the average of the last month'}.\n\n(a) How would Dow theory read the points up to number 6, and what changes after that?\n(b) Which pattern do points 4 to 8 form? Find the neckline as the average of points 5 and 7, the height of the pattern, and the target by the usual measuring rule.\n(c) What does today’s close add, and what does today’s volume say?\n(d) A trader who acts on the pattern would give the idea up if the share closes beyond point 8. Compare the way to the target with the way to this limit, both from today’s close.\n(e) How sure is the target? Give your view in three or four sentences.`,
      tables: [{ head: ['Number', 'Turning point', 'Price (₹)'], rows: points.map((x, i) => [String(i + 1), i === 8 ? 'Close today' : kinds[i] === 'high' ? 'High' : 'Low', num(x)]) }],
    },
    conventions: ['Treat the neckline as level.', 'Ignore costs of trading.'],
    checkpoints: [
      amount('neck', 'Neckline', neck, 'Average of the two points between the three peaks or lows.'),
      amount('height', 'Height of the pattern', height, 'From the neckline to the outermost point.', (o) => Math.abs(head - (o.neck ?? 0))),
      amount('target', 'Target by the measuring rule', target, 'Carry the height to the other side of the neckline.', (o) => (o.neck ?? 0) - dir * (o.height ?? 0)),
      amount('room', 'Way from today’s close to the target', room, 'Start from today’s close, and not from the neckline.', (o) => Math.abs((o.target ?? 0) - close)),
      amount('risk', 'Way from today’s close to the limit', risk, 'The limit is the price of point 8.'),
      plainCheck('point', `Number of the first point that breaks the row of ${top ? 'rising highs' : 'falling lows'}`, 8, 'Compare each point with the one of the same kind before it.'),
    ],
    answer: [
      { text: `**(a) Dow theory**\nUp to point 6, the highs are ${inr(top ? at(points, 1) : at(points, 0))}, ${top ? `${inr(at(points, 3))} and ${inr(head)}` : `${inr(at(points, 2))} and ${inr(at(points, 4))}`}, and the lows ${top ? `${inr(at(points, 0))}, ${inr(at(points, 2))} and ${inr(at(points, 4))}` : `${inr(at(points, 1))}, ${inr(at(points, 3))} and ${inr(head)}`}. Both go ${top ? 'up' : 'down'} step by step, so the main trend is a ${up}.\n**Point 8** is the first to break the row: it is a ${hi} ${top ? 'below' : 'above'} the last one, ${inr(at(points, 7))} against ${inr(head)}. The ${up} has lost its force. A move ${top ? 'below the last low' : 'above the last high'} would be the second sign.` },
      { text: `**(b) Pattern**\nPoints 4, 6 and 8 are three ${top ? 'peaks' : 'lows'}. The middle one stands out, and the outer two are at about the same height. This is a head-and-shoulders ${top ? 'top' : 'bottom, the pattern turned upside down'}.\nNeckline: (${num(at(lows, 0))} + ${num(at(lows, 1))}) ÷ 2 = **${inr(neck)}**.\nHeight: ${inr(Math.max(head, neck))} − ${inr(Math.min(head, neck))} = **${inr(height)}**.\nTarget: ${inr(neck)} ${top ? '−' : '+'} ${inr(height)} = **${inr(target)}**.` },
      { text: `**(c) Today**\nWith ${inr(close)}, the share closes ${more} the neckline of ${inr(neck)}. Only now is the pattern complete. The close also lies ${more} points 5 and 7, which is the second sign asked for in (a). ${heavy ? 'The heavy trading supports the break, as many traders stand behind it.' : 'But trading is thin. Chart readers want heavy volume with a break, so this one may fail.'}` },
      { text: `**(d) Way to the target and to the limit**\nTo the target: ${inr(Math.max(target, close))} − ${inr(Math.min(target, close))} = **${inr(room)}**. To the limit: ${inr(Math.max(stop, close))} − ${inr(Math.min(stop, close))} = **${inr(risk)}**.\nThe way to the target is ${dec(room / risk, 1)} times as long. The idea pays on average, before costs, only if the target is reached before the limit in more than ${dec((risk / (risk + room)) * 100, 0)}% of such cases. The chart does not say how often this happens.` },
      { text: `**(e) How sure is it?**\nNot at all sure. The measuring rule is a habit and has no theory behind it. Patterns are easy to see afterwards, and such shapes also arise when prices move by chance. Most tests of such patterns have found little that is left after costs. ${heavy ? 'The volume speaks for the reading' : 'The thin volume speaks against it'}, but news on the company can overturn it on any day. The target tells what chart readers expect, and is no advice to ${top ? 'sell' : 'buy'}.` },
    ],
    guide: [
      step(1, `Main trend read as a ${up}, from ${top ? 'rising' : 'falling'} highs and lows`),
      step(0.5, `Point 8 named as the first ${hi} that breaks the row`),
      step(1, `Head-and-shoulders ${top ? 'top' : 'bottom'}, with a reason from the three points`),
      step(1, `Neckline of ${inr(neck)}, height of ${inr(height)} and target of ${inr(target)}`),
      step(1, `Break of the neckline by today’s close, and volume that ${heavy ? 'supports it' : 'does not support it'}`),
      step(1, `Ways of ${inr(room)} and ${inr(risk)} compared`),
      step(1, 'View on the target: a rule of thumb, no certainty, weak evidence'),
      step(0.5, 'Pattern seen as complete only after the close beyond the neckline'),
    ],
    watch: [
      `The height is measured from the neckline to the ${top ? 'highest' : 'lowest'} of the three points, and not from a shoulder.`,
      'Before the close beyond the neckline there is no pattern, only a shape that may become one.',
      `After a ${up}, the pattern is read as the start of a ${down}. The trend before it matters.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = (s.prompt.tables?.[0]?.rows ?? []).map((r) => cellNumber(r[2]));
  const neck = (at(p, 4) + at(p, 6)) / 2;
  const target = 2 * neck - at(p, 5);
  const top = at(p, 5) > neck;
  const row = [3, 5, 7].filter((i) => (at(p, i) > at(p, i - 2)) !== top);
  return row.length === 1 && (s.answer[1]?.text ?? '').includes(top ? 'shoulders top' : 'shoulders bottom')
    && agrees(s, { neck, height: Math.abs(at(p, 5) - neck), target, room: Math.abs(at(p, 8) - target), risk: Math.abs(at(p, 8) - at(p, 7)), point: (row[0] ?? 0) + 1 });
}

export const peaksUnit = unitsFor('V18')(3, 'Eighteen months in nine points', 'The trend by Dow theory, a pattern with neckline and target, a break and its volume, and how sure the target is', { build: patient(build, 1000), verify });
