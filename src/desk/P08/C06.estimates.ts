/** C06.d2 and C06.d3: a tender from last year's rates, and an estimate for a year of higher output and prices. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C06');
const rupees = (s: string, re: RegExp) => Number(re.exec(s)?.[1]?.replace(/,/g, ''));

// ---------------------------------------------------------------- d2: tender

const P = { m: 'Direct material', w: 'Direct wages', f: 'Factory overheads', a: 'Administration overheads', s: 'Selling and distribution overheads', sales: 'Sales' } as const;
const N = { m: 'Direct material', w: 'Direct wages', tool: 'Special tool, of no use afterwards' } as const;

function buildTender(rng: Rng): DeskSheet | null {
  const [fr, ar, sr, pr] = [rng.pick([50, 60, 75, 80, 120]), rng.pick([5, 10, 15, 20]), rng.pick([5, 10]), rng.pick([10, 20, 25])];
  const rise = rng.pick([10, 20]);
  const w = rng.step(1_00_000, 2_00_000, 10_000);
  const f = (w * fr) / 100;
  // Material that brings the sales of last year to a whole hundred.
  const ms = Array.from({ length: 200 }, (_, i) => 2_00_000 + 1000 * i).filter((x) => Number.isInteger(((x + w + f) * (100 + ar) * (100 + sr)) / 100 / (100 - pr) / 100));
  if (ms.length === 0) return null;
  const m = rng.pick(ms);
  const works = m + w + f;
  const a = (works * ar) / 100;
  const production = works + a;
  const sd = (production * sr) / 100;
  const sales = ((production + sd) * 100) / (100 - pr);
  const [ow, tool] = [rng.step(16_000, 50_000, 1000), rng.step(2000, 8000, 500)];
  const rate = (fr * (100 + rise)) / 100;
  const of = (ow * rate) / 100;
  // Material that brings the tender to whole rupees at every stage.
  const oms = Array.from({ length: 120 }, (_, i) => 30_000 + 500 * i).filter((x) => clean(((x + ow + tool + of) * ar) / 100, ((x + ow + tool + of) * (100 + ar) * sr) / 10_000, ((x + ow + tool + of) * (100 + ar) * (100 + sr)) / 100 / (100 - pr)));
  if (oms.length === 0) return null;
  const om = rng.pick(oms);
  const oworks = om + ow + tool + of;
  const oa = (oworks * ar) / 100;
  const oprod = oworks + oa;
  const osd = (oprod * sr) / 100;
  const cost = oprod + osd;
  const price = (cost * 100) / (100 - pr);
  const offer = Math.floor((cost + (price - cost) * 0.6) / 500) * 500;
  if (!clean(f, works, a, sd, sales, rate, of, oworks, oa, osd, cost, price) || offer <= cost + 500) return null;
  const firm = pickFirm(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'rate', label: 'Factory overheads for the order, as a percentage of direct wages', unit: 'percent', value: rate, tolerance: 0, look: 'First the rate of last year, then the expected rise.' },
    { id: 'works', label: 'Works cost of the order', unit: 'rupees', value: oworks, tolerance: 0, look: 'The special tool belongs to this order alone.', fromOwn: (o) => om + ow + tool + (ow * (o.rate ?? 0)) / 100 },
    { id: 'production', label: 'Cost of production of the order', unit: 'rupees', value: oprod, tolerance: 0, look: 'Administration overheads as a percentage of works cost.', fromOwn: (o) => ((o.works ?? 0) * (100 + ar)) / 100 },
    { id: 'cost', label: 'Cost of sales of the order', unit: 'rupees', value: cost, tolerance: 0, look: 'Selling and distribution overheads as a percentage of cost of production.', fromOwn: (o) => ((o.production ?? 0) * (100 + sr)) / 100 },
    { id: 'price', label: 'Tender price', unit: 'rupees', value: price, tolerance: 0, look: 'Keep last year’s profit as a percentage of sales.', fromOwn: (o) => ((o.cost ?? 0) * 100) / (100 - pr) },
    { id: 'left', label: 'Profit at the price offered', unit: 'rupees', value: offer - cost, tolerance: 0, look: 'Set the offer against the full cost.', fromOwn: (o) => offer - (o.cost ?? 0) },
  ];

  return {
    prompt: {
      text: `${firm} is preparing a tender for a special order from the figures of last year. Factory overheads are charged on direct wages, administration overheads on works cost, and selling and distribution overheads on cost of production.\n\nThe rate of factory overheads is expected to be ${rise}% higher than last year. The other rates will not change. The firm wants the same percentage of profit on sales as last year.\n\n(a) Find the rates to be used, and the tender price of the order. (6 marks)\n(b) The customer offers ${inr(offer)}. How much profit would be left at this price? (1 mark)`,
      tables: [
        { caption: 'Results of last year', head: ['Item', '₹'], rows: [[P.m, num(m)], [P.w, num(w)], [P.f, num(f)], [P.a, num(a)], [P.s, num(sd)], [P.sales, num(sales)]] },
        { caption: 'Estimates for the order', head: ['Item', '₹'], rows: [[N.m, num(om)], [N.w, num(ow)], [N.tool, num(tool)]] },
      ],
    },
    conventions: ['There were no stocks at the start or at the end of last year.', 'Administration overheads relate to production.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Rates**',
        tables: [
          {
            head: ['Rate', 'Working', 'Result'],
            rows: [
              ['Factory overheads, last year', `${num(f)} ÷ ${num(w)}`, `${fr}% of direct wages`],
              ['Factory overheads, for the order', `${fr}% × ${100 + rise} ÷ 100`, `${rate}% of direct wages`],
              ['Administration overheads', `${num(a)} ÷ ${num(works)}`, `${ar}% of works cost`],
              ['Selling and distribution overheads', `${num(sd)} ÷ ${num(production)}`, `${sr}% of cost of production`],
              ['Profit', `${num(sales - production - sd)} ÷ ${num(sales)}`, `${pr}% of sales`],
            ],
          },
        ],
      },
      { text: `Works cost of last year: ${num(m)} + ${num(w)} + ${num(f)} = ${inr(works)}. Cost of production: ${inr(production)}. Cost of sales: ${inr(production + sd)}.` },
      {
        text: '**Estimate of the order**',
        tables: [
          {
            head: ['Particulars', '₹'],
            rows: [
              ['Direct material', num(om)],
              ['Direct wages', num(ow)],
              ['Special tool, a direct expense', num(tool)],
              ['**Prime cost**', `**${num(om + ow + tool)}**`],
              [`Factory overheads, ${rate}% of direct wages`, num(of)],
              ['**Works cost**', `**${num(oworks)}**`],
              [`Administration overheads, ${ar}% of works cost`, num(oa)],
              ['**Cost of production**', `**${num(oprod)}**`],
              [`Selling and distribution overheads, ${sr}% of cost of production`, num(osd)],
              ['**Cost of sales**', `**${num(cost)}**`],
              [`Profit, ${pr}% of the price or ${pr}/${100 - pr} of the cost`, num(price - cost)],
              ['**Tender price**', `**${num(price)}**`],
            ],
          },
        ],
      },
      { text: `**(b) The customer’s offer**\n${num(offer)} − ${num(cost)} = **${inr(offer - cost)}**. The offer covers the full cost, but the profit is ${inr(price - offer)} less than wanted.` },
    ],
    guide: [
      step(1, `Rate of factory overheads: ${fr}% last year, ${rate}% for the order`),
      step(1, `Administration ${ar}% of works cost, and selling ${sr}% of cost of production`),
      step(0.5, `Profit of ${pr}% of sales`),
      step(1, 'Special tool charged to the order as a direct expense'),
      step(1, `Works cost of ${inr(oworks)}`),
      step(1, `Cost of sales of ${inr(cost)}`),
      step(0.5, `Tender price of ${inr(price)}`),
      step(1, `Part (b): profit of ${inr(offer - cost)} at the price offered`),
    ],
    watch: [
      'Show the rates with their bases. The base matters as much as the percentage.',
      `A rate that rises by ${rise}% is multiplied by ${(100 + rise) / 100}. Do not add ${rise} points to it.`,
      'Profit on sales is found by dividing. Adding the same percentage to the cost gives too low a price.',
    ],
  };
}

function verifyTender(s: DeskSheet): boolean {
  const [last, order] = (s.prompt.tables ?? []).map((t) => t.rows.map((r) => Number((r[1] ?? '').replace(/,/g, ''))));
  const [m = NaN, w = NaN, f = NaN, a = NaN, sd = NaN, sales = NaN] = last ?? [];
  const [om = NaN, ow = NaN, tool = NaN] = order ?? [];
  const more = 1 + Number(/(\d+)% higher/.exec(s.prompt.text)?.[1]) / 100;
  const offer = rupees(s.prompt.text, /offers ₹ ([\d,]+)/);
  // Each stage as a multiple of the stage before, as last year.
  const works = om + ow + tool + (f * more * ow) / w;
  const production = (works * (m + w + f + a)) / (m + w + f);
  const cost = (production * (m + w + f + a + sd)) / (m + w + f + a);
  const price = (cost * sales) / (m + w + f + a + sd);
  const expected = { rate: (f / w) * 100 * more, works, production, cost, price, left: offer - cost };
  return agrees(s, Object.fromEntries(Object.entries(expected).map(([k, x]) => [k, Math.abs(x - Math.round(x)) < 1e-6 ? Math.round(x) : x])));
}

export const tenderUnit = unitOf(2, 'Tender from the rates of last year', 'Rates, an estimate of the order and a decision on an offer', { build: buildTender, verify: verifyTender });

// ---------------------------------------------------------------- d3: next year's price

const L = { units: 'Units made and sold', m: 'Direct material', w: 'Direct wages', vo: 'Variable overheads', fo: 'Fixed overheads', sales: 'Sales' } as const;

function buildNext(rng: Rng): DeskSheet | null {
  const units = rng.step(4000, 10_000, 500);
  const grow = rng.pick([20, 25, 40, 50]);
  const [mp, wp, vp] = [rng.pick([5, 10, 20]), rng.pick([10, 12, 20]), rng.pick([5, 10])];
  const eff = rng.pick([20, 25, 50]);
  const [m1, w1, v1] = [rng.step(40, 90, 2), rng.step(30, 66, 6), rng.step(10, 30, 2)];
  const extra = rng.step(10_000, 60_000, 5000);
  const pr = rng.pick([10, 20, 25]);
  const [m, w, vo] = [m1 * units, w1 * units, v1 * units];
  const more = (units * (100 + grow)) / 100;
  const nm = (m1 * more * (100 + mp)) / 100;
  const nw = (((w1 * more * 100) / (100 + eff)) * (100 + wp)) / 100;
  const nv = (v1 * more * (100 + vp)) / 100;
  // Fixed overheads that bring the price to whole rupees.
  const fos = Array.from({ length: 300 }, (_, i) => ((i + 60) * more * (100 - pr)) / 100 - nm - nw - nv - extra).filter((x) => x >= 90_000 && x <= 4_00_000 && Number.isInteger(x / 100));
  if (fos.length === 0) return null;
  const fo = rng.pick(fos);
  // This year's sales are given but not needed.
  const sales0 = Math.round((m + w + vo + fo) / 850) * 1000;
  const nf = fo + extra;
  const cost = nm + nw + nv + nf;
  const total = (cost * 100) / (100 - pr);
  const price = total / more;
  if (!clean(more, nm, nw, nv, cost, total) || !Number.isInteger(price)) return null;
  const firm = pickFirm(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'm', label: 'Direct material of next year', unit: 'rupees', value: nm, tolerance: 0, look: 'Change the quantity first, then the price.' },
    { id: 'w', label: 'Direct wages of next year', unit: 'rupees', value: nw, tolerance: 0, look: 'More output per hour means fewer hours for the same work: divide.' },
    { id: 'v', label: 'Variable overheads of next year', unit: 'rupees', value: nv, tolerance: 0, look: 'They follow the units and the new prices.' },
    { id: 'cost', label: 'Total cost of next year', unit: 'rupees', value: cost, tolerance: 0, look: 'Fixed overheads change only by the amount stated.', fromOwn: (o) => (o.m ?? 0) + (o.w ?? 0) + (o.v ?? 0) + nf },
    { id: 'profit', label: 'Profit wanted', unit: 'rupees', value: total - cost, tolerance: 0, look: 'It is a percentage of sales, not of cost.', fromOwn: (o) => ((o.cost ?? 0) * pr) / (100 - pr) },
    { id: 'price', label: 'Selling price per unit', unit: 'rupees', value: price, tolerance: 0, look: 'Sales divided by the units of next year.', fromOwn: (o) => ((o.cost ?? 0) + (o.profit ?? 0)) / more },
  ];

  return {
    prompt: {
      text: `The results of ${firm} for the year ended 31 March 2026 are given below. These changes are expected in the next year:\n\n1. Output and sales will be ${grow}% higher.\n2. Material prices will rise by ${mp}%, wage rates per hour by ${wp}%, and the prices of variable overheads by ${vp}%.\n3. Workers will produce ${eff}% more in each hour.\n4. Fixed overheads will rise by ${inr(extra)}.\n\nPrepare an estimate of cost for the next year, and find the selling price per unit that gives a profit of ${pr}% of sales. (7 marks)`,
      tables: [{ head: ['Item', 'Details'], rows: [[L.units, num(units)], [L.m, inr(m)], [L.w, inr(w)], [L.vo, inr(vo)], [L.fo, inr(fo)], [L.sales, inr(sales0)]] }],
    },
    conventions: ['Material used for each unit stays the same.', 'All direct wages are paid by the hour.', 'There are no stocks in either year.'],
    checkpoints,
    answer: [
      {
        text: `**Estimate for the next year: ${num(more)} units**`,
        tables: [
          {
            head: ['Particulars', 'Working', '₹'],
            rows: [
              ['Direct material', `${num(m)} × ${100 + grow}% × ${100 + mp}%`, num(nm)],
              ['Direct wages', `${num(w)} × ${100 + grow}% × 100/${100 + eff} × ${100 + wp}%`, num(nw)],
              ['**Prime cost**', '', `**${num(nm + nw)}**`],
              ['Variable overheads', `${num(vo)} × ${100 + grow}% × ${100 + vp}%`, num(nv)],
              ['Fixed overheads', `${num(fo)} + ${num(extra)}`, num(nf)],
              ['**Total cost**', '', `**${num(cost)}**`],
              ['Profit', `Cost × ${pr}/${100 - pr}`, num(total - cost)],
              ['**Sales**', '', `**${num(total)}**`],
              ['**Selling price per unit**', `${num(total)} ÷ ${num(more)}`, `**${num(price)}**`],
            ],
          },
        ],
      },
      {
        text: `**Notes**\n1. Units: ${num(units)} × ${100 + grow}% = ${num(more)}.\n2. With ${eff}% more output in an hour, the hours for the same output fall to 100/${100 + eff} of what they were.\n3. Fixed overheads do not follow the output. The sales of this year are not needed, because the profit wanted is stated.\n\nThe selling price should be **${inr(price)} per unit**.`,
      },
    ],
    guide: [
      step(0.5, `Units of the next year: ${num(more)}`),
      step(1, `Direct material of ${inr(nm)}`),
      step(0.5, `Hours reduced by dividing by ${100 + eff}%`),
      step(1, `Direct wages of ${inr(nw)}`),
      step(1, `Variable overheads of ${inr(nv)}`),
      step(0.5, 'Fixed overheads raised only by the amount stated'),
      step(1, `Total cost of ${inr(cost)}`),
      step(1, `Profit of ${inr(total - cost)}, worked on sales`),
      step(0.5, `Selling price of ${inr(price)} per unit`),
    ],
    watch: [
      `Workers who make ${eff}% more in an hour do not save ${eff}% of the hours. Divide by ${(100 + eff) / 100}.`,
      'Show each change as its own factor, so that a slip in one of them costs little.',
      'Do not raise the fixed overheads with the output.',
    ],
  };
}

function verifyNext(s: DeskSheet): boolean {
  const pcs = [...s.prompt.text.matchAll(/(\d+)%/g)].map((m) => Number(m[1]) / 100);
  const [grow = NaN, mp = NaN, wp = NaN, vp = NaN, eff = NaN, pr = NaN] = pcs;
  const extra = rupees(s.prompt.text, /rise by ₹ ([\d,]+)/);
  const units = figure(s, L.units);
  const more = units + units * grow;
  // Unit costs first, then the units.
  const per = (x: keyof typeof L) => figure(s, L[x]) / units;
  const [m, w, v] = [per('m') * (1 + mp) * more, ((per('w') * (1 + wp)) / (1 + eff)) * more, per('vo') * (1 + vp) * more].map((x) => Math.round(x * 100) / 100) as [number, number, number];
  const cost = m + w + v + figure(s, L.fo) + extra;
  const price = cost / (1 - pr) / more;
  return agrees(s, { m, w, v, cost, profit: Math.round(price * more - cost), price: Math.round(price * 1e6) / 1e6 });
}

export const nextUnit = unitOf(3, 'Estimate and price for the next year', 'An estimate with new output, prices and efficiency', { build: buildNext, verify: verifyNext });
