/** V24.d1: the expense account of an equity scheme is put right: limit in slabs, costs that do not belong there, total expense ratio. Amounts in ₹ lakh. */
import type { Rng } from '@/generators/rng';
import { SLABS } from '@/content/V/V24.rules';
import { slabParts } from '@/engine/investment/fundExpenses';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck } from '../P11/finance.kit';
import { near, patient } from '../P16/K16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FUNDS = ['Sampige Mutual Fund', 'Rohini Mutual Fund', 'Anjali Mutual Fund', 'Madhavi Mutual Fund', 'Dhanishta Mutual Fund'] as const;
const KINDS = ['flexi cap', 'mid cap', 'small cap', 'large cap', 'focused'] as const;
const ROWS = {
  fee: 'Management fee', trail: 'Commission of distributors', office: 'Registrar, custodian, audit and other running costs',
  broker: 'Brokerage, within its own limit', trade: 'Charges of exchanges and clearing houses', levies: 'GST and other statutory levies', launch: 'Cost of launching a new scheme',
} as const;
const lakh = (x: number) => `${inr(x)} lakh`;

function build(rng: Rng): DeskSheet | null {
  const fund = rng.pick(FUNDS);
  const assets = rng.step(900, 4600, 100);
  const parts = slabParts(assets, SLABS.equity).map((p) => ({ ...p, charge: near(p.charge * 100) }));
  const limit = parts.reduce((t, p) => t + p.charge, 0);
  const excess = rng.int(Math.ceil(limit * 0.03), Math.floor(limit * 0.12));
  const base = limit + excess;
  const fee = near(base * rng.pick([0.5, 0.54, 0.58]));
  const trail = near(base * rng.pick([0.26, 0.3, 0.32]));
  const office = base - fee - trail;
  const broker = near(assets * rng.pick([0.04, 0.05, 0.06]));
  const trade = near(assets * rng.pick([0.02, 0.03]));
  const levies = near(assets * rng.pick([0.24, 0.27, 0.3]));
  const launch = rng.int(40, 190);
  const loads = rng.int(25, 160);
  const owed = excess + launch + loads;
  const total = limit + broker + trade + levies;
  const share = rng.pick([5, 8, 10, 12, 20]) * 100_000;
  const cost = (share * total) / (assets * 100);
  if (Math.abs(cost - Math.floor(cost) - 0.5) < 0.05 || new Set([excess, launch, loads, broker, trade]).size < 5) return null;
  const pc = toDecimals(total / assets, 2);
  const wrong = base + broker + trade + levies + launch;
  return {
    prompt: {
      text: `An open-ended ${rng.pick(KINDS)} scheme of ${fund} had average daily net assets of ₹ ${num(assets)} crore in the year to 31 March 2027. Its expense account shows the sums in the table. Exit loads of ${lakh(loads)} were collected from leaving investors and entered as income of the asset management company.\n\nThe base expense ratio of such a scheme may not exceed 2.10% on the first ₹ 500 crore of daily net assets, 1.90% on the next ₹ 250 crore, 1.60% on the next ₹ 1,250 crore and 1.50% on the next ₹ 3,000 crore.\n\n(a) What is the highest sum of base expenses for the year, and by how much was it exceeded?\n(b) What does the asset management company have to pay to the scheme in all?\n(c) Find the total expenses and the total expense ratio after the correction. What did an investor bear who had ${inr(share)} in the scheme all year?\n(d) Give two reasons why the rules set a limit that falls with the size of a scheme.`,
      tables: [{ caption: 'Charged to the scheme (₹ lakh)', head: ['Particulars', 'Amount'], rows: [[ROWS.fee, num(fee)], [ROWS.trail, num(trail)], [ROWS.office, num(office)], [ROWS.broker, num(broker)], [ROWS.trade, num(trade)], [ROWS.levies, num(levies)], [ROWS.launch, num(launch)]] }],
    },
    conventions: ['Go by the SEBI rules in force in December 2026.', 'One crore is 100 lakh. Leave out what the correction itself changes in the average net assets. The expenses of the investor are in the nearest rupee.'],
    checkpoints: [
      rupeeCheck('limit', 'Highest base expenses (₹ lakh)', limit, 'Each rate holds only for its own slab. One per cent of ₹ 100 crore is ₹ 100 lakh.', undefined, 0),
      rupeeCheck('excess', 'Base expenses above the limit (₹ lakh)', excess, 'Management fee, commission and running costs are base expenses. Brokerage and levies are not.', (o) => base - (o.limit ?? 0), 0),
      rupeeCheck('owed', 'Sum that the manager owes to the scheme (₹ lakh)', owed, 'Besides the excess, two more sums were put in the wrong place.', (o) => (o.excess ?? 0) + launch + loads, 0),
      rupeeCheck('total', 'Total expenses after the correction (₹ lakh)', total, 'Allowed base expenses, and what may come on top of them.', (o) => (o.limit ?? 0) + broker + trade + levies, 0),
      rupeeCheck('cost', 'Expenses borne by the investor in the year (₹)', near(cost), 'Use the ratio without rounding it first.', (o) => near((share * (o.total ?? 0)) / (assets * 100)), 0),
    ],
    answer: [
      {
        text: '**(a) The limit**',
        tables: [{ head: ['Slab (₹ crore)', 'Rate', 'Highest charge (₹ lakh)'], rows: [...parts.map((p) => [num(p.part), `${toDecimals(p.rate, 2)}%`, num(p.charge)]), [`**${num(assets)}**`, '', `**${num(limit)}**`]] }],
      },
      { text: `Charged: ${num(fee)} + ${num(trail)} + ${num(office)} = ${lakh(base)}. Above the limit: ${num(base)} − ${num(limit)} = **${lakh(excess)}**. The asset management company or those behind it have to bear this.` },
      {
        text: '**(b) What the manager owes**',
        tables: [{ head: ['Particulars', '₹ lakh'], rows: [['Base expenses above the limit', num(excess)], ['Cost of launching the new scheme: never a cost of an existing scheme', num(launch)], ['Exit loads: they belong to the scheme', num(loads)], ['**Together**', `**${num(owed)}**`]] }],
      },
      { text: `**(c) After the correction**\n- Total expenses: ${num(limit)} + ${num(broker)} + ${num(trade)} + ${num(levies)} = **${lakh(total)}**\n- Total expense ratio: ${num(total)} ÷ ${num(assets * 100)} = **${pc}%**. The books had shown ${toDecimals(wrong / assets, 2)}%.\n- Investor: ${inr(share)} × ${num(total)} ÷ ${num(assets * 100)} = **${inr(near(cost))}** in the year\n\nThe exit loads do not lower the ratio. They raise the assets of the scheme.` },
      { text: '**(d) Why the limit falls**\n1. **Many costs do not grow with the scheme.** A manager who follows sixty companies for ₹ 500 crore can follow them for ₹ 2,000 crore as well. The falling rate passes a part of this saving on to the unit holders.\n2. **Investors hardly see the costs.** They are taken out of the NAV day by day, and no bill is sent. So competition alone does not press them down, and a manager with a large, well-known scheme could keep the whole saving.' },
    ],
    guide: [
      step(1, `Slab by slab: ${lakh(limit)}`),
      step(1, `Base expenses picked out of the table, ${lakh(excess)} above the limit`),
      step(1, `Launch cost of ${lakh(launch)} taken out of the scheme`),
      step(1, `Exit loads of ${lakh(loads)} given to the scheme, ${lakh(owed)} in all`),
      step(1, `Total expenses of ${lakh(total)} and a ratio of ${pc}%`),
      step(1, `Expenses of the investor: ${inr(near(cost))}`),
      step(1, 'Two reasons: costs that do not grow with size, and costs that investors hardly see'),
    ],
    watch: [
      'A lower rate holds only for the part of the assets in its slab.',
      'Brokerage, charges of the exchanges and levies stand outside the base expense ratio, but within the total.',
      'Exit loads are neither an expense of the scheme nor income of the manager.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = new Map((s.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0], Number((r[1] ?? '').replace(/,/g, ''))]));
  const v = (k: keyof typeof ROWS) => rows.get(ROWS[k]) ?? NaN;
  const [assets, loads, share] = [grab(s, /net assets of ₹ ([\d,]+) crore in/), grab(s, /Exit loads of ₹ ([\d,]+) lakh/), grab(s, /who had ₹ ([\d,]+) in/)];
  // Take the rate of the slab above off step by step: 2.10% on all, less 0.20% beyond 500, and so on.
  const limit = 2.1 * assets - 0.2 * Math.max(0, assets - 500) - 0.3 * Math.max(0, assets - 750) - 0.1 * Math.max(0, assets - 2000);
  const excess = v('fee') + v('trail') + v('office') - limit;
  const total = limit + v('broker') + v('trade') + v('levies');
  return s.guide.length === 7 && excess > 0 && agrees(s, { limit, excess, owed: excess + v('launch') + loads, total, cost: near((share * total) / assets / 100) });
}

export const costsUnit = unitsFor('V24')(1, 'An expense account put right', 'Limit of the base expenses in slabs, costs that do not belong to the scheme, total expense ratio, and what an investor bears', { build: patient(build, 400), verify });
