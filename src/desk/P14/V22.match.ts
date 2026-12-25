/** V22.d2: two zero coupon bonds for one payment. The split, a jump of the yield, the final day, the match renewed, and a rival plan. */
import { pvFactor } from '@/engine/finance/investment';
import { shareOfLonger } from '@/engine/investment/duration';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FIRMS = [['Kaveri Shipping', 'a new barge'], ['Chitrakut Printers', 'a new press'], ['Hemavati Dairy', 'a new cold store'], ['Nubra Tourism', 'a second hotel'], ['Pamba Spices', 'a new mill'], ['Sirsi Timber', 'a new saw line']] as const;
const four = (x: number) => toDecimals(x, 4);

function build(rng: Rng): DeskSheet | null {
  const [firm, what] = rng.pick(FIRMS);
  const [h, a, b] = [rng.int(4, 6), rng.int(1, 2), rng.int(9, 12)];
  const y = rng.int(7, 10);
  const other = y + rng.pick([-2, 2]);
  const due = rng.int(40, 160) * 1_00_000;
  const v = (r: number, t: number) => pvFactor(r, t, 4);
  const need = near(due * v(y, h));
  const w = shareOfLonger(h, a, b);
  const long = near(need * w);
  const short = need - long;
  const longNow = near((long * v(other, b)) / v(y, b));
  const shortNow = near((short * v(other, a)) / v(y, a));
  const after = longNow + shortNow;
  const end = near(after / v(other, h));
  const rival = near(near((need * v(other, a)) / v(y, a)) / v(other, h));
  const rose = other > y;
  const want = near(after * w);
  const move = Math.abs(want - longNow);
  const gap = Math.abs(rival - due);
  if (end - due < due * 0.0008 || gap < due * 0.02 || move < need * 0.01 || (want > longNow) !== rose || rival > due !== rose) return null;
  return {
    prompt: {
      text: `${firm} must pay ${inr(due)} for ${what} in exactly ${h} years. It wants to put the money for this aside today. Two safe zero coupon bonds are on offer: bond S is repaid in ${a} ${a === 1 ? 'year' : 'years'}, bond L in ${b} years. All yields are ${y}% a year now.\n\n(a) How much money is needed today? Split it between S and L so that the payment is protected against a move of the yields.\n(b) The day after the purchase, all yields jump to ${other}%. What are the bonds worth then?\n(c) No other jump follows. What do the bonds bring on the day of payment? Compare with the sum due.\n(d) The treasurer had wanted to put all the money into bond S, and to renew it at the yield of that day. What would this plan have brought on the day of payment?\n(e) How much money must be moved right after the jump, and in which direction, so that the match holds again?\n(f) What do you say to the board about the two plans, and about the limits of the match?`,
      tables: [{ caption: 'Present value of ₹ 1', head: ['Rate', ...[a, h, b].map((t) => `After ${t} ${t === 1 ? 'year' : 'years'}`)], rows: [y, other].map((r) => [`${r}%`, ...[a, h, b].map((t) => four(v(r, t)))]) }],
    },
    conventions: ['Yields are compounded once a year. Bonds can be bought in any amount. Ignore tax and costs of dealing.', 'Use the factors given, and divide by a factor where money grows. Round each sum to the nearest rupee.'],
    checkpoints: [
      amount('need', 'Money needed today', need, 'The sum due, taken back to today.'),
      amount('long', 'Money for bond L', long, 'The average duration has to be as long as the time until the payment.', (own) => (own.need ?? 0) * w, 0.001),
      amount('after', 'Worth of both bonds after the jump', after, 'What is repaid does not change. Only the rate does.', (own) => ((own.long ?? 0) * v(other, b)) / v(y, b) + (((own.need ?? 0) - (own.long ?? 0)) * v(other, a)) / v(y, a), 0.001),
      amount('end', 'In hand on the day of payment', end, 'From the jump on, all money earns the new yield.', (own) => (own.after ?? 0) / v(other, h), 0.0005),
      amount('gap', `Plan of the treasurer: ${rose ? 'surplus' : 'shortfall'} on the day of payment`, gap, `Bond S first, then ${h - a} years at the new yield.`, (own) => Math.abs(((own.need ?? 0) * v(other, a)) / v(y, a) / v(other, h) - due), 0.006),
      amount('move', 'Money to be moved after the jump', move, 'Use the split of (a) on the new worth, and compare with what is in bond L now.', (own) => Math.abs((own.after ?? 0) * w - ((own.long ?? 0) * v(other, b)) / v(y, b)), 0.008),
    ],
    answer: [
      { text: `**(a) Money and split**\n${inr(due)} × ${four(v(y, h))} = **${inr(need)}**.\nA zero coupon bond has a duration as long as its life: ${a} and ${b} years. Part for L: (${h} − ${a}) ÷ (${b} − ${a}) = ${h - a} ÷ ${b - a}.\nBond L: ${num(need)} × ${h - a} ÷ ${b - a} = **${inr(long)}**. Bond S: ${inr(short)}.` },
      {
        text: `**(b) After the jump to ${other}%**`,
        tables: [{
          head: ['Bond', 'Paid (₹)', 'Working', 'Worth now (₹)'],
          rows: [
            ['S', num(short), `÷ ${four(v(y, a))} × ${four(v(other, a))}`, num(shortNow)],
            ['L', num(long), `÷ ${four(v(y, b))} × ${four(v(other, b))}`, num(longNow)],
            ['**Both**', num(need), '', `**${num(after)}**`],
          ],
        }],
      },
      { text: `**(c) Day of payment**\n${num(after)} ÷ ${four(v(other, h))} = **${inr(end)}**. This covers the ${inr(due)} and leaves ${inr(end - due)}. ${rose ? 'The bonds lost worth at once, but the higher yield made up for it by this day.' : 'The bonds gained worth at once, and this made up for the lower yield until this day.'} The small surplus comes from convexity: the two bonds lie on both sides of the horizon.` },
      { text: `**(d) Plan of the treasurer**\n${num(need)} ÷ ${four(v(y, a))} × ${four(v(other, a))} ÷ ${four(v(other, h))} = ${inr(rival)}. This is **${inr(gap)}** ${rose ? 'more' : 'less'} than the sum due.` },
      { text: `**(e) A new match**\nBond L should hold ${num(after)} × ${h - a} ÷ ${b - a} = ${inr(want)}. It is worth ${inr(longNow)}, as it reacted most to the jump. So **${inr(move)}** ${rose ? 'must go from bond S into bond L' : 'must go from bond L into bond S'}.` },
      {
        text: [
          '**(f) To the board**',
          `- **The match is the plan for a fixed payment.** It brings the sum due whether yields rise or fall, as a change of the price and a change of the interest roughly cancel out.`,
          rose
            ? `- **The plan of the treasurer is a bet on rising yields.** This time it would have won ${inr(gap)}. Had yields fallen by as much, a like sum would be missing for ${what}.`
            : `- **The plan of the treasurer is a bet on rising yields.** This time it would have lost ${inr(gap)}. A rise by as much would have brought a like surplus, but the firm needs the sum due and not a chance of more.`,
          '- **Limits.** The match has to be renewed after each large move and as time goes by. It guards only against moves that are the same for short and long yields, and not against an issuer that fails to pay. A zero coupon bond that is repaid on the very day would need no care at all, if one can be had.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Money needed today: ${inr(need)}`),
      step(1, `Durations of ${a} and ${b} years, and ${inr(long)} for bond L`),
      step(1, `Both bonds worth ${inr(after)} after the jump`),
      step(1, `${inr(end)} on the day of payment, enough for the sum due`),
      step(1, `Plan of the treasurer: ${inr(gap)} ${rose ? 'too much' : 'too little'}`),
      step(1, `${inr(move)} moved into bond ${rose ? 'L' : 'S'}`),
      step(1, 'Match against bet, and two limits of the match'),
    ],
    watch: [
      'The duration of a zero coupon bond needs no sum: it is the time until its only payment.',
      'After the jump, the sums repaid stay as they are. Take them back at the new rate.',
      'Weights are market values, so a jump of the yield changes them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [due, h, a, b, y, other] = [/must pay ₹ ([\d,]+\d)/, /in exactly (\d+) years/, /bond S is repaid in (\d+) year/, /bond L in (\d+) years/, /yields are (\d+)%/, /jump to (\d+)%/].map((x) => grab(s, x)) as [number, number, number, number, number, number];
  const t = s.prompt.tables?.[0];
  const v = (r: number, k: number) => Number(t?.rows.find((x) => x[0] === `${r}%`)?.[t.head.findIndex((x) => x === `After ${k} ${k === 1 ? 'year' : 'years'}`)]);
  const need = near(due * v(y, h));
  // Money in S and L solves S + L = need and a × S + b × L = h × need.
  const long = near((need * h - need * a) / (b - a));
  const l2 = near((long / v(y, b)) * v(other, b));
  const s2 = near(((need - long) / v(y, a)) * v(other, a));
  const all = near(near((need / v(y, a)) * v(other, a)) / v(other, h));
  const move = near(((l2 + s2) * (h - a)) / (b - a)) - l2;
  return (s.answer[4]?.text ?? '').includes(move > 0 ? 'from bond S into bond L' : 'from bond L into bond S')
    && agrees(s, { need, long, after: l2 + s2, end: near((l2 + s2) / v(other, h)), gap: Math.abs(all - due), move: Math.abs(move) });
}

export const matchUnit = unitsFor('V22')(2, 'Two bonds for one payment', 'Split by duration, a jump of the yield, the sum on the day of payment, a rival plan, and the match renewed', { build: patient(build, 400), verify });
