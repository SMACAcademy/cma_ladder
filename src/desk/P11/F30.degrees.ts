/** F30.d1: from sales to earnings per share now and after a change in sales, with the three degrees that link the two. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pct, pickCompany, rupeeCheck, statement, whole, type Row } from './F16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('F30');
const x2 = (n: number) => toDecimals(n, 2);

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const units = rng.step(20_000, 60_000, 5000);
  const price = rng.step(100, 300, 20);
  const cost = Math.round((price * rng.pick([0.5, 0.55, 0.6, 0.65])) / 10) * 10;
  const tax = rng.pick([20, 25, 30, 40]);
  const c = units * (price - cost);
  const fixed = Math.round((c * rng.pick([0.4, 0.45, 0.5, 0.55])) / 50_000) * 50_000;
  const debt = { amount: rng.step(10, 40, 5) * 100_000, rate: rng.int(9, 12) };
  const pref = { amount: rng.step(5, 20, 5) * 100_000, rate: rng.int(10, 12) };
  const shares = rng.step(50_000, 150_000, 10_000);
  const change = rng.pick([-20, -15, -10, 10, 15, 20]);
  const [interest, dividend] = [(debt.amount * debt.rate) / 100, (pref.amount * pref.rate) / 100];
  const k = 1 + change / 100;

  const work = (contribution: number) => {
    const ebit = contribution - fixed;
    const ebt = ebit - interest;
    const after = (ebt * (100 - tax)) / 100;
    return { contribution, ebit, ebt, taxDue: ebt - after, after, equity: after - dividend };
  };
  const [a, b] = [work(c), work(Math.round(c * k))];
  const need = (dividend * 100) / (100 - tax);
  if (!whole(c * k)) return null;
  const left = a.ebit - interest - need;
  if (!whole(a.equity, b.equity, need, b.contribution) || b.equity < 0.1 * a.equity || left < 0.2 * a.ebit) return null;
  const [o, f] = [a.contribution / a.ebit, a.ebit / left];
  const both = a.contribution / left;
  const eps = (x: number) => x / shares;
  const [e0, e1] = [eps(a.equity), eps(b.equity)];
  const word = change > 0 ? 'rise' : 'fall';
  const size = Math.abs(change);
  const move = (x: number, y: number) => pct(Math.abs((y / x - 1) * 100));
  const row = (label: string, x: number, y: number): Row => [label, x, y];

  return {
    prompt: {
      text: `${firm} makes one product and sells ${num(units)} units a year at ${inr(price)} each. The variable cost of a unit is ${inr(cost)}, and fixed operating cost is ${inr(fixed)} a year.\n\nIts funds include ${debt.rate}% debentures of ${inr(debt.amount)}, ${pref.rate}% preference shares of ${inr(pref.amount)} and ${num(shares)} equity shares. The company pays income tax at ${tax}%.\n\nNext year the number of units sold is expected to ${word} by ${size}%. Nothing else will change.\n\n(a) Prepare a statement that leads from sales to earnings per share, for this year and for next year.\n(b) Work out the degrees of operating, financial and combined leverage at this year’s level.\n(c) Use the degrees to check the change in earnings per share, and say in two or three sentences what they tell the shareholders.`,

    },
    conventions: [
      'Count the preference dividend as a fixed charge, raised to its before-tax amount, in the degree of financial leverage.',
      'Give the degrees and earnings per share to two decimal places.',
    ],
    checkpoints: [
      rupeeCheck('ebit', 'Profit before interest and tax this year', a.ebit, 'Contribution less fixed operating cost.'),
      rupeeCheck('equity', 'Profit left for equity shares this year', a.equity, 'Take off interest, then tax, then the preference dividend.', (v) => (((v.ebit ?? 0) - interest) * (100 - tax)) / 100 - dividend),
      rupeeCheck('need', 'Preference dividend raised to its before-tax amount', need, 'How much profit before tax is used up to pay it?'),
      rupeeCheck('ebit2', 'Profit before interest and tax next year', b.ebit, 'Contribution moves with units. Fixed cost does not.', (v) => (v.ebit ?? 0) + c * (k - 1)),
      rupeeCheck('equity2', 'Profit left for equity shares next year', b.equity, 'Interest and preference dividend stay as they are.', (v) => (((v.ebit2 ?? 0) - interest) * (100 - tax)) / 100 - dividend),
    ],
    answer: [
      {
        text: '**(a) From sales to earnings per share**',
        tables: [
          statement('Statement of earnings (₹)', ['This year', 'Next year'], [
            row('Sales', units * price, Math.round(units * price * k)),
            row('Less: Variable cost', units * cost, Math.round(units * cost * k)),
            row('**Contribution**', a.contribution, b.contribution),
            row('Less: Fixed operating cost', fixed, fixed),
            row('**Profit before interest and tax (EBIT)**', a.ebit, b.ebit),
            row('Less: Interest', interest, interest),
            row('**Profit before tax**', a.ebt, b.ebt),
            row(`Less: Income tax at ${tax}%`, a.taxDue, b.taxDue),
            row('**Profit after tax**', a.after, b.after),
            row('Less: Preference dividend', dividend, dividend),
            row('**Profit for equity shares**', a.equity, b.equity),
          ]),
        ],
      },
      { text: `Earnings per share on ${num(shares)} shares: this year ${inr(a.equity)} ÷ ${num(shares)} = **₹ ${x2(e0)}**, and next year ${inr(b.equity)} ÷ ${num(shares)} = **₹ ${x2(e1)}**.` },
      {
        text: `**(b) Degrees at this year’s level**\nOperating leverage = contribution ÷ EBIT = ${inr(a.contribution)} ÷ ${inr(a.ebit)} = **${x2(o)}**.\nThe preference dividend of ${inr(dividend)} needs ${inr(dividend)} ÷ ${100 - tax}% = **${inr(need)}** before tax.\nFinancial leverage = EBIT ÷ (EBIT − interest − this amount) = ${inr(a.ebit)} ÷ ${inr(left)} = **${x2(f)}**.\nCombined leverage = contribution ÷ the same figure = ${inr(a.contribution)} ÷ ${inr(left)} = **${x2(both)}**.`,
      },
      {
        text: `**(c) Check, and what it means**\nSales ${word} by ${size}%. EBIT should ${word} by ${size}% × ${x2(o)}, and the statement shows ${move(a.ebit, b.ebit)}. Earnings per share should ${word} by ${size}% × ${x2(both)}, and the statement shows ${move(e0, e1)}. The two agree, but for rounding of the degrees.\n- Fixed operating cost makes operating profit move ${x2(o)} times as fast as sales. This is the risk of the business.\n- Interest and preference dividend make earnings per share move ${x2(f)} times as fast as EBIT. This is the risk added by the way the company is financed.\n- Together, each 1% in sales means ${pct(both)} for the shareholders, upwards or downwards.${change > 0 ? ' A fall in sales would hurt them just as fast.' : ' A rise in sales would help them just as fast.'}\n- The degrees hold at this year’s level only. Next year they will be ${change > 0 ? 'lower, because the company will stand further above its break-even point' : 'higher, because the company will stand closer to its break-even point'}.`,
      },
    ],
    guide: [
      step(1, `Contribution of ${inr(a.contribution)} and EBIT of ${inr(a.ebit)} this year`),
      step(1, `Interest, tax and preference dividend in the right order, leaving ${inr(a.equity)} for equity shares`),
      step(1, `Next year’s statement with only sales and variable cost changed, leaving ${inr(b.equity)}`),
      step(1, `Earnings per share of ₹ ${x2(e0)} and ₹ ${x2(e1)}`),
      step(1, `Operating leverage of ${x2(o)}`),
      step(1, `Financial leverage of ${x2(f)}, with the preference dividend raised to ${inr(need)}, and combined leverage of ${x2(both)}`),
      step(1, 'Check of the change by the degrees, and what they mean for shareholders in good and bad years'),
    ],
    watch: [
      'The preference dividend comes off after tax in the statement, and is raised to its before-tax amount in the degree.',
      'Do not change the fixed cost or the interest with sales.',
      'State the level at which the degrees hold.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [u, p, v, f] = [g(/sells ([\d,]+) units/), g(/at ₹ ([\d,]+) each/), g(/unit is ₹ ([\d,]+)/), g(/operating cost is ₹ ([\d,]+)/)];
  const interest = (g(/include (\d+)% deb/) / 100) * g(/debentures of ₹ ([\d,]+)/);
  const dividend = (g(/, (\d+)% preference/) / 100) * g(/preference shares of ₹ ([\d,]+)/);
  const keep = 1 - g(/income tax at (\d+)%/) / 100;
  const u2 = u * (1 + ((/expected to rise/.test(s.prompt.text) ? 1 : -1) * g(/by (\d+)%/)) / 100);
  const ebit = (x: number) => x * p - x * v - f;
  const equity = (x: number) => (ebit(x) - interest) * keep - dividend;
  return agrees(s, { ebit: ebit(u), equity: equity(u), need: dividend / keep, ebit2: ebit(u2), equity2: equity(u2) });
}

export const degreesUnit = unitOf(1, 'Two levers between sales and the shareholder', 'Earnings per share before and after a change in sales, and the degrees of operating, financial and combined leverage', { build, verify });
