/**
 * E05 templates on the market: equilibrium from a schedule and from linear functions (c7) and
 * the effect of shifts with figures (c8). Each verify
 * reads the schedule or functions back and tests the shown answer by substituting it.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import {
  GOODS,
  LINEAR_MARKET,
  MARKET_FIXED,
  RUPEES,
  answerText,
  count,
  demandText,
  err,
  figureMcq,
  isWhole,
  market,
  mcqMeta,
  readDemand,
  readSigned,
  readSupply,
  rowOf,
  rupees,
  showsValue,
  supplyText,
  textMcq,
  unitsFormat,
  withRetries,
  type Good,
  type McqBody,
} from './E05.shared';

const pairText = (p: number, q: number, units: string) => `${rupees(p)} and ${count(q)} ${units}`;

// ---------------------------------------------------------------- c7: equilibrium from a schedule

/** A five-price schedule whose quantities meet at row `at`. */
function schedule(rng: Parameters<Template['generate']>[0], good: Good, at: number) {
  const p0 = good.prices[0] as number;
  const h = Math.round(p0 * rng.pick([0.1, 0.2, 0.25]));
  const fall = rng.step(40, 200, 20);
  const rise = rng.step(40, 200, 20);
  const qe = rng.step(800, 3000, 20);
  const prices = [0, 1, 2, 3, 4].map((i) => p0 + i * h);
  const qd = [0, 1, 2, 3, 4].map((i) => qe - (i - at) * fall);
  const qs = [0, 1, 2, 3, 4].map((i) => qe + (i - at) * rise);
  return { prices, qd, qs, fall, rise };
}

export const scheduleEquilibriumTemplate: Template<McqQuestion> = {
  ...mcqMeta('equilibrium-from-schedule', 'c7', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const good = rng.pick(GOODS);
    const at = rng.pick([1, 2, 3]);
    const { prices, qd, qs } = schedule(rng, good, at);
    const u = good.units;
    const pr = (i: number) => prices[i] as number;
    const correct = pairText(pr(at), qd[at] as number, u);
    const table1 = table(
      [`Price (per ${good.unit})`, `Quantity demanded (${u})`, `Quantity supplied (${u})`],
      prices.map((p, i) => [rupees(p), count(qd[i] as number), count(qs[i] as number)]),
    );
    return textMcq(rng, {
      prompt: rich(`The weekly demand and supply schedules for ${good.name} in a market are shown below. What are the equilibrium price and quantity?`, [table1]),
      conventions: [MARKET_FIXED],
      hints: ['Look for the price at which the two quantities are equal.'],
      working: [{ title: 'Equal quantities', text: `At ${rupees(pr(at))}, buyers want ${count(qd[at] as number)} and sellers offer ${count(qs[at] as number)}.` }],
      explanation: `Only at ${rupees(pr(at))} is the amount buyers want equal to the amount sellers offer. Above that price there is excess supply, and below it excess demand.`,
      correct,
      errors: [
        err(pairText(pr(at + 1), qs[at + 1] as number, u), 'Stopped at a price where sellers offer more than buyers want.', 'At that price there is excess supply, so the price would fall.', true),
        err(pairText(pr(at - 1), qd[at - 1] as number, u), 'Stopped at a price where buyers want more than sellers offer.', 'At that price there is excess demand, so the price would rise.'),
        err(pairText(pr(4), qs[4] as number, u), 'Took the highest quantity sellers offer.', 'Equilibrium needs buyers and sellers to agree, not the highest offer.'),
        err(pairText(pr(0), qd[0] as number, u), 'Took the highest quantity buyers want.', 'Equilibrium needs buyers and sellers to agree, not the largest demand.'),
      ],
    });
  }),
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows.length ?? 0;
    for (let r = 0; r < rows; r++) {
      const [p, qd, qs] = rowOf(q, r) as [number, number, number];
      if (qd === qs) return answerText(q).startsWith(`${rupees(p)} and ${count(qd)} `);
    }
    return false;
  },
};

// ---------------------------------------------------------------- c7: equilibrium from functions

export const equilibriumPriceTemplate: Template<McqQuestion> = {
  ...mcqMeta('equilibrium-price-from-functions', 'c7', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const good = rng.pick(GOODS);
    const m = market(rng, good);
    if (m === null) return null;
    const { a, b, c, d, pe, qe } = m;
    return figureMcq(rng, {
      prompt: rich(`In a competitive market for ${good.name}, ${demandText(a, b)} and ${supplyText(-c, d)}. What is the equilibrium price?`),
      conventions: [LINEAR_MARKET],
      hints: ['At equilibrium, Qd = Qs.', 'Collect the P terms on one side and the plain numbers on the other.'],
      working: [
        { title: 'Set Qd = Qs', text: `${count(a)} − ${b}P = −${count(c)} + ${d}P` },
        { title: 'Collect terms', text: `${count(a)} + ${count(c)} = ${b}P + ${d}P, so ${count(a + c)} = ${b + d}P` },
        { title: 'Price', text: `P = ${count(a + c)} ÷ ${b + d} = ${count(pe)}` },
      ],
      explanation: `At ${rupees(pe)} both functions give ${count(qe)} units, so the market clears there.`,
      answer: pe,
      errors: [
        err((a - c) / (b + d), 'Dropped the minus sign on the supply intercept.', `Moving −${count(c)} across the equals sign makes it +${count(c)}.`, true),
        err(a / (b + d), 'Left out the supply intercept.', 'Every plain number in the two functions counts.'),
        err((a + c) / d, 'Left out the slope of the demand function.', 'Both P terms are collected on one side.'),
        err((a + c) / b, 'Left out the slope of the supply function.', 'Both P terms are collected on one side.'),
        err((a + c) / Math.abs(d - b), 'Subtracted the slopes.', `−${b}P moves across as +${b}P, so the slopes are added.`),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const t = q.prompt.text;
    const [a, b] = readDemand(t);
    const [i, d] = readSupply(t);
    const p = readSigned(answerText(q));
    return Math.abs(a - b * p - (i + d * p)) < 1e-6;
  },
};

export const equilibriumQuantityTemplate: Template<McqQuestion> = {
  ...mcqMeta('equilibrium-quantity-from-functions', 'c7', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const good = rng.pick(GOODS);
    const m = market(rng, good);
    if (m === null) return null;
    const { a, b, c, d, pe, qe } = m;
    const slipPrice = (a - c) / (b + d);
    return figureMcq(rng, {
      prompt: rich(`In a competitive market for ${good.name}, ${demandText(a, b)} and ${supplyText(-c, d)}. What is the equilibrium quantity?`),
      conventions: [LINEAR_MARKET],
      hints: ['First find the price at which Qd = Qs.', 'Then put that price into either function.'],
      working: [
        { title: 'Equilibrium price', text: `P = (${count(a)} + ${count(c)}) ÷ (${b} + ${d}) = ${count(pe)}` },
        { title: 'Check in demand', text: `${count(a)} − ${b} × ${count(pe)} = ${count(qe)}` },
        { title: 'Check in supply', text: `−${count(c)} + ${d} × ${count(pe)} = ${count(qe)}` },
      ],
      explanation: `The market clears at ${rupees(pe)}, where both functions give ${count(qe)} units.`,
      answer: qe,
      errors: [
        err(d * pe, 'Left out the supply intercept when substituting.', `Supply at ${rupees(pe)} is ${d} × ${count(pe)} − ${count(c)}.`, true),
        err(a - b * slipPrice, 'Used a price found with the wrong sign on the supply intercept.', `Moving −${count(c)} across the equals sign makes it +${count(c)}.`),
        err(b * pe, 'Took only the price term of the demand function.', `Demand at ${rupees(pe)} is ${count(a)} − ${b} × ${count(pe)}.`),
        err(a + c, 'Added the two intercepts and stopped.', 'That sum is only a step towards the price.'),
        err(d * slipPrice - c, 'Put a price with the wrong sign on the supply intercept into the supply function.', `Moving −${count(c)} across the equals sign makes it +${count(c)}.`),
        err(a - d * pe, 'Used the slope of supply in the demand function.', `Demand at ${rupees(pe)} is ${count(a)} − ${b} × ${count(pe)}.`),
        err(b * pe - c, 'Used the slope of demand in the supply function.', `Supply at ${rupees(pe)} is ${d} × ${count(pe)} − ${count(c)}.`),
        err((d * a) / (b + d) - c, 'Left out the supply intercept when solving for the price, then used the supply function.', 'Every plain number counts when the price is found.'),
        err(a + b * pe, 'Added the price term in the demand function.', 'The price term of demand carries a minus sign.'),
      ],
      format: unitsFormat('units'),
    });
  }),
  verify(q) {
    const t = q.prompt.text;
    const [a, b] = readDemand(t);
    const [i, d] = readSupply(t);
    // Cramer's rule on Q + bP = a and Q − dP = i.
    return showsValue(q, (a * d + i * b) / (b + d));
  },
};

export const excessAtPriceTemplate: Template<McqQuestion> = {
  ...mcqMeta('excess-demand-or-supply-at-a-price', 'c7', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const good = rng.pick(GOODS);
    const m = market(rng, good);
    if (m === null) return null;
    const { a, b, c, d, pe } = m;
    const above = rng.bool();
    const p = pe + (above ? 1 : -1) * pe * rng.pick([0.1, 0.2]);
    if (!isWhole(p)) return null;
    const qd = a - b * p;
    const qs = d * p - c;
    if (qd <= 0 || qs <= 0) return null;
    const gap = Math.abs(qd - qs);
    const name = above ? 'supply' : 'demand';
    const way = above ? 'fall' : 'rise';
    const option = (kind: string, n: number, w: string) => `Excess ${kind} of ${count(n)} units; the price tends to ${w}`;
    const correct = option(name, gap, way);
    return textMcq(rng, {
      prompt: rich(`In a competitive market for ${good.name}, ${demandText(a, b)} and ${supplyText(-c, d)}. The price stands at ${rupees(p)}. What is the position of the market?`),
      conventions: [LINEAR_MARKET],
      hints: ['Find Qd and Qs at this price.', 'Sellers left with stock cut the price; buyers who cannot get the good bid it up.'],
      working: [
        { title: 'Quantity demanded', text: `${count(a)} − ${b} × ${count(p)} = ${count(qd)}` },
        { title: 'Quantity supplied', text: `−${count(c)} + ${d} × ${count(p)} = ${count(qs)}` },
        { title: 'Gap', text: `${count(Math.max(qd, qs))} − ${count(Math.min(qd, qs))} = ${count(gap)}` },
      ],
      explanation: above
        ? `Sellers offer ${count(gap)} units more than buyers want, so the price tends to fall towards ${rupees(pe)}.`
        : `Buyers want ${count(gap)} units more than sellers offer, so the price tends to rise towards ${rupees(pe)}.`,
      correct,
      errors: [
        err(option(above ? 'demand' : 'supply', gap, above ? 'rise' : 'fall'), 'Mixed up excess demand and excess supply.', above ? 'Qs is above Qd, so there is excess supply.' : 'Qd is above Qs, so there is excess demand.', true),
        err(option(name, gap, above ? 'rise' : 'fall'), 'Moved the price the wrong way.', above ? 'Excess supply pushes the price down.' : 'Excess demand pushes the price up.'),
        err(option(name, qd + qs, way), 'Added the two quantities.', 'The excess is the gap between them.'),
        err(option(name, above ? qs : qd, way), 'Gave one side of the market instead of the gap.', 'The excess is the difference between the two quantities.'),
      ],
    });
  }),
  verify(q) {
    const t = q.prompt.text;
    const [a, b] = readDemand(t);
    const [i, d] = readSupply(t);
    const p = Number(/stands at ₹ ([\d,]+)/.exec(t)?.[1]?.replace(/,/g, ''));
    const qd = a - b * p;
    const qs = i + d * p;
    const want = qs > qd ? 'Excess supply' : 'Excess demand';
    const dir = qs > qd ? 'fall' : 'rise';
    const n = Math.abs(qd - qs);
    return answerText(q) === `${want} of ${count(n)} units; the price tends to ${dir}`;
  },
};

// ---------------------------------------------------------------- c8: a shift shown in a schedule

export const scheduleShiftTemplate: Template<McqQuestion> = {
  ...mcqMeta('new-equilibrium-from-schedule', 'c8', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const good = rng.pick(GOODS);
    const at = rng.pick([1, 2, 3]);
    const { prices, qd, qs, fall, rise } = schedule(rng, good, at);
    const up = rng.bool();
    const delta = (up ? 1 : -1) * (fall + rise);
    const after = qs.map((x) => x + delta);
    if (after.some((x) => x <= 0)) return null;
    const to = up ? at - 1 : at + 1;
    const u = good.units;
    const pr = (i: number) => prices[i] as number;
    const q2 = qd[to] as number;
    const why = up ? 'a better method of production' : 'a rise in input prices';
    return textMcq(rng, {
      prompt: rich(`Because of ${why}, the supply of ${good.name} changes as shown below. Demand does not change. What are the new equilibrium price and quantity?`, [
        table(
          [`Price (per ${good.unit})`, `Quantity demanded (${u})`, `Old quantity supplied (${u})`, `New quantity supplied (${u})`],
          prices.map((p, i) => [rupees(p), count(qd[i] as number), count(qs[i] as number), count(after[i] as number)]),
        ),
      ]),
      conventions: [MARKET_FIXED],
      hints: ['Compare the demand column with the new supply column.'],
      working: [
        { title: 'Old equilibrium', text: `${rupees(pr(at))}, where both quantities are ${count(qd[at] as number)}` },
        { title: 'New equilibrium', text: `${rupees(pr(to))}, where demand and new supply are both ${count(q2)}` },
      ],
      explanation: `Supply ${up ? 'increases' : 'decreases'}, so the price ${up ? 'falls' : 'rises'} to ${rupees(pr(to))} and the quantity ${up ? 'rises' : 'falls'} to ${count(q2)} ${u}.`,
      correct: pairText(pr(to), q2, u),
      errors: [
        err(pairText(pr(at), qd[at] as number, u), 'Read the old equilibrium.', 'The old supply column no longer applies.', true),
        err(pairText(pr(at), after[at] as number, u), 'Kept the old price and read the new supply.', 'At the old price the market no longer clears, so the price moves.'),
        err(pairText(pr(to), qs[to] as number, u), 'Used the new price with the old supply column.', 'The quantity at the new equilibrium comes from the new supply column.'),
      ],
    });
  }),
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows.length ?? 0;
    for (let r = 0; r < rows; r++) {
      const [p, qd, , qs2] = rowOf(q, r) as [number, number, number, number];
      if (qd === qs2) return answerText(q).startsWith(`${rupees(p)} and ${count(qd)} `);
    }
    return false;
  },
};

// ---------------------------------------------------------------- c8: shifts with functions

export const demandShiftTemplate: Template<McqQuestion> = {
  ...mcqMeta('new-equilibrium-after-demand-shift', 'c8', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const good = rng.pick(GOODS);
    const m = market(rng, good);
    if (m === null) return null;
    const { a, b, c, d, pe, qe } = m;
    const k = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const up = rng.bool();
    const s = (b + d) * k;
    if (!up && qe - d * k <= 0) return null;
    const p2 = up ? pe + k : pe - k;
    const q2 = up ? qe + d * k : qe - d * k;
    const a2 = up ? a + s : a - s;
    return figureMcq(rng, {
      prompt: rich(`In a competitive market for ${good.name}, ${demandText(a, b)} and ${supplyText(-c, d)}. A change in buyers’ tastes ${up ? 'raises' : 'lowers'} the quantity demanded by ${count(s)} units at every price, and supply does not change. What is the new equilibrium price?`),
      conventions: [LINEAR_MARKET],
      hints: [`The new demand function is Qd = ${count(a2)} − ${b}P.`, 'Set it equal to the unchanged supply function.'],
      working: [
        { title: 'New demand', text: `Qd = ${count(a2)} − ${b}P` },
        { title: 'New equilibrium', text: `${count(a2)} + ${count(c)} = ${b + d}P, so P = ${count(p2)}` },
        { title: 'New quantity', text: `${count(a2)} − ${b} × ${count(p2)} = ${count(q2)}` },
      ],
      explanation: `The old price was ${rupees(pe)}. The shift of ${count(s)} units is shared between a price change and a quantity change, giving ${rupees(p2)} and ${count(q2)} units.`,
      answer: p2,
      errors: [
        err(pe, 'Gave the old equilibrium price.', 'The demand curve has shifted, so the market clears at another price.', true),
        err(up ? pe + s / b : pe - s / b, 'Held the quantity at the old level and read the price from the new demand function.', 'The new price must satisfy the supply function too.'),
        err(up ? pe + s / d : pe - s / d, 'Moved the quantity by the whole shift and read the price from the supply function.', 'The new price is found by solving both functions together.'),
        err(up ? pe - k : pe + k, 'Moved the price the wrong way.', up ? 'Higher demand raises the price.' : 'Lower demand reduces the price.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const t = q.prompt.text;
    const [a, b] = readDemand(t);
    const [i, d] = readSupply(t);
    const s = Number(/by ([\d,]+) units at every/.exec(t)?.[1]?.replace(/,/g, ''));
    const a2 = /raises the quantity/.test(t) ? a + s : a - s;
    const p = readSigned(answerText(q));
    return Math.abs(a2 - b * p - (i + d * p)) < 1e-6;
  },
};
