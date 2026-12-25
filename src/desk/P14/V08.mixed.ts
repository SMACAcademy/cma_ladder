/** V08.d4: mixed flows. An independent and a linked part, the chance of a negative NPV, and a guarantee that takes the linked part away for a fee. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { LAKH, at, d2, d3, dot, f3, readNum, tidy, upTo } from './V07.shared';
import { FROM_MIDDLE, areas, cases, casesBelow, f2, f4, mid, printedArea, share, zOf } from './V08.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Prabhat Dairy', plan: 'a cheese hall', one: 'an airline that takes a fixed share of the cheese', many: 'sales on weekly markets', who: 'A bank' },
  { firm: 'Kachghar Glass', plan: 'a furnace for jars', one: 'a maker of jam with a contract for all years', many: 'orders of small firms', who: 'An insurer' },
  { firm: 'Vriksha Paper Bags', plan: 'a line for paper bags', one: 'a chain of supermarkets', many: 'sales to street stalls', who: 'A bank' },
  { firm: 'Chaitra Flowers', plan: 'a glass house for roses', one: 'a group of hotels', many: 'sales at the daily auction', who: 'An insurer' },
  { firm: 'Sanchar Radios', plan: 'a line for pocket radios', one: 'a state office for flood warnings', many: 'sales in small shops', who: 'A bank' },
  { firm: 'Ashwa Saddles', plan: 'a workshop for saddles', one: 'a riding club with branches in ten towns', many: 'sales at horse fairs', who: 'An insurer' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const rf = rng.int(5, 8);
  const n = upTo(3);
  const fs = n.map((t) => f3(rf, t));
  const means = n.map(() => rng.int(14, 28) * LAKH);
  const open = n.map(() => rng.int(4, 16) * 0.25 * LAKH);
  const fixed = n.map(() => rng.int(6, 20) * 0.25 * LAKH);
  const pv = dot(means, fs);
  const outlay = Math.round((pv * rng.int(78, 92)) / 100 / LAKH) * LAKH;
  const mean = tidy(pv - outlay);
  const parts = open.map((x, i) => tidy(x * at(fs, i)));
  const [a, b] = [Math.hypot(...parts), dot(fixed, fs)];
  const raw = Math.hypot(a, b);
  const fee = rng.int(4, 40) * 0.25 * LAKH;
  const after = tidy(mean - fee);
  const [z0, z1] = [zOf(0, mean, raw), zOf(0, after, a)];
  if (!z0 || !z1 || z0 < -2 || z0 > -0.4 || z1 < -3 || z1 > -0.2 || new Set(open).size < 2 || new Set(fixed).size < 2) return null;
  const [p0, p1] = [casesBelow(z0), casesBelow(z1)];
  const limit = rng.pick([10, 15]);
  const [before, then] = [p0 <= 100 * limit, p1 <= 100 * limit];
  // Three cases: the guarantee is needed and works, is not needed, or does not help enough.
  const kind = then && !before ? 'take' : before ? 'free' : 'neither';
  if (kind !== rng.pick(['take', 'free', 'neither']) || (kind === 'neither' && p1 > 100 * limit === false) || Math.min(Math.abs(p0 - 100 * limit), Math.abs(p1 - 100 * limit)) < 60) return null;
  const [A, S] = [near(a), near(raw)];
  if (!clean(mean, A, b, S, p0, after)) return null;
  return {
    prompt: {
      text: `${c.firm} plans ${c.plan} for ${inr(outlay)}. The income has two sources:\n- **Many small buyers:** ${c.many}. Chance rules, and the years are independent.\n- **One large buyer:** ${c.one}. If this buyer does well, all years are good; if not, all are poor. These flows move together fully.\nThe two sources do not influence each other. The table shows the expected flow of both together, and the standard deviation of each source.\n\nThe risk-free rate is ${rf}%. The board accepts a plan if the chance of a negative NPV is not above ${limit}%.\n\n(a) Find the expected NPV and its standard deviation.\n(b) How likely is a negative NPV?\n(c) ${c.who} offers a guarantee for ${inr(fee)}, to be paid now. It pays whatever the large buyer falls short of the expected flow, and receives whatever this buyer brings above it. What does the guarantee do to the expected NPV, the spread and the chance of a negative NPV?\n(d) Advise the board.`,
      tables: [
        { caption: 'Flows and spreads (₹)', head: ['Year', 'Expected flow, both sources', 'Standard deviation, small buyers', 'Standard deviation, large buyer', `Factor at ${rf}%`], rows: n.map((t, i) => [String(t), num(at(means, i)), num(at(open, i)), num(at(fixed, i)), d3(at(fs, i))]) },
        areas([z0, z1]),
      ],
    },
    conventions: ['Each flow comes at the end of its year. The outlay is certain. The guarantee itself is safe.', FROM_MIDDLE],
    checkpoints: [
      amount('mean', 'Expected NPV without the guarantee', mean, 'Expected flows × factors − outlay.'),
      amount('open', 'Standard deviation of the small buyers’ part of the NPV', A, 'Independent years: root of the sum of the squared discounted figures.', undefined, 0.002),
      amount('fixed', 'Standard deviation of the large buyer’s part of the NPV', b, 'Linked years: plain sum of the discounted figures.'),
      amount('sd', 'Standard deviation of the whole NPV', S, 'The two sources do not influence each other. Join them by squares.', (own) => near(Math.hypot(own.open ?? 0, own.fixed ?? 0)), 0.002),
      cases('neg', 'Chance of a negative NPV without the guarantee', p0, 'z = expected NPV ÷ standard deviation. What is left of one half?'),
      amount('after', 'Expected NPV with the guarantee', after, 'What changes on average, if the guarantee pays and receives in turn?', (own) => (own.mean ?? 0) - fee),
    ],
    answer: [
      {
        text: '**(a) Mean and spread**',
        tables: [{ caption: 'In money of today (₹)', head: ['Year', 'Expected flow', 'Small buyers', 'Large buyer'], rows: [...n.map((t, i) => [String(t), num(tidy(at(means, i) * at(fs, i))), num(at(parts, i)), num(tidy(at(fixed, i) * at(fs, i)))]), ['**Joined**', `**${num(pv)}**`, `**${num(A)}**`, `**${num(b)}**`], ['How', 'Sum', 'Root of squares', 'Sum']] }],
      },
      { text: `Expected NPV: ${num(pv)} − ${num(outlay)} = **${inr(mean)}**.\nBoth sources: √(${num(A)}² + ${num(b)}²) = **${inr(S)}**.` },
      { text: `**(b) Negative NPV**\nz = (0 − ${num(mean)}) ÷ ${num(S)} = ${f2(z0)}. 0.5 − ${f4(mid(z0))} = ${f4(p0 / 10000)}: **${num(p0)}** cases in 10,000, or ${share(p0)}.` },
      { text: `**(c) With the guarantee**\nOn average it pays as much as it receives. So the expected NPV falls only by the fee: ${num(mean)} − ${num(fee)} = **${inr(after)}**.\nThe large buyer’s part of the spread is gone. ${inr(A)} is left.\nz = (0 − ${num(after)}) ÷ ${num(A)} = ${f2(z1)}. 0.5 − ${f4(mid(z1))} = ${f4(p1 / 10000)}, or ${share(p1)}.` },
      {
        text: [
          '**(d) Advice**',
          kind === 'take'
            ? `**Carry out the plan with the guarantee.** Without it, the chance of a negative NPV is ${share(p0)}, above the limit of ${limit}%. With it, the chance is ${share(p1)}. The price is ${inr(fee)}, or ${d2((100 * fee) / mean)}% of the expected NPV.`
            : kind === 'free'
              ? `**Carry out the plan without the guarantee.** The chance of a negative NPV is ${share(p0)} and keeps to the limit of ${limit}%. The guarantee costs ${inr(fee)} of expected NPV for a safety that the rule does not ask for.${p1 > p0 ? ' It would even make a negative NPV more likely, since the fee moves the mean nearer to nil.' : ''}`
              : `**Do not carry out the plan on these terms.** The chance of a negative NPV is ${share(p0)} without the guarantee and ${share(p1)} with it. Both are above the limit of ${limit}%. The fee eats up too much of the expected NPV. A lower fee or a lower outlay could change this.`,
          'The linked part weighs heavily, because it adds up over the years. The firm could also ask the large buyer for a smallest yearly order.',
          `A guarantee is only as good as the one who gives it. ${kind === 'take' ? 'The board should look at this before it signs.' : 'This belongs in any new offer too.'}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Expected NPV of ${inr(mean)}`),
      step(1, `Small buyers: root of squares, ${inr(A)}`),
      step(1, `Large buyer: plain sum, ${inr(b)}`),
      step(1, `Both parts joined by squares: ${inr(S)}`),
      step(0.5, `Chance of a negative NPV: ${share(p0)}`),
      step(1, `With the guarantee: expected NPV ${inr(after)}, chance ${share(p1)}`),
      step(1, kind === 'take' ? 'Plan with the guarantee, by the rule of the board' : kind === 'free' ? 'Plan without the guarantee, by the rule of the board' : 'No plan on these terms, by the rule of the board'),
      step(0.5, 'A further point: the trust in the guarantor, or terms with the large buyer'),
    ],
    watch: [
      'Two sources, two ways to join the years. Do not mix them.',
      'The fee lowers the mean. The guarantee lowers the spread. Look at both before you judge.',
      'Join the two sources by squares and not by a plain sum.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(readNum));
  const [outlay = NaN, fee = NaN] = (s.prompt.text.match(/₹ [\d,]+\d/g) ?? []).map(readNum);
  const limit = grab(s, /not above (\d+)%/) / 100;
  const add = (f: (r: number[]) => number) => rows.reduce((t, r) => t + f(r), 0);
  const mean = add((r) => at(r, 1) * at(r, 4)) - outlay;
  const [v, fixed] = [add((r) => (at(r, 2) * at(r, 4)) ** 2), add((r) => at(r, 3) * at(r, 4))];
  const sd = Math.sqrt(v + fixed ** 2);
  const [p0, p1] = [0.5 - printedArea(s, 1, mean / sd), 0.5 - printedArea(s, 1, (mean - fee) / Math.sqrt(v))];
  const words = p0 <= limit ? 'plan without the guarantee.**' : p1 <= limit ? 'plan with the guarantee.**' : '**Do not carry out';
  return (s.answer[s.answer.length - 1]?.text ?? '').includes(words) && agrees(s, { mean: tidy(mean), open: near(Math.sqrt(v)), fixed: tidy(fixed), sd: near(sd), neg: Math.round(1e4 * p0), after: tidy(mean - fee) });
}

export const mixedUnit = unitsFor('V08')(4, 'Two sources of income and a guarantee', 'Mixed flows: independent and linked parts, chance of a negative NPV, and a guarantee for a fee', { build: patient(build, 6000), verify });
