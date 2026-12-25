/** V09.d3: buy now, or rent for a year with the right to buy, to rent on or to give back. Both trees, the chance at which they are level, and a limit on the loss. */
import type { Rng } from '@/generators/rng';
import { cash, chance, choice, stop, worthToday, type Step } from '@/engine/investment/projectTree';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { cases, share } from './V08.shared';
import { LAKH, d3, f3, signed, tidy } from './V07.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Shringar Costumes', thing: 'a hall for film costumes', use: 'lend costumes to film teams' },
  { firm: 'Navaratna Gym', thing: 'a hall with a pool', use: 'open a swimming school' },
  { firm: 'Bhuvana Maps', thing: 'an aircraft for photographs', use: 'make maps for towns' },
  { firm: 'Kalash Caterers', thing: 'a large kitchen', use: 'cook for office canteens' },
  { firm: 'Meenakshi Movers', thing: 'a fleet of ten vans', use: 'move households within the city' },
  { firm: 'Tarang Studios', thing: 'a sound studio', use: 'record audio books' },
] as const;

interface Deal { buy: number; p: number; good: number; poor: number; rent: number; price: number }
const LATER = ['buy', 'rent on', 'give back'] as const;
type Way = (typeof LATER)[number];
const years = (from: number, x: number): Step => cash(from, x, from < 3 ? years(from + 1, x) : stop);
const buyTree = (t: Deal, p: number): Step => cash(0, -t.buy, chance([p, years(1, t.good)], [1 - p, years(1, t.poor)]));
const square = (t: Deal, x: number): Step => choice(['buy', cash(1, -t.price, years(2, x))], ['rent on', years(2, x - t.rent)], ['give back', stop]);
const rentTree = (t: Deal, p: number): Step => cash(1, -t.rent, chance([p, cash(1, t.good, square(t, t.good))], [1 - p, cash(1, t.poor, square(t, t.poor))]));
const wayOf = (t: Deal, x: number, fs: readonly number[]): Way => LATER.reduce((a, w) => (worthOf(t, x, w, fs) > worthOf(t, x, a, fs) ? w : a), 'give back' as Way);
function worthOf(t: Deal, x: number, w: Way, fs: readonly number[]): number {
  return tidy(worthToday(w === 'buy' ? cash(1, -t.price, years(2, x)) : w === 'rent on' ? years(2, x - t.rent) : stop, fs));
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.int(9, 14);
  const fs = [1, 2, 3].map((n) => f3(k, n));
  const [f1, f2, f3f] = fs as [number, number, number];
  const [two, all] = [tidy(f2 + f3f), tidy(f1 + f2 + f3f)];
  const buy = rng.int(24, 50) * LAKH;
  const t: Deal = { buy, p: rng.pick([0.4, 0.5, 0.6, 0.7]), good: rng.int(16, 34) * LAKH, poor: rng.int(4, 12) * LAKH, rent: rng.int(8, 22) * LAKH, price: buy - rng.int(-2, 8) * LAKH };
  const mean = (tree: Step) => tidy(worthToday(tree, fs));
  const [now, first] = [mean(buyTree(t, t.p)), mean(rentTree(t, t.p))];
  const [bg, bp, rg, rp] = [mean(buyTree(t, 1)), mean(buyTree(t, 0)), mean(rentTree(t, 1)), mean(rentTree(t, 0))];
  const [wayG, wayP] = [wayOf(t, t.good, fs), wayOf(t, t.poor, fs)];
  const after = worthOf(t, t.good, wayG, fs);
  const others = LATER.filter((w) => w !== wayG).map((w) => worthOf(t, t.good, w, fs));
  if (wayG === 'give back' || wayP !== 'give back' || now < LAKH || first < LAKH || bg <= rg || bp >= rp || after - Math.max(...others) < 0.6 * LAKH || rp >= -30000 || Math.abs(now - first) < 0.5 * LAKH) return null;
  const turn = near((10000 * (rp - bp)) / (rp - bp + bg - rg));
  const bear = rng.int(5, 30) * LAKH;
  if (-rp > bear || Math.abs(-bp - bear) < LAKH) return null;
  const kind = now > first ? (-bp <= bear ? 'buy' : 'limit') : 'rent';
  if (kind !== rng.pick(['buy', 'limit', 'rent']) || wayG !== rng.pick(['buy', 'rent on'] as const) || !clean(now, first, after, turn, -bp) || turn < 500 || turn > 9500) return null;
  const lead = tidy(Math.abs(now - first));
  const s = (x: number) => String(tidy(x));
  return {
    prompt: {
      text: `${c.firm} wants to ${c.use}. For this it needs ${c.thing}. The plan runs for three years. Demand is good with a chance of ${s(t.p)}, otherwise poor. Year 1 will show it, and years 2 and 3 will be the same. A good year brings ${inr(t.good)}, a poor one ${inr(t.poor)}, before any rent.\n- **Buy now** for ${inr(t.buy)}. A later sale is not possible.\n- **Rent first.** The rent is ${inr(t.rent)} a year, paid at the end of each year. After year 1 the firm may buy for ${inr(t.price)}, paid at once, or rent on for two years, or give it back.\n\nAfter three years it is worth nothing. The rate is ${k}%. Factors: ${fs.map(d3).join(', ')} for years 1 to 3. The firm can bear an NPV of **minus ${inr(bear)}**, but not less. Among the starts that keep to this, it wants the one with the higher expected NPV.\n\n(a) Find the expected NPV of buying now, and its NPV if demand is poor.\n(b) If the firm rents first, what should it do after a good and after a poor year 1? Find the expected NPV.\n(c) At which chance of a good demand would both starts have the same expected NPV?\n(d) Advise the firm.`,
    },
    conventions: ['Each flow comes at the end of its year. Bring every sum straight to today with the factor of its year.', 'Give the chance in (c) in cases out of 10,000, rounded to a whole number.'],
    checkpoints: [
      amount('now', 'Expected NPV of buying now', now, 'Average flow × sum of the three factors − price.'),
      amount('bad', 'Loss of buying now if demand is poor (size of the negative NPV)', -bp, 'Three poor flows against the price.'),
      amount('after', 'Worth of the best way after a good year 1, in money of today', after, 'Years 2 and 3 only. Compare buying, renting on and giving back.'),
      amount('first', 'Expected NPV of renting first', first, 'Year 1 with its rent on both branches. The best way after a good year 1 counts with its chance.', (own) => tidy((t.p * t.good + (1 - t.p) * t.poor - t.rent) * f1 + t.p * (own.after ?? 0))),
      cases('turn', 'Chance of a good demand at which both starts are level', turn, 'Take both starts with a good and with a poor demand. What does each gain on the other?'),
      amount('lead', 'Lead of the start with the higher expected NPV', lead, 'Subtract.', (own) => Math.abs((own.now ?? 0) - (own.first ?? 0))),
    ],
    answer: [
      { text: `**(a) Buy now**\nAverage flow: ${s(t.p)} × ${num(t.good)} + ${s(1 - t.p)} × ${num(t.poor)} = ${num(tidy(t.p * t.good + (1 - t.p) * t.poor))}. Sum of the factors: ${d3(all)}.\nExpected NPV: ${num(tidy(t.p * t.good + (1 - t.p) * t.poor))} × ${d3(all)} − ${num(t.buy)} = **${inr(now)}**.\nWith a poor demand: ${num(t.poor)} × ${d3(all)} − ${num(t.buy)} = ${signed(bp)}, a loss of **${inr(-bp)}**.` },
      {
        text: '**(b) Rent first: the square after year 1**',
        tables: [{ caption: 'Worth of years 2 and 3, in money of today (₹)', head: ['Way', 'After a good year 1', 'After a poor year 1'], rows: LATER.map((w) => [w === 'buy' ? `Buy: flow × ${d3(two)} − ${num(t.price)} × ${d3(f1)}` : w === 'rent on' ? `Rent on: (flow − rent) × ${d3(two)}` : 'Give back', signed(worthOf(t, t.good, w, fs)), signed(worthOf(t, t.poor, w, fs))]) }],
      },
      { text: `After a good year 1 the firm should **${wayG === 'buy' ? 'buy' : 'rent on'}**, worth **${inr(after)}**. After a poor one it should **give it back**.\nYear 1: (${num(tidy(t.p * t.good + (1 - t.p) * t.poor))} − ${num(t.rent)}) × ${d3(f1)} = ${signed(tidy((t.p * t.good + (1 - t.p) * t.poor - t.rent) * f1))}.\nExpected NPV: ${signed(tidy((t.p * t.good + (1 - t.p) * t.poor - t.rent) * f1))} + ${s(t.p)} × ${num(after)} = **${inr(first)}**.` },
      { text: `**(c) Where both are level**\nGood demand: buying now ${signed(bg)}, renting first ${signed(rg)}. Buying now gains ${inr(tidy(bg - rg))}.\nPoor demand: ${signed(bp)} and ${signed(rp)}. Renting first saves ${inr(tidy(rp - bp))}.\n${num(tidy(rp - bp))} ÷ (${num(tidy(rp - bp))} + ${num(tidy(bg - rg))}) = **${num(turn)}** cases in 10,000, or ${share(turn)}. Above this chance buying now is ahead.` },
      {
        text: [
          '**(d) Advice**',
          kind === 'buy'
            ? `**Buy now.** The expected NPV is ${inr(lead)} higher, and the loss of ${inr(-bp)} with a poor demand can be borne.`
            : kind === 'limit'
              ? `**Rent first.** Buying now is ${inr(lead)} ahead on average. But with a poor demand it ends at ${signed(bp)}, more than the firm can bear. Renting first ends at ${signed(rp)} then.`
              : `**Rent first.** Its expected NPV is ${inr(lead)} higher. With a poor demand it ends at ${signed(rp)}, against ${signed(bp)} for buying now.`,
          kind === 'buy'
            ? 'The room to give it back is worth less here than the rent and the later price cost.'
            : `After year 1: ${wayG === 'buy' ? 'buy' : 'rent on'} if demand is good, give back if it is poor. The rent buys a year in which the firm learns.`,
          `The estimate of ${s(t.p)} lies ${Math.abs(turn / 10000 - t.p) < 0.08 ? 'close to the turning point, so better evidence on demand would be worth its cost' : 'well away from the turning point, so a small error in it does not change the order of the averages'}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Buying now: expected NPV ${inr(now)}`),
      step(0.5, `Buying now with a poor demand: a loss of ${inr(-bp)}`),
      step(1, `Three ways compared after a good year 1: ${wayG === 'buy' ? 'buy' : 'rent on'}, ${inr(after)}`),
      step(0.5, 'After a poor year 1: give back, worth nil'),
      step(1, `Renting first: expected NPV ${inr(first)}`),
      step(1, `Turning point at ${share(turn)}`),
      step(1, `${kind === 'buy' ? 'Buy now' : 'Rent first'}, by the limit on the loss and the higher expected NPV`),
      step(0.5, 'The later steps, or why the room to give back is worth less here'),
      step(0.5, 'A remark on how near the estimate lies to the turning point'),
    ],
    watch: [
      'The price after year 1 is paid at the end of year 1. It needs a factor.',
      'If the firm buys after year 1, it pays no more rent.',
      'Giving back is worth nil, and nil can be the best way.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [good = NaN, poor = NaN, buy = NaN, rent = NaN, price = NaN, bear = NaN] = (s.prompt.text.match(/₹ [\d,]+\d/g) ?? []).map((x) => Number(x.replace(/[^\d]/g, '')));
  const p = grab(s, /good with a chance of (0\.\d)/);
  const [f1 = NaN, f2 = NaN, f3 = NaN] = (/Factors: ([\d., ]+) for/.exec(s.prompt.text)?.[1] ?? '').split(', ').map(Number);
  const sum = f1 + f2 + f3;
  const sq = (x: number) => Math.max(x * (f2 + f3) - price * f1, (x - rent) * (f2 + f3), 0);
  const [b, r] = [[good, poor].map((x) => x * sum - buy), [good, poor].map((x) => (x - rent) * f1 + sq(x))] as [[number, number], [number, number]];
  const mix = ([g, l]: [number, number]) => p * g + (1 - p) * l;
  const [now, first] = [mix(b), mix(r)];
  const pick = now > first && -b[1] <= bear ? '**Buy now.**' : '**Rent first.**';
  return -r[1] <= bear && (s.answer[s.answer.length - 1]?.text ?? '').includes(pick) && agrees(s, { now: tidy(now), bad: tidy(-b[1]), after: tidy(sq(good)), first: tidy(first), turn: near((1e4 * (r[1] - b[1])) / (r[1] - b[1] + b[0] - r[0])), lead: tidy(Math.abs(now - first)) });
}

export const rentUnit = unitsFor('V09')(3, 'Buy now or rent first', 'Two starts over three years, the best step after year 1, the chance at which both are level, and a limit on the loss', { build: patient(build, 12000), verify });
