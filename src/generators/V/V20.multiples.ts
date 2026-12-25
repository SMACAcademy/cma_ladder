/** V20 templates on multiples: price to earnings and its drivers (c4), book value and sales (c5), the value of the firm to its profit (c6), comparable firms with weights (c7), and rights issues (c8). */
import { equityFromFirm, firmFromEquity, issuePriceFor, justifiedBookMultiple, justifiedEarningsMultiple, justifiedSalesMultiple, priceAfterRights, weightedMean } from '@/engine/investment/firmValue';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PAISE, PERCENT_1, TIMES, amounts, at, cell, column, computedTextTemplate, crore, crores, dec, err, figureTemplate, grab, keyed, paise, percents, pickListed, rupees, sum, tidy, twoMarks, whole } from './V20.shared';

// ---------------------------------------------------------------- c4

const earnings = figureTemplate({
  id: 'V20.price-to-earnings-that-growth-justifies',
  conceptId: 'c4',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const c = pickListed(rng);
    const kept = rng.pick([20, 25, 30, 40, 50, 60]);
    const r = rng.pick([10, 12, 15, 16, 18, 20]);
    const g = tidy((kept * r) / 100);
    const k = rng.int(11, 17);
    if (k - g < 3 || g < 2) return null;
    const answer = justifiedEarningsMultiple(100 - kept, k, g);
    const last = g % 1 === 0 ? 0 : 1;
    return {
      text: `${c.firm} keeps ${kept}% of its profit for ever and earns ${r}% on the money that it keeps. Holders require ${k}%. Which price-earnings ratio on next year’s earnings is justified by these figures?`,
      hints: ['Set next year’s earnings at ₹ 1. What is the dividend, and what is the value?'],
      working: [
        { title: 'Growth', text: `${kept}% × ${r}% = ${dec(g, last)}%` },
        { title: 'Ratio', text: `Payout ÷ (required return − growth) = ${dec(1 - kept / 100, 2)} ÷ ${dec((k - g) / 100, 3)} = ${dec(answer, 2)}` },
      ],
      explanation: `Payout, growth and risk decide the ratio. Without growth, it would be 1 ÷ ${dec(k / 100, 2)} = ${dec(100 / k, 2)}. ${r > k ? `Here it is higher, as kept money earns more than ${k}%.` : r < k ? `Here it is lower, as kept money earns less than ${k}%.` : 'Here it is the same, as kept money earns just the required return.'}`,
      answer,
      errors: keyed(rng, [
        err(100 / (k - g), 'Left out the payout.', 'Holders receive a part of the earnings only.'),
        err(kept / (k - g), 'Used the part that is kept.', 'The dividend is the other part.'),
        err((100 - kept) / k, 'Left out the growth.', 'Growth comes off the required return.'),
        err(((100 - kept) * (1 + g / 100)) / (k - g), 'Gave the ratio on the earnings of last year.', 'On next year’s earnings, the ratio is lower.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.05), 3),
    };
  },
  check(q) {
    const [b = NaN, r = NaN, k = NaN] = percents(q);
    return (100 - b) / (k - (b * r) / 100);
  },
});

const returnInside = figureTemplate({
  id: 'V20.required-return-inside-the-ratio',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const c = pickListed(rng);
    const m = rng.int(8, 30);
    const payout = rng.pick([30, 40, 50, 60, 70, 80]);
    const g = rng.int(4, 9);
    const answer = payout / m + g;
    if (answer < 8 || answer > 17) return null;
    return {
      text: `The share of ${c.firm} trades at ${m} times next year’s earnings. The company pays out ${payout}% of its profit, and earnings grow by ${g}% a year for ever. Which return a year do buyers get at this price?`,
      hints: ['Set next year’s earnings at ₹ 1. What is the price, and what is the dividend?'],
      working: [
        { title: 'Dividend yield', text: `₹ ${dec(payout / 100, 2)} ÷ ₹ ${m} = ${dec(payout / m, 1)}%` },
        { title: 'Return', text: `${dec(payout / m, 1)}% + ${g}% = ${dec(answer, 1)}%` },
      ],
      explanation: `The earnings yield, 1 ÷ ${m} = ${dec(100 / m, 1)}%, is the return only if growth adds no value. Here the ratio has to be split into payout and growth.`,
      answer,
      errors: keyed(rng, [
        err(100 / m, 'Gave the earnings yield.', 'It leaves out the growth, and counts profit that is not paid out.'),
        err(100 / m + g, 'Added growth to the earnings yield.', 'Money that is kept for growth cannot be paid out as well.'),
        err(payout / m, 'Left out the growth.', 'The price grows with the earnings.'),
        err((100 - payout) / m + g, 'Used the part of the profit that is kept.', 'Holders receive the part that is paid out.'),
        err(payout / m + 2 * g, 'Added the growth twice.', 'The price grows once a year with the earnings.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.15), 4),
    };
  },
  check: (q) => at(percents(q), 0) / grab(q, /at (\d+) times/) + at(percents(q), 1),
});

/** Four shares that differ in all four ways are rare, so a seed tries often. */
const patiently = <T>(build: (rng: Rng) => T | null) => (rng: Rng): T | null => {
  for (let i = 0; i < 60; i++) {
    const made = build(rng);
    if (made !== null) return made;
  }
  return null;
};
const forGrowth = computedTextTemplate({
  id: 'V20.multiple-for-each-point-of-growth',
  conceptId: 'c4',
  difficulty: 'easy',
  build: patiently((rng) => {
    const firms = rng.shuffle(['Kusum Cosmetics Ltd', 'Meena Seafoods Ltd', 'Ratna Glass Ltd', 'Usha Fans Ltd', 'Champak Soaps Ltd', 'Indira Pumps Ltd']).slice(0, 4);
    const rows = firms.map((firm) => {
      const eps = rng.int(8, 40);
      const m = rng.step(9, 45, 1);
      return { firm, eps, m, price: eps * m, growth: rng.step(6, 30, 1) };
    });
    const peg = rows.map((r) => r.m / r.growth);
    const order = [...peg].sort((x, y) => x - y);
    const low = (f: (r: (typeof rows)[number]) => number) => at(rows, rows.map(f).indexOf(Math.min(...rows.map(f)))).firm;
    const right = low((r) => r.m / r.growth);
    const [byRatio, byPrice] = [low((r) => r.m), low((r) => r.price)];
    const highest = low((r) => -r.growth);
    if (at(order, 1) / at(order, 0) < 1.12 || new Set([right, byRatio, byPrice, highest]).size < 4 || peg.some((x) => x < 0.6 || x > 4)) return null;
    const show = (name: string) => rows.findIndex((r) => r.firm === name);
    const first = rng.int(0, 2);
    return {
      text: 'The PEG ratio divides the price-earnings ratio by the expected growth of earnings in per cent. Which of these four shares has the lowest PEG ratio?',
      tables: [{ head: ['Company', 'Price (₹)', 'Earnings per share (₹)', 'Expected growth'], rows: rows.map((r) => [r.firm, cell(r.price), String(r.eps), `${r.growth}%`]) }],
      hints: ['First find the price-earnings ratio of each share.'],
      working: rows.map((r, i) => ({ title: r.firm, text: `${cell(r.price)} ÷ ${r.eps} = ${r.m}; ${r.m} ÷ ${r.growth} = ${dec(at(peg, i), 2)}` })),
      explanation: 'A low PEG ratio says that little is paid for each point of growth. So the lowest one is often read as the share priced lowest for its growth, and a ratio below 1 as a sign of a low price. But it leaves out risk, payout and how long the growth lasts, so it is a first sieve and no valuation.',
      correct: right,
      errors: [
        err(byRatio, 'Looked for the lowest price-earnings ratio.', `Its PEG ratio is ${dec(at(peg, show(byRatio)), 2)}, as its earnings grow slowly.`, first === 0 ? true : undefined),
        err(byPrice, 'Looked for the lowest price.', `A low price in rupees says nothing. Its PEG ratio is ${dec(at(peg, show(byPrice)), 2)}.`, first === 1 ? true : undefined),
        err(highest, 'Looked for the highest growth.', `Its growth is dearly paid for. Its PEG ratio is ${dec(at(peg, show(highest)), 2)}.`, first === 2 ? true : undefined),
      ],
    };
  }),
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [p, e, g] = [1, 2, 3].map((i) => column(q, i)) as [number[], number[], number[]];
    const peg = rows.map((_, i) => at(p, i) / at(e, i) / at(g, i));
    return rows[peg.indexOf(Math.min(...peg))]?.[0] ?? '';
  },
});

// ---------------------------------------------------------------- c5

const book = figureTemplate({
  id: 'V20.price-to-book-that-returns-justify',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const b = rng.step(60, 400, 5);
    const r = rng.int(8, 22);
    const k = rng.int(11, 16);
    const g = rng.int(3, 7);
    const m = justifiedBookMultiple(r, k, g);
    const answer = b * m;
    if (r === k || r - g < 2 || k - g < 5) return null;
    return {
      text: `${c.firm} has a book value of ${rupees(b)} a share. It earns ${r}% a year on book value, and earnings, dividends and book value all grow by ${g}% a year for ever. Holders require ${k}%. What is a share worth?`,
      conventions: ['Justified ratio of price to book value = (return on equity − growth) ÷ (required return − growth).'],
      hints: ['Find the ratio, then multiply.'],
      working: [
        { title: 'Ratio', text: `(${r}% − ${g}%) ÷ (${k}% − ${g}%) = ${dec(m, 3)}` },
        { title: 'Value', text: `${rupees(b)} × ${r - g} ÷ ${k - g} = ${paise(answer)}` },
      ],
      explanation: `The value lies ${r > k ? 'above' : 'below'} book value, as the company earns ${r > k ? 'more' : 'less'} on it than holders require. At a return of exactly ${k}%, the ratio would be 1, whatever the growth.`,
      answer,
      errors: keyed(rng, [
        err((b * r) / k, 'Left out the growth.', 'It comes off both rates.'),
        err((b * r) / (k - g), 'Took growth off the required return only.', 'Growth has to be paid for by keeping profit, so it lowers the dividend too.'),
        err((b * (k - g)) / (r - g), 'Turned the ratio round.', 'A higher return on equity gives a higher value.'),
        err(b, 'Took book value for the value.', `This holds only if the return on equity equals the ${k}% required.`),
      ].filter((e) => Math.abs(e.value - answer) > 1), 3),
    };
  },
  check(q) {
    const [r = NaN, g = NaN, k = NaN] = percents(q);
    return (at(amounts(q), 0) * (r - g)) / (k - g);
  },
});

const sales = figureTemplate({
  id: 'V20.price-to-sales-that-margins-justify',
  conceptId: 'c5',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const c = pickListed(rng);
    const margin = rng.pick([4, 5, 6, 8, 10, 12, 15]);
    const payout = rng.pick([40, 50, 60, 70, 75, 80]);
    const k = rng.int(11, 16);
    const g = rng.int(4, 8);
    const answer = justifiedSalesMultiple(margin, payout, k, g);
    if (k - g < 4 || answer < 0.3) return null;
    return {
      text: `${c.firm} earns a margin of ${margin}% after tax on its sales and pays out ${payout}% of its profit. All figures grow by ${g}% a year for ever, and holders require ${k}%. Which ratio of price to next year’s sales is justified?`,
      hints: ['Set next year’s sales at ₹ 100 and go down to the dividend.'],
      working: [
        { title: 'Sales of ₹ 100', text: `Profit ₹ ${margin}, dividend ₹ ${dec((margin * payout) / 100, 2)}` },
        { title: 'Value', text: `₹ ${dec((margin * payout) / 100, 2)} ÷ ${dec((k - g) / 100, 2)} = ₹ ${dec(answer * 100, 2)}` },
        { title: 'Ratio', text: `${dec(answer * 100, 2)} ÷ 100 = ${dec(answer, 2)}` },
      ],
      explanation: 'The ratio can be worked out even for a firm that makes a loss this year. But two firms with the same sales can have very different margins, so it should be compared only between firms with like margins.',
      answer,
      errors: keyed(rng, [
        err(payout / (k - g), 'Gave the price-earnings ratio.', 'Sales are much larger than earnings. The margin has to come in.'),
        err(margin / (k - g), 'Left out the payout.', 'Holders receive a part of the profit only.'),
        err(((margin / 100) * payout) / k, 'Left out the growth.', 'Growth comes off the required return.'),
        err(((margin / 100) * (100 - payout)) / (k - g), 'Used the part of the profit that is kept.', 'The value rests on the dividend.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.04), 3),
    };
  },
  check(q) {
    const [m = NaN, p = NaN, g = NaN, k = NaN] = percents(q);
    return (m * p) / 100 / (k - g);
  },
});

// ---------------------------------------------------------------- c6

const ofFirm = figureTemplate({
  id: 'V20.firm-value-to-its-profit',
  conceptId: 'c6',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const c = pickListed(rng);
    const n = rng.pick([4, 5, 8, 10, 12, 15, 20]);
    const p = rng.step(80, 600, 10);
    const debt = rng.step(200, 1200, 20);
    const cash = rng.step(40, 300, 10);
    const ebit = rng.step(150, 700, 10);
    const dep = rng.step(30, 180, 10);
    const cap = n * p;
    const firm = firmFromEquity(cap, { debt, cash });
    const answer = firm / (ebit + dep);
    if (answer < 4 || answer > 16 || Math.abs(debt - cash) < 60) return null;
    return {
      text: `${c.firm} has ${n} crore shares, which trade at ${rupees(p)}. It has loans of ${crore(debt)} and cash of ${crore(cash)}. Its profit before interest and tax is ${crore(ebit)}, after depreciation of ${crore(dep)}. At which multiple of EBITDA does the whole firm trade?`,
      conventions: ['EBITDA is the profit before interest, tax, depreciation and amortisation.'],
      hints: ['What would a buyer of the whole firm pay, with its loans and its cash?'],
      working: [
        { title: 'Value of the firm', text: `${n} × ${p} + ${debt} − ${cash} = ${crore(firm)}` },
        { title: 'EBITDA', text: `${ebit} + ${dep} = ${crore(ebit + dep)}` },
        { title: 'Multiple', text: `${firm.toLocaleString('en-IN')} ÷ ${(ebit + dep).toLocaleString('en-IN')} = ${dec(answer, 2)}` },
      ],
      explanation: 'EBITDA is earned for lenders and shareholders together, so the value above it has to be that of both. This makes firms with much and with little debt comparable.',
      answer,
      errors: keyed(rng, [
        err(cap / (ebit + dep), 'Used the market value of the shares alone.', 'Lenders have a claim on EBITDA too.'),
        err(firm / ebit, 'Did not add back the depreciation.', 'EBITDA is the profit before depreciation.'),
        err((cap + debt + cash) / (ebit + dep), 'Added the cash.', 'A buyer gets the cash, so it lowers the price of the business.'),
        err((cap - debt + cash) / (ebit + dep), 'Took off the loans and added the cash.', 'This is the way from the firm to the equity. Here the way is the other one.'),
        err(firm / Math.max(ebit - dep, 60), 'Took off the depreciation once more.', 'It has to be added back.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 0.1), 4),
    };
  },
  check(q) {
    const [debt = NaN, cash = NaN, ebit = NaN, dep = NaN] = crores(q);
    return (grab(q, /has (\d+) crore shares/) * grab(q, /trade at ₹ (\d+)/) + debt - cash) / (ebit + dep);
  },
});

const fromPeers = figureTemplate({
  id: 'V20.share-value-from-a-firm-multiple',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const m = rng.pick([6, 7, 7.5, 8, 9, 10, 11]);
    const ebitda = rng.step(160, 800, 20);
    const debt = rng.step(200, 1500, 20);
    const cash = rng.step(40, 300, 10);
    const n = rng.pick([4, 5, 8, 10, 12, 16, 20]);
    const answer = equityFromFirm(m * ebitda, { debt, cash }) / n;
    if (answer < 50 || answer > 900 || debt - cash < 60) return null;
    return {
      text: `Firms like ${c.firm} trade at ${m} times their EBITDA, measured by the value of the whole firm. ${c.firm} earns an EBITDA of ${crore(ebitda)}. It has loans of ${crore(debt)}, cash of ${crore(cash)} and ${n} crore shares. Which value of a share follows?`,
      conventions: ['EBITDA is the profit before interest, tax, depreciation and amortisation.'],
      hints: ['The multiple gives the value of the whole firm. How do you get from there to the shareholders?'],
      working: [
        { title: 'Value of the firm', text: `${m} × ${ebitda} = ${crore(m * ebitda)}` },
        { title: 'Value of the equity', text: `${(m * ebitda).toLocaleString('en-IN')} − ${debt.toLocaleString('en-IN')} + ${cash} = ${crore(m * ebitda - debt + cash)}` },
        { title: 'For each share', text: `${crore(m * ebitda - debt + cash)} ÷ ${n} crore = ${paise(answer)}` },
      ],
      explanation: `One point more on the multiple would change the value of a share by ${paise(ebitda / n)}, or ${dec((ebitda / n / answer) * 100, 0)}%. The loans stay the same, so the shareholders feel the whole change.`,
      answer,
      errors: keyed(rng, [
        err((m * ebitda) / n, 'Took the value of the firm for that of the shares.', 'The loans have to come off, and the cash is added.'),
        err((m * ebitda - debt) / n, 'Left out the cash.', 'It belongs to the shareholders as well.'),
        err((m * ebitda - debt - cash) / n, 'Took off the cash.', 'It adds to what shareholders own.'),
        err((m * ebitda + debt - cash) / n, 'Added the loans.', 'Lenders are served before the shareholders.'),
        err((m * ebitda + cash) / n, 'Left out the loans.', 'Lenders are served before the shareholders.'),
      ].filter((e) => e.value > 0), 5),
    };
  },
  check(q) {
    const [ebitda = NaN, debt = NaN, cash = NaN] = crores(q);
    return (grab(q, /trade at ([\d.]+) times/) * ebitda - debt + cash) / grab(q, /and (\d+) crore shares/);
  },
});

// ---------------------------------------------------------------- c7

const weighted = figureTemplate({
  id: 'V20.weighted-value-from-three-multiples',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const [e, b, s] = [rng.int(12, 40), rng.step(80, 300, 10), rng.step(200, 900, 20)];
    const m = [rng.int(10, 24), rng.pick([1.5, 1.6, 2, 2.4, 2.5, 3]), rng.pick([0.4, 0.5, 0.6, 0.8, 0.9, 1.2])];
    const values = [e, b, s].map((x, i) => tidy(x * at(m, i)));
    const w = rng.pick([[50, 30, 20], [60, 25, 15], [50, 35, 15], [60, 30, 10], [40, 40, 20], [20, 50, 30], [30, 60, 10]]);
    const answer = weightedMean(values, w);
    const spread = Math.max(...values) / Math.min(...values);
    if (!whole(...values) || spread > 2 || spread < 1.15) return null;
    const plain = sum(values) / 3;
    const swapped = weightedMean(values, [at(w, 1), at(w, 0), at(w, 2)]);
    if (Math.abs(plain - answer) < 3) return null;
    return {
      text: `An analyst values a share of ${c.firm} by the average multiples of like firms and weighs the three results. The table shows the figures. What is the value of a share?`,
      tables: [{ head: ['Multiple', 'Like firms', `Figure of the company for each share`, 'Weight'], rows: [['Price ÷ earnings', String(m[0]), rupees(e), `${w[0]}%`], ['Price ÷ book value', String(m[1]), rupees(b), `${w[1]}%`], ['Price ÷ sales', String(m[2]), rupees(s), `${w[2]}%`]] }],
      hints: ['First the three values, then the weights.'],
      working: [
        ...['By earnings', 'By book value', 'By sales'].map((title, i) => ({ title, text: `${at(m, i)} × ${rupees(at([e, b, s], i))} = ${rupees(at(values, i))}` })),
        { title: 'Weighted', text: `${values.map((v, i) => `${v} × ${dec(at(w, i) / 100, 2)}`).join(' + ')} = ${paise(answer)}` },
      ],
      explanation: `The three values run from ${rupees(Math.min(...values))} to ${rupees(Math.max(...values))}. The weights show how far the analyst trusts each multiple for this trade. They are a judgement, and should be explained.`,
      answer,
      errors: keyed(rng, [
        err(plain, 'Gave all three values the same weight.', 'The table shows different weights.'),
        err(at(values, 0), 'Used the earnings alone.', 'The other two values count as well.'),
        err(swapped, 'Exchanged the first two weights.', 'Each weight belongs to the value in its own row.'),
        err(Math.max(...values), 'Took the highest of the three values.', 'Each value counts with its weight.'),
        err(Math.min(...values), 'Took the lowest of the three values.', 'Each value counts with its weight.'),
        err(weightedMean(values, [at(w, 2), at(w, 1), at(w, 0)]), 'Exchanged the first and the last weight.', 'Each weight belongs to the value in its own row.'),
      ].filter((x) => Math.abs(x.value - answer) > 1), 3),
    };
  },
  check(q) {
    const [m, x, w] = [1, 2, 3].map((i) => column(q, i)) as [number[], number[], number[]];
    return sum(m.map((v, i) => v * at(x, i) * at(w, i))) / 100;
  },
});

const oddOneOut = figureTemplate({
  id: 'V20.average-multiple-without-the-odd-firm',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const good = [rng.int(12, 24), rng.int(12, 24), rng.int(12, 24)];
    const eps = [rng.int(8, 50), rng.int(8, 50), rng.int(8, 50)];
    const reason = rng.pick([
      { note: 'Its profit fell by nine tenths this year after a fire in its plant', wrong: 'The profit of this one year says nothing about its value.', hi: [70, 120] },
      { note: 'A buyer has offered a high price for all its shares, so the price has jumped', wrong: 'Its price contains the offer and not only the prospects of the trade.', hi: [38, 60] },
      { note: 'Three quarters of its profit came from the sale of an old plant', wrong: 'This profit will not come again, so the ratio is far too low.', hi: [3, 5] },
      { note: 'It pays no tax for some years and has just sold land at a gain', wrong: 'Its profit is swollen by things that will not last.', hi: [4, 7] },
    ]);
    const odd = rng.int(at(reason.hi, 0), at(reason.hi, 1));
    const oddEps = odd > 60 ? rng.int(1, 4) : rng.int(6, 60);
    const own = rng.int(10, 45);
    const m = sum(good) / 3;
    if (new Set(good).size < 3 || !whole(m * 2) || Math.max(...good) - Math.min(...good) > 7) return null;
    const rows = rng.shuffle([
      ...good.map((g, i) => ({ g, e: at(eps, i), note: rng.pick(['Same trade, like growth and debt', 'Same trade, about the same size', 'Same customers, like margins']) })),
      { g: odd, e: oddEps, note: reason.note },
    ]);
    const answer = own * m;
    const all = sum(rows.map((r) => r.g)) / 4;
    const sorted = [...good].sort((x, y) => x - y);
    return {
      text: `A share of ${c.firm} earns ${rupees(own)}. An analyst has collected four companies of the same trade. Use the plain average price-earnings ratio of those that are fit for a comparison. What is the value of a share of ${c.firm}?`,
      tables: [{ head: ['Company', 'Price (₹)', 'Earnings per share (₹)', 'Remark'], rows: rows.map((r, i) => ['PQRS'.charAt(i), cell(r.g * r.e), String(r.e), r.note]) }],
      hints: ['Which company would distort the average, and why?'],
      working: [
        { title: 'Ratios', text: rows.map((r, i) => `${'PQRS'.charAt(i)}: ${r.g}`).join(', ') },
        { title: 'Left out', text: `Company ${'PQRS'.charAt(rows.findIndex((r) => r.note === reason.note))}. ${reason.wrong}` },
        { title: 'Average of the other three', text: `(${good.join(' + ')}) ÷ 3 = ${dec(m, whole(m) ? 0 : 1)}` },
        { title: 'Value', text: `${rupees(own)} × ${dec(m, whole(m) ? 0 : 1)} = ${paise(answer)}` },
      ],
      explanation: `With all four, the average would be ${dec(all, 2)}, and the value ${paise(own * all)}. One odd firm can spoil an average. The middle value of a list is less open to this.`,
      answer,
      errors: keyed(rng, [
        err(own * all, 'Averaged all four companies.', `One of them is no fair yardstick. ${reason.wrong}`),
        err(own * odd, 'Used the odd company.', reason.wrong),
        err(own * at(sorted, 2), 'Used the highest of the fit ratios.', 'The question asks for the average of the three.'),
        err(own * at(sorted, 0), 'Used the lowest of the fit ratios.', 'The question asks for the average of the three.'),
      ].filter((x) => Math.abs(x.value - answer) > 1), 3),
    };
  },
  check(q) {
    const [p, e] = [column(q, 1), column(q, 2)];
    const fit = (q.prompt.tables?.[0]?.rows ?? []).map((r, i) => ({ m: at(p, i) / at(e, i), ok: /^Same/.test(r[3] ?? '') })).filter((x) => x.ok);
    return (at(amounts(q), 0) * sum(fit.map((x) => x.m))) / fit.length;
  },
});

// ---------------------------------------------------------------- c8

const TERMS: readonly [number, number][] = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [5, 2]];
const words = ['', 'one', 'two', 'three', 'four', 'five'];
const rights = (held: number, fresh: number): string => `${words[fresh]} new ${fresh === 1 ? 'share' : 'shares'} for every ${held === 1 ? 'share' : `${words[held]} shares`} held`;

const afterRights = figureTemplate({
  id: 'V20.price-after-a-rights-issue',
  conceptId: 'c8',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const [held, fresh] = rng.pick(TERMS);
    const p = rng.step(120, 600, 5);
    const issue = Math.round((p * rng.pick([0.6, 0.65, 0.7, 0.75, 0.8])) / 5) * 5;
    const answer = priceAfterRights(p, held, fresh, issue);
    return {
      text: `${c.firm} offers its holders ${rights(held, fresh)}, at ${rupees(issue)} each. The share trades at ${rupees(p)} just before. What should the price be after the issue, if nothing else changes?`,
      conventions: ['All holders take up their new shares.'],
      hints: ['Look at one holder with just enough shares for the offer. What does the holder own before and after?'],
      working: [
        { title: 'Before', text: `${held} × ${rupees(p)} = ${rupees(held * p)}` },
        { title: 'With the new shares', text: `${rupees(held * p)} + ${fresh} × ${rupees(issue)} = ${rupees(held * p + fresh * issue)}` },
        { title: 'For each share', text: `${rupees(held * p + fresh * issue)} ÷ ${held + fresh} = ${paise(answer)}` },
      ],
      explanation: `The price falls by ${paise(p - answer)}, and holders lose nothing: their new shares cost ${rupees(issue)} and are worth ${paise(answer)}.`,
      answer,
      errors: keyed(rng, [
        err((p + issue) / 2 === answer ? priceAfterRights(p, fresh + 1, held, issue) : (p + issue) / 2, (p + issue) / 2 === answer ? 'Exchanged old and new shares.' : 'Took the plain average of the two prices.', 'Old and new shares count with their numbers.'),
        err((p * held) / (held + fresh), 'Forgot the money that comes in.', 'That would be a bonus issue. Here the holders pay for the new shares.'),
        err(issue, 'Took the issue price.', 'The old shares keep a part of their higher value.'),
        err(p - (p - issue) / held, 'Took the whole gain on a new share off the old ones.', 'The gain is spread over old and new shares.'),
        err(p + issue / held, 'Added the money that comes in to the price.', 'There are more shares after the issue.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 0.5), 4),
    };
  },
  check(q) {
    const [issue = NaN, p = NaN] = amounts(q);
    const [f, h] = [/holders (\w+) new/, /every (\w+) shares/].map((re) => Math.max(1, words.indexOf(re.exec(q.prompt.text)?.[1] ?? 'one'))) as [number, number];
    return (h * p + f * issue) / (h + f);
  },
});

const rightValue = figureTemplate({
  id: 'V20.value-of-a-right',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const held = rng.pick([2, 3, 4, 5]);
    const p = rng.step(150, 700, 10);
    const issue = Math.round((p * rng.pick([0.5, 0.6, 0.65, 0.7, 0.75])) / 5) * 5;
    const after = priceAfterRights(p, held, 1, issue);
    const answer = p - after;
    return {
      text: `${c.firm} offers its holders ${rights(held, 1)}, at ${rupees(issue)}. The share trades at ${rupees(p)} with this right. Each old share carries one right, and rights can be sold. What is one right worth?`,
      hints: ['How far does the price of an old share fall when it no longer carries the right?'],
      working: [
        { title: 'Price without the right', text: `(${held} × ${p} + ${issue}) ÷ ${held + 1} = ${paise(after)}` },
        { title: 'One right', text: `${paise(p)} − ${paise(after)} = ${paise(answer)}` },
        { title: 'Check', text: `A buyer needs ${words[held]} rights: ${held} × ${paise(answer)} + ${paise(issue)} = ${paise(held * answer + issue)}, the price of a share` },
      ],
      explanation: `A holder who does not want to pay should sell the rights. If they just lapse, ${paise(answer)} for each old share is lost to others.`,
      answer,
      errors: keyed(rng, [
        err(p - issue, 'Took the gap between price and issue price.', `It takes ${words[held]} rights to buy one share, and the price falls after the issue.`),
        err((p - issue) / held, 'Shared the gap among the old shares only.', 'The new share takes its part as well.'),
        err(after - issue, 'Gave the gain on one new share.', `It belongs to ${words[held]} rights together.`),
        err(issue / (held + 1), 'Divided the issue price.', 'The right is worth what it saves, and not what it costs.'),
        err((p - issue) / (held + 2), 'Counted one share too many.', `After the issue, there are ${held + 1} shares for every ${words[held]} of today.`),
        err(answer / held, 'Divided by the old shares once more.', 'The fall of the price is the value of one right already.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.4), 3),
    };
  },
  check(q) {
    const [issue = NaN, p = NaN] = amounts(q);
    return (p - issue) / (words.indexOf(/every (\w+) shares/.exec(q.prompt.text)?.[1] ?? '') + 1);
  },
});

const lapse = figureTemplate({
  id: 'V20.loss-if-the-rights-lapse',
  conceptId: 'c8',
  difficulty: 'complex',
  format: { dp: 0, text: (n) => rupees(n), roundingNote: 'Amounts in the options are rounded to whole rupees.' },
  build(rng) {
    const c = pickListed(rng);
    const held = rng.pick([2, 3, 4, 5]);
    const p = rng.step(150, 700, 10);
    const issue = Math.round((p * rng.pick([0.55, 0.6, 0.7, 0.75])) / 5) * 5;
    const lot = held * rng.step(60, 240, 20);
    const parts = rng.pick([2, 4]);
    const after = priceAfterRights(p, held, 1, issue);
    const right = p - after;
    const taken = lot / parts;
    const answer = (lot - taken) * right;
    if (!whole(taken / held, answer * 100)) return null;
    return {
      text: `${c.firm} offers its holders ${rights(held, 1)}, at ${rupees(issue)}. The share trades at ${rupees(p)} with the right. A holder owns ${lot} shares, uses the rights of ${parts === 2 ? 'half' : 'a quarter'} of them and lets the other rights lapse. How much poorer is this holder than one who acts in the best way?`,
      conventions: ['The shares that this holder does not take are given to others at the issue price, so the price moves to its theoretical value.'],
      hints: ['Rights that are used cost nothing. What was each lapsed right worth?'],
      working: [
        { title: 'Price without the right', text: `(${held} × ${p} + ${issue}) ÷ ${held + 1} = ${paise(after)}` },
        { title: 'One right', text: `${paise(p)} − ${paise(after)} = ${paise(right)}` },
        { title: 'Lapsed rights', text: `${lot} − ${taken} = ${lot - taken}` },
        { title: 'Loss', text: `${lot - taken} × ${paise(right)} = ${rupees(Math.round(answer))}` },
      ],
      explanation: 'Whoever takes up all the shares, or sells all the rights, is as rich as before. Only a right that lapses is lost.',
      answer,
      errors: keyed(rng, [
        err(lot * right, 'Counted all rights as lost.', 'A part of them was used, and this brings their full value.'),
        err(taken * right === answer ? (lot * right) / held : taken * right, taken * right === answer ? 'Counted one right for each new share only.' : 'Counted the rights that were used.', 'The loss lies in the rights that lapsed, one for each old share.'),
        err((lot - taken) * (p - issue), 'Took the gap between price and issue price for the value of a right.', `It takes ${words[held]} rights to buy one share, and the price falls after the issue.`),
        err(((lot - taken) / held) * right, 'Counted the shares not bought in place of the rights.', `Each of them stands for ${words[held]} rights.`),
        err(((lot - taken) / held) * (p - issue), 'Set the shares not bought against the old price.', 'After the issue, a share is worth less than before.'),
      ].filter((e) => Math.abs(e.value - answer) > 5), 3),
    };
  },
  check(q) {
    const [issue = NaN, p = NaN] = amounts(q);
    const h = words.indexOf(/every (\w+) shares/.exec(q.prompt.text)?.[1] ?? '');
    const left = q.prompt.text.includes('rights of half') ? 0.5 : 0.75;
    return (grab(q, /owns ([\d,]+) shares/) * left * (p - issue)) / (h + 1);
  },
});

const wanted = figureTemplate({
  id: 'V20.issue-price-for-a-wanted-price',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const [held, fresh] = rng.pick(TERMS.filter(([h]) => h > 1));
    const p = rng.step(200, 700, 10);
    const drop = rng.pick([5, 6, 8, 10]);
    const after = tidy(p * (1 - drop / 100));
    const answer = issuePriceFor(p, held, fresh, after);
    if (answer < 0.45 * p || answer > 0.9 * p) return null;
    return {
      text: `${c.firm} plans to offer ${rights(held, fresh)}. The share trades at ${rupees(p)}. The board wants the price to fall by only ${drop}% when the shares trade without the right. Which issue price does this need?`,
      hints: ['Find the price after the issue first, then work backwards.'],
      working: [
        { title: 'Price after the issue', text: `${rupees(p)} × ${dec(1 - drop / 100, 2)} = ${paise(after)}` },
        { title: 'Value of all shares then', text: `${held + fresh} × ${paise(after)} = ${paise((held + fresh) * after)}` },
        { title: 'Of this, from the old shares', text: `${held} × ${rupees(p)} = ${rupees(held * p)}` },
        { title: 'Issue price', text: `(${paise((held + fresh) * after)} − ${rupees(held * p)}) ÷ ${fresh} = ${paise(answer)}` },
      ],
      explanation: `The issue price lies ${dec((1 - answer / p) * 100, 0)}% below the market price. A deeper cut would let the price fall more, but it would cost holders nothing, as long as they use or sell their rights.`,
      answer,
      errors: keyed(rng, [
        err(after, 'Took the wanted price for the issue price.', 'The issue price has to lie lower, as old shares count too.'),
        err(p * (1 - (drop * held) / 100 / fresh), 'Spread the fall over the old shares only.', 'Old and new shares are spread together.'),
        err(answer - (p * drop) / 100, 'Took the gap off the wanted price.', 'It has to come off the price of today.'),
        err(p * (1 - (drop * (held + fresh + 1)) / 100 / fresh), 'Counted one share too many.', `After the issue, there are ${held + fresh} shares for every ${words[held]} of today.`),
        err(p * (1 - (2 * drop) / 100), 'Doubled the fall.', 'The numbers of old and new shares decide.'),
        err(p * (1 - (drop * (held + fresh)) / 100 / held), 'Exchanged old and new shares.', 'The new shares have to bear the whole gap.'),
        err(p - (p * drop) / 100 / (held + fresh), 'Divided the fall among all shares.', 'It has to be multiplied by all shares, and carried by the new ones.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 1), 3),
    };
  },
  check(q) {
    const [f, h] = [/offer (\w+) new/, /every (\w+) shares/].map((re) => words.indexOf(re.exec(q.prompt.text)?.[1] ?? '')) as [number, number];
    const p = at(amounts(q), 0);
    return p - ((h + f) * p * at(percents(q), 0)) / 100 / f;
  },
});

export const multipleTemplates: Template[] = [earnings, returnInside, forGrowth, book, sales, ofFirm, fromPeers, weighted, oddOneOut, afterRights, rightValue, lapse, wanted].map((t) => twoMarks(t as Template));
