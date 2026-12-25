/**
 * F16 figure templates: cost of debt for ever and to be repaid, by the short formula and by yield, preference shares,
 * equity by four approaches, and retained earnings. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { capmCost, growthCost, interestAfterTax, perpetualCost, redeemableCost, redeemableCostGapAllowed, retainedCost } from '@/engine/finance/capital';
import { annuityFactor, interpolatedRate, pvFactor } from '@/engine/finance/investment';
import type { Template } from '../api';
import {
  ONLY_INTEREST, PERCENT, RUPEES, SHORT_FORMULA, TWO_PLACES, YEAR_END, amounts, err, factorText, figureTemplate, grab, paise, pct, percents, pickCompany,
  pickTax, rupees, sum, twoMarks,
} from './F16.shared';

const r2 = (x: number) => Math.round(x * 100) / 100;
/** A dividend grown for a year, to the paisa, with an exact half rounded up. */
const grown = (paid: number, pctGrowth: number) => Math.round((Math.round(paid * 100) * (100 + pctGrowth)) / 100) / 100;

// ---------------------------------------------------------------- c2: debt that is never repaid

const newDebt = figureTemplate({
  id: 'F16.debt-with-no-repayment-date',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const coupon = rng.int(8, 15);
    const tax = pickTax(rng);
    const discount = rng.bool();
    const gap = rng.pick([2, 4, 5, 6, 8, 10]);
    const cost = rng.pick([1, 2, 3, 4]);
    const price = discount ? 100 - gap : 100 + gap;
    const net = price - cost;
    const yearly = interestAfterTax(coupon, tax);
    const answer = perpetualCost(yearly, net);
    return {
      text: `${pickCompany(rng)} issues ${coupon}% debentures of ₹ 100 each at a ${discount ? 'discount' : 'premium'} of ${gap}%. The issue costs ₹ ${cost} for each debenture. The debentures have no date of repayment, and the company pays income tax at ${tax}%. What do they cost the company a year, after tax, on the net proceeds?`,
      conventions: [ONLY_INTEREST, TWO_PLACES],
      hints: ['How much does the company really get for each debenture?', 'Interest is allowed for tax, so the company bears only part of it.'],
      working: [
        { title: 'Net proceeds', text: `₹ 100 ${discount ? '−' : '+'} ₹ ${gap} − ₹ ${cost} = ₹ ${net}` },
        { title: 'Interest after tax', text: `₹ ${coupon} × ${pct(100 - tax)} = ${paise(yearly)}` },
        { title: 'Cost', text: `${paise(yearly)} ÷ ₹ ${net} = ${pct(answer)}` },
      ],
      explanation: `The company pays ${paise(yearly)} a year, after tax, for the use of ₹ ${net}. That is ${pct(answer)}.`,
      answer,
      errors: [
        err(perpetualCost(coupon, net), 'Left out the tax saved on interest.', `Interest lowers taxable profit. At ${tax}%, the company bears only ${pct(100 - tax)} of it.`, true),
        err(yearly, 'Worked on the face value.', `The company has the use of ₹ ${net}, and not of ₹ 100.`),
        err(perpetualCost(yearly, price), 'Left out the cost of the issue.', 'The issue costs come out of what investors pay, so the company gets less.'),
        err(perpetualCost(yearly, (discount ? 100 + gap : 100 - gap) - cost), `Took the ${discount ? 'discount' : 'premium'} the wrong way.`, `Investors pay ₹ ${price} here.`),
        err(perpetualCost((coupon * tax) / 100, net), 'Took the tax saved as the cost.', 'The tax saved is what the company does not bear.'),
      ],
    };
  },
  check: (q) => {
    const [c, gap, tax] = percents(q) as [number, number, number];
    const net = 100 + (q.prompt.text.includes('premium') ? gap : -gap) - grab(q, /costs ₹ (\d+) for/);
    return (c * (100 - tax)) / net;
  },
});

const oldDebt = figureTemplate({
  id: 'F16.old-debentures-at-todays-price',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const coupon = rng.int(8, 15);
    const tax = pickTax(rng);
    const issued = rng.pick([96, 98, 102, 104, 105]);
    const market = rng.pick([80, 82, 84, 85, 88, 90, 92, 108, 110, 112, 115, 120]);
    const years = rng.int(4, 9);
    const yearly = interestAfterTax(coupon, tax);
    const answer = perpetualCost(yearly, market);
    return {
      text: `${years} years ago, ${pickCompany(rng)} issued ${coupon}% debentures of ₹ 100 at ₹ ${issued}. They are never to be repaid. They now sell in the market at ₹ ${market}, just after the yearly interest has been paid. The rate of income tax is ${tax}%. What is the after-tax cost of this debt today?`,
      conventions: [ONLY_INTEREST, TWO_PLACES],
      hints: ['What would new debt of the same kind cost the company now?'],
      working: [
        { title: 'Interest after tax', text: `₹ ${coupon} × ${pct(100 - tax)} = ${paise(yearly)}` },
        { title: 'Cost today', text: `${paise(yearly)} ÷ ₹ ${market} = ${pct(answer)}` },
      ],
      explanation: `Lenders now ask ${pct((coupon / market) * 100)} on this debt, since they pay ₹ ${market} for ₹ ${coupon} a year. After tax, that is ${pct(answer)}. The issue price of ${years} years ago is past.`,
      answer,
      errors: [
        err(perpetualCost(yearly, issued), 'Used the issue price.', `That was the cost ${years} years ago. Decisions now need the cost of debt now.`, true),
        err(yearly, 'Worked on the face value.', 'The face value only fixes the interest. The market sets what the debt is worth.'),
        err(perpetualCost(coupon, market), 'Left out the tax saved on interest.', 'The question asks for the cost after tax.'),
        err(perpetualCost(yearly, (issued + market) / 2), 'Took the average of the two prices.', 'The debt is never repaid, so there is no gap to spread and no average to take.'),
      ],
    };
  },
  check: (q) => {
    const [c, tax] = percents(q) as [number, number];
    return (c * (100 - tax)) / grab(q, /market at ₹ (\d+)/);
  },
});

// ---------------------------------------------------------------- c3: debt that is repaid

const redeemable = figureTemplate({
  id: 'F16.redeemable-debt-by-the-short-formula',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const coupon = rng.int(8, 14);
    const tax = pickTax(rng);
    const years = rng.pick([4, 5, 6, 8, 10]);
    const discount = rng.pick([0, 2, 4, 5, 6]);
    const cost = rng.pick([1, 2, 3, 4]);
    const premium = rng.pick([0, 5, 10]);
    const net = 100 - discount - cost;
    const red = 100 + premium;
    const yearly = interestAfterTax(coupon, tax);
    const share = (red - net) / years;
    const answer = redeemableCost(yearly, red, net, years);
    return {
      text: `${pickCompany(rng)} issues ${coupon}% debentures of ₹ 100 at ${discount === 0 ? 'par' : `₹ ${100 - discount}`}. The issue costs ₹ ${cost} a debenture. They are to be repaid at ${premium === 0 ? 'par' : `₹ ${red}`} after ${years} years. Income tax is ${tax}%. What is the cost of this debt after tax?`,
      conventions: [SHORT_FORMULA, ONLY_INTEREST, TWO_PLACES],
      hints: ['The company pays back more than it got. That extra belongs to all the years.', 'The money in use lies between the net proceeds and the redemption value.'],
      working: [
        { title: 'Net proceeds', text: `₹ ${100 - discount} − ₹ ${cost} = ₹ ${net}` },
        { title: 'Yearly share of the gap', text: `(₹ ${red} − ₹ ${net}) ÷ ${years} = ${paise(share)}` },
        { title: 'Interest after tax', text: `₹ ${coupon} × ${pct(100 - tax)} = ${paise(yearly)}` },
        { title: 'Cost', text: `(${paise(yearly)} + ${paise(share)}) ÷ ((₹ ${red} + ₹ ${net}) ÷ 2) = ${paise(yearly + share)} ÷ ${paise((red + net) / 2)} = ${pct(answer)}` },
      ],
      explanation: `Interest alone costs ${paise(yearly)} a year after tax. Paying back ₹ ${red - net} more than was received adds ${paise(share)} a year. On average funds of ${paise((red + net) / 2)}, that is ${pct(answer)}.`,
      answer,
      errors: [
        err(redeemableCostGapAllowed(coupon, red, net, years, tax), 'Took the tax off the yearly share of the gap as well.', 'The question says that only interest is allowed for tax.', true),
        err(perpetualCost(yearly, net), 'Left out the gap between redemption value and net proceeds.', 'The company pays back more than it got, and that is a cost too.'),
        err(redeemableCost(coupon, red, net, years), 'Left out the tax saved on interest.', 'The question asks for the cost after tax.'),
        err(((yearly + red - net) / ((red + net) / 2)) * 100, 'Put the whole gap into one year.', `It is spread over the ${years} years of the debt.`),
        err(((yearly - share) / ((red + net) / 2)) * 100, 'Took the yearly share of the gap off the interest.', 'Paying back more than was received raises the cost.'),
        err(((yearly + share) / 100) * 100, 'Divided by the face value.', 'The formula divides by the average of redemption value and net proceeds.'),
      ],
    };
  },
  check: (q) => {
    const [c, tax] = percents(q) as [number, number];
    const t = q.prompt.text;
    const net = (/100 at par\./.test(t) ? 100 : grab(q, /100 at ₹ (\d+)\./)) - grab(q, /costs ₹ (\d+)/);
    const red = /repaid at par/.test(t) ? 100 : grab(q, /repaid at ₹ (\d+)/);
    const n = grab(q, /after (\d+) years/);
    return (100 * ((c * (100 - tax)) / 100 + (red - net) / n) * 2) / (red + net);
  },
});

const gapAllowed = figureTemplate({
  id: 'F16.redeemable-debt-with-the-gap-allowed-for-tax',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const coupon = rng.int(9, 14);
    const tax = pickTax(rng);
    const years = rng.pick([4, 5, 6, 8]);
    const count = rng.step(2000, 9000, 1000);
    const discount = rng.pick([3, 4, 5, 6]);
    const costPct = rng.pick([1, 2, 3]);
    const premium = rng.pick([5, 8, 10]);
    const [net, red] = [100 - discount - costPct, 100 + premium];
    const share = (red - net) / years;
    const gross = coupon + share;
    const yearly = interestAfterTax(gross, tax);
    const answer = redeemableCostGapAllowed(coupon, red, net, years, tax);
    return {
      text: `${pickCompany(rng)} issues ${rupees(count)}`.replace('₹ ', '') + ` debentures of ₹ 100, with interest of ${coupon}% a year. The discount on issue is ${discount}% and the issue costs are ${costPct}%, both on face value. They are repaid after ${years} years at a premium of ${premium}%. The company pays tax at ${tax}%. What is the after-tax cost of the debentures?`,
      conventions: [SHORT_FORMULA, 'Discount, issue costs and premium are all allowed for tax, in equal parts over the life of the debentures.', TWO_PLACES],
      hints: ['Work out the whole yearly charge before tax, and then take off the tax.'],
      working: [
        { title: 'Net proceeds of one debenture', text: `₹ 100 − ₹ ${discount} − ₹ ${costPct} = ₹ ${net}` },
        { title: 'Yearly share of the gap', text: `(₹ ${red} − ₹ ${net}) ÷ ${years} = ${paise(share)}` },
        { title: 'Yearly charge after tax', text: `(₹ ${coupon} + ${paise(share)}) × ${pct(100 - tax)} = ${paise(yearly)}` },
        { title: 'Cost', text: `${paise(yearly)} ÷ ${paise((red + net) / 2)} = ${pct(answer)}` },
      ],
      explanation: `Here the tax falls on the whole yearly charge of ${paise(gross)}, and not only on the interest. The cost is ${pct(answer)}. The number of debentures makes no difference to a rate.`,
      answer,
      errors: [
        err(redeemableCost(interestAfterTax(coupon, tax), red, net, years), 'Took the tax off the interest only.', 'The question says that the discount, the costs and the premium are allowed for tax too.', true),
        err(redeemableCost(coupon, red, net, years), 'Did not take off any tax.', 'The question asks for the cost after tax.'),
        err((yearly / net) * 100, 'Divided by the net proceeds.', 'The short formula divides by the average of redemption value and net proceeds.'),
        err(redeemableCostGapAllowed(coupon, 100, net, years, tax), 'Left out the premium on redemption.', `The company pays back ₹ ${red} for each debenture.`),
        err((interestAfterTax(coupon + red - net, tax) / ((red + net) / 2)) * 100, 'Put the whole gap into one year.', `It is spread over ${years} years.`),
        err(yearly, 'Divided by the face value.', 'The formula divides by the average of redemption value and net proceeds.'),
      ],
    };
  },
  check: (q) => {
    const [c, d, k, p, tax] = percents(q) as [number, number, number, number, number];
    const n = grab(q, /after (\d+) years/);
    const [net, red] = [100 - d - k, 100 + p];
    return ((c + (red - net) / n) * (100 - tax)) / ((red + net) / 2);
  },
});

const convertible = figureTemplate({
  id: 'F16.convertible-debentures',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const coupon = rng.int(8, 12);
    const tax = pickTax(rng);
    const years = rng.pick([3, 4, 5]);
    const growth = rng.pick([5, 6, 8, 10]);
    const shares = rng.pick([4, 5, 8, 10]);
    const factor = Math.round((1 + growth / 100) ** years * 1000) / 1000;
    const price = Math.round(rng.step(92, 108, 1) / shares);
    const later = shares * price * factor;
    const net = 100 - rng.pick([2, 3, 4, 5]);
    if (later < 112 || shares * price === 100) return null;
    const yearly = interestAfterTax(coupon, tax);
    const answer = redeemableCost(yearly, later, net, years);
    return {
      text: `${pickCompany(rng)} issues ${coupon}% debentures of ₹ 100, and gets ₹ ${net} for each after the issue costs. After ${years} years a holder may take ₹ 100 in cash or ${shares} equity shares. The share price is now ₹ ${price} and should grow at ${growth}% a year. At that rate, ₹ 1 becomes ₹ ${factorText(factor)} in ${years} years. Income tax is ${tax}%. What is the after-tax cost of the debentures?`,
      conventions: [SHORT_FORMULA, 'Holders will take whichever is worth more. Only the interest is allowed for tax.', TWO_PLACES],
      hints: [`What will ${shares} shares be worth after ${years} years?`, 'Use the higher of the two values as the redemption value.'],
      working: [
        { title: `Value of ${shares} shares after ${years} years`, text: `${shares} × ₹ ${price} × ${factorText(factor)} = ${paise(later)}, which is more than ₹ 100` },
        { title: 'Yearly share of the gap', text: `(${paise(later)} − ₹ ${net}) ÷ ${years} = ${paise((later - net) / years)}` },
        { title: 'Interest after tax', text: `₹ ${coupon} × ${pct(100 - tax)} = ${paise(yearly)}` },
        { title: 'Cost', text: `${paise(yearly + (later - net) / years)} ÷ ${paise((later + net) / 2)} = ${pct(answer)}` },
      ],
      explanation: `Holders will choose the shares, which will be worth ${paise(later)}. That is what the company gives up at the end, so it takes the place of the cash. The cost is ${pct(answer)}.`,
      answer,
      errors: [
        err(redeemableCost(yearly, 100, net, years), 'Used the cash of ₹ 100 as the redemption value.', 'Holders will take the shares, as they will be worth more.', true),
        err(redeemableCost(yearly, shares * price, net, years), 'Used the share price of today.', `The choice is made after ${years} years, when the price has grown.`),
        err(redeemableCost(coupon, later, net, years), 'Left out the tax saved on interest.', 'The question asks for the cost after tax.'),
        err(redeemableCostGapAllowed(coupon, later, net, years, tax), 'Took tax off the gain of the holders as well.', 'Only the interest is allowed for tax.'),
        err(((yearly + later - net) / ((later + net) / 2)) * 100, 'Put the whole gap into one year.', `It is spread over ${years} years.`),
        err(perpetualCost(yearly, net), 'Counted the interest only.', 'What is given at the end is worth more than what was received.'),
      ],
    };
  },
  check: (q) => {
    const [c, , tax] = percents(q) as [number, number, number];
    const net = grab(q, /gets ₹ (\d+)/);
    const later = grab(q, /or (\d+) equity shares/) * grab(q, /now ₹ (\d+)/) * grab(q, /becomes ₹ (\d\.\d+)/);
    const n = grab(q, /After (\d+) years/);
    return (100 * ((c * (100 - tax)) / 100 + (Math.max(later, 100) - net) / n)) / ((Math.max(later, 100) + net) / 2);
  },
});

// ---------------------------------------------------------------- c4: cost by yield

const byYield = figureTemplate({
  id: 'F16.cost-of-debt-by-yield',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const coupon = rng.pick([8, 9, 10, 11, 12, 14]);
    const tax = rng.pick([25, 30, 40, 50].filter((t) => Number.isInteger((coupon * (100 - t)) / 10)));
    const years = rng.pick([5, 6, 7, 8, 10]);
    const net = rng.int(86, 97);
    const red = rng.pick([100, 105, 110]);
    const yearly = interestAfterTax(coupon, tax);
    const low = Math.floor(redeemableCost(yearly, red, net, years) - rng.pick([0.4, 0.9]));
    const high = low + 2;
    const [a1, f1, a2, f2] = [annuityFactor(low, years, 3), pvFactor(low, years, 3), annuityFactor(high, years, 3), pvFactor(high, years, 3)];
    const [v1, v2] = [yearly * a1 + red * f1, yearly * a2 + red * f2];
    if (low < 5 || v1 - net < 0.4 || net - v2 < 0.4 || Math.abs(v1 - net - (net - v2)) < 0.12 * (v1 - v2)) return null;
    const answer = interpolatedRate(low, v1 - net, high, v2 - net);
    const at = (paid: number, back: number, got: number) => {
      const [x, y] = [paid * a1 + back * f1, paid * a2 + back * f2];
      return low + ((x - got) / (x - y)) * 2;
    };
    return {
      text: `${pickCompany(rng)} gets ₹ ${net} for each debenture of ₹ 100. It pays interest of ${coupon}% a year for ${years} years and then repays ₹ ${red}. Income tax is ${tax}%. Find the after-tax cost of this debt by yield, interpolating between ${low}% and ${high}%.`,
      tables: [{ head: ['Factors', `${low}%`, `${high}%`], rows: [[`Annuity, ${years} years`, factorText(a1), factorText(a2)], [`Year ${years} alone`, factorText(f1), factorText(f2)]] }],
      conventions: ['The tax saving comes with each payment of interest. Only the interest is allowed for tax.', 'Interest is paid at the end of each year. Use the factors given.', TWO_PLACES],
      hints: [`At the right rate, all that the company pays is worth ₹ ${net} today.`],
      working: [
        { title: 'Interest after tax', text: `₹ ${coupon} × ${pct(100 - tax)} = ${paise(yearly)}` },
        { title: `Value at ${low}%`, text: `${paise(yearly)} × ${factorText(a1)} + ₹ ${red} × ${factorText(f1)} = ${paise(v1)}` },
        { title: `Value at ${high}%`, text: `${paise(yearly)} × ${factorText(a2)} + ₹ ${red} × ${factorText(f2)} = ${paise(v2)}` },
        { title: 'Cost', text: `${low}% + (${paise(v1)} − ₹ ${net}) ÷ (${paise(v1)} − ${paise(v2)}) × 2 = ${pct(answer)}` },
      ],
      explanation: `At ${low}% the payments are worth more than ₹ ${net}, and at ${high}% less. They are worth ₹ ${net} at about ${pct(answer)}, and that is the cost by yield.`,
      answer,
      errors: [
        err(low + ((net - v2) / (v1 - v2)) * 2, `Measured the distance from ${high}% and added it to ${low}%.`, `Starting from ${low}%, the gap to use is the one at ${low}%.`, true),
        err(high + ((v1 - net) / (v1 - v2)) * 2, 'Added the part to the higher rate.', 'The cost lies between the two rates.'),
        err(at(coupon, red, net), 'Discounted the interest before tax.', 'For an after-tax cost, the company bears only the interest left after the tax saving.'),
        err(at(yearly, red, 100), 'Set the payments against the face value.', `The company got only ₹ ${net}.`),
        err(low + 1, 'Took the middle of the two rates.', `The cost is nearer to the rate at which the value is closer to ₹ ${net}.`),
      ],
    };
  },
  check: (q) => {
    const [c, tax, low, high] = percents(q) as [number, number, number, number];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const v = (col: number) => ((c * (100 - tax)) / 100) * Number(rows[0]?.[col]) + grab(q, /repays ₹ (\d+)/) * Number(rows[1]?.[col]) - grab(q, /gets ₹ (\d+)/);
    return (low * -v(2) + high * v(1)) / (v(1) - v(2));
  },
});

const partsRepaid = figureTemplate({
  id: 'F16.price-of-a-bond-repaid-in-parts',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([3, 4, 5]);
    const face = years * rng.pick([20_000, 25_000, 30_000, 40_000]);
    const coupon = rng.pick([8, 9, 10, 11, 12]);
    const yieldPct = coupon + rng.pick([-4, -3, -2, 2, 3, 4]);
    const part = face / years;
    const f = Array.from({ length: years }, (_, i) => pvFactor(yieldPct, i + 1, 3));
    const interest = f.map((_, i) => ((face - i * part) * coupon) / 100);
    const answer = sum(f.map((x, i) => x * (part + (interest[i] as number))));
    const whole = (face * coupon) / 100;
    return {
      text: `${pickCompany(rng)} offers a bond of ${rupees(face)} that carries ${coupon}% interest. One ${['third', 'fourth', 'fifth'][years - 3]} of the face value is repaid at the end of each year, along with interest on the balance that was owed in that year. An investor wants ${yieldPct}% a year. What is the most this investor should pay?`,
      tables: [{ head: ['Year', `Factor at ${yieldPct}%`], rows: f.map((x, i) => [String(i + 1), factorText(x)]) }],
      conventions: [YEAR_END.split('. ')[1] as string, 'Ignore tax. Use the factors given, and answer to the nearest rupee.'],
      hints: ['Interest falls each year, as part of the bond has been repaid.'],
      working: [
        { title: 'Received each year', text: interest.map((x, i) => `Year ${i + 1}: ${rupees(part)} + ${rupees(x)} = ${rupees(part + x)}`).join('; ') },
        { title: 'Present values', text: f.map((x, i) => `${rupees(part + (interest[i] as number))} × ${factorText(x)}`).join(' + ') + ` = ${rupees(answer)}` },
      ],
      explanation: `The payments are worth ${rupees(answer)} to someone who wants ${yieldPct}%. The bond pays ${coupon}%, so its price is ${yieldPct < coupon ? 'above' : 'below'} its face value.`,
      answer,
      errors: [
        err(sum(f) * (part + whole), 'Charged interest on the full face value every year.', 'Once a part is repaid, interest runs only on the balance.', true),
        err(whole * sum(f) + face * (f[years - 1] as number), 'Took the face value as repaid in one sum at the end.', 'A part of it comes back every year, and so sooner.'),
        err(face + sum(interest), 'Added the payments without discounting.', `Money that comes later is worth less today at ${yieldPct}%.`),
        err(sum(f.map((x, i) => x * (part + ((face - (i + 1) * part) * coupon) / 100))), 'Worked interest on the balance left after the repayment.', 'The repayment comes at the end of the year, so interest runs on the balance owed during it.'),
        err(sum(f) * part, 'Left out the interest.', 'The investor gets the interest as well.'),
      ],
    };
  },
  check: (q) => {
    const [c] = percents(q) as [number];
    const f = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
    let owed = amounts(q)[0] as number;
    const part = owed / f.length;
    return f.reduce((s, x) => {
      const paid = part + (owed * c) / 100;
      owed -= part;
      return s + x * paid;
    }, 0);
  },
});

// ---------------------------------------------------------------- c5: preference shares

const preferenceKept = figureTemplate({
  id: 'F16.preference-capital-kept-up-for-ever',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const rate = rng.int(8, 14);
    const tax = pickTax(rng);
    const premium = rng.pick([0, 5, 8, 10, 12, 15]);
    const cost = rng.pick([2, 3, 4, 5, 6]);
    const net = 100 + premium - cost;
    if (net === 100) return null;
    const answer = perpetualCost(rate, net);
    return {
      text: `${pickCompany(rng)} issues ${rate}% preference shares of ₹ 100 at ${premium === 0 ? 'par' : `a premium of ₹ ${premium}`}. The issue costs ₹ ${cost} a share. The company replaces each such issue with a like one when it falls due, so it treats this capital as kept for ever. It pays income tax at ${tax}%. What does this capital cost?`,
      conventions: ['No tax is payable by the company on the dividend itself.', TWO_PLACES],
      hints: ['Is a preference dividend an expense that lowers taxable profit?'],
      working: [
        { title: 'Net proceeds', text: `₹ ${100 + premium} − ₹ ${cost} = ₹ ${net}` },
        { title: 'Cost', text: `₹ ${rate} ÷ ₹ ${net} = ${pct(answer)}` },
      ],
      explanation: `The dividend of ₹ ${rate} is paid out of profit after tax, so it saves no tax. On ₹ ${net} received, the cost is ${pct(answer)}.`,
      answer,
      errors: [
        err(perpetualCost(interestAfterTax(rate, tax), net), 'Took off tax as if the dividend were interest.', 'A dividend is a share of profit after tax. It does not lower the tax bill.', true),
        err(rate, 'Took the rate of dividend as the cost.', `The rate is on face value. The company gets ₹ ${net}.`),
        err(perpetualCost(rate, 100 + premium), 'Left out the cost of the issue.', 'The issue costs reduce what the company gets.'),
        err(perpetualCost(rate, 100 + premium + cost), 'Added the issue costs to the price.', 'They have to be paid by the company, so they come off.'),
        err((rate / net) * (100 + tax), 'Added tax to the dividend.', 'The cost is wanted after tax, and the dividend is an after-tax figure already.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    return (percents(q)[0] as number) * (100 / ((/at par\./.test(t) ? 100 : 100 + grab(q, /premium of ₹ (\d+)/)) - grab(q, /costs ₹ (\d+)/)));
  },
});

const preferenceRepaid = figureTemplate({
  id: 'F16.redeemable-preference-shares',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const rate = rng.int(8, 13);
    const tax = pickTax(rng);
    const years = rng.pick([5, 6, 8, 10, 12]);
    const [premium, back] = [rng.pick([0, 2, 5]), rng.pick([0, 5, 10, 15])];
    const cost = rng.pick([2, 3, 4, 5]);
    const count = rng.step(10_000, 60_000, 5000);
    const [net, red] = [100 + premium - cost, 100 + back];
    if (red - net < 3) return null;
    const share = (red - net) / years;
    const answer = redeemableCost(rate, red, net, years);
    return {
      text: `${pickCompany(rng)} issues ${rupees(count).replace('₹ ', '')} redeemable preference shares of ₹ 100 with a dividend of ${rate}%. The price is ₹ ${100 + premium}, and the costs of the issue come to ${rupees(count * cost)} in all. The shares are redeemed after ${years} years at ₹ ${red}. The company’s tax rate is ${tax}%. What do they cost?`,
      conventions: [SHORT_FORMULA, 'No tax is payable by the company on the dividend itself.', TWO_PLACES],
      hints: ['Bring the issue costs down to one share.', 'Does the tax rate matter here?'],
      working: [
        { title: 'Issue cost of a share', text: `${rupees(count * cost)} ÷ ${rupees(count).replace('₹ ', '')} = ₹ ${cost}` },
        { title: 'Net proceeds', text: `₹ ${100 + premium} − ₹ ${cost} = ₹ ${net}` },
        { title: 'Yearly share of the gap', text: `(₹ ${red} − ₹ ${net}) ÷ ${years} = ${paise(share)}` },
        { title: 'Cost', text: `(₹ ${rate} + ${paise(share)}) ÷ ${paise((red + net) / 2)} = ${pct(answer)}` },
      ],
      explanation: `Dividend and the yearly share of the gap come to ${paise(rate + share)} on average funds of ${paise((red + net) / 2)}: ${pct(answer)}. A dividend saves no tax, so the tax rate is not used.`,
      answer,
      errors: [
        err(redeemableCost(interestAfterTax(rate, tax), red, net, years), 'Took tax off the dividend.', 'A dividend comes out of profit after tax. It saves no tax.', true),
        err(perpetualCost(rate, net), 'Left out the gap between redemption value and net proceeds.', 'The company pays back more than it got.'),
        err(rate, 'Took the rate of dividend as the cost.', 'The company did not get the face value, and it pays back a different sum.'),
        err(redeemableCost(rate, red, 100 + premium, years), 'Left out the costs of the issue.', `They bring the proceeds down to ₹ ${net}.`),
        err(((rate + share) / red) * 100, 'Divided by the redemption value alone.', 'The formula divides by the average of redemption value and net proceeds.'),
        err(((rate + red - net) / ((red + net) / 2)) * 100, 'Put the whole gap into one year.', `It is spread over ${years} years.`),
      ],
    };
  },
  check: (q) => {
    const net = grab(q, /price is ₹ (\d+)/) - grab(q, /come to ₹ ([\d,]+)/) / grab(q, /issues ([\d,]+) red/);
    const red = grab(q, /years at ₹ (\d+)/);
    return (200 * ((percents(q)[0] as number) + (red - net) / grab(q, /after (\d+) years/))) / (red + net);
  },
});

// ---------------------------------------------------------------- c6: equity by dividends and earnings

const nextDividend = figureTemplate({
  id: 'F16.equity-by-dividend-and-growth',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const price = rng.step(80, 400, 10);
    const last = rng.int(4, 24);
    const growth = rng.pick([4, 5, 6, 7, 8, 10]);
    const next = last * (1 + growth / 100);
    const answer = growthCost(next, price, growth);
    if (answer < 9 || answer > 24) return null;
    return {
      text: `${pickCompany(rng)} has just paid a dividend of ₹ ${last} a share. Dividends are expected to grow at ${growth}% a year for ever. The share now sells at ₹ ${price}. What is the cost of the existing equity by the dividend growth approach?`,
      conventions: ['Dividends are paid once a year.', TWO_PLACES],
      hints: ['The approach uses the dividend that comes next, not the one just paid.'],
      working: [
        { title: 'Next dividend', text: `₹ ${last} × ${toDecimals(1 + growth / 100, 2)} = ${paise(next)}` },
        { title: 'Cost', text: `${paise(next)} ÷ ₹ ${price} + ${growth}% = ${pct(answer - growth)} + ${growth}% = ${pct(answer)}` },
      ],
      explanation: `At ₹ ${price}, a buyer gets ${pct(answer - growth)} as next year’s dividend and expects ${growth}% more each year. Together that is ${pct(answer)}.`,
      answer,
      errors: [
        err(growthCost(last, price, growth), 'Used the dividend already paid.', 'A buyer of the share today does not get it. The next one is higher by the growth.', true),
        err(perpetualCost(next, price), 'Left out the growth.', 'Shareholders also expect their dividends to rise.'),
        err(perpetualCost(last, price), 'Used the last dividend and left out the growth.', 'That is the dividend yield on past figures.'),
        err(growthCost(next * (1 + growth / 100), price, growth), 'Raised the dividend for two years.', 'The next dividend comes a year from now, so it is one step of growth away.'),
      ],
    };
  },
  check: (q) => {
    const g = percents(q)[0] as number;
    return ((grab(q, /dividend of ₹ (\d+)/) * (100 + g)) / grab(q, /sells at ₹ (\d+)/)) + g;
  },
});

const byEarnings = figureTemplate({
  id: 'F16.equity-by-earnings',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const shares = rng.pick([20_000, 25_000, 40_000, 50_000, 80_000, 100_000]);
    const eps = rng.int(8, 30);
    const answer0 = rng.pick([10, 12, 12.5, 15, 16, 20]);
    const price = (eps * 100) / answer0;
    const pref = shares * rng.pick([1, 2, 3, 4]);
    const payout = Math.max(2, Math.round(eps * rng.pick([0.4, 0.5, 0.6])));
    const book = Math.round((price * rng.pick([0.4, 0.5, 0.6])) / 10) * 10;
    if (!Number.isInteger(price) || book < 20) return null;
    const pat = shares * eps + pref;
    return {
      text: `${pickCompany(rng)} has a profit after tax of ${rupees(pat)}. The figures below belong to the same year. What is the cost of its equity by the earnings and price approach?`,
      tables: [
        {
          head: ['Particulars', 'Figure'],
          rows: [
            ['Equity shares', rupees(shares).replace('₹ ', '')],
            ['Preference dividend', rupees(pref)],
            ['Equity dividend per share', rupees(payout)],
            ['Book value per share', rupees(book)],
            ['Market price per share', rupees(price)],
          ],
        },
      ],
      conventions: ['Earnings are expected to stay as they are.', TWO_PLACES],
      hints: ['Which earnings belong to the equity shareholders?', 'Not every figure in the table is needed.'],
      working: [
        { title: 'Earnings for equity', text: `${rupees(pat)} − ${rupees(pref)} = ${rupees(pat - pref)}` },
        { title: 'Earnings per share', text: `${rupees(pat - pref)} ÷ ${rupees(shares).replace('₹ ', '')} = ₹ ${eps}` },
        { title: 'Cost', text: `₹ ${eps} ÷ ${rupees(price)} = ${pct(answer0)}` },
      ],
      explanation: `Each share earns ₹ ${eps} and sells at ${rupees(price)}, so equity costs ${pct(answer0)}. The approach counts all the earnings, whether they are paid out or kept.`,
      answer: answer0,
      errors: [
        err((pat / shares / price) * 100, 'Did not take off the preference dividend.', 'What is paid on preference shares does not belong to the equity shareholders.', true),
        err((payout / price) * 100, 'Used the dividend in place of the earnings.', 'That is the dividend and price approach.'),
        err((eps / book) * 100, 'Used the book value of the share.', 'Investors measure their return on what the share is worth in the market.'),
        err((payout / book) * 100, 'Set the dividend against the book value.', 'The approach sets earnings against the market price.'),
        err(((eps + payout) / price) * 100, 'Added the dividend to the earnings.', 'The dividend is paid out of the earnings, so it is counted already.'),
      ],
    };
  },
  check: (q) => {
    const at = (l: string) => Number((q.prompt.tables?.[0]?.rows.find((r) => r[0] === l)?.[1] ?? '').replace(/[₹, ]/g, ''));
    return (((amounts(q)[0] as number) - at('Preference dividend')) / at('Equity shares') / at('Market price per share')) * 100;
  },
});

const newShares = figureTemplate({
  id: 'F16.new-shares-with-growth-from-the-past',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const growth = rng.pick([5, 6, 8, 10, 12]);
    const gaps = rng.pick([2, 3, 4]);
    const first = rng.pick([8, 10, 12, 15, 20]);
    const now = r2(first * (1 + growth / 100) ** gaps);
    const next = grown(now, growth);
    const price = rng.step(100, 400, 10);
    const cost = Math.round(price * rng.pick([0.04, 0.05, 0.08, 0.1]));
    const net = price - cost;
    const answer = growthCost(next, net, growth);
    const simple = (now / first - 1) * 100;
    if (answer - growth < 4 || answer > 26) return null;
    return {
      text: `${pickCompany(rng)} paid a dividend of ${paise(first)} a share ${gaps} years ago and has just paid ${paise(now)}. It expects the same yearly rate of growth to go on. It can sell new shares at ₹ ${price}, with issue costs of ₹ ${cost} a share. What will the new equity cost?`,
      conventions: ['Growth is compounded once a year. Take it to the nearest whole per cent.', 'Take the next dividend to the nearest paisa.', TWO_PLACES],
      hints: [`What yearly rate turns ${paise(first)} into ${paise(now)} in ${gaps} years?`, 'The company gets the price less the issue costs.'],
      working: [
        { title: 'Growth', text: `${paise(now)} ÷ ${paise(first)} = ${toDecimals(now / first, 4)}, and ${toDecimals(1 + growth / 100, 2)} to the power ${gaps} is ${toDecimals((1 + growth / 100) ** gaps, 4)}. So ${growth}% a year.` },
        { title: 'Next dividend', text: `${paise(now)} × ${toDecimals(1 + growth / 100, 2)} = ${paise(next)}` },
        { title: 'Cost', text: `${paise(next)} ÷ (₹ ${price} − ₹ ${cost}) + ${growth}% = ${pct(answer)}` },
      ],
      explanation: `The dividend grew at ${growth}% a year. New shareholders pay ₹ ${price}, but the company gets ₹ ${net}, and has to earn ${pct(answer)} on that.`,
      answer,
      errors: [
        err(growthCost(next, price, growth), 'Left out the issue costs.', 'That is the cost of the existing shares. New ones bring in less.', true),
        err(growthCost(r2(now * (1 + simple / gaps / 100)), net, simple / gaps), 'Divided the total growth by the years.', 'Each year’s growth builds on the year before, so the rate is compounded.'),
        err(growthCost(now, net, growth), 'Used the dividend already paid.', 'New shareholders get the next dividend, which is higher.'),
        err(perpetualCost(next, net), 'Left out the growth.', 'Growth is a part of what shareholders expect.'),
        err(growthCost(next, net, simple), 'Took the growth of the whole period as that of a year.', `It took ${gaps} years.`),
      ],
    };
  },
  check: (q) => {
    const [first, now, price, cost] = amounts(q) as [number, number, number, number];
    const g = Math.round(((now / first) ** (1 / grab(q, /share (\d) years ago/)) - 1) * 100);
    return (grown(now, g) / (price - cost)) * 100 + g;
  },
});

// ---------------------------------------------------------------- c7: equity by CAPM

const capm = figureTemplate({
  id: 'F16.equity-by-capm',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const free = rng.step(5, 8, 0.5);
    const market = free + rng.step(4, 9, 0.5);
    const beta = rng.pick([0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6]);
    const answer = capmCost(free, beta, market);
    const premium = market - free;
    return {
      text: `Government securities give ${pct(free)}, and the market as a whole is expected to give ${pct(market)}. The beta of the shares of ${pickCompany(rng)} is ${beta}. What is the cost of its equity by the capital asset pricing model?`,
      conventions: [TWO_PLACES],
      hints: ['Beta is applied to what the market gives above the risk-free rate.'],
      working: [
        { title: 'Market premium', text: `${pct(market)} − ${pct(free)} = ${pct(premium)}` },
        { title: 'Cost', text: `${pct(free)} + ${beta} × ${pct(premium)} = ${pct(answer)}` },
      ],
      explanation: `Shareholders want ${pct(free)} for waiting and ${pct(beta * premium)} for the risk they cannot spread: ${pct(answer)}. With a beta ${beta > 1 ? 'above' : 'below'} 1, that is ${beta > 1 ? 'more' : 'less'} than the market gives.`,
      answer,
      errors: [
        err(free + beta * market, 'Applied beta to the whole return of the market.', 'Beta applies to the premium. The risk-free part has been counted already.', true),
        err(beta * market, 'Multiplied the return of the market by beta.', 'The risk-free part does not grow with beta.'),
        err(market + beta * premium, 'Started from the return of the market.', 'The model starts from the risk-free rate.'),
        err(beta * premium, 'Left out the risk-free rate.', 'That is only the reward for risk.'),
        err(beta * free + premium, 'Applied beta to the risk-free rate.', 'Beta measures how the share moves with the market, so it goes with the premium.'),
      ],
    };
  },
  check: (q) => {
    const [free, market] = percents(q) as [number, number];
    const beta = grab(q, /Ltd is (\d\.\d)/);
    return free * (1 - beta) + market * beta;
  },
});

const marketReturn = figureTemplate({
  id: 'F16.capm-with-the-market-return-to-find',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const start = rng.step(4000, 12_000, 500);
    const gain = rng.pick([6, 8, 9, 10, 12]);
    const end = (start * (100 + gain)) / 100;
    const dividends = (start * rng.pick([1, 1.5, 2, 2.5, 3])) / 100;
    const free = rng.step(5, 8, 0.5);
    const beta = rng.pick([0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5]);
    if (!Number.isInteger(dividends) || !Number.isInteger(end)) return null;
    const market = ((end - start + dividends) / start) * 100;
    if (market - free < 2) return null;
    const answer = capmCost(free, beta, market);
    return {
      text: `A share index stands at ${rupees(start).replace('₹ ', '')} and is expected to stand at ${rupees(end).replace('₹ ', '')} a year from now. The shares in it should pay dividends worth ${rupees(dividends).replace('₹ ', '')} points in the year. The risk-free rate is ${pct(free)}. The shares of ${pickCompany(rng)} have a beta of ${beta}. What is the cost of its equity by the capital asset pricing model?`,
      conventions: ['Take the index as the market.', TWO_PLACES],
      hints: ['What does the market give in all, from dividends and from the rise?'],
      working: [
        { title: 'Return of the market', text: `(${rupees(end - start).replace('₹ ', '')} + ${rupees(dividends).replace('₹ ', '')}) ÷ ${rupees(start).replace('₹ ', '')} = ${pct(market)}` },
        { title: 'Cost', text: `${pct(free)} + ${beta} × (${pct(market)} − ${pct(free)}) = ${pct(answer)}` },
      ],
      explanation: `The market gives ${pct(gain)} from the rise and ${pct(market - gain)} from dividends. With a beta of ${beta}, equity costs ${pct(answer)}.`,
      answer,
      errors: [
        err(capmCost(free, beta, gain), 'Left the dividends out of the market return.', 'Holders of the index get the dividends as well as the rise.', true),
        err(free + beta * market, 'Applied beta to the whole return of the market.', 'Beta applies to the premium over the risk-free rate.'),
        err(beta * market, 'Multiplied the return of the market by beta.', 'The risk-free part does not grow with beta.'),
        err(market, 'Gave the return of the market.', `The share has a beta of ${beta}, not 1.`),
        err(market + beta * (market - free), 'Started from the return of the market.', 'The model starts from the risk-free rate.'),
      ],
    };
  },
  check: (q) => {
    const num = (re: RegExp) => grab(q, re);
    const start = num(/stands at ([\d,]+)/);
    const rm = ((num(/stand at ([\d,]+)/) + num(/worth ([\d,]+) points/)) / start - 1) * 100;
    const free = num(/rate is (\d+(?:\.\d+)?)%/);
    return free + num(/beta of (\d\.\d)/) * (rm - free);
  },
});

// ---------------------------------------------------------------- c8: retained earnings

const retained = figureTemplate({
  id: 'F16.retained-earnings-after-tax-and-brokerage',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const price = rng.step(100, 300, 20);
    const next = rng.int(6, 24);
    const growth = rng.pick([4, 5, 6, 8]);
    const holders = rng.pick([10, 20, 25, 30]);
    const brokerage = rng.pick([1, 2, 3]);
    const equity = growthCost(next, price, growth);
    const answer = retainedCost(equity, holders, brokerage);
    if (equity < 11 || equity > 20 || Math.abs(equity * 10 - Math.round(equity * 10)) > 1e-9) return null;
    return {
      text: `The shares of ${pickCompany(rng)} sell at ₹ ${price}. The next dividend will be ₹ ${next} a share, and dividends grow at ${growth}% a year. If profit were paid out, shareholders would pay income tax of ${holders}% on it, and ${brokerage}% brokerage on what they invest elsewhere. What do retained earnings cost the company, allowing for both?`,
      conventions: ['Shareholders could earn the same return on other shares of equal risk.', TWO_PLACES],
      hints: ['Start from the cost of equity.', 'How much of ₹ 100 paid out would really be put to work elsewhere?'],
      working: [
        { title: 'Cost of equity', text: `₹ ${next} ÷ ₹ ${price} + ${growth}% = ${pct(equity)}` },
        { title: 'Cost of retained earnings', text: `${pct(equity)} × ${pct(100 - holders)} × ${pct(100 - brokerage)} = ${pct(answer)}` },
      ],
      explanation: `Of ₹ 100 paid out, a holder could invest only ${paise((100 - holders) * (1 - brokerage / 100))}. At ${pct(equity)}, that earns ${paise(answer)}. If the company keeps the ₹ 100, it must earn at least as much.`,
      answer,
      errors: [
        err(equity, 'Took the cost of equity as it stands.', 'That is right only when the tax and the brokerage of shareholders are left out, and here they are to be allowed for.', true),
        err(retainedCost(equity, holders, 0), 'Left out the brokerage.', 'It also lowers what a holder can put to work.'),
        err(retainedCost(equity, 0, brokerage), 'Left out the shareholders’ income tax.', 'Tax would take a part of the dividend first.'),
        err(retainedCost(perpetualCost(next, price), holders, brokerage), 'Left the growth out of the cost of equity.', 'Shareholders give up the growth as well.'),
        err(retainedCost(perpetualCost(next, price), holders, brokerage) + growth, 'Took tax and brokerage off the dividend yield only.', 'What could have been earned elsewhere is the whole cost of equity.'),
      ],
    };
  },
  check: (q) => {
    const [g, t, b] = percents(q) as [number, number, number];
    return ((((amounts(q)[1] as number) / (amounts(q)[0] as number)) * 100 + g) * (100 - t) * (100 - b)) / 10_000;
  },
});

export const figureTemplates: Template[] = [
  newDebt, preferenceKept, nextDividend, capm, oldDebt, redeemable, preferenceRepaid, byEarnings, marketReturn, retained, gapAllowed, convertible, byYield, partsRepaid, newShares,
].map(twoMarks);
