/** R03.d2: a stock or a need of goods, hedged with other futures in the ratio of least variance: lots, risk before and after, the actual result, and how to judge it. */
import { leastVarianceRatio, lotsFor } from '@/engine/markets/hedging';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { clearRound, money } from '@/generators/R/R03.shared';
import type { DeskSheet } from '../types';
import { amount, dec, patient, plainCheck, tidy } from './V32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASES = [
  { firm: 'Dakshin Castings', goods: 'brass', other: 'copper', unit: 'kg', lo: 560, hi: 680, lot: 1000 },
  { firm: 'Uttarayan Ladders', goods: 'aluminium alloy', other: 'aluminium', unit: 'kg', lo: 230, hi: 290, lot: 5000 },
  { firm: 'Vasudha Garments', goods: 'cotton yarn', other: 'cotton', unit: 'kg', lo: 240, hi: 300, lot: 5000 },
  { firm: 'Tarang Batteries', goods: 'lead alloy', other: 'lead', unit: 'kg', lo: 210, hi: 260, lot: 5000 },
] as const;
const TIES = [[0.8, 0.6], [0.85, 0.527], [0.9, 0.436], [0.95, 0.312]] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASES);
  const owner = rng.bool();
  const [r, root] = rng.pick(TIES);
  const spot = rng.step(c.lo, c.hi, 2);
  const futures = Math.round(spot * (0.85 + rng.next() * 0.35));
  const [s, f] = [Math.round(spot * rng.int(6, 11) / 100), Math.round(futures * rng.int(6, 11) / 100)];
  const units = c.lot * rng.int(16, 60);
  const h = leastVarianceRatio(r, s, f);
  const exact = lotsFor(units, c.lot, h);
  if (h < 0.5 || h > 1.3 || !clearRound(exact)) return null;
  const n = Math.round(exact);
  // The price moves in the direction that hurts, or in the other one.
  const hurts = rng.bool();
  const up = owner !== hurts;
  const move = Math.round(s * (0.7 + rng.next() * 0.9)) * (up ? 1 : -1);
  const futuresMove = Math.round((move / h) * (0.82 + rng.next() * 0.36));
  const side = owner ? 1 : -1;
  const goods = side * move * units;
  const paper = -side * futuresMove * n * c.lot;
  const total = goods + paper;
  const [risk, left] = [s * units, tidy(s * units * root)];
  if (!clean(risk, left, Math.abs(goods), Math.abs(paper)) || Math.abs(total) < 0.03 * Math.abs(goods) || Math.abs(total) > 0.5 * Math.abs(goods)) return null;
  const say = (x: number) => (x < 0 ? `a loss of ${inr(-x)}` : `a gain of ${inr(x)}`);
  return {
    prompt: {
      text: `${c.firm} ${owner ? `holds ${num(units)} ${c.unit} of ${c.goods}, to be sold in three months` : `needs ${num(units)} ${c.unit} of ${c.goods} in three months`}. There are no futures on ${c.goods}, so the treasurer looks at futures on ${c.other}. One lot has ${num(c.lot)} ${c.unit}.\n\nToday ${c.goods} costs ${money(spot)} per ${c.unit}, and the futures stand at ${money(futures)}. Over three months, the price of ${c.goods} changes with a standard deviation of ${money(s)} per ${c.unit}, and the futures price with one of ${money(f)}. The correlation is +${r}.\n\n(a) Should the firm buy or sell futures? How many lots leave the least risk? (2 marks)\n(b) Find the standard deviation of the result for the whole quantity, without the hedge and with it. (2 marks)\n(c) Three months later, ${c.goods} costs ${money(spot + move)} and the futures stand at ${money(futures + futuresMove)}. Find the result of goods, futures and both together, measured against the prices of today. (2 marks)\n(d) The chairman looks at the futures account only and says: “${paper < 0 ? 'The hedge was a mistake' : 'We should always deal in futures, they bring money'}.” What do you reply? (1 mark)`,
    },
    conventions: [
      'Hedge ratio of least variance = correlation × spread of the goods ÷ spread of the futures. Round to the nearest whole lot.',
      `Standard deviation left = spread of the goods × √(1 − correlation²). √(1 − ${r}²) = ${root}. Leave out interest, tax and dealing costs.`,
    ],
    checkpoints: [
      plainCheck('lots', 'Number of lots', n, 'Quantity × ratio ÷ units of one lot.'),
      amount('left', 'Standard deviation of the result with the hedge', left, 'The spread of the goods for the whole quantity, times the root.'),
      amount('goods', `${goods < 0 ? 'Loss' : 'Gain'} on the goods`, Math.abs(goods), owner ? 'The firm owns the goods.' : 'The firm has to buy the goods. A higher price is a loss.'),
      amount('futures', `${paper < 0 ? 'Loss' : 'Gain'} on the futures`, Math.abs(paper), 'Change of the futures price × lots × units of one lot.', (o) => Math.abs(futuresMove) * (o.lots ?? 0) * c.lot),
      amount('total', `${total < 0 ? 'Loss' : 'Gain'} on both together`, Math.abs(total), 'Take each result with its sign.', (o) => Math.abs((o.goods ?? 0) - (o.futures ?? 0))),
    ],
    answer: [
      { text: `**(a) Side and number**\nThe firm ${owner ? 'fears a falling price, so it **sells**' : 'fears a climbing price, so it **buys**'} futures.\nRatio: ${r} × ${money(s)} ÷ ${money(f)} = ${toDecimals(h, 4)}.\n${num(units)} × ${toDecimals(h, 4)} ÷ ${num(c.lot)} = ${toDecimals(exact, 2)}, so **${n} lots**.` },
      { text: `**(b) Risk**\nWithout the hedge: ${money(s)} × ${num(units)} = **${inr(risk)}**.\nWith it: ${inr(risk)} × ${root} = **${inr(left)}**. The rest is the **basis risk** of a cross hedge.` },
      {
        text: '**(c) What happened**',
        tables: [{ head: ['', 'Working', 'Result'], rows: [
          [`${c.goods[0]?.toUpperCase()}${c.goods.slice(1)}`, `${move < 0 ? '−' : '+'}${money(Math.abs(move))} × ${num(units)}${owner ? '' : ', to be paid by the firm'}`, `${goods < 0 ? 'Loss' : 'Gain'} ${inr(Math.abs(goods))}`],
          ['Futures', `${futuresMove < 0 ? '−' : '+'}${money(Math.abs(futuresMove))} × ${n} × ${num(c.lot)}, ${owner ? 'sold' : 'bought'}`, `${paper < 0 ? 'Loss' : 'Gain'} ${inr(Math.abs(paper))}`],
          ['**Together**', '', `**${total < 0 ? 'Loss' : 'Gain'} ${inr(Math.abs(total))}**`],
        ] }],
      },
      { text: `**(d) Reply**\n${paper < 0
        ? `The futures lost ${inr(-paper)} because the price moved in favour of the firm. The goods brought ${say(goods)}. Nobody knew this three months ago. With the opposite move, the futures would have saved the firm. **The hedge did its work**: the whole result changed by ${inr(Math.abs(total))} only, and without it by ${inr(Math.abs(goods))}.`
        : `The futures gained ${inr(paper)} only because the price moved against the firm: the goods brought ${say(goods)}. Together there is ${say(total)}. Had the price moved the other way, the futures would have lost. **They are a cover and no source of profit**, so more futures than the ${n} lots would be a bet.`}` },
    ],
    guide: [
      step(1, `${owner ? 'Sale' : 'Purchase'} of futures, with the reason`),
      step(1, `Ratio ${toDecimals(h, 2)} and ${n} lots`),
      step(1, `Risk without the hedge: ${inr(risk)}`),
      step(1, `Risk with the hedge: ${inr(left)}`),
      step(1, `Goods: ${say(goods)}`),
      step(1, `Futures: ${say(paper)}. Together: ${say(total)}`),
      step(1, 'Reply: goods and futures belong together, and the aim is a steady result'),
    ],
    watch: [
      'The spread of the goods stands on top, that of the futures below.',
      owner ? 'Whoever owns goods sells futures.' : 'For a buyer, a higher price of the goods is a loss.',
      'The futures are counted in lots after rounding, not with the exact ratio.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const side = t.includes(' holds ') ? 1 : -1;
  const [q, lot, s0, f0, sg, sf, r, s1, f1] = [/(?:holds|needs) ([\d,]+) /, /One lot has ([\d,]+) /, /costs ₹ ([\d,]+) per/, /futures stand at ₹ ([\d,]+)\. Over/, /deviation of ₹ ([\d,]+) per/, /with one of ₹ ([\d,]+)\./, /correlation is \+([\d.]+\d)/, /costs ₹ ([\d,]+) and the futures/, /futures stand at ₹ ([\d,]+)\. Find/].map((re) => dec(s, re)) as [number, number, number, number, number, number, number, number, number];
  const lots = Math.round((q * r * sg) / sf / lot);
  const root = Number(/= (0\.\d+)\. Leave/.exec(s.conventions.join(' '))?.[1]);
  const [goods, futures] = [side * (s1 - s0) * q, side * (f0 - f1) * lots * lot];
  const words = s.answer.map((x) => x.text).join('\n');
  return Math.abs(root - Math.sqrt(1 - r * r)) < 6e-4 && words.includes(side > 0 ? 'so it **sells** futures' : 'so it **buys** futures') && words.includes(futures < 0 ? 'The hedge did its work' : 'They are a cover')
    && agrees(s, { lots, left: tidy(sg * q * root), goods: Math.abs(goods), futures: Math.abs(futures), total: Math.abs(goods + futures) });
}

export const goodsUnit = unitsFor('R03')(2, 'No futures on these goods', 'Cross hedge in the ratio of least variance: side, lots, risk before and after, the actual result, and a reply to the chairman', { build: patient(build, 3000), verify });
