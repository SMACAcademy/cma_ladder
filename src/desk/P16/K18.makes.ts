/** K18.d1: a whole question. Two makes with unequal lives, the hours at which the choice turns, and the old machine's next year. */
import type { Rng } from '@/generators/rng';
import { costOfKeeping, costToday } from '@/engine/strategic/assetLife';
import { f3, factorsAt, sumAt } from '@/generators/K/K18.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Kesar Cold Stores', one: 'cooling plant', work: 'storing apples for growers', soft: 'a breakdown in the hot months, when growers cannot take their apples elsewhere' },
  { firm: 'Tarang Printers', one: 'printing press', work: 'printing school books', soft: 'late books at the start of the school year' },
  { firm: 'Parvat Quarry', one: 'stone crusher', work: 'crushing stone for roads', soft: 'dust and noise for the village next to the quarry' },
  { firm: 'Amrapali Mills', one: 'flour mill', work: 'milling wheat for bakers', soft: 'how clean the flour stays' },
  { firm: 'Sagarika Boats', one: 'welding robot', work: 'welding hulls', soft: 'how long the welders need to learn the new robot' },
  { firm: 'Vanraj Timber', one: 'drying kiln', work: 'drying teak', soft: 'the danger of fire' },
] as const;
const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const r = rng.pick([10, 12, 15]);
  const [n1, n2, y] = rng.pick([[4, 7, 4], [5, 8, 5], [4, 6, 3], [5, 7, 4]] as const);
  const p1 = rng.step(8, 20, 1) * 1_00_000;
  const p2 = Math.round((p1 * rng.pick([1.7, 1.8, 2, 2.2])) / 1_00_000) * 1_00_000;
  const k = (x: number) => Math.round((p1 * x) / 5000) * 5000;
  const [c1, c2] = [k(rng.pick([0.06, 0.08, 0.1])), k(rng.pick([0.05, 0.07]))];
  const big = k(rng.pick([0.15, 0.2, 0.25]));
  const [e1, e2] = [k(0.1), k(rng.pick([0.15, 0.2]))];
  const H = rng.pick([1500, 1800, 2000, 2400, 3000]);
  const f = factorsAt(r, n2);
  const [s1, s2] = [sumAt(r, n1), sumAt(r, n2)];
  const [f1, fy, f2] = [at(f, n1 - 1), at(f, y - 1), at(f, n2 - 1)];
  const own1 = (p1 - e1 * f1) / s1 + c1;
  const own2 = (p2 + big * fy - e2 * f2) / s2 + c2;
  const save = Math.round((own2 - own1) / (H * rng.pick([0.6, 0.7, 0.8, 1.15, 1.3])) / 5) * 5;
  if (save < 10) return null;
  const h2 = Math.round((save * rng.pick([1.5, 2, 2.5])) / 5) * 5;
  const h1 = h2 + save;
  const [run1, run2] = [c1 + H * h1, c2 + H * h2];
  const life1 = near(p1 + run1 * s1 - e1 * f1);
  const life2 = near(p2 + run2 * s2 + big * fy - e2 * f2);
  const [y1, y2] = [near(life1 / s1), near(life2 / s2)];
  const turn = near(H + (y2 - y1) / save);
  const best = y1 < y2 ? 'E' : 'F';
  const low = Math.min(y1, y2);
  const now = k(rng.pick([0.2, 0.25, 0.3]));
  const later = k(rng.pick([0.08, 0.1, 0.12]));
  const target = low * rng.pick([0.88, 0.92, 1.08, 1.14]);
  const upkeep = Math.round((target - (now * (100 + r)) / 100 + later) / 5000) * 5000;
  const old = costOfKeeping(now, later, upkeep, r);
  const book = now + rng.pick([2, 3, 4]) * 1_00_000;
  if (!clean(now, later, old, book, upkeep, turn) || upkeep <= H * h2 * 0.8 || Math.abs(y1 - y2) < 0.03 * low || Math.abs(old - low) < 0.04 * low || Math.abs(turn - H) < 0.1 * H || later >= now) return null;
  const keep = old < low;
  const [price1, price2] = [p1, p2].map(num) as [string, string];
  return {
    prompt: {
      text: `${c.firm} lives from ${c.work} and will do so for many years. It needs a ${c.one} for about ${num(H)} hours a year. Two makes are on offer, and either can be bought again at the end of its life. The first table gives the figures. Money costs ${r}% a year.\n\nThe firm still has an old ${c.one}. It stands in the books at ${inr(book)} and could be sold for ${inr(now)} today, or for ${inr(later)} in a year. Used for the coming year at ${num(H)} hours, it would cost ${inr(upkeep)} for running and repairs, paid at the end of the year. After that its cost would rise further.\n\nThe owner says: “Make F costs far more and needs an overhaul. And first of all, I want to earn back the ${inr(book)}.”\n\n(a) Find the life cost of each make in money of today, at ${num(H)} hours a year.\n(b) Find the equal yearly cost of each make.\n(c) At how many hours a year do both makes cost the same?\n(d) What does it cost to keep the old ${c.one} for the coming year, measured at the end of the year?\n(e) Advise the owner: buy now or wait, and which make? Answer both remarks, and say how safe your advice is.`,
      tables: [
        { caption: 'The two makes', head: ['Figure', 'Make E', 'Make F'], rows: [['Price (₹)', price1, price2], ['Life', `${n1} years`, `${n2} years`], ['Running cost for each hour (₹)', num(h1), num(h2)], ['Upkeep a year (₹)', num(c1), num(c2)], [`Overhaul at the end of year ${y} (₹)`, '—', num(big)], ['Sale at the end of its life (₹)', num(e1), num(e2)]] },
        { caption: `Factors at ${r}%`, head: ['End of year', 'Factor', 'Sum up to this year'], rows: f.map((x, i) => [String(i + 1), f3(x), f3(sumAt(r, i + 1))]) },
      ],
    },
    conventions: ['Yearly costs are paid at the end of each year. Ignore tax and inflation.', 'Both makes will cost the same in a year as today.', 'Round to whole rupees and whole hours.'],
    checkpoints: [
      amount('l1', 'Life cost of make E, money of today', life1, 'Price, plus yearly cost with the sum of the factors, less the sale with the factor of its year.', undefined, 0.0001),
      amount('l2', 'Life cost of make F, money of today', life2, 'As for make E. The overhaul is a single payment and takes the factor of its year.', undefined, 0.0001),
      amount('y1', 'Yearly cost of make E', y1, 'Divide by the sum of the factors for its own life.', (own) => (own.l1 ?? 0) / s1, 0.0002),
      amount('y2', 'Yearly cost of make F', y2, 'Divide by the sum of the factors for its own life.', (own) => (own.l2 ?? 0) / s2, 0.0002),
      { id: 'turn', label: 'Hours a year at which both cost the same', unit: 'plain', value: turn, tolerance: 2, look: 'Take the running cost by the hour out of both yearly costs. Then see how many hours make up the difference.', fromOwn: (own) => H + ((own.y2 ?? 0) - (own.y1 ?? 0)) / save },
      amount('old', `Cost of keeping the old ${c.one} for a year`, old, 'The sale price of today with a year of interest, plus running cost, less the sale price in a year.'),
    ],
    answer: [
      {
        text: `**(a) Life cost**\nRunning cost and upkeep a year: make E ${num(H)} × ${num(h1)} + ${num(c1)} = ${inr(run1)}; make F ${num(H)} × ${num(h2)} + ${num(c2)} = ${inr(run2)}.`,
        tables: [{
          caption: 'Life cost in money of today (₹)',
          head: ['Line', 'Make E: working', 'Make E', 'Make F: working', 'Make F'],
          rows: [
            ['Price', '', price1, '', price2],
            ['Running cost and upkeep', `${num(run1)} × ${f3(s1)}`, num(near(run1 * s1)), `${num(run2)} × ${f3(s2)}`, num(near(run2 * s2))],
            ['Overhaul', '—', '—', `${num(big)} × ${f3(fy)}`, num(near(big * fy))],
            ['Less: Sale', `${num(e1)} × ${f3(f1)}`, num(near(e1 * f1)), `${num(e2)} × ${f3(f2)}`, num(near(e2 * f2))],
            ['**Life cost**', '', `**${num(life1)}**`, '', `**${num(life2)}**`],
          ],
        }],
      },
      { text: `**(b) Equal yearly cost**\nMake E: ${num(life1)} ÷ ${f3(s1)} = **${inr(y1)}**.\nMake F: ${num(life2)} ÷ ${f3(s2)} = **${inr(y2)}**.\nMake ${best} is cheaper by ${inr(Math.abs(y1 - y2))} a year. The life costs themselves cannot be compared, as they cover ${n1} and ${n2} years.` },
      { text: `**(c) Hours at which both cost the same**\nYearly cost without the hours: make E ${num(y1)} − ${num(H)} × ${num(h1)} = ${inr(y1 - H * h1)}; make F ${num(y2)} − ${num(H)} × ${num(h2)} = ${inr(y2 - H * h2)}.\nThe difference of ${inr(y2 - H * h2 - (y1 - H * h1))} is made up at ₹ ${num(save)} for each hour, so at about **${num(turn)} hours** a year. Below this make E is cheaper, above it make F.` },
      { text: `**(d) The old ${c.one} for one more year**\n${num(now)} × ${(100 + r) / 100} + ${num(upkeep)} − ${num(later)} = **${inr(old)}**.` },
      {
        text: [
          '**(e) Advice**',
          keep
            ? `**Keep the old ${c.one} for the coming year, then buy make ${best}.** The year costs ${inr(old)}, which is ${inr(low - old)} less than a year with make ${best}. As its cost rises, the question must be asked again before the next year.`
            : `**Sell the old ${c.one} now and buy make ${best}.** Another year with the old one costs ${inr(old)}, which is ${inr(old - low)} more than a year with make ${best}.`,
          `**On the first remark:** price and overhaul of make F are in the sum. ${best === 'F' ? `They are spread over ${n2} years, and each hour costs ₹ ${num(save)} less.` : `At ${num(H)} hours, its cheaper hours do not make up for them. So the owner is right about make F, but the reason is the number of hours.`}`,
          `**On the second remark:** the ${inr(book)} is what is left in the books of an old payment. No choice brings it back. What counts is the ${inr(now)} that a buyer pays today.`,
          `**How safe is this?** The choice between the makes turns at ${num(turn)} hours, ${num(Math.abs(turn - H))} ${turn < H ? 'below' : 'above'} the plan. The owner should check the orders for the next years. ${best === 'F' ? 'If they may fall that far, make E is the safer choice.' : 'If work may grow that far, make F should be looked at again.'} Outside the figures stands ${c.soft}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, 'Running cost and upkeep of a year for each make'),
      step(1, `Life costs of ${inr(life1)} and ${inr(life2)}, with overhaul and sale at the right factors`),
      step(1, `Yearly costs of ${inr(y1)} and ${inr(y2)}, each with the sum of its own life`),
      step(1, `Both cost the same at about ${num(turn)} hours`),
      step(1, `Next year with the old ${c.one}: ${inr(old)}, with interest on its sale price`),
      step(1, `Clear advice: ${keep ? 'wait a year' : 'buy now'}, and make ${best}`),
      step(0.5, 'Book value rejected, with the reason'),
      step(0.5, 'Remark on price and overhaul answered'),
      step(0.5, 'Safety of the advice: distance between planned hours and turning point, or a point outside the figures'),
    ],
    watch: [
      `Never compare life costs that cover ${n1} and ${n2} years.`,
      'The cost of the old machine and that of a new one must belong to the same date. Here both belong to the end of a year.',
      'Depreciation and the book value have no place in this question.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (i: number, j: number) => Number((s.prompt.tables?.[0]?.rows[i]?.[j] ?? '').replace(/,| years/g, ''));
  const factors = (s.prompt.tables?.[1]?.rows ?? []).map((x) => Number(x[1]));
  const [H, r, now, later, upkeep] = [/for about ([\d,]+) hours/, /Money costs (\d+)%/, /sold for ₹ ([\d,]+) today/, /or for ₹ ([\d,]+) in a year/, /would cost ₹ ([\d,]+) for running/].map((x) => grab(s, x)) as [number, number, number, number, number];
  const y = Number(/year (\d)/.exec(s.prompt.tables?.[0]?.rows[4]?.[0] ?? '')?.[1]);
  const life = (j: number, hours: number) => costToday({ price: cell(0, j), running: Array.from({ length: cell(1, j) }, () => cell(3, j) + hours * cell(2, j)), single: j === 2 ? { [y]: cell(4, 2) } : {}, end: cell(5, j) }, factors);
  const sum = (j: number) => factors.slice(0, cell(1, j)).reduce((a, b) => a + b, 0);
  const yearly = (j: number, hours: number) => life(j, hours) / sum(j);
  const turn = near(H + (near(near(life(2, H)) / sum(2)) - near(near(life(1, H)) / sum(1))) / (cell(2, 1) - cell(2, 2)));
  const old = now + (now * r) / 100 + upkeep - later;
  const [a, b] = [near(near(life(1, H)) / sum(1)), near(near(life(2, H)) / sum(2))];
  const t = s.answer[4]?.text ?? '';
  return Math.abs(yearly(1, turn) - yearly(2, turn)) <= (cell(2, 1) - cell(2, 2)) * 1.1
    && t.includes(old < Math.min(a, b) ? '**Keep the old' : '**Sell the old') && t.includes(`buy make ${a < b ? 'E' : 'F'}.`)
    && agrees(s, { l1: near(life(1, H)), l2: near(life(2, H)), y1: a, y2: b, turn, old: near(old) });
}

export const makesUnit = wholeQuestion(unitsFor('K18')(1, 'Two makes and an old machine', 'Life cost, yearly cost, the hours at which the choice turns, the old machine for one more year, and advice', { build: patient(build, 300), verify }));
