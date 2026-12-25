/** R04.d2: the same money in shares, in calls, or in calls and a deposit, at three share prices. */
import type { Rng } from '@/generators/rng';
import { roundTo } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, money, near, patient, pickPerson, pickShare, plainNumber, rowsIn, way } from './R04.kit';

const pc = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(roundTo(x, 1))}%`;

function build(rng: Rng): DeskSheet | null {
  const [who, firm] = [pickPerson(rng), pickShare(rng)];
  const c = rng.pick([20, 25, 40, 50]);
  const s = c * rng.pick([12, 15, 16, 20]);
  const n = rng.pick([200, 400, 500, 1000]);
  const sum = n * s;
  const k = s + rng.pick([0, 10, 20]);
  const i = rng.pick([1.5, 2, 2.5]);
  const calls = sum / c;
  const ends = [s - rng.step(20, 60, 10), s + rng.pick([10, 20]), k + c + rng.step(20, 80, 10)] as [number, number, number];
  const interest = near((n * (s - c) * i) / 100);
  const pay = (e: number) => Math.max(0, e - k);
  const shares = ends.map((e) => (e - s) * n);
  const all = ends.map((e) => (pay(e) - c) * calls);
  const mixed = ends.map((e) => (pay(e) - c) * n + interest);
  const limit = rng.step(10, 20, 5);
  const worst = -(mixed[0] as number);
  if (s < 300 || s > 900 || worst <= 0 || (100 * worst) / sum > limit - 1 || (100 * -(shares[0] as number)) / sum > 100 || new Set([...all, ...shares, ...mixed].map(Math.abs)).size < 7) return null;
  // The bare shares can fall by more than the limit in a very bad quarter, and the table shows a fall that is smaller or larger.
  const names = ['All in shares', 'All in calls', 'Calls and deposit'];
  const rows = [shares, all, mixed];
  return {
    prompt: {
      text: `${who} has ${inr(sum)} and expects the share of ${firm} to rise within three months. The share costs ${inr(s)}. A call with an exercise price of ${inr(k)} that ends in three months costs ${inr(c)} a share. A bank deposit brings ${i}% for the three months.\n\n${who} looks at three ways:\n- All in shares\n- All in calls\n- Calls and deposit: calls on ${num(n)} shares, and the rest in the bank\n\n(a) What is bought or paid in under each way?\n(b) Find the result of each way for the three share prices of the table.\n(c) What is the largest loss under each way, in rupees and in per cent of the money?\n(d) ${who} must not lose more than ${limit}% of the money. Which way fits, and what is given up for it?`,
      tables: [{ caption: 'Share price in three months (₹)', head: ['Case', 'Price'], rows: [['Fall', num(ends[0])], ['Small rise', num(ends[1])], ['Strong rise', num(ends[2])]] }],
    },
    conventions: ['Take the calls as available for any number of shares. No dividend is due. Ignore tax and dealing costs.'],
    checkpoints: [
      amount('calls', 'Loss with all in calls after the fall', -(all[0] as number), 'Are the calls worth anything at this price?'),
      amount('interest', 'Interest on the deposit in the third way', interest, 'The deposit is what is left after the calls are paid.'),
      amount('mixed', 'Largest loss of the third way', worst, 'The calls lapse, and the interest comes in.', (own) => n * c - (own.interest ?? 0)),
      amount('strong', 'Gain with all in calls after the strong rise', all[2] as number, 'Pay-off less premium, for all shares the calls refer to.'),
      amount('gain', 'Gain of the third way after the strong rise', mixed[2] as number, 'Pay-off less premium on the smaller number of shares, and the interest.', (own) => (pay(ends[2]) - c) * n + (own.interest ?? 0)),
    ],
    answer: [
      { text: `**(a) What is bought**\nAll in shares: ${num(sum)} ÷ ${s} = ${num(n)} shares.\nAll in calls: ${num(sum)} ÷ ${c} = calls on ${num(calls)} shares.\nCalls and deposit: calls on ${num(n)} shares for ${num(n)} × ${c} = ${inr(n * c)}, and ${inr(n * (s - c))} in the bank. Interest: ${inr(n * (s - c))} × ${i}% = **${inr(interest)}**.` },
      {
        text: `**(b) Results**\nPay-off of a call per share: ${ends.map((e) => `${inr(pay(e))} at ${inr(e)}`).join(', ')}. The premium of ${inr(c)} is taken off each time.`,
        tables: [{ caption: 'Gain or loss (₹)', head: ['Way', `At ${num(ends[0])}`, `At ${num(ends[1])}`, `At ${num(ends[2])}`], rows: names.map((x, j) => [x, ...(rows[j] as number[]).map(cell)]) }],
      },
      { text: `**(c) Largest losses**\n- All in shares: the whole ${inr(sum)} if the firm fails. This is rare, but the table already shows ${way(shares[0] as number)}, or ${pc((-100 * (shares[0] as number)) / sum)}.\n- All in calls: the whole **${inr(sum)}**, or 100%. This happens whenever the share ends at ${inr(k)} or below. It is no rare event.\n- Calls and deposit: ${inr(n * c)} − ${inr(interest)} = **${inr(worst)}**, or ${pc((100 * worst) / sum)}, however far the share falls.` },
      { text: `**(d) Advice**\nOnly **calls and deposit** keeps the loss within ${limit}% for certain. The largest loss is ${pc((100 * worst) / sum)}. The price is part of the gain: after the strong rise it brings ${money(mixed[2] as number)}, against ${money(shares[2] as number)} with shares and ${money(all[2] as number)} with calls alone. After the small rise it ends with ${way(mixed[1] as number)}, while the shares show ${way(shares[1] as number)}.\nThe same calls can be a careful or a reckless step. What counts is the share of the money that is paid for them.` },
    ],
    guide: [
      step(0.5, 'Number of shares under each way'),
      step(0.5, `Interest of ${inr(interest)}`),
      step(1, 'Pay-off of the calls at the three prices, never below nil'),
      step(1, 'Results with all in shares and all in calls'),
      step(1, 'Results of the third way, with interest'),
      step(1, 'All in calls can lose everything, and at a price that is not unlikely'),
      step(1, `Largest loss of the third way: ${inr(worst)}`),
      step(1, 'Third way chosen for the limit, with the gain given up'),
    ],
    watch: [
      'With all the money in calls, the number of shares is far larger. So are gains and losses.',
      'The premium is lost in every case. The pay-off comes on top or not at all.',
      'The deposit covers a part of the premium through its interest.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [sum, spot, k, c] = [grab(s, /has ₹ ([\d,]+) and/), grab(s, /share costs ₹ ([\d,]+)\./), grab(s, /exercise price of ₹ ([\d,]+) that/), grab(s, /costs ₹ ([\d,]+) a share/)];
  const [i, limit] = [grab(s, /brings ([\d.]+)% for/), grab(s, /more than (\d+)% of/)];
  const [low, , high] = rowsIn(s, 'Share price').map((r) => plainNumber(r[1])) as [number, number, number];
  const n = sum / spot;
  const interest = near(((sum - n * c) * i) / 100);
  const worst = n * c - interest;
  return low < k && worst / sum < limit / 100 && agrees(s, { calls: sum, interest, mixed: worst, strong: (sum / c) * (high - k - c), gain: n * (high - k - c) + interest });
}

export const waysUnit = unitsFor('R04')(2, 'Shares, calls, or calls and a deposit', 'Results of three ways to use the same money, largest losses, and a choice under a limit', { build: patient(build, 300), verify });
