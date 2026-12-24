/** T04.d3: three sites with their yearly costs by kind: fixed and variable totals, the ranges, and the profit at the expected volume. */
import { cheapestRanges, siteCost, type Site } from '@/engine/operations/location';
import type { Rng } from '@/generators/rng';
import { pickSeeker } from '@/generators/T/T04.shared';
import type { DeskSheet } from '../types';
import { count, drawUntil, grab, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const S = ['P', 'Q', 'R'];
const YEARLY = ['Rent and depreciation', 'Salaries', 'Taxes and insurance'];
const UNIT = ['Materials', 'Wages', 'Transport to customers'];

function build(rng: Rng): DeskSheet | null {
  const s = pickSeeker(rng);
  const got = drawUntil(() => {
    const fixed = S.map(() => [50_000 * rng.int(8, 30), 50_000 * rng.int(6, 20), 50_000 * rng.int(1, 8)]);
    const unit = S.map(() => [rng.int(20, 60), rng.int(15, 50), rng.int(4, 30)]);
    const sites = S.map((_, k): Site => ({ fixed: (fixed[k] as number[]).reduce((a, b) => a + b, 0), variable: (unit[k] as number[]).reduce((a, b) => a + b, 0) }));
    const r = cheapestRanges(sites);
    if (r.length !== 3) return null;
    const [low, high] = [r[1]?.from as number, r[2]?.from as number];
    if (!clean(low, high) || low < 8000 || high > 90_000 || high - low < 6000) return null;
    return { fixed, unit, sites, order: r.map((x) => x.site), low, high };
  });
  if (!got) return null;
  const { fixed, unit, sites, order, low, high } = got;
  const [a, b, c] = order as [number, number, number];
  const at = (k: number) => sites[k] as Site;
  const inMiddle = rng.bool();
  const volume = inMiddle ? 1000 * Math.round((low + high) / 2000) : 1000 * Math.round((high * rng.pick([1.2, 1.3, 1.4])) / 1000);
  const best = inMiddle ? b : c;
  const cost = siteCost(at(best), volume);
  if (S.some((_, k) => k !== best && siteCost(at(k), volume) <= cost)) return null;
  const price = Math.ceil(cost / volume / 10) * 10 + 10 * rng.int(1, 4);
  const profit = price * volume - cost;
  const lowest = siteCost(at(a), volume) - cost;
  return {
    prompt: {
      text: `${s.firm} has three offers of a site for ${s.plans}. The table shows what a year and a unit would cost at each of them.\n\n(a) Work out the total yearly fixed cost and the variable cost of a unit for each site.\n(b) For which volumes is each site the cheapest?\n(c) The firm expects to make and sell ${count(volume)} units a year at ${inr(price)} each. Which site should it take, and what profit can it expect?\n(d) The owner likes site ${S[a]}, because its yearly costs are the lowest. What would this choice cost the firm at the expected volume?`,
      tables: [
        {
          head: ['Cost', ...S.map((x) => `Site ${x}`)],
          rows: [...YEARLY.map((n, i) => [`${n}, a year`, ...fixed.map((f) => inr(f[i] as number))]), ...UNIT.map((n, i) => [`${n}, a unit`, ...unit.map((u) => inr(u[i] as number))])],
        },
      ],
    },
    conventions: ['The price does not depend on the site. At a limit, two sites cost the same.'],
    checkpoints: [
      unitCheck('low', `Volume at which ${S[a]} and ${S[b]} cost the same`, low, 'Difference in fixed cost ÷ difference in variable cost of a unit.'),
      unitCheck('high', `Volume at which ${S[b]} and ${S[c]} cost the same`, high, 'Difference in fixed cost ÷ difference in variable cost of a unit.'),
      rupeeCheck('cost', 'Yearly cost at the best site', cost, 'In which range does the expected volume lie? Fixed cost + volume × variable cost.'),
      rupeeCheck('profit', 'Profit of a year at the best site', profit, 'Sales less the yearly cost.', (o) => price * volume - (o.cost ?? 0)),
      rupeeCheck('extra', `What the choice of site ${S[a]} would cost in a year`, lowest, 'Work out the yearly cost of this site at the same volume and compare.', (o) => siteCost(at(a), volume) - (o.cost ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Fixed and variable cost**',
        tables: [
          {
            caption: 'Totals of the three sites',
            head: ['Site', 'Fixed cost a year', 'Variable cost of a unit'],
            rows: S.map((x, k) => [x, `${(fixed[k] as number[]).map(inr).join(' + ')} = **${inr(at(k).fixed)}**`, `${(unit[k] as number[]).map(inr).join(' + ')} = **${inr(at(k).variable)}**`]),
          },
        ],
      },
      { text: `**(b) Ranges**\nIn order of fixed cost: ${S[a]}, ${S[b]}, ${S[c]}. Variable cost falls in the same order.\n${S[a]} and ${S[b]}: (${inr(at(b).fixed)} − ${inr(at(a).fixed)}) ÷ (${inr(at(a).variable)} − ${inr(at(b).variable)}) = ${inr(at(b).fixed - at(a).fixed)} ÷ ${inr(at(a).variable - at(b).variable)} = **${count(low)} units**.\n${S[b]} and ${S[c]}: (${inr(at(c).fixed)} − ${inr(at(b).fixed)}) ÷ (${inr(at(b).variable)} − ${inr(at(c).variable)}) = ${inr(at(c).fixed - at(b).fixed)} ÷ ${inr(at(b).variable - at(c).variable)} = **${count(high)} units**.\nSite ${S[a]} is the cheapest up to ${count(low)} units, site ${S[b]} from ${count(low)} to ${count(high)}, and site ${S[c]} beyond.` },
      { text: `**(c) Choice and profit**\n${count(volume)} units lie in the range of site **${S[best]}**.\nYearly cost: ${inr(at(best).fixed)} + ${count(volume)} × ${inr(at(best).variable)} = **${inr(cost)}**.\nSales: ${count(volume)} × ${inr(price)} = ${inr(volume * price)}. **Profit: ${inr(profit)}.**` },
      { text: `**(d) Site ${S[a]} instead**\nYearly cost: ${inr(at(a).fixed)} + ${count(volume)} × ${inr(at(a).variable)} = ${inr(siteCost(at(a), volume))}. That is **${inr(lowest)} a year** more. A low fixed cost is worth having only when the volume is small. The owner would be right only if sales stayed below ${count(low)} units.` },
    ],
    guide: [
      step(1, `Fixed costs of ${S.map((_, k) => inr(at(k).fixed)).join(', ')}`),
      step(1, `Variable costs of a unit of ${S.map((_, k) => inr(at(k).variable)).join(', ')}`),
      step(1, `First limit: ${count(low)} units`),
      step(1, `Second limit: ${count(high)} units, and the range of each site`),
      step(1, `Site ${S[best]} chosen, with a yearly cost of ${inr(cost)}`),
      step(1, `Profit of ${inr(profit)}`),
      step(1, `Extra cost of site ${S[a]}: ${inr(lowest)} a year, with a comment on the volume`),
    ],
    watch: [
      `The volume at which ${S[a]} and ${S[c]} cost the same is no limit. Site ${S[b]} is cheaper there.`,
      'Transport to customers is paid for each unit, so it belongs to the variable cost.',
      'Compare the sites at the same volume.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cells = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/[^\d]/g, ''))));
  const site = (k: number) => cells.reduce((t, r, i) => (i < 3 ? { ...t, f: t.f + (r[k] as number) } : { ...t, v: t.v + (r[k] as number) }), { f: 0, v: 0 });
  const sites = [0, 1, 2].map(site).sort((x, y) => x.f - y.f) as [{ f: number; v: number }, { f: number; v: number }, { f: number; v: number }];
  const meet = (x: { f: number; v: number }, y: { f: number; v: number }) => (x.f - y.f) / (y.v - x.v);
  const [u, p] = [grab(s, /sell ([\d,]+) units/), grab(s, /a year at ₹ ([\d,]+) each/)];
  const all = sites.map((x) => x.f + x.v * u);
  const cost = Math.min(...all);
  return meet(sites[0], sites[2]) > meet(sites[0], sites[1]) && agrees(s, { low: meet(sites[0], sites[1]), high: meet(sites[1], sites[2]), cost, profit: u * p - cost, extra: (all[0] as number) - cost });
}

export const volumeUnit = unitsFor('T04')(3, 'Which site for which volume?', 'Fixed and variable cost of three sites, the range in which each is the cheapest, and the profit', { build, verify });
