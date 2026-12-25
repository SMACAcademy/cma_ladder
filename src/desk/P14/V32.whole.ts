/** V32.d1: two shares in a strong and a weak market. Betas, alphas, a fair price, a mix with a wanted beta, and a choice against an index fund. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { LAKH, amount, bare, dec, gap, near, neat, patient, rate, readRate, tidy } from './V32.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const PAIRS = [
  { hot: 'Garud Airways', calm: 'Annapurna Mills', trades: 'an airline and a flour mill' },
  { hot: 'Jhilmil Resorts', calm: 'Dhara Waterworks', trades: 'a chain of holiday hotels and a water company' },
  { hot: 'Sitara Motors', calm: 'Arogya Remedies', trades: 'a maker of sports cars and a maker of common medicines' },
  { hot: 'Kanchan Jewels', calm: 'Sehat Soaps', trades: 'a jeweller and a soap maker' },
  { hot: 'Rangmanch Films', calm: 'Ujala Power', trades: 'a film studio and a power supplier' },
] as const;

const kind = (b: number) => (b > 1 ? 'aggressive' : 'defensive');

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(PAIRS);
  const who = rng.pick(['Meenal', 'Yusuf', 'Harpreet', 'Anthony', 'Kamala']);
  const f = rng.pick([5, 6, 7]);
  const [up, down] = [rng.step(24, 34, 2), rng.step(-8, 2, 2)];
  const m = (up + down) / 2;
  const [bh, bc] = [rng.pick([1.5, 1.6, 1.75, 1.8, 2]), rng.pick([0.4, 0.5, 0.6, 0.75])];
  const alphas = rng.pick([[-3, 1], [-2.5, 1.5], [-2, 1], [-1, 2], [-1.5, 2.5], [2, -1], [1.5, -2], [2.5, -1.5], [1, -2], [3, -1]] as const);
  const make = (b: number, a: number) => {
    const need = tidy(f + b * (m - f));
    const mean = tidy(need + a);
    const half = (b * (up - down)) / 2;
    return { b, a, need, mean, hi: tidy(mean + half), lo: tidy(mean - half) };
  };
  const [hot, calm] = [make(bh, alphas[0]), make(bc, alphas[1])];
  const t = rng.pick([0.9, 1, 1.1, 1.2]);
  const value = rng.step(20, 60, 5) * LAKH;
  const part = (t - bc) / (bh - bc);
  const money = near(value * part);
  const rest = value - money;
  const gain = near((money * hot.mean + rest * calm.mean) / 100);
  const bench = near((value * (f + t * (m - f))) / 100);
  const diff = Math.abs(gain - bench);
  const price = rng.step(200, 900, 20);
  const later = tidy(price * (1 + calm.mean / 100));
  const exact = later / (1 + calm.need / 100);
  const fair = near(exact);
  if (m < f + 4 || !neat(hot.hi, hot.lo, calm.hi, calm.lo) || money % 1000 !== 0 || diff < value * (gain > bench ? 0.01 : 0.003) || !Number.isInteger(later) || fair === price || Math.abs((exact % 1) - 0.5) < 0.02) return null;
  if (!clean(hot.need * 1000, calm.need * 1000, fair, money, gain, bench, diff) || part < 0.15 || part > 0.7 || hot.mean === calm.mean) return null;
  const mix = gain > bench;
  const [good, bad] = hot.a > 0 ? [c.hot, c.calm] : [c.calm, c.hot];
  const other = t === 1 ? 'the index fund alone' : t < 1 ? 'the index fund with treasury bills' : 'the index fund with a loan at the risk-free rate';
  const verdict = (x: typeof hot, name: string) => `${name}: ${rate(x.mean)} − ${rate(x.need)} = **${gap(x.a)}**. It lies ${x.a > 0 ? 'above' : 'below'} the security market line, so its price is **too ${x.a > 0 ? 'low' : 'high'}**.`;
  return {
    prompt: {
      text: `${who} has ${inr(value)} and looks at two companies, ${c.trades}. Next year the market will be strong or weak, and both are equally likely. The table shows the returns to expect in each case. The risk-free rate is ${f}%.\n\n(a) Find the beta of each share from the two cases, and say what kind of share it is.\n(b) Find the return that the capital asset pricing model requires on each share, and its alpha. Which price is too high and which too low?\n(c) A share of ${c.calm} stands at ${inr(price)} today. With the dividend, ${inr(later)} is expected in one year. At what price today would it be fair?\n(d) ${who} wants a portfolio with a beta of ${t}. How much money has to go into each of the two shares? What gain can be expected in rupees?\n(e) A bank offers an index fund that copies the market. It can be mixed with treasury bills, or with a loan at the risk-free rate. Compare it with the plan in (d) at the same beta, and advise ${who}.`,
      tables: [{ caption: 'Returns expected for next year', head: ['Market is', 'Market', c.hot, c.calm], rows: [['Strong', rate(up), rate(hot.hi), rate(calm.hi)], ['Weak', rate(down), rate(hot.lo), rate(calm.lo)]] }],
    },
    conventions: ['Beta is the change in the return of a share for one point of change in the return of the market.', 'Round the fair price to the nearest rupee. Ignore tax and dealing costs.'],
    checkpoints: [
      amount('hot', `Gain that the model requires on ${inr(LAKH)} in ${c.hot} for one year`, hot.need * 1000, 'Find beta from the changes between the two cases. Multiply it by the market premium.'),
      amount('calm', `Gain that the model requires on ${inr(LAKH)} in ${c.calm} for one year`, calm.need * 1000, 'The same steps for the other share. The premium is the average market return less the risk-free rate.'),
      amount('fair', `Fair price of a share of ${c.calm} today`, fair, 'Discount the sum expected in a year at the required return.', (o) => near(later / (1 + (o.calm ?? 0) / LAKH))),
      amount('money', `Money to be put into ${c.hot}`, money, `The two parts must have an average beta of ${t}.`),
      amount('gain', 'Expected gain of the two shares together', gain, 'Use the expected returns of the shares, not the required ones.', (o) => ((o.money ?? 0) * hot.mean + (value - (o.money ?? 0)) * calm.mean) / 100),
      amount('diff', 'Difference between this gain and that of the index fund at the same beta', diff, 'The gain of the index fund at this beta follows from the security market line.', (o) => Math.abs((o.gain ?? 0) - bench)),
    ],
    answer: [
      {
        text: `**(a) Betas**\nThe market moves by ${rate(up)} − (${rate(down)}) = ${up - down} points between the two cases.`,
        tables: [{
          caption: 'Change of each share for one point of the market',
          head: ['Share', 'Change (points)', 'Beta', 'Kind'],
          rows: ([[c.hot, hot], [c.calm, calm]] as const).map(([name, x]) => [name, bare(x.hi - x.lo), `**${x.b}**`, kind(x.b)]),
        }],
      },
      {
        text: `**(b) Required returns and alphas**\nMarket on average: ${rate(m)}. Premium: ${rate(m)} − ${f}% = ${rate(m - f)}.\nRequired on ${c.hot}: ${f}% + ${hot.b} × ${rate(m - f)} = **${rate(hot.need)}**, that is ${inr(hot.need * 1000)} on ${inr(LAKH)}.\nRequired on ${c.calm}: ${f}% + ${calm.b} × ${rate(m - f)} = **${rate(calm.need)}**, that is ${inr(calm.need * 1000)} on ${inr(LAKH)}.\nExpected are the averages of the two cases, ${rate(hot.mean)} and ${rate(calm.mean)}. Alpha:\n- ${verdict(hot, c.hot)}\n- ${verdict(calm, c.calm)}`,
      },
      { text: `**(c) Fair price**\n${inr(later)} ÷ ${bare(1 + calm.need / 100)} = **${inr(fair)}**. The price of ${inr(price)} is ${inr(Math.abs(fair - price))} too ${fair > price ? 'low' : 'high'}, which fits the sign of alpha.` },
      { text: `**(d) A beta of ${t}**\nLet w be the part in ${c.hot}: ${hot.b}w + ${calm.b}(1 − w) = ${t}, so w = ${bare(t - bc)} ÷ ${bare(bh - bc)} = ${bare(part)}.\nMoney in ${c.hot}: **${inr(money)}**. Money in ${c.calm}: ${inr(rest)}.\nExpected gain: ${inr(money)} × ${rate(hot.mean)} + ${inr(rest)} × ${rate(calm.mean)} = **${inr(gain)}**.` },
      {
        text: [
          '**(e) Comparison and advice**',
          `At a beta of ${t}, ${other} is expected to return ${f}% + ${t} × ${rate(m - f)} = ${rate(f + t * (m - f))}, that is ${inr(bench)}. The two shares bring ${inr(diff)} **${mix ? 'more' : 'less'}**.`,
          mix ? `**Choose the two shares, with care.** At the same beta they promise more. But the index fund has no own risk, and two shares have a lot of it. The lead of ${inr(diff)} is the reward for this and for trusting the estimates.` : `**Choose ${other}.** It promises more at the same beta. And it carries no own risk, while two shares have a lot of it and nothing is paid for it.`,
          `A better plan still: leave out ${bad}, whose price is too high, and mix ${good} with the index fund. ${t >= 1 || hot.a > 0 ? 'Treasury bills or a loan can bring the beta to the wanted level.' : 'The parts can be chosen so that the beta is as wanted.'} All this holds only as far as the forecasts for the two cases do.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Beta of ${hot.b} for ${c.hot}, an aggressive share`),
      step(0.5, `Beta of ${calm.b} for ${c.calm}, a defensive share`),
      step(1, `Required returns of ${rate(hot.need)} and ${rate(calm.need)}`),
      step(1, `Alphas of ${gap(hot.a)} and ${gap(calm.a)}, each with its meaning for the price`),
      step(1, `Fair price of ${inr(fair)}`),
      step(1, `${inr(money)} in ${c.hot} for a beta of ${t}`),
      step(0.5, `Expected gain of ${inr(gain)}`),
      step(0.5, `Gain of ${inr(bench)} from the index fund at the same beta`),
      step(1, 'Advice that follows from the comparison, with the own risk of two shares'),
    ],
    watch: [
      'Beta comes from changes. One case alone does not show it.',
      'Set each share against its own required return and not against the market.',
      'Compare two plans at the same beta. Otherwise the riskier one looks better.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [up, dn] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(readRate)) as [number[], number[]];
  const g = (i: number) => [up[i] as number, dn[i] as number] as const;
  const [M, H, C] = [g(0), g(1), g(2)];
  const f = dec(s, /risk-free rate is (\d+)%/);
  const [value, later, t] = [dec(s, /has ₹ ([\d,]+) and looks/), dec(s, /dividend, ₹ ([\d,]+) is expected/), dec(s, /with a beta of (\d(?:\.\d)?)\. How/)];
  const beta = (x: readonly [number, number]) => (x[0] - x[1]) / (M[0] - M[1]);
  const need = (b: number) => f + b * ((M[0] + M[1]) / 2 - f);
  const [bh, bc] = [beta(H), beta(C)];
  const money = (value * (t - bc)) / (bh - bc);
  const gain = (money * (H[0] + H[1]) + (value - money) * (C[0] + C[1])) / 200;
  const bench = (value * need(t)) / 100;
  const advice = s.answer[4]?.text ?? '';
  return advice.includes('**Choose the two shares, with care.**') === gain > bench && agrees(s, { hot: near(need(bh) * 1000), calm: near(need(bc) * 1000), fair: near(later / (1 + need(bc) / 100)), money: near(money), gain: near(gain), diff: near(Math.abs(gain - bench)) });
}

export const wholeUnit = wholeQuestion(unitsFor('V32')(1, 'Two shares, one line, one wanted beta', 'Betas from two cases, alphas, a fair price, a mix with a wanted beta, and a choice against an index fund', { build: patient(build, 800), verify }));
