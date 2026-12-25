/** R20.d2: an exporter after a lasting move of the rate. Three price policies, the exposure in foreign money, and a reasoned choice. */
import { profitAt, slopeOf, type Trade } from '@/engine/markets/operatingExposure';
import { EUR, GBP, USD, dec, fc, plain } from '@/generators/R/R20.shared';
import { SELLERS } from '@/generators/R/R20.trade';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { printedRow } from './R18.kit';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

const r2 = (v: number) => dec(v, 2);
/** A sum for one unit, with its paise unless it is whole. */
const paise = (v: number): string => (near(v * 100) % 100 === 0 ? plain(near(v)) : (near(v * 100) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const LETTERS = ['K', 'L', 'M'] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick([USD, USD, EUR, GBP] as const);
  const [firm, goods] = rng.pick(SELLERS);
  const up = rng.bool();
  const a = rng.int(c.mid[0] * 2, c.mid[1] * 2) / 2;
  const b = a + ((up ? 1 : -1) * rng.int(12, 22)) / 2;
  const p = rng.int(15, 45) * 2;
  const costAbroad = Math.round(p * rng.pick([0.15, 0.2, 0.25]));
  const costHome = Math.round((p * a * rng.pick([0.4, 0.45, 0.5])) / 10) * 10;
  const t: Trade = { units: rng.int(8, 40) * 1000, priceAbroad: p, priceHome: 0, costAbroad, costHome, fixed: rng.int(8, 40) * 2_50_000 };
  // M gives the whole move to the buyers, L about half of it; prices are whole sums of foreign money.
  const full = Math.round((p * a) / b);
  const half = Math.round((p + full) / 2);
  if (new Set([p, half, full]).size < 3) return null;
  const strength = rng.pick([0.8, 1.2, 1.6, 2.2, 2.8]);
  const change = (price: number, bend: number) => Math.max(1, Math.round((Math.abs(price - p) / p) * 100 * strength * bend));
  const pct = [0, change(half, 1), change(full, rng.pick([0.9, 1.1, 1.3]))] as const;
  const units = pct.map((x) => (t.units * (100 + (up ? x : -x))) / 100) as [number, number, number];
  const prices = [p, half, full] as const;
  const before = profitAt(t, a);
  const after = prices.map((price, i) => profitAt({ ...t, priceAbroad: price, units: units[i] as number }, b)) as [number, number, number];
  const order = [0, 1, 2].sort((x, y) => (after[y] as number) - (after[x] as number)) as [number, number, number];
  const [best, second] = [after[order[0]] as number, after[order[1]] as number];
  if (before < 20_00_000 || Math.min(...after) < 3_00_000 || best - second < 0.02 * best || pct[2] <= pct[1] || new Set(after).size < 3) return null;
  const pick = order[0];
  const words = [`keep the price at ${fc(c, p)}`, `${up ? 'lower' : 'raise'} it to ${fc(c, half)}`, `${up ? 'lower' : 'raise'} it to ${fc(c, full)}`] as const;
  const line = (i: number) => {
    const [price, n] = [prices[i] as number, units[i] as number];
    const unit = (price - costAbroad) * b - costHome;
    return `- **${LETTERS[i]}:** (${plain(price)} − ${plain(costAbroad)}) × ${r2(b)} − ${plain(costHome)} = ₹ ${paise(unit)} for each unit. ${paise(unit)} × ${plain(n)} − ${plain(t.fixed)} = **${inr(near(after[i] as number))}**`;
  };
  return {
    prompt: {
      text: `${firm} sells ${goods} abroad. The figures of last year are shown below. The ${c.one} has now ${up ? 'risen' : 'fallen'} from ₹ ${r2(a)} to ₹ ${r2(b)}, and the firm expects it to stay there. Its marketing head has asked the dealers what buyers would do and sees three policies.\n\n(a) What was the profit at the old rate, and what is it under each policy at the new rate?\n(b) Policy K leaves price and units as they were. How large is the operating exposure of the firm in ${c.many} a year under this policy?\n(c) Which policy do you suggest? Name two points beyond the figures of one year that the firm should think about.`,
      tables: [
        { head: ['Last year', 'Figure'], rows: [['Units sold', plain(t.units)], [`Price per unit, in ${c.sign}`, plain(p)], [`Material per unit, in ${c.sign}`, plain(costAbroad)], ['Other cost per unit, in ₹', plain(costHome)], ['Fixed cost, in ₹', plain(t.fixed)]] },
        { head: ['Policy', `Price, in ${c.sign}`, 'Units sold'], rows: prices.map((x, i) => [`Policy ${LETTERS[i]}`, plain(x), i === 0 ? 'as before' : `${pct[i]}% ${up ? 'more' : 'fewer'}`]) },
      ],
    },
    conventions: [
      `The rates give the rupees for one ${c.one}. Material is bought in ${c.many}, too.`,
      'Costs per unit and fixed costs do not change with the policy. The plant has room for all units.',
      'Exposure is the change of the yearly profit in rupees for each rupee by which the rate moves.',
      'Leave taxes out. Round each sum to the nearest rupee.',
    ],
    checkpoints: [
      amount('before', 'Profit at the old rate', before, 'Net receipts in foreign money first, then rupees, then the costs in rupees.'),
      amount('k', 'Profit under policy K', near(after[0]), 'Only the rate has changed.'),
      amount('l', 'Profit under policy L', near(after[1]), 'New price, new units, new rate.'),
      amount('m', 'Profit under policy M', near(after[2]), 'New price, new units, new rate.'),
      { id: 'open', label: `Exposure under policy K, in ${c.many} a year`, unit: 'plain', value: slopeOf(t), tolerance: 1, look: 'Change of the profit ÷ change of the rate.', fromOwn: (own) => ((own.k ?? 0) - (own.before ?? 0)) / (b - a) },
      amount('gap', 'Lead of the best policy over the second one', near(best) - near(second), 'Set the three profits side by side.', (own) => { const x = [own.k ?? 0, own.l ?? 0, own.m ?? 0].sort((u, v) => v - u) as [number, number, number]; return x[0] - x[1]; }, 0.0005),
    ],
    answer: [
      {
        text: [
          '**(a) Profit**',
          `Old rate: ((${plain(p)} − ${plain(costAbroad)}) × ${r2(a)} − ${plain(costHome)}) × ${plain(t.units)} − ${plain(t.fixed)} = **${inr(before)}**`,
          'New rate:',
          ...[0, 1, 2].map(line),
        ].join('\n'),
      },
      {
        text: [
          '**(b) Operating exposure under policy K**',
          `Change of the profit: ${inr(near(after[0]))} − ${inr(before)} = ${after[0] < before ? '−' : ''}${inr(Math.abs(near(after[0]) - before))}. Change of the rate: ${b < a ? '−' : ''}${r2(Math.abs(b - a))}.`,
          `Exposure: **${fc(c, slopeOf(t))}** a year. Check: net receipts of ${plain(p)} − ${plain(costAbroad)} = ${plain(p - costAbroad)} per unit × ${plain(t.units)} units.`,
        ].join('\n'),
      },
      {
        text: [
          `**(c) Advice: policy ${LETTERS[pick]}, ${words[pick]}.** It brings **${inr(near(best) - near(second))}** more in a year than policy ${LETTERS[order[1]]}.`,
          pick === 0
            ? up ? 'The units that a lower price would add bring less than the lower price takes away from all the others.' : 'With a higher price the firm would lose more through the missing buyers than it gains on those who stay.'
            : up ? 'The extra units bring more than the lower price costs.' : 'Enough buyers stay in spite of the higher price.',
          '**Points beyond the year:**',
          up
            ? '- **Rivals and lasting customers:** a lower price can win buyers who stay later. But rivals may answer with lower prices of their own.\n- **Room in the plant, and the way back:** more units need machines and people. If the rate falls again, a price once lowered is hard to raise.'
            : '- **Lasting customers:** buyers who are lost now may never come back, even if the rate recovers. For a time, a thinner margin can be worth it.\n- **Costs and markets:** a price policy only shares the damage. Inputs from the country of the buyers, other markets, or goods that buyers cannot easily replace lower the exposure itself.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Profit at the old rate: ${inr(before)}`),
      step(1, `Policy K: ${inr(near(after[0]))}`),
      step(1, `Policy L: ${inr(near(after[1]))}`),
      step(1, `Policy M: ${inr(near(after[2]))}`),
      step(1, `Exposure of ${fc(c, slopeOf(t))} a year`),
      step(1, `Policy ${LETTERS[pick]}, better by ${inr(near(best) - near(second))} than the next one`),
      step(1, 'Two points beyond the year, such as lasting customers, answers of rivals or room in the plant'),
    ],
    watch: [
      `The material is paid in ${c.many}: its cost in rupees moves with the rate.`,
      'A policy changes price and units. Fixed costs stay.',
      'The best profit of one year is not the only ground for a price.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, b] = [grab(s, /from ₹ ([\d.]+\d) to/), grab(s, /to ₹ ([\d.]+\d), and/)];
  const rows = (s.prompt.tables ?? [])[0]?.rows ?? [];
  const at = (i: number) => Number((rows[i]?.[1] ?? '').replaceAll(',', ''));
  const [n, m, k, f] = [at(0), at(2), at(3), at(4)];
  const of = (label: string) => {
    const price = printedRow(s, label)[0] as number;
    const text = (s.prompt.tables ?? [])[1]?.rows.find((r) => r[0] === label)?.[2] ?? '';
    const x = Number(/^(\d+)%/.exec(text)?.[1] ?? 0) * (text.endsWith('fewer') ? -1 : 1);
    return near(n * (1 + x / 100) * (price * b - m * b - k) - f);
  };
  const three = LETTERS.map((l) => of(`Policy ${l}`)) as [number, number, number];
  const before = n * (at(1) * a - m * a - k) - f;
  const sorted = [...three].sort((x, y) => y - x) as [number, number, number];
  return (s.answer[2]?.text ?? '').startsWith(`**(c) Advice: policy ${LETTERS[three.indexOf(sorted[0])]},`)
    && agrees(s, { before, k: three[0], l: three[1], m: three[2], open: (at(1) - m) * n, gap: sorted[0] - sorted[1] });
}

export const priceUnit = unitsFor('R20')(2, 'A new rate and three prices', 'Profit of an exporter before and after a lasting move of the rate under three price policies, its operating exposure, and a reasoned choice', { build: patient(build, 1500), verify });
