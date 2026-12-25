/** K13.d1: a whole question. One price or two for home and abroad, a plant that is suddenly too small, and traders who carry goods back. */
import type { Rng } from '@/generators/rng';
import { goods } from '@/generators/K/K12.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement, unitCheck } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, g] = [pickFirm(rng), rng.pick(goods)];
  const [ka, kb] = rng.pick([[5, 10], [10, 5], [10, 10], [10, 20], [20, 10], [5, 20], [20, 20], [10, 30]] as const);
  const v = rng.step(300, 900, 20);
  const f = rng.step(20, 100, 20);
  const [ra, rb] = [rng.step(500, 1100, 20), rng.step(260, 700, 20)];
  const [a, b] = [v + ra, v + f + rb];
  const [pa, pb] = [v + ra / 2, v + f + rb / 2];
  const one = (ka * pa + kb * pb) / (ka + kb);
  const earn = (p: number, q: number) => ka * (a - p) * (p - v) + kb * (b - q) * (q - v - f);
  const [c1, c2] = [earn(one, one), earn(pa, pb)];
  const [q1, q2] = [(ka * ra) / 2, (kb * rb) / 2];
  const plant = Math.round(((q1 + q2) * rng.pick([0.7, 0.75, 0.8, 0.85])) / 100) * 100;
  const m = (ka * a + kb * (b - f) - 2 * plant) / (ka + kb);
  const [s1, s2] = [(ka * (a - m)) / 2, (kb * (b - f - m)) / 2];
  const [ta, tb] = [a - s1 / ka, b - s2 / kb];
  const c3 = earn(ta, tb);
  const gap = pa - pb;
  const back = 10 * Math.round((gap * rng.pick([0.4, 0.5, 0.6, 1.3, 1.5, 1.8])) / 10);
  if (!clean(one, c1, c2, q1, q2, m, s1, s2, ta, tb, c3) || gap < 60 || one >= b - 20 || s2 < 300 || m <= v + 10 || c2 - c1 < 0.02 * c1 || Math.abs(back - gap) < 20) return null;
  // One price for both markets must beat selling at home alone.
  if (c1 <= ka * (ra / 2) ** 2) return null;
  const safe = back > gap;
  const cost = v + f;

  return {
    prompt: {
      text: `${firm} makes ${g.many} at a variable cost of ${inr(v)}. It sells them at home and in another country. Freight and packing add ${inr(f)} to each unit sold abroad. Demand in a year is\n- at home: P = ${num(a)} − Q ÷ ${ka}\n- abroad: P = ${num(b)} − Q ÷ ${kb}\n\nToday one price holds in both markets. It is the best single price, ${inr(one)}.\n\n(a) What contribution does this price bring in a year?\n(b) Which price is best in each market if the two may differ? What contribution do they bring together?\n(c) A fire closes a part of the plant. Only ${num(plant)} units can be made next year. How many should go to each market, at what prices, and with what contribution?\n(d) A trader abroad could carry units back and sell them at home, at a cost of ${inr(back)} each. Is the plan of part (b) safe? Advise the firm.`,
    },
    conventions: ['P is the price in rupees and Q the units sold in that market in a year. Fixed cost does not change.', 'In (b) the plant can make all units that are wanted.'],
    checkpoints: [
      rupeeCheck('c1', 'Contribution at one price', c1, 'Find the units in each market first. Units sold abroad also carry the freight.'),
      rupeeCheck('pa', 'Best price at home', pa, 'Set marginal revenue at home equal to variable cost.'),
      rupeeCheck('pb', 'Best price abroad', pb, 'The marginal cost abroad holds the freight as well.'),
      rupeeCheck('c2', 'Contribution with two prices', c2, 'Units × (price − marginal cost) for each market.', (o) => earn(o.pa ?? 0, o.pb ?? 0), 1),
      unitCheck('s1', 'Units for home when the plant is too small', s1, 'Marginal revenue at home, and abroad after freight, must be the same. The units must add up to what the plant can make.'),
      rupeeCheck('c3', 'Contribution of the year after the fire', c3, 'Read both prices from the demand lines at the new units.', (o) => (o.s1 ?? 0) * (a - (o.s1 ?? 0) / ka - v) + (plant - (o.s1 ?? 0)) * (b - (plant - (o.s1 ?? 0)) / kb - cost), 1),
    ],
    answer: [
      {
        text: `**(a) One price of ${inr(one)}**\nUnits at home: ${ka} × (${num(a)} − ${num(one)}) = ${num(ka * (a - one))}. Abroad: ${kb} × (${num(b)} − ${num(one)}) = ${num(kb * (b - one))}.\nContribution: ${num(ka * (a - one))} × ${inr(one - v)} + ${num(kb * (b - one))} × ${inr(one - cost)} = **${inr(c1)}**.`,
      },
      {
        text: `**(b) Two prices**\nHome: ${num(a)} − 2Q ÷ ${ka} = ${num(v)}, so Q = ${num(q1)} and the price is **${inr(pa)}**.\nAbroad: ${num(b)} − 2Q ÷ ${kb} = ${num(v)} + ${num(f)} = ${num(cost)}, so Q = ${num(q2)} and the price is **${inr(pb)}**.\nContribution: ${num(q1)} × ${inr(ra / 2)} + ${num(q2)} × ${inr(rb / 2)} = **${inr(c2)}**, which is ${inr(c2 - c1)} more than at one price.`,
      },
      {
        text: `**(c) Only ${num(plant)} units**\nThe two markets want ${num(q1)} + ${num(q2)} = ${num(q1 + q2)}. Each unit must now go where it adds most. So marginal revenue at home must equal marginal revenue abroad less freight. Call this figure m.\nHome: Q = ${ka} × (${num(a)} − m) ÷ 2. Abroad: Q = ${kb} × (${num(b)} − ${num(f)} − m) ÷ 2. Together ${num(plant)}.\nThis gives m = ${inr(m)}, with **${num(s1)}** units at home and ${num(s2)} abroad.\nPrices: ${num(a)} − ${num(s1)} ÷ ${ka} = ${inr(ta)} at home, and ${num(b)} − ${num(s2)} ÷ ${kb} = ${inr(tb)} abroad.`,
        tables: [
          statement('Contribution of the year after the fire (₹)', ['Units', 'Price', 'Left per unit', 'Contribution'], [
            ['Home', num(s1), ta, ta - v, s1 * (ta - v)],
            ['Abroad', num(s2), tb, tb - cost, s2 * (tb - cost)],
            ['**Together**', num(plant), '', '', c3],
          ].map((r) => r.map((x) => (x === '' ? '–' : x))) as [string, ...(string | number)[]][]),
        ],
      },
      {
        text: `The year brings **${inr(c3)}**. Note that m is ${inr(m - v)} above variable cost: this is what one more unit of capacity would be worth.\n**(d) Is the plan safe?**\nThe price at home is ${inr(pa)} − ${inr(pb)} = ${inr(gap)} higher. Carrying a unit back costs ${inr(back)}. ${
          safe
            ? `That is more than the gap, so a trader would lose ${inr(back - gap)} on each unit. The plan is safe as long as freight stays where it is.`
            : `That is less than the gap, so a trader could earn up to ${inr(gap - back)} on each unit. Units would flow back, and the price at home could not hold.`
        }\n**Advice.** ${
          safe
            ? `Bring in the two prices, for a gain of ${inr(c2 - c1)} a year. Look at the cost of carriage each year. If it falls below ${inr(gap)}, the gap must shrink.`
            : `Do not bring in a gap of ${inr(gap)} as things stand. Either hold the gap below ${inr(back)}, which still brings a part of the gain, or make the units differ. A plug, a guide or a warranty that is good in one country only would keep traders away.`
        }\nThe firm should also ask whether the law of the other country allows sales below the price at home, and whether buyers at home would take the difference badly.`,
      },
    ],
    guide: [
      step(1, `Contribution of ${inr(c1)} at one price, with freight on units abroad`),
      step(1, `Prices of ${inr(pa)} and ${inr(pb)}, each from its own marginal revenue`),
      step(1, `Contribution of ${inr(c2)} with two prices`),
      step(1, 'Equal marginal revenue, after freight, as the rule for sharing short capacity'),
      step(1, `Units of ${num(s1)} and ${num(s2)}, with prices of ${inr(ta)} and ${inr(tb)}`),
      step(1, `Contribution of ${inr(c3)} after the fire`),
      step(1, `Compares the gap of ${inr(gap)} with the cost of carrying back, and advises`),
    ],
    watch: [
      'Set marginal revenue equal to marginal cost in each market, never the two prices equal to each other.',
      'When the plant is too small, do not cut both markets by the same percentage.',
      'Freight belongs only to units sold abroad.',
      'Two prices need a wall between the markets. Ask what it costs to climb over it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = (re: RegExp) => grab(s, re);
  const [v, f, one, plant] = [q(/variable cost of ₹ ([\d,]+)/), q(/packing add ₹ ([\d,]+)/), q(/best single price, ₹ ([\d,]+)/), q(/Only ([\d,]+) units/)];
  const [a, ka, b, kb] = [q(/at home: P = ([\d,]+)/), q(/at home: P = [\d,]+ − Q ÷ (\d+)/), q(/abroad: P = ([\d,]+)/), q(/abroad: P = [\d,]+ − Q ÷ (\d+)/)];
  const home = (x: number) => x * (a - x / ka - v);
  const away = (x: number) => x * (b - x / kb - v - f);
  const [q1, q2] = [(ka * (a - v)) / 2, (kb * (b - v - f)) / 2];
  // The shortfall is shared in the ratio of the two slopes: that keeps marginal revenue equal.
  const s1 = q1 - ((q1 + q2 - plant) * ka) / (ka + kb);
  return agrees(s, { c1: home(ka * (a - one)) + away(kb * (b - one)), pa: a - q1 / ka, pb: b - q2 / kb, c2: home(q1) + away(q2), s1, c3: home(s1) + away(plant - s1) });
}

export const marketsUnit = wholeQuestion(unitsFor('K13')(1, 'One price or two for home and abroad', 'Contribution at one price and at two, sharing out short capacity, and the danger of goods carried back', { build, verify }));
