/** R04.d3: a holder of shares does nothing, buys puts or writes calls. Results over a range of prices, zones, and advice. */
import type { Rng } from '@/generators/rng';
import { bought, resultAt, share, written } from '@/engine/markets/optionPayoff';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, patient, pickPerson, pickShare, way } from './R04.kit';

const NEEDS = ['a loan has to be repaid', 'a course abroad begins', 'the price of a flat falls due', 'a share in a family firm has to be paid for'] as const;

function build(rng: Rng): DeskSheet | null {
  const [who, firm] = [pickPerson(rng), pickShare(rng)];
  const s = rng.step(400, 900, 20);
  const lot = rng.pick([100, 200, 250, 500]);
  const m = rng.int(3, 8);
  const n = m * lot;
  const [kp, kc] = [s - rng.pick([10, 20, 30]), s + rng.pick([20, 30, 40])];
  const p = rng.int(Math.round(s * 0.016), Math.round(s * 0.035));
  const c = rng.int(Math.round(s * 0.016), Math.round(s * 0.035));
  // Shares, a bought put and a written call together must not lose for certain once 2% of interest is counted, nor gain for certain.
  if ((s + p - c) * 1.02 > kc || s + p - c < kp) return null;
  const ends = [s - 120, s - 60, s, s + 60, s + 120];
  const guarded = [share(s), bought('put', kp, p)];
  const covered = [share(s), written('call', kc, c)];
  const cost = p * n;
  const income = c * n;
  const floor = -resultAt(guarded, 0) * n;
  const cap = resultAt(covered, 10 * s) * n;
  // Below this price the puts do better than the bare shares, above that one the calls cost more than they bring.
  const [putHelps, callHurts] = [kp - p, kc + c];
  const need = (Math.floor(floor / 5000) + rng.int(1, 3)) * 5000;
  const coveredWorst = -resultAt(covered, s - 120) * n;
  if (coveredWorst <= need + 1000 || p === c || new Set([cost, income, floor, cap, putHelps, callHurts]).size < 6 || floor <= cost) return null;
  const line = (legs: Parameters<typeof resultAt>[0]) => ends.map((e) => cell(resultAt(legs, e) * n));
  const why = rng.pick(NEEDS);
  // The price at which shares with puts and shares with calls do equally well, between the two exercise prices they differ by p + c.
  const between = resultAt(covered, s) - resultAt(guarded, s);
  return {
    prompt: {
      text: `${who} holds ${num(n)} shares of ${firm}. One share costs ${inr(s)} today. In three months ${why}, and the shares will be sold for this. ${who} thinks about three ways until then:\n- **Way 1:** do nothing.\n- **Way 2:** buy ${m} contracts of puts with an exercise price of ${inr(kp)} at a premium of ${inr(p)}.\n- **Way 3:** write ${m} contracts of calls with an exercise price of ${inr(kc)} at a premium of ${inr(c)}.\n\nEach contract is for ${lot} shares. All options end on the day of the sale.\n\n(a) Find the premium that is paid under way 2 and received under way 3.\n(b) Show the result of each way for share prices of ${ends.map((e) => inr(e)).join(', ')} at expiry.\n(c) Find the largest loss and the largest gain under ways 2 and 3.\n(d) Below which price is way 2 better than way 1? Above which price is way 3 worse than way 1?\n(e) ${who} can bear a loss of ${inr(need)} at most, measured from the worth of today. Which way do you recommend? Say when each of the other two would have been better.`,
    },
    conventions: ['Measure all results from the share price of today. Premiums are per share.', 'Ignore interest on the premiums, dividends, tax and dealing costs.'],
    checkpoints: [
      amount('cost', 'Premium paid under way 2', cost, 'Premium per share × all shares.'),
      amount('floor', 'Largest loss under way 2', floor, 'From the price of today down to the exercise price, and the premium on top.', (own) => (s - kp) * n + (own.cost ?? 0)),
      amount('cap', 'Largest gain under way 3', cap, 'The shares go at the exercise price, and the premium is kept.'),
      amount('help', 'Share price below which way 2 beats way 1', putHelps, 'The put has to bring back its premium first.', (own) => kp - (own.cost ?? 0) / n),
      amount('hurt', 'Share price above which way 3 is worse than way 1', callHurts, 'Up to where does the premium make up for the rise that is given away?', (own) => s + (own.cap ?? 0) / n),
    ],
    answer: [
      { text: `**(a) Premiums**\nWay 2: ${num(n)} × ${p} = **${inr(cost)}** paid. Way 3: ${num(n)} × ${c} = **${inr(income)}** received.` },
      {
        text: '**(b) Results at expiry**\nEach figure is the change of the shares, with the pay-off of the option and its premium.',
        tables: [{ caption: `Gain or loss on ${num(n)} shares (₹)`, head: ['Share price', 'Way 1: nothing', 'Way 2: puts', 'Way 3: calls'], rows: ends.map((e, i) => [num(e), cell((e - s) * n), line(guarded)[i] as string, line(covered)[i] as string]) }],
      },
      { text: `Example for ${inr(ends[0] as number)}, way 2: shares −${num(120 * n)}, puts (${kp} − ${ends[0] as number}) × ${num(n)} = +${num((kp - (ends[0] as number)) * n)}, premium −${num(cost)}. Together ${way(resultAt(guarded, ends[0] as number) * n)}.\nExample for ${inr(ends[4] as number)}, way 3: the calls are used, so the shares go for ${inr(kc)}: (${kc} − ${s} + ${c}) × ${num(n)} = +${num(cap)}.` },
      { text: `**(c) Largest losses and gains**\nWay 2: loss of (${s} − ${kp} + ${p}) × ${num(n)} = **${inr(floor)}** at most. The gain has no limit.\nWay 3: gain of (${kc} − ${s} + ${c}) × ${num(n)} = **${inr(cap)}** at most. The loss can reach (${s} − ${c}) × ${num(n)} = ${inr((s - c) * n)} if the shares become worthless.` },
      { text: `**(d) Zones**\nWay 2 beats way 1 below ${kp} − ${p} = **${inr(putHelps)}**. There the puts bring more than they cost.\nWay 3 is worse than way 1 above ${kc} + ${c} = **${inr(callHurts)}**. There the rise given away is larger than the premium.` },
      { text: `**(e) Advice**\n**Way 2, the puts.** The loss is ${inr(floor)} at most, within the ${inr(need)} that ${who} can bear. Way 1 loses ${inr(120 * n)} at a price of ${inr(ends[0] as number)}, and way 3 still loses ${inr(coveredWorst)} there. Written calls soften a fall by their premium only. They set no floor.\nLooking back, way 1 would have been best above ${inr(callHurts)}, and way 3 at prices in the middle: at ${inr(s)} it is ${inr(between)} a share ahead of way 2. But nobody knows the price in advance. The money is needed on a fixed day, so the limit on the loss comes first. The premium of ${inr(cost)} is the price of this safety and is gone if the share does not fall.` },
    ],
    guide: [
      step(0.5, `Premiums of ${inr(cost)} and ${inr(income)}`),
      step(1, 'Way 1 and way 2 at all five prices'),
      step(1, 'Way 3 at all five prices, with the shares called away at the higher ones'),
      step(1, `Largest loss under way 2: ${inr(floor)}; no limit to the gain`),
      step(1, `Largest gain under way 3: ${inr(cap)}; no floor under the loss`),
      step(1, `Limits of the zones at ${inr(putHelps)} and ${inr(callHurts)}`),
      step(1, 'Way 2 chosen by the loss that can be borne, with figures for the others'),
      step(0.5, 'When the other ways would have been better'),
    ],
    watch: [
      'Take the premium into every line of the table, also where the option lapses.',
      'Under way 3 the shares leave at the exercise price once the share costs more.',
      'A choice needs a yardstick. Here it is the largest loss that can be borne, and not the average of the table.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const [n, spot, lot, m] = [g(/holds ([\d,]+) shares/), g(/share costs ₹ ([\d,]+) today/), g(/contract is for (\d+) shares/), g(/buy (\d+) contracts/)];
  const [kp, p, kc, c, need] = [g(/puts with an exercise price of ₹ ([\d,]+)/), g(/puts with .*? premium of ₹ ([\d,]+)/), g(/calls with an exercise price of ₹ ([\d,]+)/), g(/calls with .*? premium of ₹ ([\d,]+)/), g(/loss of ₹ ([\d,]+) at most/)];
  const way2 = (e: number) => n * (Math.max(e, kp) - p - spot);
  const way3 = (e: number) => n * (Math.min(e, kc) + c - spot);
  const range = Array.from({ length: 400 }, (_, i) => i * 5);
  const rows = s.answer[1]?.tables?.[0]?.rows ?? [];
  const ok = rows.length === 5 && rows.every((r) => {
    const e = Number((r[0] as string).replace(/,/g, ''));
    return r[1] === cell(n * (e - spot)) && r[2] === cell(way2(e)) && r[3] === cell(way3(e));
  });
  const floor = -Math.min(...range.map(way2));
  return n === lot * m && ok && floor <= need && -way3(spot - 120) > need && (s.answer[5]?.text ?? '').includes('**Way 2, the puts.**') &&
    agrees(s, { cost: p * n, floor, cap: Math.max(...range.map(way3)), help: kp - p, hurt: kc + c });
}

export const wholeUnit = wholeQuestion(unitsFor('R04')(3, 'Shares that must be sold in three months', 'Nothing, puts or written calls: results over a range of prices, limits, zones and advice', { build: patient(build, 300), verify }));
