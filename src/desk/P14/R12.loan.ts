/** R12.d1: a whole question. A dollar loan in three parts beside a rupee loan: payments in rupees, present value, all-in cost, a weaker rupee, and advice by the currency of the income. Amounts in ₹ lakh. */
import { pvFactors } from '@/engine/finance/investment';
import { BORROWING } from '@/content/R/R12.rules';
import { evenRepayment } from '@/engine/markets/foreignFunds';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, tidy } from '../P11/finance.kit';
import { near, patient } from '../P16/K16.kit';
import { FIRMS, hundredths, lakh, rateCheck, two, typed } from './R12.kit';
import { agrees, num, step, unitsFor } from './kit';

const YEARS = [1, 2, 3] as const;
const WAYS = {
  rupees: 'All its sales are in India.',
  dollars: 'It exports two thirds of its output and is paid in dollars.',
} as const;
const three = (x: number) => toDecimals(x, 3);
const sumOf = (xs: readonly number[]) => xs.map(num).join(' + ');
const root = (gLow: number, gHigh: number, low: number) => low + (gLow / (gLow - gHigh)) * 2;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const earns = rng.pick(['rupees', 'dollars'] as const);
  const loan = rng.step(15, 60, 15);
  const i = rng.pick([4, 6, 8]);
  const fee = rng.pick([1, 2]);
  const home = rng.int(9, 11);
  const s = rng.int(84, 92);
  const rates = [s + rng.int(1, 3)];
  rates.push((rates[0] as number) + rng.int(1, 3), 0);
  rates[2] = (rates[1] as number) + rng.int(1, 3);
  const more = rng.int(3, 6);
  const dollars = evenRepayment(loan, i, 3).map(tidy);
  const received = tidy(loan * (1 - fee / 100) * s * 10);
  const paid = dollars.map((d, k) => tidy(d * (rates[k] as number) * 10));
  const worse = dollars.map((d, k) => tidy(d * ((rates[k] as number) + more) * 10));
  if (![received, ...paid, ...worse].every(Number.isInteger)) return null;
  // Each payment is discounted and rounded by itself, and the rounded parts are added, as the convention says.
  const parts = (xs: readonly number[], k: number) => pvFactors(k, 3, 3).map((x, n) => near(tidy((xs[n] as number) * x)));
  const pv = (xs: readonly number[], k: number) => parts(xs, k).reduce((a, x) => a + x, 0);
  const worth = pv(paid, home);
  const bad = pv(worse, home);
  // Two trial rates, two points apart, with the cost between them.
  let low = 5;
  while (pv(paid, low + 2) > received && low < 30) low++;
  const [atLow, atHigh] = [pv(paid, low), pv(paid, low + 2)];
  if (atLow <= received || atHigh >= received) return null;
  const cost = root(atLow - received, atHigh - received, low);
  const gain = received - worth;
  const loss = bad - received;
  if (Math.abs(gain) < 0.004 * received || Math.abs(gain) > 0.05 * received || Math.abs(loss) < 0.004 * received || Math.abs(cost - home) < 0.15 || low === home || low + 2 === home || (gain > 0) !== rng.bool(0.75)) return null;
  const cheaper = gain > 0;
  const take = cheaper && (earns === 'dollars' || loss < 0);
  const f = (k: number) => pvFactors(k, 3, 3);
  const rising = [low, home, low + 2].sort((a, b) => a - b);
  const advice = !cheaper
    ? `**Take the rupee loan.** Even with the expected rates the dollar loan costs more than ${home}%.${earns === 'dollars' ? ' The income in dollars makes it less risky, but not cheaper.' : ' And its risk would come on top.'}`
    : take
      ? earns === 'dollars'
        ? '**Take the dollar loan.** It is cheaper by the forecast. If the dollar gets dearer, the exports bring more rupees as well, so the payments are covered by income in the same currency.'
        : '**Take the dollar loan.** It is cheaper by the forecast, and it stays so even with the weaker rupee. Still, all income is in rupees. A part of the payments should be covered against a stronger rise of the dollar.'
      : `**Take the rupee loan, or the dollar loan only with cover.** The gain of ${lakh(gain)} by the forecast turns into a loss of ${lakh(loss)} when the dollar costs ₹ ${more} more. All income is in rupees, so nothing sets this off.`;
  return {
    prompt: {
      text: `${firm.name} needs money for ${firm.plan}. A foreign bank offers a loan of $ ${loan} million for three years at ${i}% a year. It is repaid in three equal parts at the end of each year, with interest on the balance. A fee of ${fee}% of the loan is held back at the start. A rupee loan with the same pattern of repayment costs ${home}% a year without any fee.\n\nA dollar costs ₹ ${s} today. The company expects ₹ ${rates[0]}, ₹ ${rates[1]} and ₹ ${rates[2]} at the end of the three years. ${WAYS[earns]}\n\n(a) What does the company receive, and what does it pay each year, in rupees?\n(b) Find the present value of the payments at ${home}% and say which loan is cheaper by the forecast.\n(c) Find the all-in cost of the dollar loan in percent a year. Try ${low}% and ${low + 2}%.\n(d) How does (b) change if the dollar costs ₹ ${more} more than expected at the end of each year?\n(e) Advise the company. Name one more point that it should look into before it signs.`,
      tables: [{ caption: 'Present value of ₹ 1', head: ['End of year', ...rising.map((x) => `${x}%`)], rows: YEARS.map((y, k) => [String(y), ...rising.map((x) => three(f(x)[k] as number))]) }],
    },
    conventions: ['Work in ₹ lakh: $ 1 million at ₹ 90 is ₹ 900 lakh. Round the present value of each payment to the nearest lakh, then add. Taxes are left out.'],
    checkpoints: [
      rupeeCheck('received', 'Money received today (₹ lakh)', received, 'The fee never reaches the company. Use the rate of today.', undefined, 0),
      rupeeCheck('last', 'Payment at the end of the third year (₹ lakh)', paid[2] as number, 'One third of the loan, and interest on this third only.', undefined, 0),
      rupeeCheck('worth', `Present value of the payments at ${home}% (₹ lakh)`, worth, 'Each payment times the factor of its year.', (o) => pv([paid[0] as number, paid[1] as number, o.last ?? 0], home), 2),
      rupeeCheck('gain', 'Difference between money received and present value, without its sign (₹ lakh)', Math.abs(gain), 'If the payments are worth less today than the money received, the dollar loan is cheaper.', (o) => Math.abs((o.received ?? 0) - (o.worth ?? 0)), Math.abs(gain) > 300 ? 2 : 0),
      rateCheck('cost', 'All-in cost of the dollar loan', cost, 'Between the two trial rates, in proportion to the two gaps.', 4),
      rupeeCheck('bad', `Present value at ${home}% with the dearer dollar (₹ lakh)`, bad, 'Only the payments change. The money received stays the same.', undefined, 2),
    ],
    answer: [
      {
        text: `**(a) Rupees received and paid**\n\nReceived: ${loan} million less ${fee}% = $ ${tidy(loan * (1 - fee / 100))} million, at ₹ ${s}: **${lakh(received)}**`,
        tables: [{
          head: ['End of year', 'Part of the loan ($ m)', 'Interest ($ m)', 'Together ($ m)', 'Rate (₹)', 'Paid (₹ lakh)'],
          rows: YEARS.map((y, k) => [String(y), String(loan / 3), String(tidy((dollars[k] as number) - loan / 3)), String(dollars[k]), String(rates[k]), num(paid[k] as number)]),
        }],
      },
      { text: `**(b) Present value at ${home}%**\n\n${paid.map((x, k) => `${num(x)} × ${three(f(home)[k] as number)}`).join(' + ')}\n= ${sumOf(parts(paid, home))} = **${lakh(worth)}**\n\nThe rupee loan costs ${home}%, so its payments are worth just what it brings. The payments of the dollar loan are worth ${lakh(Math.abs(gain))} ${cheaper ? 'less' : 'more'} than the ${lakh(received)} received. By the forecast the **${cheaper ? 'dollar' : 'rupee'} loan is cheaper**.` },
      { text: `**(c) All-in cost**\n- At ${low}%: ${sumOf(parts(paid, low))} = ${lakh(atLow)}, which is ${num(atLow - received)} above the money received\n- At ${low + 2}%: ${sumOf(parts(paid, low + 2))} = ${lakh(atHigh)}, which is ${num(received - atHigh)} below it\n- Cost: ${low} + ${num(atLow - received)} ÷ (${num(atLow - received)} + ${num(received - atHigh)}) × 2 = ${typed(cost)} a year\n\nThe contract says ${i}%. Fee and exchange rate make the rest.` },
      { text: `**(d) Dollar ₹ ${more} dearer**\n\nPayments: ${worse.map(num).join(', ')}. Present value: ${sumOf(parts(worse, home))} = **${lakh(bad)}**, that is ${lakh(Math.abs(loss))} ${loss > 0 ? 'more' : 'less'} than the money received. ${loss > 0 ? (cheaper ? 'The dollar loan is then the dearer one.' : 'The dollar loan gets still dearer.') : 'The dollar loan stays the cheaper one.'}` },
      { text: `**(e) Advice**\n\n${advice}\n\nBefore signing: the average maturity of this loan is only two years. By the rules on external commercial borrowings this is open to manufacturers up to $ ${BORROWING.manufacturers} million outstanding, with the ceiling for the cost of trade credits, and no money may be drawn before the Reserve Bank has given the registration number. Tax on the interest and the price of cover are worth a look too.` },
    ],
    guide: [
      step(1, `Money received after the fee, ${lakh(received)}`),
      step(1, 'Parts of the loan and interest on the falling balance, in dollars'),
      step(1, 'Each payment changed at the rate of its own year'),
      step(1, `Present value of ${lakh(worth)} and the right conclusion from it`),
      step(1, `All-in cost of ${two(cost)}% between the two trial rates`),
      step(1, `Present value of ${lakh(bad)} with the dearer dollar`),
      step(0.5, 'Advice that joins cost, risk and the currency of the income'),
      step(0.5, 'One more point before signing, such as average maturity or registration'),
    ],
    watch: [
      'The interest falls from year to year, as it is paid on the balance.',
      'The fee lowers what is received. The interest is still paid on the full loan.',
      'A lower rate in dollars proves nothing before the rupees have been worked out.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const [loan, i, fee, home, spot, more] = [/loan of \$ (\d+) million/, /three years at (\d+)% a year/, /fee of (\d+)% of the loan/, /repayment costs (\d+)% a year/, /dollar costs ₹ (\d+) today/, /costs ₹ (\d+) more than expected/].map((re) => grab(s, re)) as [number, number, number, number, number, number];
  const later = (/expects ₹ (\d+), ₹ (\d+) and ₹ (\d+)/.exec(t) ?? []).slice(1).map(Number);
  const [low, high] = (/Try (\d+)% and (\d+)%/.exec(t) ?? []).slice(1).map(Number) as [number, number];
  const received = ((loan * (100 - fee)) / 100) * spot * 10;
  // Loan owed in year k is loan × (4 − k) ÷ 3.
  const flows = (extra: number) => later.map((x, k) => (loan / 3 + (loan * (3 - k) * i) / 300) * (x + extra) * 10);
  const pv = (xs: number[], k: number) => xs.reduce((a, x, n) => a + near(tidy(x * Number(three(1 / (1 + k / 100) ** (n + 1))))), 0);
  const [atLow, atHigh] = [pv(flows(0), low), pv(flows(0), high)];
  const worth = pv(flows(0), home);
  return later.length === 3 && s.guide.reduce((a, g) => a + g.marks, 0) === 7 && atLow > received && atHigh < received
    && agrees(s, { received: tidy(received), last: tidy(flows(0)[2] as number), worth, gain: Math.abs(tidy(received) - worth), cost: hundredths(root(atLow - received, atHigh - received, low)), bad: pv(flows(more), home) });
}

export const loanUnit = wholeQuestion(unitsFor('R12')(1, 'A dollar loan beside a rupee loan', 'Payments in rupees, present value, all-in cost between two trial rates, a weaker rupee, and advice by the currency of the income', { build: patient(build, 2000), verify }));
