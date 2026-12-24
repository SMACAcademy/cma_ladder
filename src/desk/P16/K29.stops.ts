/** K29.d3: stops in two departments and money to cure them in one. The next department limits what can be gained. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, at, grab, inr, num, pickFirm, pickMonth, plainCheck, rupeeCheck, statement, step, unitsFor } from './K27.kit';
import { unitCheck } from '../P08/C22.kit';

const unitOf = unitsFor('K29');

const SHOPS = [
  { goods: 'wash basins', one: 'basin', first: 'Firing', second: 'Glazing' }, { goods: 'gear wheels', one: 'wheel', first: 'Hardening', second: 'Grinding' },
  { goods: 'shop doors', one: 'door', first: 'Welding', second: 'Painting' }, { goods: 'water filters', one: 'filter', first: 'Moulding', second: 'Fitting' },
] as const;

const LOST = Array.from({ length: 14 }, (_, i) => 40 + 20 * i);

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(SHOPS);
  const [slow, fast] = rng.pick([[2, 1], [3, 1], [3, 2], [4, 1], [4, 3], [5, 2]] as const);
  const [wage1, wage2] = [rng.step(70, 120, 10), rng.step(110, 180, 10)];
  const share = rng.pick([50, 60, 75]);
  // Hours that give whole hours for every share, and whole pieces.
  const lost1 = rng.pick(LOST.filter((h) => (h * share) % (100 * slow) === 0 && h * share >= 1200 * slow && h * share <= 4500 * slow));
  const cured = (lost1 * share) / 100;
  const units = cured / slow;
  const lost2 = lost1 + rng.step(20, 120, 20);
  const limit = units + rng.pick([-6, -5, -4, -3, 4, 6, 10, 15]);
  const spare = limit * fast;
  const hour = rng.step(260, 480, 20);
  const cost = rng.step(200, 550, 50);
  const price = cost + hour * slow;
  const more = Math.min(units, limit);
  const each = price - cost;
  const gain = more * each;
  const fee = Math.round((gain * rng.pick([0.55, 0.65, 0.75, 0.85, 1.15, 1.25])) / 100) * 100;
  if (lost1 * wage1 >= lost2 * wage2 || Math.abs(gain - fee) < 500) return null;
  const pays = gain > fee;
  const capped = limit < units;

  return {
    prompt: {
      text: `At ${pickFirm(rng)} every ${g.one} passes through ${g.first} and then through ${g.second}. ${g.first} works all the hours it has, and customers are waiting. ${g.second} still had ${num(spare)} hours without work in ${pickMonth(rng)}, besides its stops. All workers are paid by the month. In both departments machines broke down.\n\nA service firm offers a contract for ${inr(fee)} a month. In the department for which it is signed, it would prevent ${share}% of such stops. There is money for one contract at most. The works accountant proposes ${g.second}, since its idle time variance is the larger one.\n\n(a) Work out the idle time variance of both departments.\n(b) How many more ${g.goods} could be made and sold with a contract for ${g.first}, and with one for ${g.second}?\n(c) Advise the firm, and say what it should watch after that.`,
      tables: [
        {
          head: ['Particulars', g.first, g.second],
          rows: [
            ['Hours lost through stops', num(lost1), num(lost2)],
            ['Standard wage an hour', inr(wage1), inr(wage2)],
            [`Hours for a ${g.one}`, String(slow), String(fast)],
          ],
        },
        { head: [`One ${g.one}`, '₹'], rows: [['Selling price', num(price)], ['Material and other variable costs, without wages', num(cost)]] },
      ],
    },
    conventions: ['The next month will be like this one. Output is made evenly, and no stock is built up. The spare hours of the second department stay what they are if no contract is signed for it.'],
    checkpoints: [
      rupeeCheck('idle1', `Idle time variance of ${g.first}, adverse`, lost1 * wage1, 'Hours lost × standard wage.'),
      rupeeCheck('idle2', `Idle time variance of ${g.second}, adverse`, lost2 * wage2, 'Hours lost × standard wage.'),
      plainCheck('hours', `Hours that a contract would win back in ${g.first}`, cured, 'The share of its lost hours that is prevented.'),
      unitCheck('possible', `Pieces that ${g.first} could make in the time won back`, units, 'Hours won back ÷ hours for a piece.', (own) => (own.hours ?? 0) / slow),
      unitCheck('more', `Pieces that can really be finished in addition, with a contract for ${g.first}`, more, 'Can the second department finish all of them in its spare hours?'),
      rupeeCheck('gain', 'What these pieces bring in a month, before the fee', gain, 'Wages are paid in any case, so only the other variable costs are added.', (own) => (own.more ?? 0) * each),
    ],
    answer: [
      { text: `**(a) Idle time variances**\n${g.first}: ${num(lost1)} × ${inr(wage1)} = ${inr(lost1 * wage1)} adverse.\n${g.second}: ${num(lost2)} × ${inr(wage2)} = ${inr(lost2 * wage2)} adverse.` },
      {
        text: `**(b) More ${g.goods}**\n${g.first}: ${share}% of ${num(lost1)} = ${num(cured)} hours, enough for ${num(cured)} ÷ ${slow} = ${num(units)} pieces. ${g.second} has ${num(spare)} spare hours, enough for ${num(spare)} ÷ ${fast} = ${num(limit)} pieces. So **${num(more)}** more can be finished.\n${g.second}: **none**. It would win back ${num((lost2 * share) / 100)} hours, but it already has hours without work. ${g.first} decides how many pieces reach it.`,
        tables: [
          statement('The contract in a month (₹)', [`For ${g.first}`, `For ${g.second}`], [
            ['More pieces', num(more), 'none'],
            [`Price less variable costs: ${num(price)} − ${num(cost)}`, num(each), num(each)],
            ['Gain before the fee', gain, 'Nil'],
            ['Wages saved', 'Nil', 'Nil'],
            ['Fee', fee, fee],
            ['**Gain (loss) of the contract**', gain - fee, -fee],
          ]),
        ],
      },
      {
        text: [
          '**(c) Advice**',
          pays ? `**Sign the contract for ${g.first}.** It brings ${inr(gain - fee)} a month after the fee.` : `**Sign no contract at this fee.** For ${g.first} it would cost ${inr(fee - gain)} a month more than it brings. A fee below ${inr(gain)} would pay.`,
          `- The proposal for ${g.second} would lose the whole fee: no more pieces, and no wages saved, as all are paid by the month.`,
          `- The idle time variance values an hour at its wage. An hour won back in ${g.first} can bring ${inr(each)} ÷ ${slow} = ${inr(hour)}, since customers are waiting.`,
          capped
            ? `- **Watch ${g.second} next.** With the contract ${g.second} becomes the slower one: ${num(units - limit)} of the ${num(units)} pieces would wait there. ${pays ? 'From then on its stops cost sales as well.' : 'So its stops would then cost sales as well.'}`
            : `- **Watch ${g.second} next.** It could take only ${num(limit - units)} more pieces after that. If ${g.first} gets still quicker, ${g.second} sets the pace.`,
          `- Whoever is in charge of the machines should look for the cause of the stops, with ${g.first} first: daily care costs less than a contract.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Both idle time variances: ${inr(lost1 * wage1)} and ${inr(lost2 * wage2)}, adverse`),
      step(1, `${num(cured)} hours won back in ${g.first}, enough for ${num(units)} pieces`),
      step(1, `The spare hours of ${g.second} are enough for ${num(limit)} pieces, so ${num(more)} can be finished`),
      step(0.5, `No further piece from a contract for ${g.second}`),
      step(1, `Gain of ${inr(gain)}, with wages left out as they are paid in any case`),
      step(1, `The fee of ${inr(fee)} set against it, and a clear advice`),
      step(0.5, 'Why the larger idle time variance points to the wrong department'),
      step(1, 'What limits the output next, and who should act on the stops'),
    ],
    watch: [
      'Follow the pieces through both departments. An hour won back helps only if the next department can keep up.',
      'All workers are paid by the month. So wages are neither saved nor added.',
      'Say “no contract” if the fee is larger than the gain. The question asks for “one at most”.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [l1, l2, w1, w2, h1, h2] = [at(s, 0, 0, 1), at(s, 0, 0, 2), at(s, 0, 1, 1), at(s, 0, 1, 2), at(s, 0, 2, 1), at(s, 0, 2, 2)];
  const hours = (l1 * grab(s, /prevent (\d+)% of/)) / 100;
  const possible = hours / h1;
  const more = Math.min(possible, grab(s, /still had ([\d,]+) hours/) / h2);
  return agrees(s, { idle1: l1 * w1, idle2: l2 * w2, hours, possible, more, gain: more * at(s, 1, 0, 1) - more * at(s, 1, 1, 1) });
}
export const stopsUnit = unitOf(3, 'Which stops should be cured?', 'Stops in two departments, money for one contract, and the department that limits the output next', { build, verify });
