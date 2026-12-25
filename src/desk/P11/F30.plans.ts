/** F30.d3: an expansion paid for by shares, a loan or preference shares: earnings, points of indifference, price and advice. */
import { toDecimals } from '@/engine/math/round';
import { indifferenceEbit, type Plan } from '@/engine/finance/capital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, paise, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('F30');
const r2 = (n: number) => Math.round(n * 100) / 100;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const tax = rng.pick([20, 25, 30, 40]);
  const price = rng.pick([40, 50, 80, 100]);
  const fresh = rng.step(20_000, 60_000, 10_000);
  const old = rng.step(60_000, 180_000, 20_000);
  const amount = price * fresh;
  const now = { debt: rng.step(10, 30, 5) * 100_000, rate: rng.int(8, 10) };
  const capital = rng.step(60, 150, 10) * 100_000;
  const roi = rng.pick([14, 15, 16, 18]);
  const loan = now.rate + rng.pick([1, 2]);
  const pref = loan;
  const ratios = { shares: rng.pick([12, 13, 14]), loan: rng.pick([8, 9, 10]), pref: rng.pick([10, 11]) };

  const ebit = ((capital + amount) * roi) / 100;
  const interest = (now.debt * now.rate) / 100;
  const extra = (amount * loan) / 100;
  const plans: Record<'shares' | 'loan' | 'pref', Plan> = {
    shares: { interest, preference: 0, shares: old + fresh },
    loan: { interest: interest + extra, preference: 0, shares: old },
    pref: { interest, preference: extra, shares: old },
  };
  const equity = (p: Plan) => ((ebit - p.interest) * (100 - tax)) / 100 - p.preference;
  const keys = ['shares', 'loan', 'pref'] as const;
  const left = { shares: equity(plans.shares), loan: equity(plans.loan), pref: equity(plans.pref) };
  // Division leaves a trace of noise on whole results.
  const clean = (n: number) => (whole(n) ? Math.round(n) : n);
  const [p1, p2] = [clean(indifferenceEbit(plans.shares, plans.loan, tax)), clean(indifferenceEbit(plans.shares, plans.pref, tax))];
  const eps = { shares: left.shares / plans.shares.shares, loan: left.loan / old, pref: left.pref / old };
  const mps = { shares: r2(r2(eps.shares) * ratios.shares), loan: r2(r2(eps.loan) * ratios.loan), pref: r2(r2(eps.pref) * ratios.pref) };
  if (amount >= capital || now.debt >= 0.5 * capital || !whole(ebit, interest, extra, p1, p2, ...Object.values(left)) || Math.min(...Object.values(eps)) < 3) return null;
  const sorted = [...keys].sort((x, y) => mps[y] - mps[x]);
  const [best, second] = sorted as ['shares' | 'loan' | 'pref', 'shares' | 'loan' | 'pref', 'shares' | 'loan' | 'pref'];
  if (mps[best] - mps[second] < 2 || Math.abs(ebit - p1) < 0.05 * ebit || Math.abs(ebit - p2) < 0.05 * ebit) return null;
  const top = [...keys].sort((x, y) => eps[y] - eps[x])[0] as 'shares' | 'loan' | 'pref';
  const name = { shares: 'the issue of equity shares', loan: 'the loan', pref: 'the issue of preference shares' } as const;
  const T = (n: number) => `₹ ${toDecimals(n, 2)}`;
  const need = (extra * 100) / (100 - tax);

  return {
    prompt: {
      text: `${firm} employs capital of ${inr(capital)}. This includes ${now.rate}% debentures of ${inr(now.debt)}. The rest belongs to ${num(old)} equity shares. It needs a further ${inr(amount)} for a new line, and expects to earn ${roi}% before interest and tax on its whole capital, old and new. The company pays income tax at ${tax}%.\n\nThree plans are open to it:\n- Plan 1: issue ${num(fresh)} equity shares at ${inr(price)} each.\n- Plan 2: take a loan at ${loan}%.\n- Plan 3: issue ${pref}% preference shares at face value.\n\nThe market is expected to pay ${ratios.shares} times the earnings per share under Plan 1, ${ratios.loan} times under Plan 2 and ${ratios.pref} times under Plan 3.\n\n(a) Work out the earnings per share and the market price of a share under each plan.\n(b) Work out the points of indifference between Plans 1 and 2, and between Plans 1 and 3.\n(c) Is there such a point between Plans 2 and 3? Give the reason.\n(d) Advise the company in two or three sentences.`,
    },
    conventions: ['EBIT is the profit before interest and tax. There are no issue costs.', 'Give amounts per share to two decimal places, and work out the price from the rounded earnings per share.'],
    checkpoints: [
      rupeeCheck('ebit', 'EBIT after the expansion', ebit, 'The return is earned on the old capital and on the new money.'),
      rupeeCheck('one', 'Profit for equity shares under Plan 1', left.shares, 'Only the old interest is paid.', (v) => (((v.ebit ?? 0) - interest) * (100 - tax)) / 100),
      rupeeCheck('two', 'Profit for equity shares under Plan 2', left.loan, 'Old and new interest are paid before tax.', (v) => (((v.ebit ?? 0) - interest - extra) * (100 - tax)) / 100),
      rupeeCheck('three', 'Profit for equity shares under Plan 3', left.pref, 'The preference dividend is paid after tax.', (v) => (((v.ebit ?? 0) - interest) * (100 - tax)) / 100 - extra),
      rupeeCheck('p1', 'Point of indifference between Plans 1 and 2', p1, 'Set the two earnings per share equal, with EBIT unknown.'),
      rupeeCheck('p2', 'Point of indifference between Plans 1 and 3', p2, 'Raise the preference dividend to its before-tax amount.'),
    ],
    answer: [
      { text: `**(a) Earnings and price**\nEBIT = (${inr(capital)} + ${inr(amount)}) × ${roi}% = **${inr(ebit)}**. Old interest: ${inr(now.debt)} × ${now.rate}% = ${inr(interest)}. New interest or preference dividend: ${inr(amount)} × ${loan}% = ${inr(extra)}.`,
        tables: [
          statement('Earnings under three plans (₹)', ['Plan 1', 'Plan 2', 'Plan 3'], [
            ['EBIT', ebit, ebit, ebit],
            ['Less: Interest', interest, interest + extra, interest],
            ['**Profit before tax**', ebit - interest, ebit - interest - extra, ebit - interest],
            [`Less: Income tax at ${tax}%`, ((ebit - interest) * tax) / 100, ((ebit - interest - extra) * tax) / 100, ((ebit - interest) * tax) / 100],
            ['Less: Preference dividend', null, null, extra],
            ['**Profit for equity shares**', left.shares, left.loan, left.pref],
            ['Number of equity shares', old + fresh, old, old],
            ['**Earnings per share**', ...keys.map((k) => T(eps[k]))],
            ['Price-earnings ratio', ...keys.map((k) => String(ratios[k]))],
            ['**Market price of a share**', ...keys.map((k) => T(mps[k]))],
          ]),
        ],
      },
      {
        text: `**(b) Points of indifference**\nPlans 1 and 2: (EBIT − ${inr(interest)}) ÷ ${num(old + fresh)} = (EBIT − ${inr(interest + extra)}) ÷ ${num(old)}. Tax takes the same part of both sides. EBIT = **${inr(p1)}**.\nPlans 1 and 3: the dividend of ${inr(extra)} needs ${inr(extra)} ÷ ${100 - tax}% = ${paise(r2(need))} before tax. The extra charge is spread over the ${num(fresh)} shares saved: EBIT = ${inr(interest)} + ${paise(r2(need))} × ${num(old + fresh)} ÷ ${num(fresh)} = **${inr(p2)}**.\nThe expected EBIT of ${inr(ebit)} is ${ebit > p1 ? 'above' : 'below'} the first point and ${ebit > p2 ? 'above' : 'below'} the second.`,
      },
      {
        text: `**(c) Plans 2 and 3**\nNo. Both have ${num(old)} equity shares and pay ${inr(extra)} ahead of them. The interest saves tax of ${inr((extra * tax) / 100)} and the dividend saves none. So Plan 2 is ahead by that sum at every EBIT that leaves a taxable profit, and the two never meet.`,
      },
      {
        text: `**(d) Advice**\n- By earnings per share, ${name[top]} is best, with ${T(eps[top])}.\n- By market price, ${name[best]} is best, with **${T(mps[best])}** a share${best === top ? '. Both tests agree' : `, although its earnings per share are lower. ${top === 'loan' ? 'The market allows for the added risk of more debt' : 'The market sets a different multiple for each plan'}`}.\n- The price is what the shareholders’ wealth rests on, so the company should choose **${name[best]}**. The multiples are estimates, and a change in them could change the advice.`,
      },
    ],
    guide: [
      step(1, `EBIT of ${inr(ebit)} on the whole capital`),
      step(1, `Profit for equity of ${inr(left.shares)}, ${inr(left.loan)} and ${inr(left.pref)}, with the dividend taken off after tax`),
      step(1, `Earnings per share of ${T(eps.shares)}, ${T(eps.loan)} and ${T(eps.pref)}, each on its own number of shares`),
      step(0.5, `Market prices of ${T(mps.shares)}, ${T(mps.loan)} and ${T(mps.pref)}`),
      step(1, `Point of indifference of ${inr(p1)} between Plans 1 and 2`),
      step(1, `Point of indifference of ${inr(p2)} between Plans 1 and 3, with the dividend raised to its before-tax amount`),
      step(0.5, 'No such point between Plans 2 and 3, with the reason'),
      step(1, 'Advice that rests on the price, and names the risk that debt brings'),
    ],
    watch: [
      'New shares are added to the old ones under Plan 1 only.',
      'The old interest is paid under all three plans.',
      'Higher earnings per share do not settle the matter when the price-earnings ratios differ.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [old, fresh, need] = [g(/belongs to ([\d,]+) equity/), g(/issue ([\d,]+) equity/), g(/further ₹ ([\d,]+)/)];
  const keep = 1 - g(/income tax at (\d+)%/) / 100;
  const ebit = (g(/capital of ₹ ([\d,]+)/) + need) * (g(/to earn (\d+)%/) / 100);
  const i = (g(/includes (\d+)% deb/) / 100) * g(/debentures of ₹ ([\d,]+)/);
  const [l, p] = [(g(/loan at (\d+)%/) / 100) * need, (g(/issue (\d+)% pref/) / 100) * need];
  const spread = (old + fresh) / fresh;
  return fresh * g(/shares at ₹ (\d+) each/) === need && agrees(s, { ebit, one: (ebit - i) * keep, two: (ebit - i - l) * keep, three: (ebit - i) * keep - p, p1: i + l * spread, p2: i + (p / keep) * spread });
}

export const plansUnit = unitOf(3, 'Shares, loan or preference shares?', 'Earnings per share and market price under three plans, points of indifference, and advice', { build, verify });
