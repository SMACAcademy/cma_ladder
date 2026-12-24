/** K17.d1: a whole question. Two price plans for the life of a product: life profit, value today, money tied up, and advice. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { runningTotals } from '@/engine/strategic/lifeCycle';
import { NOVELTIES } from '@/generators/K/K17.shared';
import { wholeQuestion } from '../desk';
import type { Checkpoint, DeskSheet } from '../types';
import { grab, statement } from '../P08/C22.kit';
import { patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** A sum in ₹ '000, written out in rupees. */
const full = (x: number) => inr(x * 1000);
const FACTORS = { 10: [0.909, 0.826, 0.751, 0.683, 0.621], 12: [0.893, 0.797, 0.712, 0.636, 0.567], 15: [0.87, 0.756, 0.658, 0.572, 0.497] } as const;
const k = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({ id, label: `${label} (₹ ’000)`, unit: 'plain', value, tolerance: value > 400 ? 3 : 0, look, ...(fromOwn ? { fromOwn } : {}) });
const sg = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));

interface Plan { units: number[]; price: number[]; plant: number }
/** Net cash now, in years 1 to 4, and in year 5. All in ₹ '000, units in thousands. */
const flows = (p: Plan, dev: number, v: number, fixed: number, back: number) => [-dev - p.plant, ...p.units.map((u, i) => u * (at(p.price, i) - v) - fixed), -back * total(p.units)];

function build(rng: Rng): DeskSheet | null {
  const n = rng.pick(NOVELTIES);
  const base = rng.pick(n.price);
  const v = base * 0.5;
  const r = rng.pick([10, 12, 15] as const);
  const f = FACTORS[r];
  const m = rng.pick([1, 2]);
  const high: Plan = { units: [rng.int(4, 6), rng.int(6, 8), rng.int(8, 11), rng.int(4, 6)].map((u) => u * m), price: [1.2, 1.2, 1, 0.9].map((x) => x * base), plant: 0 };
  const low: Plan = { units: [rng.int(8, 11), rng.int(14, 18), rng.int(15, 20), rng.int(8, 12)].map((u) => u * m), price: [0.9, 0.9, 0.9, 0.8].map((x) => x * base), plant: Math.round((base * m * rng.pick([2, 3, 4, 5, 6])) / 1000) * 1000 };
  const dev = Math.round((base * m * rng.pick([5, 6, 7])) / 1000) * 1000;
  const fixed = Math.round((base * m * rng.pick([0.8, 1, 1.2])) / 1000) * 1000;
  const back = rng.pick([20, 25, 40]);
  if (low.plant === 0 || fixed === 0) return null;
  const [a, b] = [flows(high, dev, v, fixed, back), flows(low, dev, v, fixed, back)];
  const today = (x: number, i: number) => Math.sign(x) * Math.round(Math.abs(x) * at(f, i));
  const value = (fl: number[]) => at(fl, 0) + total(fl.slice(1).map(today));
  const [pa, pb] = [total(a), total(b)];
  const [va, vb] = [value(a), value(b)];
  const deep = (fl: number[]) => -Math.min(...runningTotals(fl));
  const [da, db] = [deep(a), deep(b)];
  const lowBest = vb > va;
  const limit = Math.round((da + (db - da) * rng.pick([0.4, 0.5, 1.2, 1.4])) / 1000) * 1000;
  const lowFits = db <= limit;
  if (!clean(v, ...high.price, ...low.price, pa, pb, va, vb, da, db) || Math.min(pa, pb, va, vb) <= 0 || Math.abs(va - vb) < 0.06 * Math.max(va, vb) || Math.abs(db - limit) < 1000 || limit < da + 1000 || Math.abs(pa - pb) < 100) return null;
  // Only cases in which the low price is worth more, or in which its money is there but it is worth less, make a clear question.
  const pick = lowBest && lowFits ? 'low' : 'high';
  const [best, other] = pick === 'low' ? [vb, va] : [va, vb];
  const cashRows = (p: Plan, fl: number[]) => [
    ['Now', p.plant === 0 ? `−${num(dev)}` : `−${num(dev)} − ${num(p.plant)}`, sg(at(fl, 0)), '1.000', sg(at(fl, 0))],
    ...p.units.map((u, i) => [`Year ${i + 1}`, `${num(u)} × ${num(at(p.price, i) - v)} − ${num(fixed)}`, sg(at(fl, i + 1)), toDecimals(at(f, i), 3), sg(today(at(fl, i + 1), i))]),
    ['Year 5', `${num(total(p.units))} × ${back}`, sg(at(fl, 5)), toDecimals(f[4], 3), sg(today(at(fl, 5), 4))],
  ];
  const head = ['Time', 'Working', 'Cash', `Factor at ${r}%`, 'Value today'];
  const tot = (fl: number[], val: number) => ['**Total**', '', `**${num(total(fl))}**`, '', `**${num(val)}**`];
  const run = (fl: number[]) => runningTotals(fl).map(sg).join('; ');
  return {
    prompt: {
      text: `${n.firm} has drawn up two price plans for ${n.thing}. With a **high start**, the price begins high and comes down when rivals appear. With a **low start**, it is low from the first day, sales are larger, and more plant costing ${full(low.plant)} is needed now. The table shows both plans.\n\nDevelopment costs ${full(dev)} now in either case. The variable cost of one ${n.one} is ₹ ${num(v)}. Fixed cost that the product causes is ${full(fixed)} in each of the four years. In year 5, the firm takes back all units sold, at ₹ ${back} each. Money costs ${r}% a year. The firm can have at most ${full(limit)} tied up in this product at any time.\n\n(a) Find the profit over the whole life for each plan.\n(b) Find the value today of each plan.\n(c) How much money is tied up at the deepest point of each plan? Take the running total of the cash without discounting.\n(d) Which plan do you advise? Give two reasons from the figures and two points that the figures leave out.`,
      tables: [
        {
          caption: 'Units in thousands, prices in rupees',
          head: ['Year', 'High start: units', 'High start: price', 'Low start: units', 'Low start: price', `Factor at ${r}%`],
          rows: [0, 1, 2, 3, 4].map((i) => [`Year ${i + 1}`, ...(i === 4 ? ['—', '—', '—', '—'] : [num(at(high.units, i)), num(at(high.price, i)), num(at(low.units, i)), num(at(low.price, i))]), toDecimals(at(f, i), 3)]),
        },
      ],
    },
    conventions: ['Units in thousands × rupees give thousands of rupees. So work in ₹ ’000 throughout: ₹ 50,00,000 is written as 5,000.', 'Round the value today of each year to whole thousands.', 'Cash of a year comes at its end. Profit and cash of a year are equal. Ignore tax.'],
    checkpoints: [
      k('pa', 'Life profit, high start', pa, 'Four years of contribution less fixed cost, less development, less taking back.'),
      k('pb', 'Life profit, low start', pb, 'As before, with the extra plant paid now.'),
      k('more', 'Difference between the two life profits', Math.abs(pa - pb), 'Subtract the smaller profit from the larger one.', (own) => Math.abs((own.pa ?? 0) - (own.pb ?? 0))),
      k('va', 'Value today, high start', va, 'Multiply the cash of each year by its factor. What is paid now has the factor 1.'),
      k('vb', 'Value today, low start', vb, 'Do not forget the taking back in year 5.'),
      k('gap', 'Difference between the two values', Math.abs(va - vb), 'Subtract the smaller value from the larger one.', (own) => Math.abs((own.va ?? 0) - (own.vb ?? 0))),
    ],
    answer: [
      { text: '**(a) and (b) High start**', tables: [{ caption: 'High start (₹ ’000)', head, rows: [...cashRows(high, a), tot(a, va)] }] },
      { text: '**(a) and (b) Low start**', tables: [{ caption: 'Low start (₹ ’000)', head, rows: [...cashRows(low, b), tot(b, vb)] }] },
      { text: `Life profit: **${num(pa)}** with the high start and **${num(pb)}** with the low start, a difference of ${num(Math.abs(pa - pb))}.\nValue today: **${num(va)}** and **${num(vb)}**. The ${lowBest ? 'low' : 'high'} start is worth ${num(Math.abs(va - vb))} more.` },
      {
        text: `**(c) Money tied up**\nRunning total, high start: ${run(a)}.\nRunning total, low start: ${run(b)}.`,
        tables: [statement('Deepest point (₹ ’000)', ['High start', 'Low start'], [['Money tied up', da, db], ['Limit of the firm', limit, limit], ['**Room left**', limit - da, limit - db]])],
      },
      {
        text: [
          '**(d) Advice**',
          pick === 'low'
            ? `**Choose the low start.** It is worth ${full(best - other)} more today, and the ${full(db)} that it ties up is within the limit of the firm.`
            : lowBest
              ? `**Choose the high start.** The low start would be worth ${full(vb - va)} more, but it ties up ${full(db)}, and the firm can raise only ${full(limit)}. The high start is worth ${full(va)} and can be paid for. If a partner or a loan could bring the missing ${full(db - limit)} at about ${r}%, the choice should be looked at again.`
              : `**Choose the high start.** It is worth ${full(best - other)} more today and ties up ${full(db - da)} less at the deepest point.`,
          'Points that the figures leave out:',
          '- **Rivals.** A high price invites them sooner. If the product is easy to copy, the later years of the high start may turn out worse than planned.',
          '- **Certainty.** The low start stands or falls with its large volume, since the plant is paid for in advance. The firm should ask what happens if sales are 10% lower.',
          '- **Buyers.** Many satisfied buyers may take the next product too, while a quick price cut annoys those who paid the high price.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Contribution less fixed cost for each of the four years, high start'),
      step(1, 'The same for the low start, with the plant paid now'),
      step(0.5, 'Taking back all units in year 5 counted in both plans'),
      step(1, `Life profits of ${num(pa)} and ${num(pb)}`),
      step(1, `Values today of ${num(va)} and ${num(vb)}, with the factors given`),
      step(1, `Deepest points of ${num(da)} and ${num(db)}, compared with the limit of ${num(limit)}`),
      step(0.5, `Clear advice for the ${pick} start`),
      step(0.5, 'Two reasons from the figures: value today and money tied up'),
      step(0.5, 'Two points that the figures leave out, such as rivals or the risk in the volume'),
    ],
    watch: [
      'The best plan is the one with the highest value today **that the firm can pay for**.',
      'Money for taking back units goes out when no more units are sold.',
      'Do not judge by the price or by the profit of one unit. Units differ.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [plant, dev, v, fixed, back, r, limit] = [/costing ₹ ([\d,]+) is needed/, /Development costs ₹ ([\d,]+)/, /variable cost of one .*? is ₹ ([\d,]+)\./, /causes is ₹ ([\d,]+)/, /sold, at ₹ ([\d,]+)/, /costs (\d+)% a year/, /at most ₹ ([\d,]+)/].map((x, i) => grab(s, x) / ([0, 1, 3, 6].includes(i) ? 1000 : 1)) as [number, number, number, number, number, number, number];
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const c = (i: number, j: number) => Number((rows[i]?.[j] ?? '').replace(/,/g, ''));
  const run = (uc: number, pc: number, extra: number) => {
    let [profit, value, low, units] = [-dev - extra, -dev - extra, -dev - extra, 0];
    for (let i = 0; i < 4; i += 1) {
      const cash = c(i, uc) * c(i, pc) - c(i, uc) * v - fixed;
      profit += cash;
      value += Math.round(cash * c(i, 5));
      units += c(i, uc);
      low = Math.min(low, profit);
    }
    return { profit: profit - units * back, value: value - Math.round(units * back * c(4, 5)), deep: -low };
  };
  const [a, b] = [run(1, 2, 0), run(3, 4, plant)];
  const lowPick = b.value > a.value && b.deep <= limit;
  const factorsOk = rows.every((_, i) => Math.abs(c(i, 5) - (1 + r / 100) ** -(i + 1)) < 0.0006);
  return factorsOk && (s.answer[4]?.text ?? '').includes(lowPick ? 'Choose the low start' : 'Choose the high start') && agrees(s, { pa: a.profit, pb: b.profit, va: a.value, vb: b.value, gap: Math.abs(a.value - b.value), more: Math.abs(a.profit - b.profit) }) && a.deep <= limit;
}

export const plansUnit = wholeQuestion(unitsFor('K17')(1, 'High start or low start', 'Life profit, value today and money tied up for two price plans, with advice', { build: patient(build, 80), verify }));
