/** K16.d2: a price war answered by a new design. Overhead follows its causes: orders, hours of testing and rework. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rate, statement } from '../P08/C22.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { amount, patient } from './K16.kit';

const CASTS = [
  { firm: 'Dhwani Audio', one: 'speaker', many: 'speakers' },
  { firm: 'Tarang Radios', one: 'radio', many: 'radios' },
  { firm: 'Prakash Torches', one: 'rescue torch', many: 'rescue torches' },
  { firm: 'Samvad Phones', one: 'door phone', many: 'door phones' },
  { firm: 'Garuda Trackers', one: 'cattle tracker', many: 'cattle trackers' },
  { firm: 'Vayu Meters', one: 'wind meter', many: 'wind meters' },
] as const;

interface Plan { material: number; labour: number; orders: number; hours: number; rework: number }
interface Rates { order: number; hour: number; mend: number }
const lines = (p: Plan, r: Rates, units: number, general: number) => {
  const xs = [p.material, p.labour, (p.orders * r.order) / units, p.hours * r.hour, (p.rework * r.mend) / 100, general];
  return { xs, total: xs.reduce((a, b) => a + b, 0) };
};

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const units = rng.pick([10000, 20000, 25000]);
  const r: Rates = { order: rng.pick([1500, 2000, 2500]), hour: rng.pick([60, 80, 100]), mend: rng.pick([300, 400, 500]) };
  const old: Plan = { material: rng.step(520, 680, 20), labour: rng.pick([80, 90, 100, 120]), orders: rng.pick([600, 800, 1000]), hours: rng.pick([1.5, 2, 2.5]), rework: rng.pick([10, 12, 15]) };
  const fresh: Plan = { material: old.material - rng.pick([40, 60, 80, 100]), labour: old.labour - rng.pick([10, 15, 20]), orders: old.orders * rng.pick([0.4, 0.5, 0.6]), hours: old.hours - rng.pick([0.5, 0.75, 1]), rework: rng.pick([3, 4, 5]) };
  const general = rng.pick([80, 90, 100, 110]);
  const [a, b] = [lines(old, r, units, general), lines(fresh, r, units, general)];
  const share = rng.pick([10, 12, 15]);
  const price = Math.round(a.total / (1 - share / 100) / 20) * 20 + rng.pick([0, 20, 40]);
  const cut = rng.pick([10, 12, 15]);
  const low = (price * (100 - cut)) / 100;
  const want = (low * share) / 100;
  const target = low - want;
  const met = b.total <= target;
  const diff = Math.abs(b.total - target);
  const profit = (low - b.total) * units;
  const nowProfit = price - a.total;
  if (!clean(a.total, b.total, low, target, ...a.xs, ...b.xs) || diff < 6 || diff > 60 || nowProfit < 0.08 * price || low <= b.total + 10) return null;
  // Rework is one cause among several: which line saves most?
  const names = ['Material', 'Labour', 'Ordering', 'Testing', 'Rework', 'Other factory overhead'];
  const saves = a.xs.map((x, i) => x - (b.xs[i] ?? 0));
  const next = [2, 3, 4].map((i) => [names[i] as string, b.xs[i] ?? 0] as const).sort((x, y) => y[1] - x[1]);
  if (next[0]![1] === next[1]![1]) return null;
  return {
    prompt: {
      text: `${c.firm} makes and sells ${num(units)} ${c.many} a year at ${inr(price)}. A rival has brought out a similar one, and ${c.firm} must cut its price by ${cut}% to keep selling the same number. It wants a profit of ${share}% of the new price. Its engineers have drawn a simpler model with fewer parts and suppliers. The table compares the two.\n\nAn order costs ${inr(r.order)}, an hour of testing ${inr(r.hour)}, and mending a faulty ${c.one} ${inr(r.mend)}. Other factory overhead is ${inr(general * units)} a year and does not change.\n\n(a) Find the cost and the profit of one ${c.one} of the present model at the old price.\n(b) Find the target cost at the new price, and the cost of the new model. Does the new model meet the target?\n(c) What profit will the new model earn in a year? Advise the firm.`,
      tables: [{
        head: ['For one unit, unless stated', 'Present model', 'New model'],
        rows: [
          ['Material', inr(old.material), inr(fresh.material)],
          ['Labour', inr(old.labour), inr(fresh.labour)],
          ['Orders placed in a year', num(old.orders), num(fresh.orders)],
          ['Hours of testing', String(old.hours), String(fresh.hours)],
          ['Faulty units that are mended', `${old.rework}% of output`, `${fresh.rework}% of output`],
        ],
      }],
    },
    conventions: ['Every unit is tested, and each mended unit can be sold at the full price.', 'If a design needs fewer orders, less testing or less mending, the cost of these falls in proportion.', 'Work out costs per unit to two decimal places.'],
    checkpoints: [
      amount('now', 'Cost of one unit of the present model', a.total, 'Six lines. Take the yearly figures down to one unit.'),
      amount('target', 'Target cost at the new price', target, 'Cut the price first, then take off the profit wanted.'),
      amount('fresh', 'Cost of one unit of the new model', b.total, 'The same six lines with the new figures.'),
      amount('profit', 'Profit of the new model in a year', profit, 'New price less new cost, for all units.', (own) => (low - (own.fresh ?? 0)) * units),
      amount('diff', 'Difference between target cost and cost of the new model', diff, 'Compare the two figures of part (b).', (own) => Math.abs((own.target ?? 0) - (own.fresh ?? 0))),
    ],
    answer: [
      {
        text: `**(a) and (b) Cost of one unit**\nFor the present model: ordering ${num(old.orders)} × ${num(r.order)} ÷ ${num(units)}; testing ${old.hours} hours × ${num(r.hour)}; mending ${old.rework}% × ${num(r.mend)}; other overhead ${num(general * units)} ÷ ${num(units)}.`,
        tables: [statement('Cost of one unit (₹)', ['Present model', 'New model', 'Saved'], [
          ...names.map((n, i) => [n, a.xs[i] ?? 0, b.xs[i] ?? 0, saves[i] ?? 0] as const),
          ['**Cost of one unit**', a.total, b.total, a.total - b.total],
        ])],
      },
      { text: `(a) Profit of one unit now: ${num(price)} − ${num(a.total)} = **${rate(nowProfit)}**, which is ${toDecimals((nowProfit / price) * 100, 2)}% of the price.` },
      {
        text: [
          `(b) New price: ${num(price)} − ${cut}% = ${rate(low)}. Target cost: ${num(low)} − ${share}% = **${rate(target)}**.`,
          `The new model costs ${rate(b.total)}. This is **${rate(diff)} ${met ? 'below' : 'above'} the target**. The present model would miss the target by ${rate(a.total - target)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) Profit and advice**',
          `Profit in a year: ${num(units)} × (${num(low)} − ${num(b.total)}) = **${inr(profit)}**, or ${toDecimals(((low - b.total) / low) * 100, 2)}% of sales.`,
          met
            ? `**Bring out the new model.** It earns more than the ${share}% wanted at the new price. The old model at the new price would ${low > a.total ? `earn only ${rate(low - a.total)} a unit` : `lose ${rate(a.total - low)} a unit`}. Part of the saving comes from fewer orders and less testing, and it is real only if the people in these departments are given other work. The firm should also check with buyers that the simpler model still does what they want, and plan small further savings, since the rival may cut its price again.`
            : `**Bring out the new model, but do not stop there.** It still earns a profit at the new price, though less than the ${share}% wanted. The old model would ${low > a.total ? `earn only ${rate(low - a.total)} a unit` : `lose ${rate(a.total - low)} a unit`}. The open ${rate(diff)} should be looked for first in material, the largest line, and in ${next[0]![0].toLowerCase()}, which still costs ${rate(next[0]![1])}. Savings in orders and testing are real only if the people in these departments are given other work.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Ordering, testing and mending of the present model brought down to one unit'),
      step(1, `Cost ${rate(a.total)} and profit ${rate(nowProfit)} of the present model`),
      step(1, `New price ${rate(low)} and target cost ${rate(target)}`),
      step(1, `Cost of the new model ${rate(b.total)}, line by line`),
      step(0.5, `The new model is ${rate(diff)} ${met ? 'below' : 'above'} the target`),
      step(0.5, `Profit of ${inr(profit)} in a year`),
      step(1, 'Clear advice that compares the new model with the old one at the new price'),
      step(1, met ? 'What must happen for the savings to become real, and a check with buyers' : 'Where to look for the rest, and what must happen for the savings to become real'),
    ],
    watch: [
      'The profit wanted is a percentage of the **new** price.',
      `Only ${old.rework}% of the units are mended, so one unit carries ${old.rework}% of the cost of mending.`,
      'Other factory overhead stays the same in all. It cannot help to close the gap.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [units, price, cut, share, order, hour, mend, general] = [/sells ([\d,]+)/, /year at ₹ ([\d,]+)/, /price by (\d+)%/, /profit of (\d+)% of the new/, /order costs ₹ ([\d,]+)/, /testing ₹ ([\d,]+)/, /and mending .*? ₹ ([\d,]+)\./, /overhead is ₹ ([\d,]+)/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number, number];
  const v = (row: number, col: number) => Number((s.prompt.tables?.[0]?.rows[row]?.[col] ?? '').replace(/[^\d.]/g, ''));
  // Totals of a year first, then one unit.
  const year = (k: number) => units * (v(0, k) + v(1, k) + v(3, k) * hour) + v(2, k) * order + ((units * v(4, k)) / 100) * mend + general;
  const [now, fresh] = [year(1) / units, year(2) / units];
  const low = price * (1 - cut / 100);
  const target = low * (1 - share / 100);
  return (s.answer[3]?.text ?? '').includes('do not stop there') === fresh > target && agrees(s, { now, target, fresh, profit: low * units - year(2), diff: Math.abs(target - fresh) });
}

export const redesignUnit = unitsFor('K16')(2, 'A price war and a simpler model', 'Cost of two models with overhead traced to its causes, the target cost, and advice', { build: patient(build), verify });
