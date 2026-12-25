/** R09.d1: a whole question. A loan that is still to come: fair forward rate, forward rate agreement and settlement, the same hedge with futures, and a choice by the worst case. */
import { contractsFor, forwardSimple, settlementSum, tickWorth } from '@/engine/markets/rateContracts';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { Checkpoint, DeskSheet } from '../types';
import { BANKS, CRORE, FIRMS, bps, crores, firm } from './R08.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const NEEDS = ['to cover its costs before the busy season', 'to bridge the time until a large customer pays', 'to pay for new equipment before a term loan is ready', 'to pay for repairs that are planned for that time'] as const;
const p2 = (bp: number) => toDecimals(bp / 100, 2);
const TICK = tickWorth(CRORE, 3);

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(FIRMS);
  const bank = rng.pick(BANKS);
  const [a, len] = rng.pick([[3, 6], [4, 6], [6, 6], [2, 6], [3, 9], [6, 3]] as const);
  const b = a + len;
  const sum = rng.int(3, 16) * 5 * CRORE;
  const s = rng.int(125, 150) * 5;
  const l = s + rng.int(3, 12) * 5 * rng.pick([1, 1, -1]);
  const fair = forwardSimple(s / 100, a / 12, l / 100, b / 12) * 100;
  const q = Math.ceil(fair / 5) * 5 + rng.int(1, 4) * 5;
  const m = rng.int(8, 30) * 5;
  const inPrice = q - rng.int(1, 6) * 5;
  const ref = q + rng.int(10, 28) * 5 * (rng.bool(0.6) ? 1 : -1);
  const inEnd = ref + rng.pick([-3, -2, -1, 1, 2, 3]) * 5;
  const fear = rng.int(1, 6) * 5;
  const on = (bp: number) => (sum * bp * len) / 120_000;
  const daily = Math.round((sum * rng.int(1, 5)) / 1e8) * 10_000;
  const settle = settlementSum(sum, ref / 100, q / 100, len / 12);
  const n = contractsFor(sum, len, CRORE, 3);
  const [fixed, gain] = [on(q + m), n * (inEnd - inPrice) * TICK];
  const hedged = on(ref + m) - gain;
  const worst = on(inPrice + fear + m) + daily;
  const gap = worst - fixed;
  if (!firm(fair) || !firm(settle) || [fixed, gain, hedged, worst].some((x) => !Number.isInteger(near(x)) || Math.abs(x - Math.round(x)) > 1e-4) || Math.abs(gap) < on(3) || daily === 0) return null;
  const up = ref > q;
  const won = gain > 0;
  const agree = gap > 0;
  const checkpoints: Checkpoint[] = [
    plainCheck('fair', 'Fair forward rate, in basis points (1.25% is 125)', near(fair), 'One long step has to cost as much as two short ones.', undefined, 1),
    amount('fixed', 'Interest cost in all with the forward rate agreement', near(fixed), 'What does the lender ask for above the reference rate?'),
    amount('settle', 'Payment on the settlement date', near(Math.abs(settle)), 'The payment comes at the start of the period, the interest at its end.', undefined, 0.002),
    amount('gain', `${won ? 'Gain' : 'Loss'} on the futures`, near(Math.abs(gain)), 'Number of contracts, steps of 0.01, and the worth of one step.'),
    amount('hedged', 'Interest cost in all with the futures', near(hedged), 'Interest to the lender, with the result of the futures.', (own) => on(ref + m) - (won ? 1 : -1) * (own.gain ?? 0)),
    amount('gap', 'Difference between both ways in the worst case', near(Math.abs(gap)), 'Take the rate in the futures price of today, and add what may go wrong.', (own) => Math.abs(worst - (own.fixed ?? 0))),
  ];
  return {
    prompt: {
      text: `${who} will borrow ${crores(sum)} in ${a} months, for ${len} months, ${rng.pick(NEEDS)}. The lender will charge the reference rate + ${bps(m)}. Today, money costs ${bps(s)} a year for ${a} months and ${bps(l)} a year for ${b} months. ${bank} sells a ${a} × ${b} forward rate agreement at ${bps(q)}. Futures on the three-month reference rate stand at ${p2(10_000 - inPrice)}, and one contract stands for ${crores(CRORE)}.\n\n(a) Work out the fair forward rate. What does it say about the offer of ${bank}?\n(b) ${who} buys the agreement. How much will the loan cost in rupees, and why is this known today?\n(c) After ${a} months, the reference rate is ${bps(ref)}. Find the payment under the agreement, and say who pays. Show that the cost of (b) is reached.\n(d) Suppose that ${who} had used futures for a full hedge, and that these stand at ${p2(10_000 - inEnd)} on the day of the loan. State the side and the number of contracts, the result, and the interest cost in all. Why does it differ from the rate that the first futures price promised?\n(e) Go back to the day of the choice. ${who} wants the way with the lower cost in the **worst case**. With futures, it reckons that the reference rate may be up to ${bps(fear)} above the rate in the futures price when it closes them, and that finding cash for the daily margin costs up to ${inr(daily)}. Advise ${who}, and name one more point for each tool.`,
    },
    conventions: [
      'Interest is simple, and a month counts as one twelfth of a year.',
      'The agreement is settled at the start of the loan, discounted at the reference rate. The payment is placed or borrowed at the reference rate until the interest on the loan is due.',
      'The futures price is 100 less the yearly rate in per cent. Leave out interest on the result of the futures.',
      'Do not round before the end of a step. Round sums to the nearest rupee.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**(a) Fair forward rate**',
          `(1 + ${bps(l)} × ${b} ÷ 12) ÷ (1 + ${bps(s)} × ${a} ÷ 12) = ${toDecimals(1 + (l * b) / 120_000, 6)} ÷ ${toDecimals(1 + (s * a) / 120_000, 6)} = ${toDecimals((1 + (l * b) / 120_000) / (1 + (s * a) / 120_000), 6)}.`,
          `For a year: ${toDecimals(((1 + (l * b) / 120_000) / (1 + (s * a) / 120_000) - 1) * 100, 4)}% × 12 ÷ ${len} = ${bps(near(fair))}, or **${num(near(fair))}** basis points.`,
          `${bank} asks ${bps(q)}, which is ${bps(q - near(fair))} more. This is its pay for the deal, and its price for the risk that ${who} fails.`,
        ].join('\n'),
      },
      { text: `**(b) Cost with the agreement**\n${bps(q)} + ${bps(m)} = ${bps(q + m)} a year. ${crores(sum)} × ${bps(q + m)} × ${len} ÷ 12 = **${inr(near(fixed))}**.\nThe loan costs reference rate + ${bps(m)}. The agreement brings the reference rate and costs ${bps(q)}. So the reference rate drops out, whatever it will be.` },
      {
        text: [
          '**(c) Settlement**',
          `Difference at the end of the period: ${crores(sum)} × (${bps(Math.max(ref, q))} − ${bps(Math.min(ref, q))}) × ${len} ÷ 12 = ${inr(near(on(Math.abs(ref - q))))}.`,
          `Discounted: ${inr(near(on(Math.abs(ref - q))))} ÷ (1 + ${bps(ref)} × ${len} ÷ 12) = **${inr(near(Math.abs(settle)))}**. The rate has ${up ? `risen, so **${bank} pays**` : `fallen, so **${who} pays**`}.`,
          `Until the interest is due, the payment grows back to ${inr(near(on(Math.abs(ref - q))))}. Interest to the lender: ${crores(sum)} × ${bps(ref + m)} × ${len} ÷ 12 = ${inr(near(on(ref + m)))}. ${up ? 'Less' : 'Plus'} ${inr(near(on(Math.abs(ref - q))))}, this makes ${inr(near(fixed))}, as in (b).`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) The same loan with futures**',
          `A later borrower **sells**, as the price falls when rates rise. Number: ${num(sum / CRORE)} × ${len} ÷ 3 = **${num(n)} contracts**. A step of 0.01 is worth ${inr(CRORE)} × 0.01% ÷ 4 = ${inr(TICK)}.`,
          `Price: from ${p2(10_000 - inPrice)} to ${p2(10_000 - inEnd)}, or ${num(Math.abs(inEnd - inPrice))} steps ${won ? 'down' : 'up'}. ${num(n)} × ${num(Math.abs(inEnd - inPrice))} × ${inr(TICK)} = **${inr(near(Math.abs(gain)))}**, a ${won ? 'gain' : 'loss'} for the seller.`,
          `Cost: ${inr(near(on(ref + m)))} ${won ? '−' : '+'} ${inr(near(Math.abs(gain)))} = **${inr(near(hedged))}**.`,
          `The first price stood for ${bps(inPrice)}, and so for a cost of ${bps(inPrice + m)} with the margin, or ${inr(near(on(inPrice + m)))}. At the end, the reference rate is ${bps(ref)}, but the futures price stands for ${bps(inEnd)}. This **basis** of ${bps(Math.abs(ref - inEnd))} was not covered. It made the loan ${ref > inEnd ? 'dearer' : 'cheaper'} by ${inr(near(on(Math.abs(ref - inEnd))))}.`,
        ].join('\n'),
      },
      {
        text: '**(e) The worst case**',
        tables: [{
          caption: 'Highest cost that has to be expected (₹)',
          head: ['Item', 'Forward rate agreement', 'Futures'],
          rows: [
            ['Rate a year', bps(q + m), `${bps(inPrice)} + ${bps(fear)} + ${bps(m)} = ${bps(inPrice + fear + m)}`],
            ['Interest', num(near(fixed)), num(near(on(inPrice + fear + m)))],
            ['Cost of daily margin', '—', num(daily)],
            ['**In all**', `**${num(near(fixed))}**`, `**${num(near(worst))}**`],
          ],
        }],
      },
      {
        text: [
          `**${who} should ${agree ? 'buy the forward rate agreement' : 'sell the futures'}.** In the worst case, this way is cheaper by **${inr(near(Math.abs(gap)))}**.`,
          agree
            ? `The futures price promises a lower rate, ${bps(inPrice)} against ${bps(q)}. But the lead of ${bps(q - inPrice)} is not enough to pay for the basis and the margin.`
            : `Futures promise ${bps(inPrice)} against ${bps(q)}. This lead of ${bps(q - inPrice)} pays for the basis and the margin, even if both turn out as bad as feared.`,
          `- **For the agreement:** it is made for just this sum and these dates, and no cash is needed before the loan starts.\n- **For futures:** the clearing house stands behind them, so ${who} does not depend on ${bank}. They can also be closed on any day if the loan is not needed.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Fair rate of ${bps(near(fair))} out of the two rates, and the offer of ${bps(q)} judged by it`),
      step(1, `Cost of ${inr(near(fixed))}, with the margin, and the reason why the reference rate drops out`),
      step(1, `Payment of ${inr(near(Math.abs(settle)))}, discounted at the reference rate, with the payer named`),
      step(0.5, 'Proof that loan and settlement together give the cost of (b)'),
      step(1, `${num(n)} contracts sold, and a ${won ? 'gain' : 'loss'} of ${inr(near(Math.abs(gain)))}`),
      step(1, `Cost of ${inr(near(hedged))} with futures, and the basis as the reason for the difference`),
      step(1, `Worst case of both ways, ${inr(near(Math.abs(gap)))} apart, and clear advice`),
      step(0.5, 'One more point for each tool'),
    ],
    watch: [
      'A borrower buys the agreement but sells the futures. Say why.',
      `Fit the number of contracts to the time as well: ${len} months against three.`,
      'Compare the tools with what was known on the day of the choice, and not with what came later.',
    ],
  };
}

function verify(x: DeskSheet): boolean {
  const at = (re: RegExp) => grab(x, re);
  const [a, len] = [at(/crore in (\d+) months/), at(/months, for (\d+) months/)];
  const N = at(/borrow ₹ (\d+) crore/) * CRORE;
  const [m, s, l, q, ref] = [at(/reference rate \+ ([\d.]+)%/), at(/money costs ([\d.]+)%/), at(/and ([\d.]+)% a year for/), at(/agreement at ([\d.]+)%/), at(/reference rate is ([\d.]+)%/)];
  const [p0, p1] = [at(/rate stand at ([\d.]+\d),/), at(/these stand at ([\d.]+\d) on/)];
  const [fear, daily] = [at(/up to ([\d.]+)% above/), at(/costs up to ₹ ([\d,]+\d)\./)];
  const k = (N * len) / 1200;
  const fair = (((1200 + l * (a + len)) / (1200 + s * a) - 1) * 1200) / len;
  const [fixed, worst] = [k * (q + m), k * (100 - p0 + fear + m) + daily];
  const gain = (p0 - p1) * k;
  return (x.answer[5]?.text ?? '').includes(worst > fixed ? 'should buy the forward rate agreement' : 'should sell the futures')
    && (x.answer[2]?.text ?? '').includes(ref > q ? 'risen, so' : 'fallen, so')
    && agrees(x, { fair: near(fair * 100), fixed: near(fixed), settle: near(Math.abs((k * (ref - q)) / (1 + (ref * len) / 1200))), gain: near(Math.abs(gain)), hedged: near(k * (ref + m) - gain), gap: near(Math.abs(worst - fixed)) });
}

export const wholeUnit = wholeQuestion(unitsFor('R09')(1, 'A loan that is still to come', 'Fair forward rate, settlement of an agreement, the same hedge with futures, and a choice by the worst case', { build: patient(build, 400), verify }));
