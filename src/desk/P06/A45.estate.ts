/** A45.d1: a partner dies within the year. The capital account with the profit up to the death by sales, and the executor’s account. */
import { averageProfit, goodwillByAverage, profitBySales, profitByTime, ratioText } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, listed, money, people, ratioIn, sum } from './A42.kit';
import { r2 } from './A44.retirement';
import { account, agrees, clean, inr, pickFirm, step, unitsFor } from './kit';

const at = (xs: readonly number[], i: number) => xs[i] ?? 0;
export const DAYS: Record<number, string> = { 3: '30 June', 4: '31 July', 5: '31 August', 6: '30 September', 7: '31 October', 8: '30 November' };
const MONTH = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November'];

function build(rng: Rng): DeskSheet | null {
  const names = people(rng, 3) as [string, string, string];
  const old = rng.pick([[5, 3, 2], [3, 2, 1], [2, 2, 1], [4, 3, 1], [2, 1, 1], [4, 3, 2]] as const) as readonly number[];
  const who = rng.int(0, 2);
  const dead = names[who] as string;
  const stay = names.filter((_, i) => i !== who);
  const s = sum(old);
  const of = (x: number) => (x * at(old, who)) / s;
  const m = rng.pick([3, 4, 5, 6, 7, 8]);
  const rate = rng.pick([8, 10, 12, 15]);
  const last = 1200 * s * Math.round(rng.step(1_40_000, 2_60_000, 5000) / (1200 * s));
  const sales = (last * 100) / rate;
  const avg = 500 * s * Math.round((last * rng.pick([0.8, 0.85, 0.9])) / (500 * s));
  const first = avg - 1000 * rng.int(5, 25);
  const second = 3 * avg - last - first;
  const goodwill = goodwillByAverage(averageProfit([first, second, last]), 2);
  const toDate = 100 * s * Math.round((sales * m * rng.pick([0.75, 0.8, 1.2, 1.25, 1.3])) / (1200 * s));
  const [bySales, byTime] = [profitBySales(last, sales, toDate), profitByTime(last, m)];
  const capital = 12_000 * rng.int(12, 26);
  const onCapital = rng.pick([6, 8, 9, 10]);
  const interest = (capital * onCapital * m) / 1200;
  const drawn = rng.step(12_000, 36_000, 1000);
  const reserve = s * rng.step(4000, 10_000, 500);
  const due = capital + interest - drawn + of(reserve) + of(goodwill) + of(bySales);
  const rest = 1200 * Math.floor((due * rng.pick([0.6, 0.7, 0.75])) / 1200);
  const cash = due - rest;
  const loanRate = rng.pick([6, 8, 9, 10, 12]);
  const later = (rest * loanRate * (12 - m)) / 1200;
  if (!clean(interest, of(reserve), of(goodwill), of(bySales), of(byTime), due, cash, later, sales, second) || second < 60_000 || second === first || bySales === byTime) return null;

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(old)}. The books are closed on 31 March. ${dead} dies on ${DAYS[m]} 2026, and the others go on. By the deed the estate receives the following, besides the capital:\n- interest on capital at ${onCapital}% a year up to the death\n- the share in the general reserve\n- the share in the goodwill, valued at two years’ purchase of the average profit of the last three years\n- the share in the profit from 1 April to the death, estimated from the sales at the last year’s rate of profit on sales\n\nThe capital of ${dead} was ${inr(capital)} on 1 April 2026, and the general reserve of the firm was ${inr(reserve)}. Since then ${dead} has drawn ${inr(drawn)}. The profits of the last three years were ${inr(first)}, ${inr(second)} and ${inr(last)}. The sales of the last year were ${inr(sales)}, and those from 1 April 2026 to the death were ${inr(toDate)}.\n\nThe firm pays ${inr(cash)} to the executor on the day of the death. The rest is paid on 31 March 2027 with interest at ${loanRate}% a year.\n\n(a) Prepare the Capital Account of ${dead}.\n(b) Prepare the Executor’s Account up to 31 March 2027.\n(c) Work out the share in the profit up to the death on the basis of time, starting from the last year’s profit, and say in one sentence why it is different.`,
    },
    conventions: ['Capitals fluctuate. Goodwill is adjusted through the capital accounts of the survivors and not shown in the books.', 'The profits up to the death are not affected by the interest on capital. Time is counted by months, and no interest is charged on drawings.'],
    checkpoints: [
      money('goodwill', `Share of ${dead} in the goodwill`, of(goodwill), 'Average of three years, two years’ purchase, then the share.'),
      money('share', 'Share in the profit up to the death, by sales', of(bySales), 'Last year’s rate of profit on sales, for the sales since 1 April.'),
      money('due', 'Amount due to the executor', due, 'Interest on capital runs only up to the death.', (o) => capital + interest - drawn + of(reserve) + (o.goodwill ?? 0) + (o.share ?? 0)),
      money('final', 'Payment on 31 March 2027, with interest', rest + later, 'What was not paid at once, and interest from the death to 31 March.', (o) => (((o.due ?? 0) - cash) * (1200 + loanRate * (12 - m))) / 1200),
      money('time', 'Share in the profit up to the death, by time', of(byTime), 'Last year’s profit for the months up to the death.'),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          account(`${dead}’s Capital Account`, ['₹'], [['To Drawings', drawn], [`To ${dead}’s Executor’s A/c`, due]], [
            ['By Balance b/d', capital], ['By Interest on capital', interest], ['By General reserve', of(reserve)], [`By ${stay[0]}’s and ${stay[1]}’s Capital A/c, goodwill`, of(goodwill)], ['By Profit and Loss Suspense A/c', of(bySales)],
          ]),
        ],
      },
      {
        text: '**(b)**',
        tables: [account(`${dead}’s Executor’s Account`, ['₹'], [[`To Bank, ${DAYS[m]} 2026`, cash], ['To Bank, 31 March 2027', rest + later]], [[`By ${dead}’s Capital A/c`, due], [`By Interest at ${loanRate}%`, later]])],
      },
      {
        text: [
          `**(c)** ${inr(last)} × ${m}/12 = ${inr(byTime)} for the firm, and **${inr(of(byTime))}** for ${dead}. The sales of these months were ${bySales > byTime ? 'above' : 'below'} an even part of a year’s sales, so the share by sales is ${bySales > byTime ? 'larger' : 'smaller'}.`,
          '',
          '**Working notes**',
          `1. Goodwill: (${inr(first)} + ${inr(second)} + ${inr(last)}) ÷ 3 = ${inr(avg)}, × 2 = ${inr(goodwill)}. Share of ${dead}, ${at(old, who)}/${s}: ${inr(of(goodwill))}.`,
          `2. Profit up to the death: ${inr(last)} ÷ ${inr(sales)} = ${rate}%. ${inr(toDate)} × ${rate}% = ${inr(bySales)}. Share: ${inr(of(bySales))}.`,
          `3. Interest on capital: ${inr(capital)} × ${onCapital}% × ${m}/12 = ${inr(interest)}. Share in the reserve: ${inr(of(reserve))}.`,
          `4. Unpaid: ${inr(due)} − ${inr(cash)} = ${inr(rest)}. Interest for ${12 - m} months: ${inr(later)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Goodwill valued, with ${inr(of(goodwill))} for ${dead}`),
      step(1, `Profit by sales, with ${inr(of(bySales))} for ${dead}`),
      step(1, `Interest on capital for ${m} months and the share in the reserve`),
      step(1, `Capital Account in the usual form, closed with ${inr(due)}`),
      step(1, 'Executor’s Account opened with the claim, and the first payment entered'),
      step(1, `Interest of ${inr(later)} on the unpaid part, and the last payment`),
      step(1, `Part (c): ${inr(of(byTime))} by time, and the reason for the difference`),
    ],
    watch: [
      'The estimated share in the profit is debited to Profit and Loss Suspense, as the year is not closed yet.',
      'Interest on capital stops on the day of the death. From then on interest runs on the unpaid claim.',
      'On the basis of sales the number of months plays no part.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const o = ratioIn(s);
  const [, dead = '', month = ''] = /(\w+) dies on \d+ (\w+) 2026/.exec(s.prompt.text) ?? [];
  const m = MONTH.indexOf(month) + 1;
  const part = at(o, names.indexOf(dead)) / sum(o);
  const years = /years were ₹ ([\d,]+), ₹ ([\d,]+) and ₹ ([\d,]+)/.exec(s.prompt.text)?.slice(1).map((x) => Number(x.replace(/,/g, ''))) ?? [];
  const goodwill = (sum(years) / 3) * 2 * part;
  const share = (g(/to the death were ₹ ([\d,]+)/) / g(/last year were ₹ ([\d,]+)/)) * at(years, 2) * part;
  const capital = g(/was ₹ ([\d,]+) on 1 April/);
  const due = capital * (1 + (g(/capital at (\d+)%/) * m) / 1200) + g(/reserve of the firm was ₹ ([\d,]+)/) * part - g(/has drawn ₹ ([\d,]+)/) + goodwill + share;
  const rest = due - g(/firm pays ₹ ([\d,]+)/);
  return agrees(s, r2({ goodwill, share, due, final: rest * (1 + (g(/with interest at (\d+)%/) * (12 - m)) / 1200), time: ((at(years, 2) * m) / 12) * part }));
}

export const estateUnit = unitsFor('A45')(1, 'A partner dies within the year', 'A Capital Account and an Executor’s Account, with the profit up to the death', { build, verify });
