/** K17.d2: flat rates for research and service make an old product look poor. Tracing these costs over the life turns the picture. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, statement } from '../P08/C22.kit';
import { amount, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Himadri Remedies', old: 'Balm', fresh: 'Nasal spray', soft: 'whether new rules for sprays will ask for more tests' },
  { firm: 'Swarna Paints', old: 'Wall paint', fresh: 'Heat paint', soft: 'whether builders will trust the new paint' },
  { firm: 'Annamaya Foods', old: 'Biscuit', fresh: 'Protein bar', soft: 'how long the fashion for protein bars will last' },
  { firm: 'Vidyut Tools', old: 'Hand drill', fresh: 'Laser level', soft: 'whether a rival is about to bring out a cheaper level' },
  { firm: 'Shravya Sound', old: 'Loudspeaker', fresh: 'Hearing aid', soft: 'whether hospitals will recommend the new aid' },
  { firm: 'Krishi Kits', old: 'Sprayer', fresh: 'Soil tester', soft: 'whether farmers’ groups will share one tester' },
] as const;
const L = 1_00_000;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const so = rng.step(300, 500, 20) * L;
  const sf = rng.step(240, 400, 20) * L;
  const [mo, mf] = [so * rng.pick([0.6, 0.65, 0.7]), sf * rng.pick([0.45, 0.5, 0.55])];
  const research = Math.round(((so + sf) * rng.pick([0.1, 0.12, 0.14])) / L) * L;
  const service = Math.round(((so + sf) * rng.pick([0.05, 0.06, 0.08])) / L) * L;
  const flat = ((research + service) * 100) / (so + sf);
  const [ro, vo] = [Math.round((research * rng.pick([0.1, 0.15, 0.2])) / L) * L, Math.round((service * rng.pick([0.2, 0.25, 0.3])) / L) * L];
  const [rf, vf] = [research - ro, service - vo];
  const [eo, ef] = [rng.pick([2, 3, 4]) * L, rng.pick([12, 15, 18, 20]) * L];
  const gen = 10;
  const [go, gf] = [so * 0.1, sf * 0.1];
  const report = (s: number, m: number, g: number) => s - m - g - (s * flat) / 100;
  const life = (s: number, m: number, g: number, x: number, y: number, e: number) => s - m - g - x - y - e;
  const [a0, b0] = [report(so, mo, go), report(sf, mf, gf)];
  const [a1, b1] = [life(so, mo, go, ro, vo, eo), life(sf, mf, gf, rf, vf, ef)];
  const [ma, mb] = [(100 * a1) / so, (100 * b1) / sf];
  if (!clean(flat, mo, mf, a0, b0, a1, b1, go, gf, ma * 100, mb * 100) || ro === 0 || vo === 0 || a0 <= 0 || b1 <= 0 || (100 * a0) / so >= (100 * b0) / sf - 3 || ma <= mb + 2) return null;
  const p = (x: number, s: number) => `${toDecimals((100 * x) / s, 2)}%`;
  return {
    prompt: {
      text: `${c.firm} sells two products. The figures below are totals for the whole life of each, past and planned. In the yearly reports, general overhead is charged at ${gen}% of sales, and research and service together at a flat ${flat}% of sales. Costs at the end of the life are not in the reports.\n\nA study now traces research and service to the product that caused them, and estimates the last costs. The sales head says: “The ${c.fresh.toLowerCase()} earns far more on each rupee of sales. We should give it the whole advertising budget and let the ${c.old.toLowerCase()} go.”\n\n(a) Find the life profit of each product with the flat rates of the reports.\n(b) Find the life profit with the traced costs and the last costs.\n(c) Compare the profit as a percentage of sales in both ways, and answer the sales head.`,
      tables: [{
        head: ['Whole life (₹)', c.old, c.fresh],
        rows: [['Sales', num(so), num(sf)], ['Making and selling', num(mo), num(mf)], ['Research, traced', num(ro), num(rf)], ['Service, traced', num(vo), num(vf)], ['Last costs', num(eo), num(ef)]],
      }],
    },
    conventions: [`General overhead stays at ${gen}% of sales in both ways.`, 'Ignore the time value of money. Percentages are rounded to two decimal places.'],
    checkpoints: [
      amount('a0', `Life profit of the ${c.old.toLowerCase()} in the reports`, a0, 'Take the flat rate and the general overhead off, as the reports do.'),
      amount('b0', `Life profit of the ${c.fresh.toLowerCase()} in the reports`, b0, 'The same rates, on its own sales.'),
      amount('a1', `Life profit of the ${c.old.toLowerCase()} with traced costs`, a1, 'Put its own research, service and last costs in the place of the flat rate.'),
      amount('b1', `Life profit of the ${c.fresh.toLowerCase()} with traced costs`, b1, 'As before, with the costs that this product caused.'),
      amount('fall', `Fall in the profit of the ${c.fresh.toLowerCase()} through tracing`, b0 - b1, 'Compare its two profits.', (own) => (own.b0 ?? 0) - (own.b1 ?? 0)),
      amount('rise', `Rise in the profit of the ${c.old.toLowerCase()} through tracing`, a1 - a0, 'Compare its two profits.', (own) => (own.a1 ?? 0) - (own.a0 ?? 0)),
    ],
    answer: [
      {
        text: '**(a) As in the reports**',
        tables: [statement('Life profit with flat rates (₹)', [c.old, c.fresh], [
          ['Sales', so, sf], ['Less: Making and selling', mo, mf], [`Less: General overhead, ${gen}%`, go, gf], [`Less: Research and service, ${flat}%`, (so * flat) / 100, (sf * flat) / 100],
          ['**Life profit**', a0, b0], ['Share of sales', p(a0, so), p(b0, sf)],
        ])],
      },
      {
        text: '**(b) With traced costs**',
        tables: [statement('Life profit with traced costs (₹)', [c.old, c.fresh], [
          ['Sales', so, sf], ['Less: Making and selling', mo, mf], [`Less: General overhead, ${gen}%`, go, gf], ['Less: Research', ro, rf], ['Less: Service', vo, vf], ['Less: Last costs', eo, ef],
          ['**Life profit**', a1, b1], ['Share of sales', p(a1, so), p(b1, sf)],
        ])],
      },
      { text: `Tracing raises the profit of the ${c.old.toLowerCase()} by ${num(a1)} − ${num(a0)} = ${inr(a1 - a0)}. It lowers that of the ${c.fresh.toLowerCase()} by ${num(b0)} − ${num(b1)} = ${inr(b0 - b1)}.` },
      {
        text: [
          '**(c) Answer to the sales head**',
          `The reports show ${p(a0, so)} for the ${c.old.toLowerCase()} and ${p(b0, sf)} for the ${c.fresh.toLowerCase()}. With each product bearing what it caused, it is ${p(a1, so)} against ${p(b1, sf)}. The order turns round.`,
          `**Do not let the ${c.old.toLowerCase()} go.** The flat rate made it pay for research and service that the ${c.fresh.toLowerCase()} needed. It is the product that brings the money for new ones.`,
          `The ${c.fresh.toLowerCase()} is no failure either. It earns ${inr(b1)} over its life. Research already spent is gone and plays no part in the choice of today. So the advertising budget should go where one more rupee brings the most contribution in the years to come, and this has to be estimated for both. The firm should also ask ${c.soft}, and look for ways to cut the service cost of the ${c.fresh.toLowerCase()}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Profits in the reports: ${inr(a0)} and ${inr(b0)}`),
      step(1, 'Research and service put on the product that caused them'),
      step(0.5, 'Last costs added to the life of each product'),
      step(1, `Profits with traced costs: ${inr(a1)} and ${inr(b1)}`),
      step(1, `Shares of sales: ${p(a0, so)} and ${p(b0, sf)} before, ${p(a1, so)} and ${p(b1, sf)} after`),
      step(1, `Clear answer: keep the ${c.old.toLowerCase()}, since the flat rate had burdened it wrongly`),
      step(1, 'Past research does not decide about the next advertising rupee'),
      step(0.5, `A point outside the figures, such as ${c.soft}`),
    ],
    watch: [
      'The flat rate and the traced costs take each other’s place. Do not charge both.',
      'Last costs are missing in the reports. A life statement needs them.',
      'A better share of sales does not yet tell where the next rupee of advertising should go.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [gen, flat] = [grab(s, /charged at (\d+)% of sales/), grab(s, /at a flat ([\d.]+)%/)];
  const v = (i: number, j: number) => Number((s.prompt.tables?.[0]?.rows[i]?.[j] ?? '').replace(/,/g, ''));
  const col = (j: number) => {
    const base = v(0, j) * (1 - gen / 100) - v(1, j);
    return { report: base - (v(0, j) * flat) / 100, traced: base - v(2, j) - v(3, j) - v(4, j) };
  };
  const [a, b] = [col(1), col(2)];
  // The flat rate spreads exactly what is traced.
  const spread = ((v(0, 1) + v(0, 2)) * flat) / 100 - v(2, 1) - v(2, 2) - v(3, 1) - v(3, 2);
  return Math.abs(spread) < 0.01 && a.report / v(0, 1) < b.report / v(0, 2) && a.traced / v(0, 1) > b.traced / v(0, 2) && agrees(s, { a0: a.report, b0: b.report, a1: a.traced, b1: b.traced, fall: b.report - b.traced, rise: a.traced - a.report });
}

export const tracedUnit = unitsFor('K17')(2, 'Flat rates hide the life of two products', 'Life profits as reported and with traced costs, and an answer to the sales head', { build: patient(build, 300), verify });
