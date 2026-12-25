/** V31.d1: a full question on three plans over two moves of an index: trades, end values, dealing costs, a sudden fall, and the plan that fits a family. */
import { table } from '@/content/rich';
import { buyAndHold, constantMix, constantProportion, fallToFloor } from '@/engine/investment/allocation';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, at, cells, grab, inr, near, patient, pickPerson, plain, rate, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;
/** Part in shares, floor as a part of the total, multiple: each line starts all three plans alike. */
const STARTS = [[0.6, 0.7, 2], [0.5, 0.75, 2], [0.4, 0.8, 2], [0.6, 0.8, 3], [0.45, 0.85, 3], [0.6, 0.85, 4], [0.5, 0.8, 2.5]] as const;
const FAMILIES = [
  { tell: 'must be able to pay the sum named below as the floor for a clinic at any time', fits: 'floor' },
  { tell: 'lives on a safe pension, has no date for this money, and wants the same share of risk at any wealth', fits: 'mix' },
] as const;
const signed = (x: number) => (x < 0 ? `sell for ${inr(-x)}` : `buy for ${inr(x)}`);

function build(rng: Rng): DeskSheet | null {
  const [w, f, m] = rng.pick(STARTS);
  const total = rng.int(4, 40) * 5 * LAKH;
  const [a, b] = [rng.pick([-25, -20, -10, 10, 20, 25]), rng.pick([-25, -20, -10, 10, 20, 25])];
  const from = rng.pick([1000, 2000, 5000, 8000, 10_000, 20_000]);
  const levels = [from, from * (1 + a / 100), from * (1 + a / 100) * (1 + b / 100)];
  const floor = total * f;
  const hold = buyAndHold(total, total * w, [a, b]);
  const mix = constantMix(total, w, [a, b]);
  const prop = constantProportion(total, floor, m, [a, b]);
  const [mid, mixMid, propMid] = [at(hold, 1), at(mix, 1), at(prop, 1)];
  const ends = [at(hold, 2).total, at(mix, 2).total, at(prop, 2).total] as const;
  if (!whole(floor, total * w, ...levels, mid.total, mixMid.trade, propMid.trade, ...ends) || propMid.shares > 0.95 * propMid.total) return null;
  const fee = rng.pick([0.2, 0.25, 0.4, 0.5]);
  const [feeMix, feeProp] = [Math.abs(mixMid.trade) * (fee / 100), Math.abs(propMid.trade) * (fee / 100)];
  if (!whole(feeMix, feeProp)) return null;
  const family = rng.pick(FAMILIES);
  const who = pickPerson(rng);
  const turn = a * b < 0;
  const word = (x: number) => (x < 0 ? 'fell' : 'rose');
  const best = turn ? 'The constant mix' : 'The constant proportion plan';
  const byFloor = family.fits === 'floor';
  return {
    prompt: {
      text: `${who} has ${inr(total)} for an index fund and treasury bills and ${family.tell}. Three plans are on the table. All of them start with ${plain(w * 100)}% in the index fund:\n- **Buy and hold:** no trades.\n- **Constant mix:** back to ${plain(w * 100)}% after every move.\n- **Constant proportion:** a floor of ${inr(floor)} and a multiple of ${plain(m)}, put right after every move.\n\n(a) Show that the constant proportion plan starts with the same sum in the fund. What are the portfolios worth on the first date, and which trades do the last two plans make then?\n(b) What is each plan worth on the second date?\n(c) Explain the order in which they end. What would you expect if the second move had gone in the other direction?\n(d) Each trade costs ${rate(fee)} of its size. How much do the trades of the first date cost, and does this change the order?\n(e) Which sudden fall, right at the start, would break the floor of the constant proportion plan?\n(f) Which plan do you advise for ${who}, and what should ${who} know about it?`,
      tables: [table(['Date', 'Index'], [['Start', plain(at(levels, 0))], ['First date', plain(at(levels, 1))], ['Second date', plain(at(levels, 2))]])],
    },
    conventions: ['The fund follows the index exactly. The treasury bills keep their value in this short time.', 'Leave dealing costs out of (a) to (c). Ignore tax.'],
    checkpoints: [
      amount('mid', 'Worth of each plan on the first date', near(mid.total), 'All three are still alike. Only the fund has moved.'),
      amount('mixTrade', 'Size of the trade of the constant mix', near(Math.abs(mixMid.trade)), 'Fixed part × new total, against the fund held now.', (o) => near(Math.abs(w * (o.mid ?? 0) - total * w * (1 + a / 100)))),
      amount('propTrade', 'Size of the trade of the constant proportion plan', near(Math.abs(propMid.trade)), 'Multiple × new cushion, against the fund held now.', (o) => near(Math.abs(m * ((o.mid ?? 0) - floor) - total * w * (1 + a / 100)))),
      amount('hold', 'Buy and hold on the second date', near(ends[0]), 'First sum in the fund × both moves, and the bills.'),
      amount('mix', 'Constant mix on the second date', near(ends[1]), 'The second move works on the fund after the trade.'),
      amount('prop', 'Constant proportion plan on the second date', near(ends[2]), 'The second move works on the fund after the trade.'),
    ],
    answer: [
      { text: `**(a) Start and first date**\nConstant proportion: ${plain(m)} × (${inr(total)} − ${inr(floor)}) = ${inr(near(total * w))}, which is ${plain(w * 100)}% of the total.\nThe index ${word(a)} by ${Math.abs(a)}%. Fund: ${inr(near(total * w * (1 + a / 100)))}. With ${inr(near(total * (1 - w)))} in bills, each portfolio is worth **${inr(near(mid.total))}**.\n- **Constant mix:** ${plain(w * 100)}% of this is ${inr(near(mixMid.shares))}, so **${signed(near(mixMid.trade))}**.\n- **Constant proportion:** ${plain(m)} × ${inr(near(mid.total - floor))} = ${inr(near(propMid.shares))}, so **${signed(near(propMid.trade))}**.` },
      {
        text: `**(b) Second date**\nThe index ${word(b)} by ${Math.abs(b)}% from the first date.`,
        tables: [table(['Plan', 'Fund after the trade (₹)', 'Bills (₹)', 'Fund on the second date (₹)', 'Total (₹)'], ([['Buy and hold', mid], ['Constant mix', mixMid], ['Constant proportion', propMid]] as const).map(([n, s], i) => [n, inr(near(s.shares)).slice(2), inr(near(s.safe)).slice(2), inr(near(s.shares * (1 + b / 100))).slice(2), `**${inr(near(at(ends, i))).slice(2)}**`]))],
      },
      { text: `**(c) The order**\n${turn ? 'The index turned. The constant mix had traded against the first move, so it comes first. The constant proportion plan had followed the first move and comes last.' : 'The index went on in the same direction. The constant proportion plan had followed the first move, so it comes first. The constant mix had traded against it and comes last.'} Buy and hold did nothing and ends between them.\nWith a second move in the other direction, ${turn ? 'the constant proportion plan would lead and the constant mix would come last' : 'the constant mix would lead and the constant proportion plan would come last'}.` },
      { text: `**(d) Dealing costs**\n- Constant mix: ${rate(fee)} of ${inr(near(Math.abs(mixMid.trade)))} = **${inr(near(feeMix))}**\n- Constant proportion: ${rate(fee)} of ${inr(near(Math.abs(propMid.trade)))} = **${inr(near(feeProp))}**\n\n${best} leads buy and hold by ${inr(near(Math.max(ends[1], ends[2]) - ends[0]))}, so the order stays. Over many small moves, such costs add up.` },
      { text: `**(e) A sudden fall**\nCushion ÷ fund = ${inr(near(total - floor))} ÷ ${inr(near(total * w))} = 1 ÷ ${plain(m)}. A fall of more than **${rate(fallToFloor(total, floor, total * w), 1)}** before anybody can trade breaks the floor.` },
      {
        text: byFloor
          ? `**(f) Advice: the constant proportion plan**\n${who} must not fall below ${inr(floor)}. Only this plan sells on the way down to protect the sum. ${who} should know its price: each turn of the index costs money, and after a deep fall little is left in the fund when prices rise again. ${1 - w >= f ? '' : `Buy and hold protects only the ${inr(near(total * (1 - w)))} in bills.`} The order of (b) is no reason for the choice, as nobody knows the next moves.`
          : `**(f) Advice: the constant mix**\n${who} needs no floor and can wait. The same part at risk at any wealth is just what this plan keeps. ${who} should know its price: in a long fall it goes on buying and does worse than the two others, and in a long rise it lags behind. The order of (b) is no reason for the choice, as nobody knows the next moves.`,
      },
    ],
    guide: [
      step(1, `Same start for all, and ${inr(near(mid.total))} on the first date`),
      step(1, `Trades of ${inr(near(Math.abs(mixMid.trade)))} and ${inr(near(Math.abs(propMid.trade)))}, each with its direction`),
      step(1, 'Three totals on the second date'),
      step(1, 'Order explained by a turn or a trend, and the other case'),
      step(1, `Costs of ${inr(near(feeMix))} and ${inr(near(feeProp))}, too small to change the order`),
      step(0.5, `Fall of ${rate(fallToFloor(total, floor, total * w), 1)} as 1 ÷ multiple`),
      step(1, `Advice from the needs of this person: ${byFloor ? 'constant proportion' : 'constant mix'}`),
      step(0.5, 'The price of this plan, told openly'),
    ],
    watch: [
      'Before you work out a trade, let the fund move with the index.',
      'The two rules trade in opposite directions.',
      'Choose the plan by the needs of the person, and not by the result of two dates.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const [total, w, floor, m] = [/has ₹ ([\d,]+) for/, /start with ([\d.]+)%/, /a floor of ₹ ([\d,]+)/, /a multiple of ([\d.]+),/].map((x) => grab(s, x)) as [number, number, number, number];
  const [x, y, z] = cells(s, 1) as [number, number, number];
  const [p, q] = [y / x, z / y];
  const part = w / 100;
  const fund = total * part * p;
  const mid = fund + total * (1 - part);
  const [mixFund, propFund] = [part * mid, m * (mid - floor)];
  const need = FAMILIES.find((k) => t.includes(k.tell));
  return Math.abs(m * (total - floor) - total * part) < 1e-6 && need !== undefined
    && answerTextOf(s).includes(need.fits === 'floor' ? 'Advice: the constant proportion plan' : 'Advice: the constant mix')
    && agrees(s, { mid: near(mid), mixTrade: near(Math.abs(mixFund - fund)), propTrade: near(Math.abs(propFund - fund)), hold: near(fund * q + mid - fund), mix: near(mixFund * q + mid - mixFund), prop: near(propFund * q + mid - propFund) });
}

export const plansUnit = wholeQuestion(unitsFor('V31')(1, 'Three plans and two moves of the index', 'Trades and end values of buy and hold, a constant mix and a constant proportion plan, dealing costs, a sudden fall, and the plan that fits', { build: patient(build, 4000), verify }));
