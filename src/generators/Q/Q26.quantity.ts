/**
 * Q26 Fisher's quantity index from a basket (c4). The verify takes another route: the value ratio
 * divided by Fisher's price ratio.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import {
  BASE_100,
  BASKET_HEAD,
  INDEX,
  INDEX_2DP,
  PRICES_PER_UNIT,
  TOWNS,
  KEEPERS,
  aggregates,
  basket,
  basketRows,
  crossTotal,
  err,
  idx,
  mcqMeta,
  numericMcq,
  person,
  readBasket,
  roundSafe,
  rupees,
  shows,
  withRetries,
  yearPair,
  type McqBody,
} from './Q26.shared';

// ---------------------------------------------------------------- c4: Fisher's quantity index from a basket

export const fisherQuantityTemplate: Template<McqQuestion> = {
  ...mcqMeta('fisher-quantity-index', 'c4', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const rows = basket(rng, 3, { qtyLo: 0.6, qtyHi: 1.7 });
    const [y0, y1] = yearPair(rng);
    const a = aggregates(rows);
    const fq = Math.sqrt(a.qLaspeyres * a.qPaasche);
    const answer = roundSafe(fq, 2);
    if (answer === null) return null;
    const text = rng.pick([
      `${person(rng)} wants the change in the volume of a household’s purchases in ${rng.pick(TOWNS)}. Find Fisher’s ideal quantity index for ${y1} with ${y0} as the base year.`,
      `From the basket below, work out Fisher’s quantity index for ${y1} on base ${y0} = 100.`,
      `For ${rng.pick(KEEPERS)}, what is Fisher’s ideal quantity index for ${y1}, base ${y0}?`,
    ]);
    return numericMcq(rng, {
      prompt: rich(text, [table(BASKET_HEAD(y0, y1), basketRows(rows))]),
      conventions: [BASE_100, PRICES_PER_UNIT, INDEX_2DP],
      hints: [
        'In a quantity index the prices are the weights: Laspeyres’ uses p₀, Paasche’s uses p₁.',
        'Fisher’s quantity index = √(Σq₁p₀ ÷ Σq₀p₀ × Σq₁p₁ ÷ Σq₀p₁) × 100.',
      ],
      working: [
        { title: 'Laspeyres’ quantity index', text: `${rupees(a.p0q1)} ÷ ${rupees(a.p0q0)} × 100 = ${idx(a.qLaspeyres)}` },
        { title: 'Paasche’s quantity index', text: `${rupees(a.p1q1)} ÷ ${rupees(a.p1q0)} × 100 = ${idx(a.qPaasche)}` },
        { title: 'Fisher’s quantity index', text: `√(${idx(a.qLaspeyres)} × ${idx(a.qPaasche)}) = ${idx(answer)}` },
      ],
      explanation: `Fisher’s quantity index is the geometric mean of Laspeyres’ and Paasche’s quantity indices: ${idx(answer)}.`,
      answer,
      errors: [
        err(a.qPaasche, 'Stopped at Paasche’s quantity index.', 'Fisher’s index is the square root of Laspeyres’ times Paasche’s.', true),
        err(a.fisher, 'Worked out Fisher’s price index instead.', 'A quantity index lets the quantities change and keeps prices as weights.'),
        err(a.qLaspeyres, 'Stopped at Laspeyres’ quantity index.', 'Fisher’s index is the square root of Laspeyres’ times Paasche’s.'),
        err(a.value, 'Gave the value index.', 'The value index mixes the change in prices with the change in quantities.'),
      ],
      format: INDEX,
    });
  }),
  verify(q) {
    const { p0, q0, p1, q1 } = readBasket(q);
    // Another route: value ratio ÷ Fisher's price ratio.
    const value = crossTotal(p1, q1) / crossTotal(p0, q0);
    const price = Math.sqrt((crossTotal(p1, q0) / crossTotal(p0, q0)) * (crossTotal(p1, q1) / crossTotal(p0, q1)));
    return shows(q, (value / price) * 100);
  },
};
