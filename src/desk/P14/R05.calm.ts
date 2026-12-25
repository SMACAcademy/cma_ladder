/** R05.d3: a calm share. A written straddle and a butterfly, their ranges of gain, and a limit on the loss. */
import type { Rng } from '@/generators/rng';
import { legsOf, netPremium, pickBoard, profile, resultAt, turned } from '@/generators/R/R05.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, patient, pickPerson, pickShare, plainNumber, rowsIn, way } from './R04.kit';

const QUOTES = 'Premiums';

function build(rng: Rng): DeskSheet | null {
  const b = pickBoard(rng, 400, 900);
  if (b === null) return null;
  const [who, firm] = [pickPerson(rng), pickShare(rng)];
  const lot = rng.pick([100, 200, 250, 400]);
  const [short, fly] = [turned(legsOf('straddle', b)), legsOf('butterfly', b)];
  const [got, paid] = [-netPremium(short), netPremium(fly)];
  const [lo, mid, hi] = b.strikes;
  const jump = mid + Math.round((got * rng.pick([2, 2.5, 3])) / 10) * 10;
  const small = mid + rng.pick([-1, 1]) * 10;
  const ends = [small, mid, hi, jump];
  const lossAtJump = -resultAt(short, jump) * lot;
  const top = (b.gap - paid) * lot;
  const limit = Math.ceil((paid * lot * 1.5) / 1000) * 1000;
  if (paid < 3 || paid * lot < 201 || jump <= hi + 20 || lossAtJump <= limit || new Set([got * lot, paid * lot, top, lossAtJump]).size < 4) return null;
  const [es, ef] = [profile(short).even as [number, number], profile(fly).even as [number, number]];
  const smallS = resultAt(short, small) * lot;
  const smallF = resultAt(fly, small) * lot;
  return {
    prompt: {
      text: `${who} is convinced that the share of ${firm}, now at ${inr(mid)}, will hardly move before the options of the table end. They are European. One contract is for ${lot} shares. ${who} holds no shares and compares:\n- **Way 1:** write one contract of calls and one of puts at ${inr(mid)}.\n- **Way 2:** buy a butterfly with calls: one contract bought at ${inr(lo)} and one at ${inr(hi)}, two contracts written at ${inr(mid)}.\n\n(a) What does each way bring or cost today?\n(b) Between which share prices does each way gain?\n(c) Find the results at ${ends.map((e) => inr(e)).join(', ')}.\n(d) ${who} cannot bear a loss of more than ${inr(limit)}. Which way do you advise, and what is its price?`,
      tables: [{ caption: `${QUOTES} per share (₹)`, head: ['Exercise price', 'Call', 'Put'], rows: b.strikes.map((k, i) => [num(k), num(b.calls[i] as number), num(b.puts[i] as number)]) }],
    },
    conventions: ['Ignore interest on the premiums, dividends, margins, tax and dealing costs.'],
    checkpoints: [
      amount('got', 'Premiums received under way 1', got * lot, 'Both options are written, so both premiums come in.'),
      amount('paid', 'Net premium paid under way 2', paid * lot, 'Two calls bring money, two cost money.'),
      amount('top', 'Largest gain under way 2', top, 'At the middle price only one of the four calls brings anything.', (own) => b.gap * lot - (own.paid ?? 0)),
      amount('jump', `Loss under way 1 if the share jumps to ${inr(jump)}`, lossAtJump, 'The call is used against the writer. The premiums soften the loss.', (own) => (jump - mid) * lot - (own.got ?? 0)),
    ],
    answer: [
      { text: `**(a) Today**\nWay 1 brings (${b.calls[1]} + ${b.puts[1]}) × ${lot} = **${inr(got * lot)}**.\nWay 2 costs (${b.calls[0]} − 2 × ${b.calls[1]} + ${b.calls[2]}) × ${lot} = **${inr(paid * lot)}**.` },
      { text: `**(b) Range of gains**\nWay 1: ${mid} ± ${got}, that is, between ${inr(es[0])} and ${inr(es[1])}.\nWay 2: from ${lo} + ${paid} to ${hi} − ${paid}, that is, between ${inr(ef[0])} and ${inr(ef[1])}.` },
      {
        text: `**(c) Results at expiry**\nLargest gain of way 2: (${mid} − ${lo} − ${paid}) × ${lot} = **${inr(top)}**, at ${inr(mid)}.`,
        tables: [{ caption: 'Gain or loss (₹)', head: ['Share price', 'Way 1: straddle written', 'Way 2: butterfly'], rows: ends.map((e) => [num(e), cell(resultAt(short, e) * lot), cell(resultAt(fly, e) * lot)]) }],
      },
      { text: `At ${inr(jump)} the call costs the writer (${jump} − ${mid}) × ${lot} = ${inr((jump - mid) * lot)}. After the premiums this is a loss of **${inr(lossAtJump)}**. The four calls of way 2 cancel out there.` },
      { text: `**(d) Advice**\n**Way 2, the butterfly.** It can lose ${inr(paid * lot)} at most, within the limit of ${inr(limit)}. Way 1 has no limit: each rupee above ${inr(es[1])} costs ${inr(lot)}, and one jump is enough.\nThe price of this safety is a smaller gain. At ${inr(small)} way 1 shows ${way(smallS)}, way 2 ${way(smallF)}. The range of gains is narrower too. Being convinced that a share will not move is a view, not a fact. A loss that cannot be borne must be ruled out before gains are compared.\nThe same shape can be reached by joining the written straddle with a call bought at ${inr(hi)} and a put bought at ${inr(lo)}. Then money comes in at the start, and margin is needed.` },
    ],
    guide: [
      step(1, `Way 1 brings ${inr(got * lot)}, way 2 costs ${inr(paid * lot)}`),
      step(1, 'Range of gains of way 1, with both premiums on each side'),
      step(1, 'Range of gains of way 2, inwards from the outer prices'),
      step(1, 'Results of way 1 at the four prices'),
      step(1, `Results of way 2, with ${inr(top)} at the middle price`),
      step(1, 'Way 1 has no limit on its loss; way 2 keeps within the limit'),
      step(1, 'Way 2 advised, with the smaller gain named as its price'),
    ],
    watch: [
      'The writer of a straddle holds a call without cover. Say that its loss has no limit.',
      'Two calls are written in the middle of the butterfly. Count both.',
      'The butterfly gains inside the outer prices, not outside them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = rowsIn(s, QUOTES).map((r) => r.map(plainNumber)) as [number, number, number][];
  const [lot, limit] = [grab(s, /contract is for (\d+) shares/), grab(s, /more than ₹ ([\d,]+)\. Which/)];
  const jump = grab(s, /, ₹ ([\d,]+)\.\n\(d\)/);
  const [[lo, cl], [mid, cm, pm], [, ch]] = q as [[number, number, number], [number, number, number], [number, number, number]];
  const paid = (cl - 2 * cm + ch) * lot;
  return paid <= limit && agrees(s, { got: (cm + pm) * lot, paid, top: (mid - lo) * lot - paid, jump: (jump - mid - cm - pm) * lot });
}

export const calmUnit = unitsFor('R05')(3, 'A share that should not move', 'Straddle written or butterfly bought: ranges of gain, results, and a choice under a limit', { build: patient(build, 600), verify });
