/** R06.d3: two periods. A European and an American put for a holding, the point of early use, and a choice between two offers. */
import type { Rng } from '@/generators/rng';
import { onTree, oneStep } from '@/engine/markets/optionModels';
import { innerValue } from '@/engine/markets/optionPayoff';
import { movesText, pickStep, q as chance, ratePct } from '@/generators/R/R06.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, grab, patient, pickPerson, pickShare } from './R04.kit';
import { p2, tidyTo } from './R06.kit';

const two = (x: number): string => p2(x).replace('₹ ', '');

function build(rng: Rng): DeskSheet | null {
  const s = rng.pick([200, 300, 400, 500, 600, 800]);
  const m = pickStep(rng);
  const k = Math.round((s * rng.pick([1, 1.05, 1.1])) / 10) * 10;
  const q = chance(m);
  const [hi, lo] = [tidyTo(s * m.up), tidyTo(s * m.down)];
  const ends = [s * m.up ** 2, s * m.up * m.down, s * m.down ** 2].map(tidyTo) as [number, number, number];
  const pays = ends.map((e) => tidyTo(innerValue('put', e, k))) as [number, number, number];
  const [keepHi, keepLo] = [oneStep('put', hi, k, m), oneStep('put', lo, k, m)];
  const useLo = k - lo;
  const [euro, amer] = [onTree('put', s, k, m, 2), onTree('put', s, k, m, 2, true)];
  const n = rng.pick([1000, 2000, 3000]);
  // Whole prices, a middle end that pays, early use after a fall only.
  if (![hi, lo].every(Number.isInteger) || !ends.every((e) => Number.isInteger(tidyTo(e * 2))) || pays[1] === 0 || useLo - keepLo < 1 || innerValue('put', hi, k) >= keepHi || k - s >= amer || amer - euro < 1.5) return null;
  const buyAmerican = rng.bool();
  const euroAsk = Math.ceil(euro) + 1;
  const extra = amer - euro;
  const more = buyAmerican ? Math.floor(extra) - (Number.isInteger(extra) ? 1 : 0) : Math.ceil(extra) + rng.int(1, 3);
  const ask = euroAsk + more;
  if (more < 1 || Math.abs(more - extra) < 0.4 || extra * n < 1001) return null;
  const [who, firm] = [pickPerson(rng), pickShare(rng)];
  const [kept, all] = [Math.round(keepLo * n), Math.round(amer * n)];
  const europe = Math.round(euro * n);
  return {
    prompt: {
      text: `${who} holds ${num(n)} shares of ${firm} and wants to protect them for six months with ${num(n)} puts at ${inr(k)}. The share costs ${inr(s)}. In each of two periods of three months it can only ${movesText(m)}. The risk-free rate is ${ratePct(m)}% a period. No dividend is due.\n\nA bank offers two kinds of put with this exercise price and date: a European one for ${inr(euroAsk)} a share and an American one for ${inr(ask)}. The American put may be used today, after three months or after six.\n\n(a) Draw up the tree of share prices and find the risk-neutral chance of a rise.\n(b) What is the European put worth?\n(c) What is the American put worth? Where is it used early, and why?\n(d) Which of the two offers do you advise, judged by the value for the money? What else should ${who} think about?`,
    },
    conventions: ['Ignore tax and dealing costs. The share can also be sold short.', `Show values per share with two decimal places, and round amounts for all ${num(n)} shares to whole rupees at the end.`],
    checkpoints: [
      amount('euro', `Value of ${num(n)} European puts`, europe, 'Average the three pay-offs with risk-neutral chances. The middle end has two ways. Discount for both periods.', undefined, 0.002),
      amount('kept', `Value of ${num(n)} puts after a fall, if they are kept`, kept, 'One step back from the two lower ends.', undefined, 0.002),
      amount('amer', `Value of ${num(n)} American puts today`, all, 'After a fall the higher sum counts: use or keep.', (own) => europe + ((1 - q) * (Math.max(useLo * n, own.kept ?? 0) - (own.kept ?? 0))) / m.growth, 0.002),
      amount('gap', 'Worth of the right to early use, for all puts', Math.round(extra * n), 'American less European.', (own) => (own.amer ?? 0) - (own.euro ?? 0), 0.004),
    ],
    answer: [
      {
        text: `**(a) Tree**\nChance of a rise: (${m.growth} − ${m.down}) ÷ (${m.up} − ${m.down}) = **${tidyTo(q)}**. Fall: ${tidyTo(1 - q)}.`,
        tables: [{ caption: 'Share price and pay-off of the put (₹)', head: ['Today', 'After 3 months', 'After 6 months', 'Pay-off'], rows: [['', '', num(ends[0]), num(pays[0])], ['', num(hi), '', ''], [num(s), '', num(ends[1]), num(pays[1])], ['', num(lo), '', ''], ['', '', num(ends[2]), num(pays[2])]] }],
      },
      { text: `**(b) European put**\nAfter a rise: (${tidyTo(q)} × ${pays[0]} + ${tidyTo(1 - q)} × ${pays[1]}) ÷ ${m.growth} = ${p2(keepHi)}.\nAfter a fall: (${tidyTo(q)} × ${pays[1]} + ${tidyTo(1 - q)} × ${pays[2]}) ÷ ${m.growth} = ${p2(keepLo)}. For all puts **${inr(kept)}**.\nToday: (${tidyTo(q)} × ${two(keepHi)} + ${tidyTo(1 - q)} × ${two(keepLo)}) ÷ ${m.growth} = **${p2(euro)}**. For all puts **${inr(europe)}**.` },
      { text: `**(c) American put**\nAfter a rise: use brings ${inr(Math.max(0, k - hi))}, keeping ${p2(keepHi)}. Keep.\nAfter a fall: use brings ${k} − ${lo} = **${inr(useLo)}**, keeping only ${p2(keepLo)}. **Use.**\nToday: (${tidyTo(q)} × ${two(keepHi)} + ${tidyTo(1 - q)} × ${useLo}) ÷ ${m.growth} = **${p2(amer)}**. Use at once would bring ${inr(k - s)}, so the put is kept today. For all puts **${inr(all)}**.\nEarly use pays after a fall because the exercise price of ${inr(k)} then earns interest for three months. This is worth more than the chance that is given up.` },
      { text: `**(d) Advice**\nThe right to early use is worth ${two(amer)} − ${two(euro)}, or **${inr(Math.round(extra * n))}** for all puts. The bank asks ${inr(ask)} − ${inr(euroAsk)} = ${inr(more)} more a share, or ${inr(more * n)}. **${buyAmerican ? 'The American put is the better offer:' : 'The European put is the better offer:'}** the extra right costs ${buyAmerican ? 'less' : 'more'} than it is worth.\nOther points: both offers cost more than the value from the tree, so protection has a price: ${inr(euroAsk * n)} or ${inr(ask * n)}, which is lost if the share does not fall. The values rest on two moves of fixed size. With larger swings both puts would be worth more. And an American put helps only a holder who really watches the share and uses the put in time.` },
    ],
    guide: [
      step(1, 'Tree of prices, pay-offs and the risk-neutral chance'),
      step(1, 'Values after three months, if the put is kept'),
      step(1, `European put: ${inr(europe)} for all`),
      step(1, 'Use and keep compared at each point'),
      step(1, `American put: ${inr(all)} for all`),
      step(0.5, 'Reason for early use: interest on the exercise price'),
      step(1, 'Extra price compared with the worth of the extra right; choice'),
      step(0.5, 'Another sensible point on cost or on the limits of the tree'),
    ],
    watch: [
      'Compare use and keep at each point, today included.',
      'The middle end can be reached in two ways.',
      'Do not compare the two prices alone. Compare what is paid more with what is worth more.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [n, k, spot] = [grab(s, /holds ([\d,]+) shares/), grab(s, /puts at ₹ ([\d,]+)\./), grab(s, /The share costs ₹ ([\d,]+)\./)];
  const [e, a] = [grab(s, /European one for ₹ ([\d,]+) a share/), grab(s, /American one for ₹ ([\d,]+)\./)];
  const [u, d, g] = [1 + grab(s, /rise by ([\d.]+)%/) / 100, 1 - grab(s, /fall by ([\d.]+)%/) / 100, 1 + grab(s, /rate is ([\d.]+)%/) / 100];
  const p = (g - d) / (u - d);
  const pay = (x: number) => Math.max(0, k - x);
  const [up, down] = [(p * pay(spot * u * u) + (1 - p) * pay(spot * u * d)) / g, (p * pay(spot * u * d) + (1 - p) * pay(spot * d * d)) / g];
  const value = (x: number, y: number) => (p * x + (1 - p) * y) / g;
  const [euro, amer] = [value(up, down), Math.max(k - spot, value(Math.max(up, pay(spot * u)), Math.max(down, pay(spot * d))))];
  return (s.answer[3]?.text ?? '').includes(`The ${amer - euro > a - e ? 'American' : 'European'} put is the better offer`) && agrees(s, { euro: Math.round(euro * n), kept: Math.round(down * n), amer: Math.round(amer * n), gap: Math.round((amer - euro) * n) });
}

export const earlyUnit = unitsFor('R06')(3, 'European or American put for a holding', 'A tree of two periods, both puts, the point of early use, and a choice between two offers', { build: patient(build, 3000), verify });
