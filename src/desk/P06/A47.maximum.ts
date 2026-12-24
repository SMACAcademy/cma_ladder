/** A47.d2: two instalments by the maximum loss method, the first with a balance below nothing. */
import { maximumLoss } from '@/engine/accounting/dissolution';
import { ratioText } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATIOS3, after, agrees, asked, at, balanceSheet, grab, grid, inr, listed, money, part, people, pickFirm, plus, r2, ratioIn, sheetFigure, step, sum, unitsFor, whole } from './A46.kit';

function build(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const names = people(rng, 3) as [string, string, string];
  const [a, b, c] = names;
  const byCapital = rng.bool();
  const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [5, 4], [1, 1]] as const);
  // Lost for one unit of profit share if nothing comes in after the first payment.
  const u = rng.step(10_000, 20_000, 500);
  const third = at(ratio, 2) * u - (byCapital ? sum(pair) : at(ratio, 0) + at(ratio, 1)) * rng.step(500, 1500, 250);
  const unit = Math.ceil(Math.max((at(ratio, 0) * u) / pair[0], (at(ratio, 1) * u) / pair[1]) / 1000) * 1000 + rng.step(3000, 9000, 1000);
  const capital = [pair[0] * unit, pair[1] * unit, third];
  const so = sum(ratio);
  const [creditors, bank] = [rng.step(40_000, 90_000, 5000), rng.step(5000, 15_000, 1000)];
  const assets = sum(capital) + creditors - bank;
  // The assumed loss of the first date, and the real loss, which the third capital can bear.
  const later = Math.floor((third - 1000) / at(ratio, 2) / 500) * 500 - rng.step(0, 2000, 500);
  const [first, second] = [so * u, so * later];
  const k1 = sum(capital) - first;
  const k2 = first - second;
  if (k1 < 10_000 || k2 < 10_000 || later < 1000 || third < 5000) return null;
  const basis = byCapital ? capital : ratio;
  const x = maximumLoss(capital, ratio, k1, basis);
  const due = plus(capital, x.payments, -1);
  const y = maximumLoss(due, ratio, k2, basis);
  const lack = -at(x.after, 2);
  if (x.rounds.length !== 1 || y.rounds.length > 0 || lack < 2000 || at(ratio, 0) * pair[1] === at(ratio, 1) * pair[0] || Math.min(at(x.payments, 0), at(x.payments, 1), ...y.payments) < 1000) return null;
  const lost = ratio.map((_, i) => part(second, ratio, i));
  const bear = [0, 1].map((i) => at(x.after, i) - at(x.payments, i));
  if (!whole(...x.payments, ...y.payments, ...lost, ...bear)) return null;
  const got = creditors + k1 - bank;
  const basisWord = byCapital ? ratioText(pair) : `${at(ratio, 0)}:${at(ratio, 1)}`;

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(ratio)}. The firm is dissolved on 31 March 2026, when its balance sheet is as given below. The assets other than bank bring ${inr(got)} by 31 May, and ${inr(k2)} by 31 July, when nothing is left to be sold. The partners want to be paid on each of the two dates.\n\nPrepare a statement of the distribution of cash by the maximum loss method, and show how the loss is finally borne.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026', [['Creditors', creditors], ...names.map((n, i): [string, number] => [`Capital: ${n}`, at(capital, i)])], [['Bank', bank], ['Other assets', assets]]))],
    },
    conventions: [
      byCapital ? 'If a balance falls below nothing, the other partners share it in the ratio of their capitals in the balance sheet (Garner v Murray).' : 'If a balance falls below nothing, the other partners share it in their profit-sharing ratio, as their deed says.',
      'There are no expenses.',
    ],
    checkpoints: [
      money('max', 'Maximum loss on 31 May', first, 'The creditors take a part of the money. What do the partners still wait for after that?'),
      money('lack', `Balance of ${c} below nothing on 31 May`, lack, 'The share of the assumed loss is larger than the capital.', (o) => part(o.max ?? 0, ratio, 2) - at(capital, 2)),
      money('pay', `Paid to ${a} on 31 May`, at(x.payments, 0), 'Two deductions: the share of the loss, and the part of the balance below nothing.', (o) => at(capital, 0) - part(o.max ?? 0, ratio, 0) - ((o.lack ?? 0) * at(basis, 0)) / (at(basis, 0) + at(basis, 1))),
      money('two', 'Maximum loss on 31 July', second, 'Start from the balances still due. Now it is the real loss.', (o) => (o.max ?? 0) - k2),
      money('end', `Paid to ${a} on 31 July`, at(y.payments, 0), 'Balance still due less the share of the loss.', (o) => at(capital, 0) - (o.pay ?? 0) - part(o.two ?? 0, ratio, 0)),
    ],
    answer: [
      {
        text: '**Statement**',
        tables: [grid('Statement of distribution, maximum loss method (₹)', ['Total', ...names], [
          ['Capitals', sum(capital), ...capital],
          [`31 May: maximum loss, ${ratioText(ratio)}`, -first, ...ratio.map((_, i) => -part(first, ratio, i))],
          ['Balance', k1, ...x.after],
          [`Balance of ${c} shared ${basisWord}`, 0, -at(bear, 0), -at(bear, 1), lack],
          ['Paid on 31 May', k1, ...x.payments],
          ['Still due: capitals less payment', first, ...due],
          [`31 July: loss, ${ratioText(ratio)}`, -second, ...lost.map((v) => -v)],
          ['Paid on 31 July', k2, ...y.payments],
        ])],
      },
      {
        text: [
          '**Working notes**',
          `1. Cash for the partners on 31 May: ${inr(bank)} + ${inr(got)} − ${inr(creditors)} = ${inr(k1)}. Maximum loss: ${inr(sum(capital))} − ${inr(k1)} = ${inr(first)}.`,
          `2. ${c} is short of ${inr(lack)}: ${a} bears ${inr(at(bear, 0))} and ${b} ${inr(at(bear, 1))}.`,
          `3. On 31 July: ${inr(first)} − ${inr(k2)} = ${inr(second)} is lost for good.`,
          `4. Share of each partner in the final loss: ${names.map((n, i) => `${n} ${inr(at(lost, i))}`).join(', ')}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Creditors paid first, and ${inr(k1)} ready for the partners on 31 May`),
      step(1, `Maximum loss of ${inr(first)} divided ${ratioText(ratio)}`),
      step(1, `Balance of ${c} found to be ${inr(lack)} below nothing`),
      step(1, `This balance shared ${basisWord}, as the question says`),
      step(1, `First payments of ${inr(at(x.payments, 0))} and ${inr(at(x.payments, 1))}, nothing to ${c}`),
      step(1, 'Second round begun from the balances still due'),
      step(1, `Final loss of ${inr(second)} borne in the profit-sharing ratio`),
    ],
    watch: [
      `${c} does not pay anything in. The shortage in May is only assumed, and by July it has gone.`,
      'The amounts paid on 31 May have to add up to the cash. If they are more, a balance below nothing was forgotten.',
      byCapital ? 'Two ratios are used in May: profits for the loss, capitals for the balance below nothing.' : 'With the profit-sharing ratio for the balance below nothing, the surplus capital method would give the same payments.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const o = ratioIn(s);
  const k = names.map((n) => f(`Capital: ${n}`));
  const max = f('Creditors') + sum(k) - f('Bank') - after(s, 'than bank bring');
  const w = s.conventions.some((x) => x.includes('Garner')) ? k : o;
  const lack = part(max, o, 2) - at(k, 2);
  const paid = [0, 1].map((i) => at(k, i) - part(max, o, i) - (lack * at(w, i)) / (at(w, 0) + at(w, 1)));
  const two = max - grab(s, /and ₹ ([\d,]+) by 31 July/);
  return Math.abs(sum(paid) - (sum(k) - max)) < 1e-6 && part(two, o, 2) <= at(k, 2) && agrees(s, r2({ max, lack, pay: at(paid, 0), two, end: at(k, 0) - at(paid, 0) - part(two, o, 0) }));
}

export const maximumUnit = unitsFor('A47')(2, 'Two payments by the maximum loss method', 'A statement of distribution with a balance below nothing', { build, verify });
