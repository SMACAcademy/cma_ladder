/** K06.d4: a quality head picks the level with the lowest total, but leaves out lost buyers. Correct it. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, at, patient, rowsOf } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Kadamba Mattresses', many: 'mattresses', one: 'mattress', why: 'Buyers write about their mattress on the web, good or bad.', check: 'ring up 100 buyers who sent a mattress back last year' },
  { firm: 'Shatadru Suitcases', many: 'suitcases', one: 'suitcase', why: 'Most buyers ask friends who travel a lot.', check: 'ask the shops how many buyers came back after a complaint' },
  { firm: 'Neelima Raincoats', many: 'raincoats', one: 'raincoat', why: 'One wet school class is talked about by all parents.', check: 'compare new orders of schools with and without returns' },
  { firm: 'Bodhi Tables', many: 'study tables', one: 'table', why: 'Families often buy a second table when the next child goes to school.', check: 'look up in the order book how many families have bought twice' },
  { firm: 'Pavaki Grills', many: 'gas grills', one: 'grill', why: 'Owners show their grill to guests, who then buy one or do not.', check: 'ask new buyers who told them about the grill' },
] as const;
const NAMES = ['Level 1 (now)', 'Level 2', 'Level 3', 'Level 4'] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const inside = rng.step(150, 400, 50);
  const outside = rng.step(500, 900, 50);
  const spend = [rng.step(3, 5, 1) * 1_00_000];
  const re = [rng.step(1800, 2600, 100)];
  const back = [rng.step(900, 1400, 50)];
  for (let i = 1; i < 4; i++) {
    spend.push(at(spend, i - 1) + rng.step(1, 7, 1) * 1_00_000);
    re.push(at(re, i - 1) - rng.step(150, 600, 50));
    back.push(at(back, i - 1) - rng.step(100, 350, 50));
  }
  if (at(re, 3) < 200 || at(back, 3) < 60) return null;
  const seen = spend.map((s, i) => s + at(re, i) * inside + at(back, i) * outside);
  const gone = rng.pick([20, 25, 30, 40, 50]);
  const each = rng.pick([1200, 1500, 1600, 2000, 2400, 3000]);
  const perReturn = (gone * each) / 100;
  const full = seen.map((x, i) => x + at(back, i) * perReturn);
  const [a, b] = [seen, full].map((xs) => xs.indexOf(Math.min(...xs))) as [number, number];
  if (b <= a) return null;
  const close = (xs: number[], i: number) => xs.some((x, j) => j !== i && x - at(xs, i) < 0.012 * at(xs, i));
  const turn = (at(seen, b) - at(seen, a)) / (at(back, a) - at(back, b));
  const gain = at(full, a) - at(full, b);
  if (close(seen, a) || close(full, b) || !clean(perReturn, turn, gain, ...seen, ...full) || Math.abs(turn - perReturn) < 40) return null;
  // Level b must be the first to overtake level a when the estimate grows.
  if ([0, 1, 2, 3].some((i) => at(back, i) < at(back, a) && i !== b && (at(seen, i) - at(seen, a)) / (at(back, a) - at(back, i)) < turn)) return null;
  const half = turn <= perReturn / 2;
  const share = Math.round((100 * turn) / each);
  return {
    prompt: {
      text: `${c.firm} makes ${c.many}. Its quality head has worked out four levels of effort. Only one of them can be chosen for the coming year. Rework costs ${inr(inside)} for each ${c.one}. A ${c.one} sent back by a buyer costs ${inr(outside)} for freight and repair.\n\nThe quality head adds up the three costs, takes the level with the lowest total and writes: “Beyond this level, quality costs more than it brings.”\n\nThe sales office disagrees: “Of the buyers who send a ${c.one} back, ${gone}% never buy from us again. Each of them would have brought ${inr(each)} of contribution in later years. ${c.why}”\n\n(a) Which level does the quality head choose? Show the totals.\n(b) Which level is best if lost buyers are counted?\n(c) What must a returned ${c.one} cost in lost contribution, on average, so that the level of (b) is just as good as the level of (a)?\n(d) Advise the firm. How sure is the advice, and what should be found out?`,
      tables: [{ caption: 'Four levels, for a year', head: ['Level', 'Prevention and tests', 'Reworked', 'Sent back'], rows: NAMES.map((l, i) => [l, inr(at(spend, i)), num(at(re, i)), num(at(back, i))]) }],
    },
    conventions: [`Each ${c.one} was sold to a different buyer. The number sold this year is the same at each level.`, 'Ignore the time value of money.'],
    checkpoints: [
      amount('a', 'Lowest total as the quality head sees it', at(seen, a), 'Prevention and tests, plus rework, plus freight and repair, for each level.'),
      amount('per', `Lost contribution for each ${c.one} sent back, on average`, perReturn, 'Share of the buyers who stay away, times what each would have brought.'),
      amount('b', 'Lowest total with lost buyers', at(full, b), 'Add the lost contribution of all returns to each total.'),
      amount('gain', 'Lead of the best level over the quality head’s level', gain, 'Compare the two levels, both with lost buyers.', (own) => at(seen, a) + at(back, a) * (own.per ?? 0) - (own.b ?? 0)),
      amount('turn', `Lost contribution for each ${c.one} sent back at which both levels are equal`, turn, 'Extra cost of the higher level without lost buyers, spread over the returns it avoids.', (own) => (at(seen, b) - (own.a ?? 0)) / (at(back, a) - at(back, b))),
    ],
    answer: [
      {
        text: '**(a) and (b) Totals of the four levels**',
        tables: [
          { caption: 'As the quality head sees it (₹)', head: ['Level', 'Effort', 'Rework', 'Returns', 'Total'], rows: NAMES.map((l, i) => [l, num(at(spend, i)), num(at(re, i) * inside), num(at(back, i) * outside), i === a ? `**${num(at(seen, i))}**` : num(at(seen, i))]) },
          { caption: 'With lost buyers (₹)', head: ['Level', 'Total from above', 'Lost contribution', 'Total'], rows: NAMES.map((l, i) => [l, num(at(seen, i)), num(at(back, i) * perReturn), i === b ? `**${num(at(full, i))}**` : num(at(full, i))]) },
        ],
      },
      { text: `**(a)** The quality head chooses **level ${a + 1}**, with ${inr(at(seen, a))}.` },
      { text: `**(b)** Each ${c.one} sent back costs another ${gone}% × ${inr(each)} = **${inr(perReturn)}** on average. Now **level ${b + 1}** is best, with ${inr(at(full, b))}. It beats level ${a + 1} by ${inr(gain)}.` },
      { text: `**(c) Turning point**\nWithout lost buyers, level ${b + 1} costs ${num(at(seen, b))} − ${num(at(seen, a))} = ${inr(at(seen, b) - at(seen, a))} more. It avoids ${num(at(back, a))} − ${num(at(back, b))} = ${num(at(back, a) - at(back, b))} returns. ${num(at(seen, b) - at(seen, a))} ÷ ${num(at(back, a) - at(back, b))} = **${inr(turn)}** for each ${c.one} sent back.` },
      {
        text: [
          '**(d) Advice**',
          `**Choose level ${b + 1}.** The quality head’s rule is right, but its costs are not complete. A buyer who stays away costs contribution, although nobody sends a bill for it. ${c.why}`,
          half
            ? `**The advice is fairly sure.** The sales office says ${inr(perReturn)} for each return, and ${inr(turn)} would do. Even if only half of its estimate were true, level ${b + 1} would not be worse.`
            : `**The advice rests on the estimate.** The sales office says ${inr(perReturn)} for each return, and at ${inr(turn)} both levels would be equal. If only about ${share}% of these buyers stayed away, and not ${gone}%, the lead would be gone.`,
          `**What to find out.** The figure of the sales office is an estimate and may be too high. The firm can ${c.check}. It should also look at the levels again next year, as prevention may become cheaper with practice.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Rework and returns valued at each level'),
      step(1, `Level ${a + 1} as the quality head’s choice, with ${inr(at(seen, a))}`),
      step(1, `Lost contribution of ${inr(perReturn)} for each ${c.one} sent back`),
      step(1, `Level ${b + 1} best with lost buyers, by ${inr(gain)}`),
      step(1, `Turning point of ${inr(turn)}`),
      step(1, half ? 'Clear advice, and why it holds even if the estimate is too high' : 'Clear advice, and how far the estimate may fall before it changes'),
      step(1, 'What to find out, with a way that fits the case'),
    ],
    watch: [
      'The lost contribution falls only on returns, not on pieces reworked in the works.',
      'In (c), leave the lost buyers out of both totals. They are what you are looking for.',
      'Do not take the level with the fewest returns for the best one without adding up.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [inside, outside] = [g(/Rework costs ₹ ([\d,]+)/), g(/by a buyer costs ₹ ([\d,]+)/)];
  const per = (g(/back, (\d+)% never/) * g(/brought ₹ ([\d,]+) of/)) / 100;
  const rows = rowsOf(s);
  const cost = (x: number) => rows.map((r) => at(r, 0) + at(r, 1) * inside + at(r, 2) * (outside + x));
  const low = (xs: number[]) => xs.indexOf(Math.min(...xs));
  const [a, b] = [low(cost(0)), low(cost(per))];
  const turn = (at(cost(0), b) - at(cost(0), a)) / (at(at(rows, a), 2) - at(at(rows, b), 2));
  // At the turning point both levels cost the same.
  const same = Math.abs(at(cost(turn), a) - at(cost(turn), b)) < 1e-3;
  return same && (s.answer[4]?.text ?? '').includes(`**Choose level ${b + 1}.**`) && agrees(s, { a: at(cost(0), a), per, b: at(cost(per), b), gain: at(cost(per), a) - at(cost(per), b), turn: Math.round(turn) });
}

export const levelUnit = unitsFor('K06')(4, 'The best level, with and without lost buyers', 'Totals of four levels, the effect of lost buyers, the turning point of the estimate, and advice', { build: patient(build, 400), verify });
