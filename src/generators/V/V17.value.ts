/** V17 templates on the last step: earnings per share of next year, earnings that last, and an estimated value beside the price (c6, c7). */
import { assumedGrowth, expectedShareValue, forecastEps, lastingEps } from '@/engine/investment/fundamental';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import { signedErrors } from '../C/C22.shared';
import { PAISE, PERCENT_1, RUPEES, WRONG_SIDE, against, amounts, at, column, computedTextTemplate, crore, crores, dec, err, figureTemplate, grab, keyed, paise, percents, pickListed, rupees, sum, tidy, twoMarks } from './V17.shared';

const p1 = (x: number): string => `${dec(x, 1)}%`;

const forecast = figureTemplate({
  id: 'V17.forecast-of-earnings-per-share',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const sales = rng.step(400, 2000, 100);
    const [growthPct, marginPct, taxPct] = [rng.pick([8, 10, 12, 15, 20]), rng.pick([10, 12, 14, 15, 18]), rng.pick([25, 30])];
    const interest = rng.step(10, 40, 2);
    const shares = rng.pick([2, 2.5, 4, 5, 8]);
    const more = rng.pick([0.5, 1]);
    const f = { sales, growthPct, marginPct, interest, taxPct, shares: shares + more };
    const answer = forecastEps(f);
    if (answer < 8 || answer > 90) return null;
    const pbit = (sales * (1 + growthPct / 100) * marginPct) / 100;
    return {
      text: `${c.firm} had sales of ${crore(sales)} this year. An analyst expects them to grow by ${growthPct}% next year, with a profit before interest and tax of ${marginPct}% of sales. Interest will be ${crore(interest)} and tax ${taxPct}% of profit. The company has ${shares} crore equity shares and issues ${more} crore new ones on the first day of next year. What are the forecast earnings per share?`,
      hints: ['Go down the profit statement of next year. Who shares in the profit?'],
      working: [
        { title: 'Sales and profit before interest', text: `${crore(sales * (1 + growthPct / 100))} × ${marginPct}% = ${crore(pbit)}` },
        { title: 'Profit after tax', text: `(${dec(pbit, 2)} − ${interest}) × ${100 - taxPct}% = ${crore((pbit - interest) * (1 - taxPct / 100))}` },
        { title: 'For a share', text: `÷ ${tidy(shares + more)} crore shares = ${paise(answer)}` },
      ],
      explanation: 'The forecast runs from sales to margin, interest, tax and shares. Each step can go wrong, so a good report shows them one by one.',
      answer,
      errors: keyed(rng, [
        err(forecastEps({ ...f, shares }), 'Left out the new shares.', 'They share in the profit of the whole of next year.'),
        err((pbit * (1 - taxPct / 100) - interest) / f.shares, 'Took interest off after tax.', 'Interest comes off before the tax is worked out.'),
        err(forecastEps({ ...f, growthPct: 0 }), 'Used the sales of this year.', `They grow by ${growthPct}%.`),
        err((pbit - interest) / f.shares, 'Left out the tax.', 'Holders get what remains after tax.'),
        err(forecastEps({ ...f, interest: 0 }), 'Left out the interest.', 'Lenders come before the holders of shares.'),
      ], 3),
    };
  },
  check(q) {
    const [sales = NaN, interest = NaN] = crores(q);
    const [g, m, t] = percents(q) as [number, number, number];
    const shares = grab(q, /has ([\d.]+) crore equity/) + grab(q, /issues ([\d.]+) crore new/);
    return ((((sales * (100 + g)) / 100) * m) / 100 - interest) * ((100 - t) / 100) / shares;
  },
});

const lasting = figureTemplate({
  id: 'V17.earnings-that-will-last',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const profit = rng.step(120, 400, 20);
    const gain = rng.step(20, 80, 4);
    const loss = rng.step(8, 40, 4);
    const taxPct = rng.pick([25, 30]);
    const shares = rng.pick([4, 5, 8, 10]);
    const what = rng.pick(['the sale of an old factory site', 'the sale of its shares in another company', 'a claim that it won in court'] as const);
    const harm = rng.pick(['a fire in a store that was not insured', 'a flood in its largest works', 'the closing of a foreign branch'] as const);
    if (Math.abs(gain - loss) < 8) return null;
    const answer = lastingEps(profit, gain, loss, taxPct, shares);
    const net = (x: number) => (x * (100 - taxPct)) / 100;
    return {
      text: `${c.firm} reports a profit after tax of ${crore(profit)}. The notes show that this includes a gain of ${crore(gain)} from ${what} and a loss of ${crore(loss)} from ${harm}. Both figures are before tax. Gain and loss were taxed at ${taxPct}% like all other profit, and neither will come again. The company has ${shares} crore shares. Which earnings per share should a forecast start from?`,
      hints: ['Clear the profit of both items. What did each one do to the profit after tax?'],
      working: [
        { title: 'Gain after tax', text: `${gain} × ${100 - taxPct}% = ${crore(net(gain))}, to be taken off` },
        { title: 'Loss after tax', text: `${loss} × ${100 - taxPct}% = ${crore(net(loss))}, to be added back` },
        { title: 'Lasting earnings', text: `(${profit} − ${dec(net(gain), 2)} + ${dec(net(loss), 2)}) ÷ ${shares} = ${paise(answer)}` },
      ],
      explanation: `The report shows ${paise(profit / shares)} a share. A multiple stands for many years of earnings, so it must not be put on a gain or a loss of a single year.`,
      answer,
      errors: keyed(rng, [
        err((profit - gain + loss) / shares, 'Left out the tax on both items.', `The profit after tax holds only ${100 - taxPct}% of each.`),
        err((profit - net(gain)) / shares, 'Cleared the gain and left the loss.', 'The loss will not come again either. Both have to go.'),
        err(profit / shares, 'Took the reported profit.', 'It holds items that will not come again.'),
        err((profit + net(gain) - net(loss)) / shares, 'Cleared both items the wrong way round.', 'The gain made the profit larger, so it comes off.'),
      ], 3),
    };
  },
  check(q) {
    const [p = NaN, g = NaN, l = NaN] = crores(q);
    const keep = 1 - at(percents(q), 0) / 100;
    return (p + (l - g) * keep) / grab(q, /has (\d+) crore shares/);
  },
});

const estimate = computedTextTemplate({
  id: 'V17.estimate-against-the-price',
  conceptId: 'c7',
  difficulty: 'easy',
  build(rng) {
    const c = pickListed(rng);
    const e0 = rng.int(12, 40);
    const e1 = e0 + rng.int(2, Math.max(3, Math.round(e0 / 4)));
    const m = rng.int(10, 24);
    const today = m + rng.pick([-4, -3, -2, 2, 3, 4, 5]);
    const p = today * e0;
    const gap = p - m * e1;
    const errors = signedErrors(rng, gap, [
      err(p - m * e0, 'Used the earnings of the year that has ended.', `The multiple belongs to the earnings of next year, ${rupees(e1)}.`, true),
      err(p - today * e1, 'Used the multiple at which the share trades today.', `Today’s price has made this multiple. The estimate needs the one that the analyst holds to be fair, ${m}.`),
      err(p - (m * (e0 + e1)) / 2, 'Took the average of the two years’ earnings.', `The multiple belongs to the earnings of next year alone, ${rupees(e1)}.`),
    ], against, WRONG_SIDE);
    if (Math.abs(gap) < 15 || (m * (e0 + e1)) % 2 !== 0 || errors === null) return null;
    return {
      text: `${c.firm} earned ${rupees(e0)} a share in the year just ended. An analyst expects ${rupees(e1)} for next year and holds a price of ${m} times the coming year’s earnings to be fair for a company of this kind. The share trades at ${rupees(p)}. How does the price stand against the analyst’s estimate?`,
      hints: ['Estimated value = expected earnings per share × fair multiple.'],
      working: [
        { title: 'Estimated value', text: `${rupees(e1)} × ${m} = ${rupees(m * e1)}` },
        { title: 'Against the price', text: `${rupees(p)} against ${rupees(m * e1)}: ${rupees(Math.abs(gap))} ${gap > 0 ? 'above' : 'below'}` },
      ],
      explanation: `Both inputs are opinions. With a multiple of ${m + (gap > 0 ? 1 : -1)}, the estimate would move by ${rupees(e1)}. The market may also know something that the analyst has missed.`,
      correct: against(gap),
      errors,
    };
  },
  check(q) {
    const [, e1 = NaN, p = NaN] = amounts(q);
    return against(p - e1 * grab(q, /price of (\d+) times/));
  },
});

const STATES = ['Strong growth', 'Normal growth', 'Downturn'] as const;
const outlooks = figureTemplate({
  id: 'V17.value-over-three-economies',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = pickListed(rng);
    const chance = rng.pick([[0.3, 0.5, 0.2], [0.2, 0.5, 0.3], [0.3, 0.4, 0.3], [0.2, 0.6, 0.2], [0.1, 0.6, 0.3], [0.4, 0.4, 0.2]]);
    const e = rng.step(20, 50, 5);
    const eps = [e + rng.step(5, 15, 5), e, e - rng.step(5, 15, 5)];
    const m = rng.int(13, 20);
    const multiple = [m + rng.int(3, 7), m, m - rng.int(3, 6)];
    const answer = tidy(expectedShareValue(chance.map((x, i) => ({ chance: x, eps: at(eps, i), multiple: at(multiple, i) }))));
    const [me, mm] = [eps, multiple].map((xs) => sum(xs.map((x, i) => x * at(chance, i)))) as [number, number];
    if (!Number.isInteger(answer) || eps.some((x) => x <= 5)) return null;
    return {
      text: `An analyst sees three ways in which the economy may go next year. In each of them, ${c.firm} earns a different sum and the market pays a different multiple for it. What is the expected value of a share?`,
      tables: [{ head: ['Economy', 'Probability', 'Earnings per share', 'Multiple'], rows: STATES.map((s, i) => [s, String(chance[i]), rupees(at(eps, i)), String(multiple[i])]) }],
      hints: ['Find the value of the share in each of the three cases first.'],
      working: [
        ...STATES.map((s, i) => ({ title: s, text: `${rupees(at(eps, i))} × ${multiple[i]} = ${rupees(at(eps, i) * at(multiple, i))}` })),
        { title: 'Expected value', text: `${STATES.map((_, i) => `${chance[i]} × ${(at(eps, i) * at(multiple, i)).toLocaleString('en-IN')}`).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `Average earnings of ${paise(me)} times the average multiple of ${dec(mm, 1)} give only ${rupees(me * mm)}. High earnings and a high multiple come together, and so do low ones. This lifts the expected value.`,
      answer,
      errors: keyed(rng, [
        err(me * mm, 'Multiplied average earnings by the average multiple.', 'High earnings meet a high multiple. Work out each case first.'),
        err(at(eps, 1) * m, 'Took the middle case alone.', 'The other two cases count with their probabilities.'),
        err(sum(eps.map((x, i) => x * at(multiple, i))) / 3, 'Gave all three cases the same weight.', 'The probabilities are not equal.'),
        err(me * m, 'Used the middle multiple for all cases.', 'The market pays another multiple in each case.'),
      ], 2),
    };
  },
  check(q) {
    const [p, e, m] = [column(q, 1), column(q, 2), column(q, 3)];
    return roundTo(sum(p.map((x, i) => x * at(e, i) * at(m, i))), 0);
  },
});

const assumed = figureTemplate({
  id: 'V17.growth-that-the-price-assumes',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const c = pickListed(rng);
    const n = rng.pick([2, 3]);
    const [k, g, m] = [rng.pick([12, 13, 14, 15]), rng.pick([18, 20, 22, 25, 28, 30]), rng.int(14, 22)];
    const e0 = rng.int(10, 40);
    const p = Math.round((e0 * (1 + g / 100) ** n * m) / (1 + k / 100) ** n);
    const answer = assumedGrowth(p, k, m, e0, n);
    const then = p * (1 + k / 100) ** n;
    const root = (x: number) => (x ** (1 / n) - 1) * 100;
    return {
      text: `The share of ${c.firm} trades at ${rupees(p)}. Earnings are ${rupees(e0)} a share, and no dividend is expected in the next ${n} years. After that, the analyst thinks, the share will trade at ${m} times the earnings of the year then ended, as ripe companies do. Holders want ${k}% a year. By how much a year must earnings per share grow in these ${n} years to justify the price?`,
      conventions: [`${dec(1 + k / 100, 2)}${n === 2 ? '²' : '³'} = ${dec((1 + k / 100) ** n, 4)}`],
      hints: [`What must the share be worth in ${n} years? Which earnings does that need?`, ...(n === 3 ? ['There is no need for a third root: test the rates in the options.'] : [])],
      working: [
        { title: `Price needed in ${n} years`, text: `${rupees(p)} × ${dec((1 + k / 100) ** n, 4)} = ${paise(then)}` },
        { title: 'Earnings needed', text: `${paise(then)} ÷ ${m} = ${paise(then / m)}` },
        { title: 'Growth a year', text: `${paise(then / m)} ÷ ${rupees(e0)} = ${dec(then / m / e0, 4)}; the ${n === 2 ? 'square' : 'third'} root less 1 is ${p1(answer)}` },
      ],
      explanation: `The price is ${dec(p / e0, 1)} times today’s earnings. That is not too high in itself: it takes ${p1(answer)} a year for granted. The analyst now asks whether market, capacity and funds allow this.`,
      answer,
      errors: keyed(rng, [
        err(root(p / m / e0), 'Left out the return that holders want.', `The share must rise by ${k}% a year, as there is no dividend.`),
        err(((then / m / e0 - 1) * 100) / n, `Divided the whole growth by ${n} years.`, 'Growth builds on growth, so a root is needed.'),
        err((then / m / e0 - 1) * 100, `Gave the growth of all ${n} years together.`, 'The question asks for the growth a year.'),
        err(k, 'Took the return that holders want for the growth.', 'They are equal only if the multiple does not change. Here it falls.'),
      ], 2),
    };
  },
  check(q) {
    const [p = NaN, e = NaN] = amounts(q);
    const n = grab(q, /next (\d) years/);
    const need = p * (1 + grab(q, /want (\d+)%/) / 100) ** n / grab(q, /trade at (\d+) times/) / e;
    return (Math.exp(Math.log(need) / n) - 1) * 100;
  },
});

export const valueTemplates: Template[] = [forecast, lasting, estimate, outlooks, assumed].map((t) => twoMarks(t as Template));
