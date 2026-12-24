/**
 * C47 figure templates: what economic value added says (c1), the cost of capital (c2), working out EVA (c3),
 * adjustments and ways to raise it (c4), and bonuses from EVA and from a scorecard (c7). Each `check` works the
 * answer again from the printed question.
 */
import { table } from '@/content/rich';
import { costOfEquity, debtAfterTax, eva, wacc } from '@/engine/costing/divisions';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, money, percents, pickFirm, rupees, val } from './costing.shared';
import { twoMarks } from './C22.shared';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const exact = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const pct = (x: number) => `${Math.round(x * 100) / 100}%`;
const LAKH = 1_00_000;
const TWO_PLACES = 'Percentages are rounded to two decimal places.';

// ---------------------------------------------------------------- c1

const capitalBehind = figureTemplate({
  id: 'C47.capital-behind-an-eva',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = rng.int(9, 14);
    const gap = rng.pick([2, 3, 4, 5, 6]);
    const capital = rng.step(40 * LAKH, 200 * LAKH, 5 * LAKH);
    const value = (capital * gap) / 100;
    const r = k + gap;
    if (!whole(value, (value * 100) / k, (value * 100) / r)) return null;
    return {
      text: `${pickFirm(rng)} earns an operating profit after tax of ${r}% on the capital it employs. Its weighted average cost of capital is ${k}%. Its economic value added for the year is ${rupees(value)}. How much capital does it employ?`,
      hints: ['What does each ₹ 100 of capital earn above its cost?', 'EVA = (return − cost of capital) × capital employed.'],
      working: [
        { title: 'Surplus rate', text: `${r}% − ${k}% = ${gap}%` },
        { title: 'Capital employed', text: `${rupees(value)} ÷ ${gap}% = ${rupees(capital)}` },
        { title: 'Check', text: `Profit ${rupees((capital * r) / 100)} − capital charge ${rupees((capital * k) / 100)} = ${rupees(value)}` },
      ],
      explanation: `Only the ${gap}% above the cost of capital is value added, so ${rupees(value)} stands for capital of ${rupees(capital)}.`,
      answer: capital,
      errors: [
        err((value * 100) / r, 'Took EVA as the whole return on capital.', `The return of ${r}% also has to pay for the capital. EVA is what is left.`, true),
        err((value * 100) / k, 'Took EVA as the cost of the capital.', 'EVA is the amount above that cost.'),
        err((value * 100) / (r + k), 'Added the two rates.', 'The cost of capital is taken off the return.'),
        err((capital * r) / 100, 'Stopped at the operating profit after tax.', 'The question asks for the capital that earned it.'),
        err(capital + value, 'Added EVA to the capital.', 'EVA is a surplus of the year, not a part of the capital employed that earned it.'),
        err(capital + (capital * k) / 100, 'Added the cost of capital to the capital.', 'The charge is set against profit. It does not enlarge the capital here.'),
      ],
    };
  },
  check(q) {
    const [r = NaN, k = NaN] = percents(q);
    return (amounts(q)[0] ?? NaN) / ((r - k) / 100);
  },
});

// ---------------------------------------------------------------- c2

const equityCost = figureTemplate({
  id: 'C47.cost-of-equity-from-beta',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [rf, rm, beta] = [rng.pick([5, 6, 6.5, 7]), rng.pick([11, 12, 13, 14, 15]), rng.pick([0.6, 0.8, 0.9, 1.1, 1.2, 1.4, 1.5])];
    const answer = costOfEquity(rf, beta, rm);
    if (!exact(answer)) return null;
    return {
      text: `Government bonds pay ${rf}%. The share market as a whole is expected to return ${rm}%. The shares of ${pickFirm(rng)} have a beta of ${beta}. What is its cost of equity under the capital asset pricing model?`,
      conventions: ['Take the rate on government bonds as the risk-free rate.', TWO_PLACES],
      hints: ['How much does the market pay above the risk-free rate?', 'Cost of equity = risk-free rate + beta × market risk premium.'],
      working: [
        { title: 'Market risk premium', text: `${rm}% − ${rf}% = ${pct(rm - rf)}` },
        { title: 'Premium for this share', text: `${beta} × ${pct(rm - rf)} = ${pct(beta * (rm - rf))}` },
        { title: 'Cost of equity', text: `${rf}% + ${pct(beta * (rm - rf))} = ${pct(answer)}` },
      ],
      explanation: `The share is ${beta > 1 ? 'more' : 'less'} risky than the market, so its holders want ${beta > 1 ? 'more' : 'less'} than ${rm}%: ${pct(answer)}.`,
      answer,
      errors: [
        err(rf + beta * rm, 'Multiplied beta by the whole market return.', 'Beta applies only to the premium above the risk-free rate.', true),
        err(beta * rm, 'Left out the risk-free rate and used the whole market return.', 'Start from the risk-free rate and add beta times the premium.'),
        err(beta * (rm - rf), 'Stopped at the premium for risk.', `The holders could earn ${rf}% without any risk. That comes first.`),
        err(rm, 'Took the return of the market.', `That fits a share with a beta of 1. This one has ${beta}.`),
        err(rm + beta * (rm - rf), 'Added the premium to the market return.', 'The premium is added to the risk-free rate.'),
      ],
    };
  },
  check(q) {
    const [rf = NaN, rm = NaN] = percents(q);
    const b = grab(q, /beta of ([\d.]+)/);
    return rf * (1 - b) + rm * b;
  },
});

const weighted = figureTemplate({
  id: 'C47.weighted-average-cost',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const total = rng.pick([20, 40, 50, 80, 100]) * LAKH;
    const w = rng.pick([40, 50, 60, 70, 75, 80]);
    const equity = (total * w) / 100;
    const debt = total - equity;
    const [ke, rate, tax] = [rng.pick([14, 15, 16, 18, 20]), rng.pick([8, 9, 10, 12]), rng.pick([25, 30])];
    const kd = debtAfterTax(rate, tax);
    const answer = wacc([{ amount: equity, cost: ke }, { amount: debt, cost: kd }]);
    if (!exact(answer) || !whole(equity, debt)) return null;
    return {
      text: `Find the weighted average cost of capital of ${pickFirm(rng)}. Its shareholders expect ${ke}%, and its lenders charge ${rate}% interest. The income tax rate is ${tax}%.`,
      tables: [money([['Shareholders’ funds', equity], ['Loans', debt]], ['Source', 'Amount'])],
      conventions: ['Interest is allowed as an expense for income tax.', 'Weigh the sources by the amounts in the table.', TWO_PLACES],
      hints: ['Interest saves tax. What does the loan really cost?', 'Weigh each cost by its share of the capital.'],
      working: [
        { title: 'Cost of loans after tax', text: `${rate}% × ${100 - tax}% = ${pct(kd)}` },
        { title: 'Weights', text: `Equity ${w}%, loans ${100 - w}%` },
        { title: 'Weighted average', text: `${ke}% × ${w}% + ${pct(kd)} × ${100 - w}% = ${pct(answer)}` },
      ],
      explanation: `Loans cost ${pct(kd)} after the tax saved, and equity ${ke}%. Weighed by amount, all the capital together costs ${pct(answer)}.`,
      answer,
      errors: [
        err((ke * w + rate * (100 - w)) / 100, 'Took the interest rate before tax.', `Each ₹ 100 of interest saves ₹ ${tax} of tax.`, true),
        err(ke, 'Took the cost of equity for the whole capital.', `Loans supply ${100 - w}% of the capital and cost less.`),
        err((ke * w + ((rate * (100 + tax)) / 100) * (100 - w)) / 100, 'Added the tax to the interest rate.', 'Interest lowers the tax to be paid, so the loan becomes cheaper.'),
        err((ke + kd) / 2, 'Took a plain average of the two costs.', 'The two sources do not supply equal amounts.'),
        err((ke * (100 - w) + kd * w) / 100, 'Exchanged the weights.', `Equity supplies ${w}% of the capital.`),
        err(((ke * w + rate * (100 - w)) / 100) * (1 - tax / 100), 'Took the tax off the cost of equity as well.', 'Dividends are paid out of profit after tax and save none.'),
        err((ke * w + ((rate * tax) / 100) * (100 - w)) / 100, 'Used the tax saved in place of the cost that is left.', `${tax}% of the interest is saved, and ${100 - tax}% is borne.`),
      ],
    };
  },
  check(q) {
    const [ke = NaN, r = NaN, t = NaN] = percents(q);
    const [e, d] = [val(q, 'Shareholders’ funds'), val(q, 'Loans')];
    return (100 * ((e * ke) / 100 + ((d * r) / 100) * (1 - t / 100))) / (e + d);
  },
});

// ---------------------------------------------------------------- c3

const simpleEva = figureTemplate({
  id: 'C47.eva-of-a-year',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [tax, k] = [rng.pick([25, 30]), rng.pick([10, 11, 12, 13, 14])];
    const capital = rng.step(30 * LAKH, 120 * LAKH, 5 * LAKH);
    const pbit = rng.step(8 * LAKH, 45 * LAKH, 50_000);
    const nopat = (pbit * (100 - tax)) / 100;
    const answer = eva(nopat, capital, k);
    if (!whole(nopat, (capital * k) / 100) || answer === (capital * k) / 100 || answer < nopat * 0.15 || answer > nopat * 0.8) return null;
    return {
      text: `${pickFirm(rng)} made an operating profit of ${rupees(pbit)} before interest and tax. The income tax rate is ${tax}%. It employs capital of ${rupees(capital)}, which costs ${k}% on average. What is its economic value added?`,
      hints: ['Take the tax off the operating profit first.', 'Then charge for all the capital.'],
      working: [
        { title: 'Operating profit after tax', text: `${rupees(pbit)} × ${100 - tax}% = ${rupees(nopat)}` },
        { title: 'Capital charge', text: `${k}% of ${rupees(capital)} = ${rupees((capital * k) / 100)}` },
        { title: 'Economic value added', text: `${rupees(nopat)} − ${rupees((capital * k) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `After tax and after paying for every rupee of capital, ${rupees(answer)} is left as new wealth for the owners.`,
      answer,
      errors: [
        err(pbit - (capital * k) / 100, 'Forgot the income tax.', 'EVA starts from operating profit **after** tax.', true),
        err(((pbit - (capital * k) / 100) * (100 - tax)) / 100, 'Took tax on the profit after the capital charge.', 'The charge is not an expense for income tax. The cost of capital already allows for the tax saved on loans.'),
        err((capital * k) / 100, 'Gave the capital charge.', 'EVA is what is left after this charge.'),
        err(nopat, 'Stopped at the operating profit after tax.', 'The capital still has to be paid for.'),
        err(((pbit * tax) / 100), 'Gave the income tax.', 'The tax is only the first deduction.'),
      ],
    };
  },
  check(q) {
    const [p = NaN, c = NaN] = amounts(q);
    const [t = NaN, k = NaN] = percents(q);
    return p - (p * t) / 100 - (c * k) / 100;
  },
});

const fromNetProfit = figureTemplate({
  id: 'C47.eva-from-net-profit',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [tax, k, i] = [rng.pick([25, 30]), rng.pick([10, 11, 12, 13]), rng.pick([8, 9, 10])];
    const debt = rng.step(20 * LAKH, 60 * LAKH, 5 * LAKH);
    const equity = rng.step(30 * LAKH, 100 * LAKH, 5 * LAKH);
    const interest = (debt * i) / 100;
    const pbt = rng.step(10 * LAKH, 40 * LAKH, 1 * LAKH);
    const net = (pbt * (100 - tax)) / 100;
    const back = (interest * (100 - tax)) / 100;
    const charge = ((debt + equity) * k) / 100;
    const answer = net + back - charge;
    if (!whole(net, back, charge) || answer < 1 * LAKH || answer > net * 0.8) return null;
    return {
      text: `The income statement of ${pickFirm(rng)} ends with a net profit after tax of ${rupees(net)}. Interest of ${rupees(interest)} on loans was charged before tax at ${tax}%. The weighted average cost of capital is ${k}%. What is the economic value added?`,
      tables: [money([['Shareholders’ funds', equity], ['Loans', debt]], ['Capital employed', 'Amount'])],
      hints: ['The capital charge covers the loans too. What must then happen to the interest?', 'Interest lowered the net profit only by its amount after tax.'],
      working: [
        { title: 'Interest after tax', text: `${rupees(interest)} × ${100 - tax}% = ${rupees(back)}` },
        { title: 'Operating profit after tax', text: `${rupees(net)} + ${rupees(back)} = ${rupees(net + back)}` },
        { title: 'Capital charge', text: `${k}% of ${rupees(debt + equity)} = ${rupees(charge)}` },
        { title: 'Economic value added', text: `${rupees(net + back)} − ${rupees(charge)} = ${rupees(answer)}` },
      ],
      explanation: `The charge at ${k}% already pays the lenders. So interest after tax is added back first, and ${rupees(answer)} is left.`,
      answer,
      errors: [
        err(net + interest - charge, 'Added back the interest before tax.', `The interest had saved tax at ${tax}%. Net profit was lower only by ${rupees(back)}.`, true),
        err(net - charge, 'Did not add the interest back.', 'The lenders would be paid twice: once as interest and once in the capital charge.'),
        err(net + back - (equity * k) / 100, 'Charged for the shareholders’ funds only.', 'After interest is added back, the charge must cover all the capital.'),
        err(net - (equity * k) / 100, 'Took net profit and charged only for the shareholders’ funds.', 'The weighted average rate belongs to all the capital, with operating profit after tax.'),
        err(net + back + interest - charge, 'Added the interest back twice.', 'It was charged once, so it comes back once, after tax.'),
      ],
    };
  },
  check(q) {
    const [n = NaN, i = NaN] = amounts(q);
    const [t = NaN, k = NaN] = percents(q);
    const pbit = n / (1 - t / 100) + i;
    return pbit * (1 - t / 100) - ((val(q, 'Shareholders’ funds') + val(q, 'Loans')) * k) / 100;
  },
});

const fullEva = figureTemplate({
  id: 'C47.eva-from-first-figures',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [tax, i] = [rng.pick([25, 30]), rng.pick([8, 10, 12])];
    const [rf, premium, beta] = [rng.pick([6, 7, 8]), rng.pick([5, 6, 8]), rng.pick([1, 1.2, 1.25, 1.5])];
    const ke = rf + premium * beta;
    const [equity, debt] = [rng.step(30 * LAKH, 80 * LAKH, 5 * LAKH), rng.step(10 * LAKH, 50 * LAKH, 5 * LAKH)];
    const pbit = rng.step(12 * LAKH, 40 * LAKH, 1 * LAKH);
    const nopat = (pbit * (100 - tax)) / 100;
    const [ce, cd] = [(equity * ke) / 100, (debt * i * (100 - tax)) / 10_000];
    const answer = nopat - ce - cd;
    if (!isWhole(ke) || !whole(nopat, ce, cd) || answer < 1 * LAKH || answer > nopat * 0.8) return null;
    return {
      text: `Find the economic value added of ${pickFirm(rng)} for the year. The risk-free rate is ${rf}%, the market risk premium is ${premium}%, and the beta of its shares is ${beta}. Income tax is ${tax}%.`,
      tables: [money([['Profit before interest and tax', pbit], ['Shareholders’ funds', equity], [`${i}% loan`, debt]])],
      conventions: ['Cost of equity by the capital asset pricing model. The market risk premium is the market return less the risk-free rate.', 'Interest is allowed as an expense for income tax.'],
      hints: ['You may charge each source of capital by itself. The result is the same as with a weighted average.', 'Which of the two costs is lowered by tax?'],
      working: [
        { title: 'Operating profit after tax', text: `${rupees(pbit)} × ${100 - tax}% = ${rupees(nopat)}` },
        { title: 'Cost of equity', text: `${rf}% + ${beta} × ${premium}% = ${ke}%; on ${rupees(equity)}: ${rupees(ce)}` },
        { title: 'Cost of the loan', text: `${i}% × ${100 - tax}% = ${pct((i * (100 - tax)) / 100)}; on ${rupees(debt)}: ${rupees(cd)}` },
        { title: 'Economic value added', text: `${rupees(nopat)} − ${rupees(ce)} − ${rupees(cd)} = ${rupees(answer)}` },
      ],
      explanation: `The shareholders’ funds cost ${rupees(ce)} and the loan ${rupees(cd)} after tax. ${rupees(answer)} is left over.`,
      answer,
      errors: [
        err(nopat - ce - (debt * i) / 100, 'Took the cost of the loan before tax.', 'Interest saves tax, so the loan costs less than its rate.', true),
        err(nopat - ((equity + debt) * ke) / 100, 'Charged the cost of equity on the loan as well.', `The lenders ask for ${i}%, not for ${ke}%.`),
        err(nopat - ce - 2 * cd, 'Counted the cost of the loan twice.', 'Either take interest off the profit or charge for the loan, not both.'),
        err(((pbit - (debt * i) / 100) * (100 - tax)) / 100, 'Stopped at the net profit.', 'Net profit leaves out the cost of the shareholders’ funds.'),
        err(nopat - ce, 'Charged for the shareholders’ funds only.', 'The profit is before interest, so the loan has not been paid for.'),
        err(pbit - ce - cd, 'Forgot the tax on the operating profit.', 'EVA starts from operating profit after tax.'),
        err(nopat - (equity * premium * beta) / 100 - cd, 'Left the risk-free rate out of the cost of equity.', `Shareholders want ${rf}% before any premium for risk.`),
      ],
    };
  },
  check(q) {
    const [rf = NaN, m = NaN, t = NaN] = percents(q);
    const loan = q.prompt.tables?.[0]?.rows[2]?.[0] ?? '';
    const interest = (val(q, loan) * Number(/^(\d+)%/.exec(loan)?.[1])) / 100;
    // Net profit less what the shareholders want.
    const net = (val(q, 'Profit before interest and tax') - interest) * (1 - t / 100);
    return net - (val(q, 'Shareholders’ funds') * (rf + m * grab(q, /shares is ([\d.]+)\./))) / 100;
  },
});

const fromLeverage = figureTemplate({
  id: 'C47.eva-from-financial-leverage',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const l = rng.pick([1.2, 1.25, 1.4, 1.5, 2]);
    const [rate, tax, k] = [rng.pick([8, 10, 12]), rng.pick([20, 25, 30]), rng.pick([10, 11, 12, 13, 14])];
    const debt = rng.step(10 * LAKH, 60 * LAKH, 5 * LAKH);
    const equity = rng.step(20 * LAKH, 90 * LAKH, 5 * LAKH);
    const interest = (debt * rate) / 100;
    const pbit = Math.round((l * interest) / (l - 1));
    const after = (x: number) => (x * (100 - tax)) / 100;
    const answer = eva(after(pbit), debt + equity, k);
    if (!whole(interest, after(pbit), after(interest), answer) || Math.abs(pbit / (pbit - interest) - l) > 1e-9 || answer < 50_000) return null;
    return {
      text: `The financial leverage of ${pickFirm(rng)} is ${l} times. It has a loan of ${rupees(debt)} at ${rate}% and shareholders’ funds of ${rupees(equity)}. Income tax is ${tax}%, and the weighted average cost of capital is ${k}%. What is its economic value added?`,
      conventions: ['Financial leverage = profit before interest and tax ÷ profit after interest but before tax.', 'Interest is allowed as an expense for income tax.'],
      hints: ['Interest is the gap between the two profits in the leverage.', `If the profit after interest is 1, the profit before it is ${l}. What is the interest then?`],
      working: [
        { title: 'Interest', text: `${rate}% of ${rupees(debt)} = ${rupees(interest)}` },
        { title: 'Profit before interest and tax', text: `Profit after interest: ${rupees(interest)} ÷ ${Math.round((l - 1) * 100) / 100} = ${rupees(pbit - interest)}. With the interest: ${rupees(pbit)}` },
        { title: 'Operating profit after tax', text: `${rupees(pbit)} × ${100 - tax}% = ${rupees(after(pbit))}` },
        { title: 'Capital charge', text: `${k}% of ${rupees(debt + equity)} = ${rupees(((debt + equity) * k) / 100)}` },
        { title: 'Economic value added', text: `${rupees(after(pbit))} − ${rupees(((debt + equity) * k) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `A leverage of ${l} with interest of ${rupees(interest)} means a profit of ${rupees(pbit)} before interest and tax. After tax and the capital charge, ${rupees(answer)} is left.`,
      answer,
      errors: [
        err(eva(after(pbit - interest), debt + equity, k), 'Started from the profit after interest.', 'The capital charge already pays the lenders, so interest must not come off as well.', true),
        err(eva(pbit, debt + equity, k), 'Forgot the income tax.', 'EVA starts from operating profit after tax.'),
        err(eva(after(pbit), equity, k), 'Charged for the shareholders’ funds only.', 'The loan is a part of the capital employed.'),
        err(eva(after(pbit) - interest, debt + equity, k), 'Took the interest off the operating profit after tax.', 'The capital charge already pays the lenders.'),
        err((after(pbit) * k) / 100, `Took ${k}% of the profit.`, 'The cost of capital is worked out on the capital, not on the profit.'),
        err(eva(after(pbit + interest), debt + equity, k), 'Took the profit after interest for the profit before it, and added interest again.', `${rupees(pbit)} is already the profit before interest.`),
        err(eva(after(pbit), debt, k), 'Charged for the loan only.', 'Shareholders’ funds have a cost too.'),
        err(((debt + equity) * k) / 100, 'Gave the capital charge.', 'EVA is what is left after this charge.'),
      ],
    };
  },
  check(q) {
    const l = grab(q, /is ([\d.]+) times/);
    const [debt = NaN, equity = NaN] = amounts(q);
    const [r = NaN, t = NaN, k = NaN] = percents(q);
    // Profit after interest is interest ÷ (leverage − 1).
    const left = (debt * r) / 100 / (l - 1);
    return left * l * (1 - t / 100) - ((debt + equity) * k) / 100;
  },
});

const fromAssets = figureTemplate({
  id: 'C47.eva-from-total-assets',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([10, 11, 12, 13, 14, 15]);
    const current = rng.step(5 * LAKH, 25 * LAKH, 1 * LAKH);
    const capital = rng.step(30 * LAKH, 90 * LAKH, 2 * LAKH);
    const assets = capital + current;
    const nopat = rng.step(6 * LAKH, 24 * LAKH, 50_000);
    const answer = eva(nopat, capital, k);
    if (!whole(answer, (assets * k) / 100, (current * k) / 100) || answer < 50_000) return null;
    return {
      text: `${pickFirm(rng)} has total assets of ${rupees(assets)}. Suppliers and other creditors who ask no interest have supplied ${rupees(current)} of this, and shareholders and lenders the rest. Operating profit after tax is ${rupees(nopat)}, and the weighted average cost of capital is ${k}%. What is the economic value added?`,
      hints: ['Who asks for a return, and on how much money?'],
      working: [
        { title: 'Capital employed', text: `${rupees(assets)} − ${rupees(current)} = ${rupees(capital)}` },
        { title: 'Capital charge', text: `${k}% of ${rupees(capital)} = ${rupees((capital * k) / 100)}` },
        { title: 'Economic value added', text: `${rupees(nopat)} − ${rupees((capital * k) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `Only the ${rupees(capital)} of shareholders and lenders has to earn ${k}%. After that charge ${rupees(answer)} is left.`,
      answer,
      errors: [
        err(nopat - (assets * k) / 100, 'Charged for the total assets.', 'Creditors who ask no interest are not capital that must earn a return.', true),
        err(eva(nopat, assets + current, k), 'Added the creditors to the assets.', 'They have paid for a part of the assets, so they are taken off.'),
        err((capital * k) / 100, 'Gave the capital charge.', 'EVA is what is left after this charge.'),
        err(nopat - (current * k) / 100, 'Charged for the creditors only.', 'It is the money of shareholders and lenders that has a cost.'),
        err(nopat - current > 0 ? eva(nopat - current, capital, k) : nopat, nopat - current > 0 ? 'Took the creditors off the profit.' : 'Stopped at the operating profit after tax.', nopat - current > 0 ? 'They belong to the balance sheet and lower the capital, not the profit.' : 'The capital still has to be paid for.'),
      ],
    };
  },
  check(q) {
    const [assets = NaN, current = NaN, nopat = NaN] = amounts(q);
    return nopat - ((assets - current) * (percents(q)[0] ?? NaN)) / 100;
  },
});

// ---------------------------------------------------------------- c4

const research = figureTemplate({
  id: 'C47.eva-with-research-as-investment',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [years, k] = [rng.pick([3, 4, 5]), rng.pick([10, 12, 15])];
    const spend = rng.step(3 * LAKH, 15 * LAKH, 1 * LAKH);
    const capital = rng.step(30 * LAKH, 90 * LAKH, 5 * LAKH);
    const nopat = rng.step(8 * LAKH, 25 * LAKH, 50_000);
    const part = spend / years;
    const before = eva(nopat, capital, k);
    const answer = eva(nopat + spend - part, capital + spend, k);
    if (!whole(part, before, answer) || before < 1 * LAKH) return null;
    return {
      text: `${pickFirm(rng)} charged research costs of ${rupees(spend)} against the profit of this year. Its operating profit after tax was ${rupees(nopat)}, and its capital employed ${rupees(capital)}. For economic value added the research is to be treated as an investment made at the start of the year and written off evenly over ${years} years. Capital costs ${k}%. What is the adjusted EVA?`,
      conventions: ['Charge for capital at the start of the year, with the research added in full.', 'The income tax of the year does not change through the adjustment.'],
      hints: ['Two things change: the profit and the capital.', `Only one part in ${years} of the research belongs to this year.`],
      working: [
        { title: 'Adjusted profit', text: `${rupees(nopat)} + ${rupees(spend)} − ${rupees(part)} = ${rupees(nopat + spend - part)}` },
        { title: 'Adjusted capital', text: `${rupees(capital)} + ${rupees(spend)} = ${rupees(capital + spend)}` },
        { title: 'Capital charge', text: `${k}% of ${rupees(capital + spend)} = ${rupees(((capital + spend) * k) / 100)}` },
        { title: 'Adjusted EVA', text: `${rupees(nopat + spend - part)} − ${rupees(((capital + spend) * k) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `Without the adjustment EVA would be ${rupees(before)}. With it, ${rupees(answer)}: a manager is no longer punished for spending on the future.`,
      answer,
      errors: [
        err(eva(nopat + spend - part, capital, k), 'Did not add the research to the capital.', 'Money put into research is an investment, so it has to earn its cost.', true),
        err(eva(nopat + spend, capital + spend, k), 'Forgot to write off this year’s part.', `One part in ${years}, ${rupees(part)}, is a cost of this year.`),
        err(before, 'Left the research as an expense.', 'The question asks for the adjusted figure.'),
        err(eva(nopat - part, capital + spend, k), 'Took off a part of the research without adding the whole cost back.', 'The full amount had already been charged.'),
        err(eva(nopat + spend - part, capital + spend - part, k), 'Charged for the research after this year’s write-off.', 'The charge is made on capital at the start of the year.'),
      ],
    };
  },
  check(q) {
    const [r = NaN, p = NaN, c = NaN] = amounts(q);
    const n = grab(q, /over (\d+) years/);
    const k = (percents(q)[0] ?? NaN) / 100;
    return p - k * c + r * (1 - 1 / n - k);
  },
});

const profitNeeded = figureTemplate({
  id: 'C47.operating-profit-for-an-eva-target',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [tax, k] = [rng.pick([20, 25, 30, 40]), rng.pick([10, 11, 12, 14, 15])];
    const [capital, target] = [rng.step(20 * LAKH, 90 * LAKH, 5 * LAKH), rng.step(1 * LAKH, 8 * LAKH, 50_000)];
    const nopat = target + (capital * k) / 100;
    const answer = (nopat * 100) / (100 - tax);
    if (!whole(nopat, answer) || !isWhole(answer / 100)) return null;
    return {
      text: `The directors of ${pickFirm(rng)} want an economic value added of ${rupees(target)} next year. The firm will employ capital of ${rupees(capital)} at an average cost of ${k}%. Income tax is ${tax}%. What operating profit **before** interest and tax does it need?`,
      hints: ['Work backwards: what must be left after tax?', `The amount after tax is ${100 - tax}% of the amount before tax.`],
      working: [
        { title: 'Capital charge', text: `${k}% of ${rupees(capital)} = ${rupees((capital * k) / 100)}` },
        { title: 'Needed after tax', text: `${rupees((capital * k) / 100)} + ${rupees(target)} = ${rupees(nopat)}` },
        { title: 'Needed before tax', text: `${rupees(nopat)} ÷ ${100 - tax}% = ${rupees(answer)}` },
      ],
      explanation: `Tax takes ${tax}% of the operating profit, so ${rupees(answer)} is needed to leave ${rupees(nopat)}.`,
      answer,
      errors: [
        err((nopat * (100 + tax)) / 100, `Added ${tax}% to the profit after tax.`, 'Tax is a percentage of the profit **before** tax.', true),
        err(nopat, 'Gave the profit after tax.', 'The question asks for the profit before tax.'),
        err((nopat * 100) / tax, 'Divided by the share that tax takes.', `${rupees(nopat)} is the ${100 - tax}% that is left, not the ${tax}% that is paid.`),
        err(answer + (capital * k) / 100, 'Added the capital charge a second time.', 'It is already part of the profit needed after tax.'),
        err((target * 100) / (100 - tax) + (capital * k) / 100, 'Allowed for tax on the EVA but not on the capital charge.', 'The charge also has to be covered out of profit after tax.'),
        err((target * 100) / (100 - tax), 'Left out the capital charge.', 'The capital must be paid for before any value is added.'),
        err(((capital * k) / 100) * (100 / (100 - tax)), 'Only covered the capital charge.', 'That gives an EVA of nil.'),
        err((nopat * (100 - tax)) / 100, 'Took tax off the amount needed after tax.', 'Going back from after tax to before tax makes the figure larger.'),
      ],
    };
  },
  check(q) {
    const [e = NaN, c = NaN] = amounts(q);
    const [k = NaN, t = NaN] = percents(q);
    return (e + (c * k) / 100) / (1 - t / 100);
  },
});

const PLANS = ['A', 'B', 'C', 'D'] as const;
const bestPlan = computedTextTemplate({
  id: 'C47.which-plan-adds-most-value',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const k = rng.pick([10, 12, 14, 15]);
    // Large plan that earns more profit but less value, a small one with the best rate, one that frees capital, a poor one.
    const rows = rng.shuffle([
      { cost: rng.step(20 * LAKH, 40 * LAKH, 5 * LAKH), r: k + rng.pick([1, 2]) },
      { cost: rng.step(2 * LAKH, 5 * LAKH, 1 * LAKH), r: k + rng.pick([8, 10, 12]) },
      { cost: rng.step(8 * LAKH, 16 * LAKH, 2 * LAKH), r: k + rng.pick([3, 4, 5, 6]) },
      { cost: rng.step(15 * LAKH, 25 * LAKH, 5 * LAKH), r: k - rng.pick([1, 2, 3]) },
    ]).map((x, i) => ({ ...x, name: PLANS[i] as string, profit: (x.cost * x.r) / 100, adds: (x.cost * (x.r - k)) / 100 }));
    const top = (f: (x: (typeof rows)[number]) => number) => [...rows].sort((a, b) => f(b) - f(a));
    const byValue = top((x) => x.adds);
    if ((byValue[0]?.adds ?? 0) < (byValue[1]?.adds ?? 0) * 1.1) return null;
    const best = byValue[0]!;
    if (top((x) => x.profit)[0] === best || top((x) => x.r)[0] === best) return null;
    const [profit, rateTop, low] = [top((x) => x.profit)[0]!, top((x) => x.r)[0]!, top((x) => -x.r)[0]!];
    const slip = (x: (typeof rows)[number]) => (x === low
      ? err(`Plan ${x.name}`, 'Did not compare the plan with the cost of capital.', `It earns ${x.r}% and its capital costs ${k}%, so it destroys value.`)
      : x === profit ? err(`Plan ${x.name}`, 'Chose the largest profit.', `It needs so much capital that only ${rupees(x.adds)} is left after the charge.`, true)
        : x === rateTop ? err(`Plan ${x.name}`, 'Chose the highest rate of return.', `The rate is high, but the plan is small: it adds only ${rupees(x.adds)}.`)
          : err(`Plan ${x.name}`, 'Did not work out the charge for every plan.', `It adds ${rupees(x.adds)}, less than Plan ${best.name}.`));
    const others = rows.filter((x) => x !== best).map(slip);
    return {
      text: `${pickFirm(rng)} can carry out only one of four plans. Capital costs ${k}% a year. Which plan adds most to economic value added?`,
      tables: [table(['Plan', 'Capital needed', 'Yearly profit after tax'], rows.map((x) => [x.name, rupees(x.cost), rupees(x.profit)]))],
      hints: [`Charge ${k}% on the capital of each plan.`, 'The highest profit and the highest rate may both mislead.'],
      working: rows.map((x) => ({ title: `Plan ${x.name}`, text: `${rupees(x.profit)} − ${k}% of ${rupees(x.cost)} (${rupees((x.cost * k) / 100)}) = ${x.adds < 0 ? `−${rupees(-x.adds)}` : rupees(x.adds)}` })),
      explanation: `Plan ${best.name} leaves ${rupees(best.adds)} after paying for its capital, more than any other.`,
      correct: `Plan ${best.name}`,
      errors: others,
    };
  },
  check(q) {
    const k = (percents(q)[0] ?? NaN) / 100;
    const left = PLANS.map((p) => val(q, p, 2) - k * val(q, p, 1));
    return `Plan ${PLANS[left.indexOf(Math.max(...left))]}`;
  },
});

// ---------------------------------------------------------------- c7

const MEASURES = [
  ['Financial', ['Economic value added', 'Return on capital']],
  ['Customer', ['Customers who come back', 'Orders delivered on time']],
  ['Internal process', ['Pieces right the first time', 'Orders filled within a day']],
  ['Learning and growth', ['Staff trained in a second skill', 'Ideas from staff put to use']],
] as const;

const weightedScore = figureTemplate({
  id: 'C47.score-from-four-perspectives',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const w = rng.pick([[40, 20, 20, 20], [40, 30, 20, 10], [30, 30, 20, 20], [50, 20, 20, 10], [30, 20, 30, 20]] as const);
    const s = w.map(() => rng.step(50, 120, 10));
    const answer = w.reduce((a, x, i) => a + (x * (s[i] as number)) / 100, 0);
    if (!isWhole(answer) || new Set(s).size < 3) return null;
    const plain = s.reduce((a, b) => a + b, 0) / 4;
    const capped = w.reduce((a, x, i) => a + (x * Math.min(s[i] as number, 100)) / 100, 0);
    const back = s.reduce((a, x, i) => a + ((w[3 - i] as number) * x) / 100, 0);
    const noFin = w.slice(1).reduce((a, x, i) => a + (x * (s[i + 1] as number)) / 100, 0);
    const names = MEASURES.map(([p, m]) => `${p}: ${rng.pick(m).toLowerCase()}`);
    if (!isWhole(plain) && Math.abs(plain - answer) < 1) return null;
    return {
      text: `The bonus of a manager at ${pickFirm(rng)} depends on a scorecard. The weight and the points reached on each measure are shown below. How many points does the manager score in total?`,
      tables: [table(['Measure', 'Weight', 'Points reached (target 100)'], names.map((n, i) => [n, `${w[i]}%`, `${s[i]}`]))],
      conventions: ['Points above 100 on one measure count in full.', 'The total is the weighted average of the points.'],
      hints: ['Multiply each score by its weight.', 'The weights add up to 100%.'],
      working: [
        { title: 'Weighted points', text: w.map((x, i) => `${s[i]} × ${x}% = ${Math.round(x * (s[i] as number)) / 100}`).join('; ') },
        { title: 'Total', text: `${w.map((x, i) => Math.round(x * (s[i] as number)) / 100).join(' + ')} = ${answer}` },
      ],
      explanation: `The weights decide how much each measure counts. The total is ${answer} points against a target of 100.`,
      answer,
      errors: [
        err(Math.round(plain), 'Took a plain average of the four scores.', 'The measures do not have equal weights.', true),
        err(Math.round(capped), 'Cut scores above 100 down to 100.', 'The rule here counts them in full.'),
        err(Math.round(back), 'Took the weights in the wrong order.', 'Each score goes with the weight in its own line.'),
        err(Math.round(noFin), 'Left out the financial measure.', 'A scorecard adds other measures to the financial one. It does not drop it.'),
        err(Math.round(((w[0] as number) * (s[0] as number)) / 100), 'Counted the financial measure only.', 'All four perspectives count.'),
        err(Math.max(...s), 'Took the best score.', 'Every measure counts with its weight.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.reduce((a, r) => a + (Number((r[1] ?? '').replace('%', '')) * Number(r[2])) / 100, 0);
  },
});

const slidingBonus = figureTemplate({
  id: 'C47.bonus-between-threshold-and-target',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [low, mid, top] = rng.pick([[80, 100, 120], [70, 100, 120], [75, 100, 125], [60, 100, 140]] as const);
    const half = rng.step(40_000, 1_00_000, 10_000);
    const target = half * rng.pick([2, 3]);
    const max = target + rng.step(60_000, 1_60_000, 20_000);
    const above = rng.next() < 0.5;
    const score = above ? rng.int(mid + 2, top - 2) : rng.int(low + 2, mid - 2);
    const [a, b, x, y] = above ? [mid, top, target, max] : [low, mid, half, target];
    const answer = x + ((y - x) * (score - a)) / (b - a);
    if (!whole(answer) || !isWhole(answer / 100)) return null;
    return {
      text: `${pickFirm(rng)} pays a yearly bonus by the total points on a manager’s scorecard, as shown below. Between two lines of the table the bonus rises evenly with the points. A manager scored ${score} points. What is the bonus?`,
      tables: [table(['Level', 'Points', 'Bonus'], [['Threshold', String(low), rupees(half)], ['Target', String(mid), rupees(target)], ['Maximum', String(top), rupees(max)]])],
      conventions: ['No bonus is paid below the threshold, and none beyond the maximum.'],
      hints: ['Between which two lines does the score lie?', 'How much does each point add there?'],
      working: [
        { title: 'Bonus for each point', text: `(${rupees(y)} − ${rupees(x)}) ÷ (${b} − ${a}) = ${rupees(y - x)} ÷ ${b - a} points` },
        { title: 'Points above the lower line', text: `${score} − ${a} = ${score - a}` },
        { title: 'Bonus', text: `${rupees(x)} + ${score - a} × ${rupees(y - x)} ÷ ${b - a} = ${rupees(answer)}` },
      ],
      explanation: `The score lies between ${above ? 'target and maximum' : 'threshold and target'}, so the manager gets ${rupees(x)} and a share of the step up to ${rupees(y)}: ${rupees(answer)}.`,
      answer,
      errors: [
        err((target * score) / 100, `Paid ${score}% of the target bonus.`, 'The bonus does not follow the points from nil. It starts at the threshold and rises between the lines.', true),
        err(x, 'Paid only the bonus of the line just reached.', 'The bonus rises evenly between the lines.'),
        err(y, 'Paid the bonus of the next line.', `That needs ${b} points.`),
        err(((y - x) * (score - a)) / (b - a), 'Gave only the part above the lower line.', `The ${rupees(x)} of the lower line is also earned.`),
        err((x + y) / 2, 'Took the middle of the two lines.', 'Count how many points the score lies above the lower line.'),
      ],
    };
  },
  check(q) {
    const s = grab(q, /scored (\d+) points/);
    const pts = ['Threshold', 'Target', 'Maximum'].map((l) => [val(q, l, 1), val(q, l, 2)] as const);
    const i = s > pts[1]![0] ? 1 : 0;
    const [[a, x], [b, y]] = [pts[i]!, pts[i + 1]!];
    return (x * (b - s) + y * (s - a)) / (b - a);
  },
});

const bonusBank = figureTemplate({
  id: 'C47.bonus-bank-of-a-manager',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const share = rng.pick([2, 4, 5, 8, 10]);
    const part = rng.pick([3, 4]);
    const e1 = rng.step(20 * LAKH, 60 * LAKH, 2 * LAKH);
    const fall = rng.step(4 * LAKH, 20 * LAKH, 1 * LAKH);
    const b1 = (e1 * share) / 100;
    const left = b1 - b1 / part;
    const b2 = (fall * share) / 100;
    const answer = (left - b2) / part;
    if (!whole(b1 / part, left, b2, answer) || answer < 10_000) return null;
    return {
      text: `${pickFirm(rng)} credits a manager’s bonus account each year with ${share}% of the economic value added (EVA) of the division. When EVA is negative, ${share}% of the shortfall is taken out of the account. Each year one-${part === 3 ? 'third' : 'fourth'} of the balance after this entry is paid out. The account starts empty. EVA is ${rupees(e1)} in the first year and **minus** ${rupees(fall)} in the second. What is paid out in the second year?`,
      hints: ['What stays in the account after the first payment?', 'The second year first lowers the balance. Then the share is paid.'],
      working: [
        { title: 'First year', text: `${share}% of ${rupees(e1)} = ${rupees(b1)}; paid ${rupees(b1 / part)}, left ${rupees(left)}` },
        { title: 'Entry of the second year', text: `${share}% of ${rupees(fall)} = ${rupees(b2)}; balance ${rupees(left)} − ${rupees(b2)} = ${rupees(left - b2)}` },
        { title: 'Paid in the second year', text: `${rupees(left - b2)} ÷ ${part} = ${rupees(answer)}` },
      ],
      explanation: `The manager still gets ${rupees(answer)}, but less than before. Holding back a part of the bonus makes a bad year cost the manager something, so results are not pushed up for one year only.`,
      answer,
      errors: [
        err(left / part, 'Ignored the loss of the second year.', `The bad year takes ${rupees(b2)} out of the account first.`, true),
        err((b1 - b2) / part, 'Forgot that a part was paid out in the first year.', `Only ${rupees(left)} was left in the account.`),
        err((left + b2) / part, 'Added the entry of the second year.', 'EVA was negative, so the balance falls.'),
        err(left - b2, 'Paid out the whole balance.', `Only one part in ${part} is paid each year.`),
        err(b1 / part, 'Gave the payment of the first year.', 'The question asks for the second year.'),
        err((b1 / part - b2) / part, 'Exchanged what is paid and what stays after the first year.', `${rupees(b1 / part)} was paid out, and ${rupees(left)} stayed in the account.`),
        err((left - 2 * b2) / part, 'Took the shortfall off twice.', `The account loses ${share}% of the shortfall once.`),
        err(left / part - b2, 'Took the loss off the payment and not off the balance.', 'The entry is made before the share is worked out.'),
      ],
    };
  },
  check(q) {
    const [e = NaN, f = NaN] = amounts(q);
    const p = /one-third/.test(q.prompt.text) ? 1 / 3 : 1 / 4;
    const s = (percents(q)[0] ?? NaN) / 100;
    return s * p * (e * (1 - p) - f);
  },
});

export const figureTemplates: Template[] = [
  capitalBehind, equityCost, weighted, simpleEva, fromNetProfit, fromAssets, fullEva, fromLeverage, research, profitNeeded, bestPlan, weightedScore, slidingBonus, bonusBank,
].map((t) => twoMarks(t as Template));
