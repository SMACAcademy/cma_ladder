/** R05.d2: a moderate rise. A call alone, a bull spread with calls and one with puts. */
import type { Rng } from '@/generators/rng';
import { legsOf, netPremium, pickBoard, profile, resultAt } from '@/generators/R/R05.shared';
import { bought } from '@/engine/markets/optionPayoff';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, patient, pickPerson, pickShare, plainNumber, rowsIn } from './R04.kit';

const QUOTES = 'Premiums';

function build(rng: Rng): DeskSheet | null {
  const b = pickBoard(rng, 400, 900);
  if (b === null) return null;
  const [who, firm] = [pickPerson(rng), pickShare(rng)];
  const lot = rng.pick([100, 200, 400, 500]);
  const [lo, , hi] = b.strikes;
  const width = hi - lo;
  const alone = [bought('call', lo, b.calls[0])];
  const [calls, puts] = [legsOf('bullCalls', b), legsOf('bullPuts', b)];
  const [paid, got] = [netPremium(calls), -netPremium(puts)];
  const target = hi + rng.pick([-10, 0, 10]);
  const ends = [lo - 40, b.spot, hi, hi + 60];
  if (paid === width - paid || got === width - got || paid + got === width && rng.bool(0.5)) return null;
  const cross = hi + b.calls[2];
  const line = (legs: Parameters<typeof resultAt>[0]) => ends.map((e) => cell(resultAt(legs, e) * lot));
  const rows = [line(alone), line(calls), line(puts)];
  const at = (legs: Parameters<typeof resultAt>[0]) => resultAt(legs, target) * lot;
  const [ta, tc, tp] = [at(alone), at(calls), at(puts)];
  if (tc <= 0 || tc <= ta || [paid, width - paid, got, width - got].some((x) => x * lot < 201)) return null;
  const better = tc === tp ? 'Both spreads bring the same' : tc > tp ? 'The spread with calls is slightly ahead' : 'The spread with puts is slightly ahead';
  const [evenC, evenP] = [profile(calls).even[0] as number, profile(puts).even[0] as number];
  return {
    prompt: {
      text: `One share of ${firm} costs ${inr(b.spot)}. ${who} expects it to rise to about ${inr(target)} in the next three months, and hardly further. The options of the table are European and end in three months. One contract is for ${lot} shares. ${who} compares, with one contract of each option:\n- **A:** buy the call at ${inr(lo)}.\n- **B:** a bull spread with calls at ${inr(lo)} and ${inr(hi)}.\n- **C:** a bull spread with puts at ${inr(lo)} and ${inr(hi)}.\n\n(a) Say which options are bought and written under B and C, and what ${who} pays or receives today.\n(b) Find the largest gain, the largest loss and the break-even price of B and C.\n(c) Show the results of A, B and C at ${ends.map((e) => inr(e)).join(', ')}.\n(d) Above which price does A do better than B? Advise ${who}.`,
      tables: [{ caption: `${QUOTES} per share (₹)`, head: ['Exercise price', 'Call', 'Put'], rows: b.strikes.map((k, i) => [num(k), num(b.calls[i] as number), num(b.puts[i] as number)]) }],
    },
    conventions: ['Ignore interest on the premiums, dividends, margins, tax and dealing costs.', 'Give amounts for one contract of each option.'],
    checkpoints: [
      amount('paid', 'Net premium paid under B', paid * lot, 'The bought call is the dearer one.'),
      amount('gain', 'Largest gain under B', (width - paid) * lot, 'Both calls are used. What is left of the distance between the two prices?', (own) => width * lot - (own.paid ?? 0)),
      amount('got', 'Net premium received under C', got * lot, 'Here the dearer put is written.'),
      amount('loss', 'Largest loss under C', (width - got) * lot, 'Both puts are used. The premium softens the loss.', (own) => width * lot - (own.got ?? 0)),
      amount('cross', 'Share price above which A beats B', cross, 'What does the written call bring, and from where on does it cost more than that?'),
    ],
    answer: [
      { text: `**(a) Set-up**\nB: buy the call at ${inr(lo)} (−${b.calls[0]}), write the call at ${inr(hi)} (+${b.calls[2]}). Paid: ${paid} × ${lot} = **${inr(paid * lot)}**.\nC: buy the put at ${inr(lo)} (−${b.puts[0]}), write the put at ${inr(hi)} (+${b.puts[2]}). Received: ${got} × ${lot} = **${inr(got * lot)}**.\nFor comparison, A costs ${b.calls[0]} × ${lot} = ${inr(b.calls[0] * lot)}.` },
      {
        text: `**(b) Limits**\nThe exercise prices are ${inr(width)} apart, or ${inr(width * lot)} for a contract.`,
        tables: [{ caption: 'For one contract (₹)', head: ['Spread', 'Largest gain', 'Largest loss', 'Break-even price'], rows: [
          ['B, calls', `**${num((width - paid) * lot)}** (at ${num(hi)} or above)`, `${num(paid * lot)} (at ${num(lo)} or below)`, `${num(lo)} + ${paid} = ${num(evenC)}`],
          ['C, puts', `${num(got * lot)} (at ${num(hi)} or above)`, `**${num((width - got) * lot)}** (at ${num(lo)} or below)`, `${num(hi)} − ${got} = ${num(evenP)}`],
        ] }],
      },
      { text: '**(c) Results at expiry**', tables: [{ caption: 'Gain or loss (₹)', head: ['Share price', 'A: call alone', 'B: calls', 'C: puts'], rows: ends.map((e, i) => [num(e), ...rows.map((r) => r[i] as string)]) }] },
      { text: `**(d) A or B, and advice**\nB is A with a written call at ${inr(hi)}. That call brings ${inr(b.calls[2])} and begins to cost more above ${hi} + ${b.calls[2]} = **${inr(cross)}**. Only above this price does A do better.\nAt the expected price of ${inr(target)} A brings ${cell(ta)}, B ${cell(tc)} and C ${cell(tp)}. **A bull spread fits the view better than the call alone.** It gives up a rise that ${who} does not expect, and in return it costs less and gains from a lower price on.\n${better}. The choice between B and C depends on cash and margin: B has to be paid for today. C brings in money, but ${who} must deposit margin for the written put.${rng.bool() ? ' Both can lose money: if the share falls, the largest loss is a likely result.' : ' If the view is wrong and the share falls, both reach their largest loss.'}` },
    ],
    guide: [
      step(1, 'B and C: lower exercise price bought, higher one written'),
      step(1, `Net premiums: ${inr(paid * lot)} paid and ${inr(got * lot)} received`),
      step(1, 'Largest gain and loss of both spreads'),
      step(0.5, 'Break-even prices of both spreads'),
      step(1, 'Results of A at the four prices'),
      step(1, 'Results of B and C, flat outside the two exercise prices'),
      step(0.5, `A beats B only above ${inr(cross)}`),
      step(1, 'Advice that follows from the view, with the point of cash and margin'),
    ],
    watch: [
      'A bull spread buys the lower exercise price, with calls and with puts.',
      'Money received at the start is the largest gain of C and no sure gain.',
      'Largest gain and largest loss add up to the distance between the exercise prices.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = rowsIn(s, QUOTES).map((r) => r.map(plainNumber)) as [number, number, number][];
  const lot = grab(s, /contract is for (\d+) shares/);
  const [[lo, cl, pl], , [hi, ch, ph]] = q as [[number, number, number], unknown, [number, number, number]];
  const b = (e: number) => Math.max(0, e - lo) - cl - Math.max(0, e - hi) + ch;
  const c = (e: number) => Math.max(0, lo - e) - pl - Math.max(0, hi - e) + ph;
  const table = s.answer[2]?.tables?.[0]?.rows ?? [];
  return table.length === 4 && table.every((r) => { const e = plainNumber(r[0]); return r[1] === cell((Math.max(0, e - lo) - cl) * lot) && r[2] === cell(b(e) * lot) && r[3] === cell(c(e) * lot); }) &&
    agrees(s, { paid: -b(0) * lot, gain: b(9999) * lot, got: c(9999) * lot, loss: -c(0) * lot, cross: hi + ch });
}

export const riseUnit = unitsFor('R05')(2, 'Three ways to bet on a small rise', 'A call alone, a bull spread with calls and one with puts: limits, break-even prices, results and advice', { build: patient(build, 600), verify });
