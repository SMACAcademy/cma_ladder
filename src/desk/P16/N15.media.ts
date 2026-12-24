/** N15.d3: a budget split between two media, the multiplier of the budget, and whether the budget itself has the right size. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { MEDIA, drawUntil, fig, fnIn, grab, peak, plainCheck, rupeeCheck } from './N15.kit';

/** Budgets that are the sum of two squares in two ways: the roots of the best split, and those of the present one. */
const SPLITS = [[1, 8, 4, 7], [1, 7, 5, 5], [2, 9, 6, 7], [2, 11, 5, 10], [3, 11, 7, 9], [1, 12, 8, 9], [1, 13, 7, 11], [4, 13, 8, 11], [2, 14, 10, 10], [3, 14, 6, 13]] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(MEDIA);
  const [i, j, k, l] = rng.pick(SPLITS);
  const [good, now] = rng.bool() ? [[k, l], [i, j]] as const : [[i, j], [k, l]] as const;
  const flip = <T>(p: readonly [T, T]): readonly [T, T] => (rng.bool() ? [p[1], p[0]] : p);
  const [p, q] = flip(good);
  const [r, t] = flip(now);
  const s = rng.pick([1.2, 1.4, 1.6, 2, 2, 2.4, 2.6, 3]);
  const M = p * p + q * q;
  const [E1, E0] = [s * M, Math.round(s * (p * r + q * t) * 1000) / 1000];
  const lam = s / 2;
  const right = Math.round(lam * lam * M * 1e6) / 1e6;
  if (E1 - E0 < 3 || p === q) return null;
  const rs = (thousand: number) => inr(Math.round(thousand * 1000));
  const [bx, by] = [lam * lam * p * p, lam * lam * q * q];
  const most = 50 * Math.ceil((2.3 * M) / 50);
  const paise = Math.round(lam * 100);
  const kind = lam > 1 ? 'raise' : lam < 1 ? 'cut' : 'leave';
  const root = (n: number) => fig(Math.round(s * n * 1000) / 1000);
  const verdict = {
    raise: `**Recommendation:** split the budget in the best way, and raise it to ${rs(right)} a month: ${rs(bx)} for ${g.x} and ${rs(by)} for ${g.y}. After its own cost, advertising then leaves ${rs(right)} a month, against ${rs(E1 - M)} with ${rs(M)}.`,
    cut: `**Recommendation:** split the budget in the best way, and cut it to ${rs(right)} a month: ${rs(bx)} for ${g.x} and ${rs(by)} for ${g.y}. After its own cost, advertising then leaves ${rs(right)} a month, against ${rs(E1 - M)} with ${rs(M)}.`,
    leave: `**Recommendation:** split the budget in the best way, and leave its size as it is. After its own cost, advertising leaves ${rs(E1 - M)} a month. A larger or a smaller budget would leave less.`,
  }[kind];
  return {
    prompt: {
      text: `${g.firm} spends ₹ ${M} thousand a month on advertising: ₹ ${r * r} thousand on ${g.x} and ₹ ${t * t} thousand on ${g.y}. From past months, the extra contribution of a month was fitted as **E = ${root(p)}√x + ${root(q)}√y**. Here x and y are the sums spent on ${g.x} and on ${g.y}, and E, x and y are in thousands of rupees.\n\n(a) Find the best split of the ₹ ${M} thousand with the Lagrange method.\n(b) How much more contribution does it bring than the present split?\n(c) What does the multiplier say about the next rupee of the budget?\n(d) The owner asks whether the budget as a whole is too large, too small or right. Recommend a budget and its split.`,
    },
    conventions: ['E is the contribution before the advertising itself is paid. The slope of √x is 1/(2√x).', `The function was fitted for budgets of up to ₹ ${most} thousand a month.`],
    checkpoints: [
      rupeeCheck('x', `Best sum for ${g.x}`, p * p * 1000, 'The last rupee must bring the same in both media.'),
      rupeeCheck('more', 'Extra contribution of a month with the best split', Math.round(E1 * 1000), 'Put both sums into E, in thousands.'),
      rupeeCheck('gain', 'What the best split brings more than the present one', Math.round((E1 - E0) * 1000), 'Work out E for the present split first.', (own) => (own.more ?? 0) - Math.round(E0 * 1000)),
      plainCheck('paise', 'Contribution that one more rupee of budget brings, in paise', paise, `The slope of E for ${g.x} at the best split.`, (own) => Math.round((s * p * 1e6) / (2 * Math.sqrt((own.x ?? 0) / 1000))) / 1e4),
      rupeeCheck('budget', 'Budget that leaves the most after its own cost', Math.round(right * 1000), 'The last rupee should just bring one rupee. The multiplier falls with the root of the budget.', (own) => Math.round(M * 1000 * ((own.paise ?? 0) / 100) ** 2)),
    ],
    answer: [
      { text: `**(a) The best split**\nL = ${root(p)}√x + ${root(q)}√y + λ(${M} − x − y)\nSlope for x: ${root(p)} ÷ (2√x) = λ. Slope for y: ${root(q)} ÷ (2√y) = λ.\nSo √x : √y = ${root(p)} : ${root(q)} = ${p} : ${q}, and x : y = ${p * p} : ${q * q}.\nWith x + y = ${M}: x = ${p * p} and y = ${q * q}. That is **${rs(p * p)}** for ${g.x} and **${rs(q * q)}** for ${g.y}.\nBoth slopes fall all the way, as √x and √y grow more and more slowly. So this level point is a top.` },
      {
        text: '**(b) Compared with the present split**',
        tables: [{ caption: 'Extra contribution of a month', head: ['Split', g.x[0]!.toUpperCase() + g.x.slice(1), g.y[0]!.toUpperCase() + g.y.slice(1), 'Together'], rows: [[`Present: ${r * r} and ${t * t}`, rs(s * p * r), rs(s * q * t), rs(E0)], [`Best: ${p * p} and ${q * q}`, rs(s * p * p), rs(s * q * q), `**${rs(E1)}**`]] }],
      },
      { text: `Gain: **${rs(E1 - E0)}** a month, without a rupee more of advertising.` },
      { text: `**(c) The multiplier**\nλ = ${root(p)} ÷ (2 × ${p}) = ${root(q)} ÷ (2 × ${q}) = ${fig(lam)}\nThe next rupee of the budget brings about **${paise} paise** of contribution, in whichever medium it is spent. It costs 100 paise. ${{ raise: `So it leaves ${paise - 100} paise: the budget is too small.`, cut: `So ${100 - paise} paise of it are lost: the budget is too large.`, leave: 'So it just brings itself back: the budget has the right size.' }[kind]}` },
      { text: `**(d) The size of the budget**\nWith the best split, a budget of B thousand brings E = ${root(1)}√(${M}B). To see this, put x = ${p * p}B ÷ ${M} and y = ${q * q}B ÷ ${M} into E. The slope for B is λ = ${fig(lam)} × √(${M} ÷ B).\nIt must be 1, for a rupee costs a rupee: B = ${M} × ${fig(lam)}² = ${fig(right)}, or **${rs(right)}**.\n${verdict}\n${{ raise: `The budget lies within the ₹ ${most} thousand for which the function was fitted. Even so, go up in steps and compare the results with E.`, cut: 'It is the last rupees that do not pay. The first ones bring far more than they cost, so advertising should not be stopped.', leave: 'The gain comes from the split alone. If prices or margins change, fit the function again.' }[kind]}` },
    ],
    guide: [
      step(1, 'Both slopes of E set equal to the multiplier'),
      step(1, `Best split: ${rs(p * p)} and ${rs(q * q)}`),
      step(1, `Extra contribution of ${rs(E1)}, and ${rs(E1 - E0)} more than at present`),
      step(1, `Multiplier of ${fig(lam)} and what it says about the next rupee`),
      step(1, 'A rupee of advertising costs a rupee, so the multiplier should be 1'),
      step(1, `Best budget of ${rs(right)}`),
      step(1, 'Recommendation on the size and on the split, within the range of the function'),
    ],
    watch: [
      `The sums stand as ${p * p} to ${q * q} and not as ${p} to ${q}, for the slopes hold the roots.`,
      'E is meant before the advertising is paid. A multiplier above nil alone does not speak for a larger budget.',
      `x and y are in thousands. Write ${num(p * p)} into the root, and not ${num(p * p * 1000)}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const E = fnIn(s, 'E');
  const [M, r, t] = [grab(s, /spends ₹ (\d+) thousand/), grab(s, /advertising: ₹ (\d+) thousand/), grab(s, /and ₹ (\d+) thousand on/)];
  const split = (B: number) => peak((x) => E(x, B - x), 0, B);
  const best = (B: number) => { const x = split(B); return E(x, B - x); };
  const x = split(M);
  // The best size among all budgets in steps of ₹ 10.
  const [k, l] = [E(1, 0), E(0, 1)];
  const left = (B: number) => Math.sqrt((k * k + l * l) * B) - B;
  let size = 0;
  for (let B = 0; B <= 3 * M; B += 0.01) if (left(B) > left(size) + 1e-9) size = B;
  return agrees(s, { x: Math.round(x * 1000), more: Math.round(best(M) * 1000), gain: Math.round((best(M) - E(r, t)) * 1000), paise: Math.round((best(M + 0.5) - best(M - 0.5)) * 100), budget: Math.round(size * 100) * 10 });
}
export const mediaUnit = unitsFor('N15')(3, 'Two media, and the size of the budget', 'Best split of a budget between two media, the worth of the next rupee, and a recommendation on the size of the budget', { build: drawUntil(build), verify });
