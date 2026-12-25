/** V20 templates on cash flow: to the firm and to equity (c1), value of flows with a terminal value (c2), and from the firm to one share (c3). */
import { equityFromFirm, flowToEquity, flowToFirm, lastingValue, presentWorth, valueByDrivers } from '@/engine/investment/firmValue';
import type { Template } from '../api';
import { CRORE, PAISE, at, cell, column, crore, crores, dec, err, factorLine, factorText, factorsOf, figureTemplate, grab, keyed, onEdge, paise, percents, pickListed, sum, tidy, twoMarks, val, whole } from './V20.shared';

// ---------------------------------------------------------------- c1

const toFirm = figureTemplate({
  id: 'V20.free-cash-flow-to-the-firm',
  conceptId: 'c1',
  difficulty: 'easy',
  format: CRORE,
  build(rng) {
    const c = pickListed(rng);
    const ebit = rng.step(120, 600, 20);
    const x = { ebit, tax: 25, depreciation: rng.step(30, 120, 5), capex: rng.step(60, 200, 5), workingCapital: rng.step(8, 40, 2) };
    const interest = rng.step(12, 60, 4);
    const answer = flowToFirm(x);
    if (answer < 40 || x.capex <= x.depreciation) return null;
    return {
      text: `The table shows figures of ${c.firm} for next year. What is the free cash flow to the firm?`,
      tables: [{ head: ['Item', '₹ crore'], rows: [['Profit before interest and tax', cell(ebit)], ['Interest', cell(interest)], ['Tax rate', '25%'], ['Depreciation', cell(x.depreciation)], ['New fixed assets', cell(x.capex)], ['Rise in working capital', cell(x.workingCapital)]] }],
      hints: ['This cash belongs to lenders and shareholders together. Does interest come off?'],
      working: [
        { title: 'Profit after tax, before interest', text: `${cell(ebit)} × 75% = ${cell(ebit * 0.75)}` },
        { title: 'Free cash flow to the firm', text: `${cell(ebit * 0.75)} + ${cell(x.depreciation)} − ${cell(x.capex)} − ${cell(x.workingCapital)} = ${crore(answer)}` },
      ],
      explanation: 'Interest is not taken off, as it is a payment to those who finance the firm. The tax saved on it is counted in the cost of capital, and not here.',
      answer,
      errors: keyed(rng, [
        err(answer - interest * 0.75, 'Took off the interest as well.', 'This cash is there for lenders too.'),
        err(answer - 2 * x.depreciation, 'Took off the depreciation.', 'It lowered the profit, but no cash went out.'),
        err(answer - ebit * 0.75 + ebit, 'Left out the tax.', 'Tax has to be paid in cash.'),
        err(answer + 2 * x.workingCapital, 'Added the rise in working capital.', 'More stock and debtors tie up cash.'),
        err(ebit * 0.75, 'Stopped at the profit after tax.', 'Depreciation and investment are still missing.'),
      ].filter((e) => e.value > 0), 4),
    };
  },
  check: (q) => val(q, 'Profit before interest and tax') * (1 - val(q, 'Tax rate') / 100) + val(q, 'Depreciation') - val(q, 'New fixed assets') - val(q, 'Rise in working capital'),
});

const toEquity = figureTemplate({
  id: 'V20.free-cash-flow-to-equity',
  conceptId: 'c1',
  difficulty: 'medium',
  format: CRORE,
  build(rng) {
    const c = pickListed(rng);
    const ebit = rng.step(160, 640, 20);
    const interest = rng.step(20, 80, 4);
    const profit = (ebit - interest) * 0.75;
    const x = { profit, depreciation: rng.step(30, 120, 5), capex: rng.step(80, 260, 5), workingCapital: rng.step(8, 40, 2), borrowed: rng.step(40, 120, 5), repaid: rng.step(10, 60, 5) };
    const answer = flowToEquity(x);
    if (answer < 40 || x.capex <= x.depreciation || x.borrowed - x.repaid < 10) return null;
    const net = x.borrowed - x.repaid;
    return {
      text: `The table shows figures of ${c.firm} for next year. Tax is 25% of profit. What is the free cash flow to equity?`,
      tables: [{ head: ['Item', '₹ crore'], rows: [['Profit before interest and tax', cell(ebit)], ['Interest', cell(interest)], ['Depreciation', cell(x.depreciation)], ['New fixed assets', cell(x.capex)], ['Rise in working capital', cell(x.workingCapital)], ['New loans taken', cell(x.borrowed)], ['Old loans repaid', cell(x.repaid)]] }],
      hints: ['What is left for shareholders after lenders have had their share, and have brought new money?'],
      working: [
        { title: 'Profit after tax', text: `(${cell(ebit)} − ${cell(interest)}) × 75% = ${cell(profit)}` },
        { title: 'After investment', text: `${cell(profit)} + ${cell(x.depreciation)} − ${cell(x.capex)} − ${cell(x.workingCapital)} = ${cell(answer - net)}` },
        { title: 'With loans', text: `${cell(answer - net)} + ${cell(x.borrowed)} − ${cell(x.repaid)} = ${crore(answer)}` },
      ],
      explanation: `This is what the company could pay to its shareholders. It is discounted at the cost of equity. The flow to the firm is ${crore(answer - net + interest * 0.75)}, before interest and loans, and goes with the average cost of capital.`,
      answer,
      errors: keyed(rng, [
        err(answer - net, 'Left out the loans.', 'New loans bring cash that shareholders need not provide.'),
        err(answer - net + interest * 0.75, 'Gave the flow to the firm.', 'Lenders have a claim on a part of it.'),
        err(answer - 2 * net, 'Took the new loans off and added those repaid.', 'New loans bring cash, and repayment takes it.'),
        err(answer + interest * 0.75, 'Did not take off the interest.', 'It is paid before shareholders get anything.'),
        err(answer - interest * 0.25, 'Forgot that interest saves tax.', 'Tax is worked out on the profit after interest.'),
      ].filter((e) => e.value > 0), 4),
    };
  },
  check: (q) => (val(q, 'Profit before interest and tax') - val(q, 'Interest')) * 0.75 + val(q, 'Depreciation') - val(q, 'New fixed assets') - val(q, 'Rise in working capital') + val(q, 'New loans taken') - val(q, 'Old loans repaid'),
});

const drivers = figureTemplate({
  id: 'V20.value-when-growth-costs-capital',
  conceptId: 'c1',
  difficulty: 'complex',
  format: CRORE,
  build(rng) {
    const c = pickListed(rng);
    const profit = rng.step(60, 480, 12);
    const g = rng.pick([4, 5, 6, 8]);
    const back = rng.pick([10, 12, 15, 16, 20, 24]);
    const k = rng.pick([10, 11, 12, 13, 14]);
    const need = tidy((profit * g) / back);
    if (k - g < 4 || back === k || !whole(need) || back <= g) return null;
    const answer = valueByDrivers(profit, g, back, k);
    if (onEdge(answer)) return null;
    return {
      text: `${c.firm} expects a profit after tax, before interest, of ${crore(profit)} next year. From then on, it will grow by ${g}% a year for ever. All growth needs new capital, and each new rupee earns ${back}% after tax. The average cost of capital is ${k}%. What is the firm worth today?`,
      conventions: ['The new capital for next year’s growth is spent at the end of next year, out of the profit of that year.', 'Round the result to the nearest whole crore.'],
      hints: ['How much of next year’s profit has to be put back so that profit can grow?'],
      working: [
        { title: 'Growth in rupees', text: `${crore(profit)} × ${g}% = ${crore((profit * g) / 100)}` },
        { title: 'Capital needed for it', text: `${crore((profit * g) / 100)} ÷ ${back}% = ${crore(need)}` },
        { title: 'Free cash flow', text: `${crore(profit)} − ${crore(need)} = ${crore(profit - need)}` },
        { title: 'Value', text: `${crore(profit - need)} ÷ ${dec((k - g) / 100, 2)} = ${crore(Math.round(answer))}` },
      ],
      explanation: `Without growth, the firm would be worth ${crore(profit)} ÷ ${dec(k / 100, 2)} = ${crore(Math.round(profit / (k / 100)))}. ${back > k ? `New capital earns ${back}%, more than its cost of ${k}%, so growth adds value.` : `New capital earns only ${back}%, less than its cost of ${k}%, so growth takes value away.`}`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(lastingValue(profit, k, g), 'Forgot that growth needs capital.', 'A part of the profit has to be put back each year.'),
        err((profit - need) / (k / 100), 'Left out the growth of the cash flow.', `Profit and cash flow grow by ${g}% a year.`),
        err(profit / (k / 100), 'Valued the profit without growth.', 'Growth changes the value, unless new capital earns just its cost.'),
        err(lastingValue(profit * (1 - g / 100), k, g), `Put back ${g}% of the profit.`, `Growth of ${g}% at a return of ${back}% needs ${dec((g / back) * 100, 0)}% of the profit.`),
        err(lastingValue((profit - need) * (1 + g / 100), k, g), 'Let the cash flow grow once more.', 'The profit is that of next year already.'),
      ].filter((e) => Math.abs(e.value - answer) > 2), 3),
    };
  },
  check(q) {
    const [g = NaN, back = NaN, k = NaN] = percents(q);
    return (at(crores(q), 0) * (1 - g / back) * 100) / (k - g);
  },
});

// ---------------------------------------------------------------- c2

const terminal = figureTemplate({
  id: 'V20.terminal-value-of-the-firm',
  conceptId: 'c2',
  difficulty: 'medium',
  format: CRORE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick([10, 11, 12, 13, 14]);
    const ke = k + rng.pick([2, 3, 4]);
    const g = rng.pick([3, 4, 5]);
    const flow = rng.step(60, 500, 10);
    const answer = lastingValue(flow * (1 + g / 100), k, g);
    if (onEdge(answer)) return null;
    return {
      text: `The free cash flow of ${c.firm} to the firm will be ${crore(flow)} in year 5. From then on, it grows by ${g}% a year. The average cost of capital is ${k}%, the cost of equity ${ke}%. What is the terminal value at the end of year 5?`,
      conventions: ['Round the result to the nearest whole crore.'],
      hints: ['Which cost belongs to a flow for lenders and shareholders together? Which year’s flow comes first after year 5?'],
      working: [
        { title: 'Flow of year 6', text: `${flow} × ${dec(1 + g / 100, 2)} = ${crore(flow * (1 + g / 100))}` },
        { title: 'Terminal value', text: `${cell(flow * (1 + g / 100), 2)} ÷ (${dec(k / 100, 2)} − ${dec(g / 100, 2)}) = ${crore(Math.round(answer))}` },
      ],
      explanation: 'This is a value of year 5. It has to be brought back over five years. In most valuations, it makes up more than half of the result, so growth and cost of capital need most care here.',
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(lastingValue(flow, k, g), 'Used the flow of year 5.', 'It has just been received. The first flow after it is that of year 6.'),
        err(lastingValue(flow * (1 + g / 100), ke, g), 'Used the cost of equity.', 'It belongs to the flow to equity. This flow serves lenders as well.'),
        err((flow * (1 + g / 100)) / (k / 100), 'Left out the growth.', 'The flow grows for ever, so growth comes off the rate.'),
        err(lastingValue(flow * (1 + g / 100) ** 2, k, g), 'Used the flow of year 7.', 'This would be a value at the end of year 6.'),
      ], 3),
    };
  },
  check(q) {
    const [g = NaN, k = NaN] = percents(q);
    return (at(crores(q), 0) * (100 + g)) / (k - g);
  },
});

const wholeFirm = figureTemplate({
  id: 'V20.value-of-three-flows-and-the-rest',
  conceptId: 'c2',
  difficulty: 'complex',
  format: CRORE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick([10, 11, 12, 13, 14]);
    const g = rng.pick([3, 4, 5]);
    const f = factorsOf(k, 3);
    const start = rng.step(60, 300, 10);
    const flows = [start, start + rng.step(10, 50, 5), start + rng.step(60, 110, 5)];
    const end = Math.round(lastingValue(at(flows, 2) * (1 + g / 100), k, g));
    const answer = presentWorth(flows, end, f);
    const near3 = sum(flows.map((x, i) => x * at(f, i)));
    if (onEdge(answer, lastingValue(at(flows, 2) * (1 + g / 100), k, g))) return null;
    return {
      text: `The free cash flow of ${c.firm} to the firm is forecast in the table. After year 3, it grows by ${g}% a year for ever. The average cost of capital is ${k}%. What is the firm worth today?`,
      tables: [{ head: ['Year', 'Free cash flow (₹ crore)'], rows: flows.map((x, i) => [String(i + 1), cell(x)]) }],
      conventions: [factorLine(k, 3), 'Round the terminal value and the result to the nearest whole crore.'],
      hints: ['Three flows and one terminal value. Which factor does the terminal value take?'],
      working: [
        { title: 'Three flows', text: `${flows.map((x, i) => `${x} × ${factorText(at(f, i))}`).join(' + ')} = ${crore(near3)}` },
        { title: 'Terminal value, end of year 3', text: `${at(flows, 2)} × ${dec(1 + g / 100, 2)} ÷ ${dec((k - g) / 100, 2)} = ${crore(end)}` },
        { title: 'Brought back', text: `${crore(end)} × ${factorText(at(f, 2))} = ${crore(end * at(f, 2))}` },
        { title: 'Value of the firm', text: crore(Math.round(answer)) },
      ],
      explanation: `${dec(((end * at(f, 2)) / answer) * 100, 0)}% of the value comes from the time after year 3. This is the value of the business as a whole. Debt has to come off, and spare cash has to be added, to find the value of the equity.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(near3 + end * at(factorsOf(k, 4), 3), 'Brought the terminal value back over four years.', 'The formula gives a value at the end of year 3.'),
        err(near3 + Math.round(lastingValue(at(flows, 2), k, g)) * at(f, 2), 'Used the flow of year 3 for the terminal value.', 'The first flow after year 3 is higher by the growth.'),
        err(end * at(f, 2), 'Left out the three flows.', 'They belong to the value as well.'),
        err(near3 + end, 'Forgot to bring the terminal value back.', 'It is a value of year 3.'),
        err(sum(flows) + end * at(f, 2), 'Added the three flows without discounting them.', 'Each has its own factor.'),
      ], 4),
    };
  },
  check(q) {
    const flows = column(q, 1);
    const [g = NaN, k = NaN] = percents(q);
    const f = [...(q.conventions[0] ?? '').matchAll(/0\.\d+/g)].map((m) => Number(m[0]));
    return sum(flows.map((x, i) => x * at(f, i))) + Math.round((at(flows, 2) * (100 + g)) / (k - g)) * at(f, 2);
  },
});

const byMultiple = figureTemplate({
  id: 'V20.terminal-value-by-a-multiple',
  conceptId: 'c2',
  difficulty: 'complex',
  format: CRORE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick([10, 11, 12, 13, 14]);
    const f = factorsOf(k, 3);
    const flows = [rng.step(-60, 20, 10), rng.step(30, 80, 10), rng.step(90, 160, 10)];
    const ebitda = rng.step(150, 400, 10);
    const other = rng.step(30, 90, 10);
    const m = rng.pick([6, 7, 8, 9, 10]);
    const end = ebitda * m;
    const answer = presentWorth(flows, end, f);
    if (flows[0] === 0 || onEdge(answer)) return null;
    return {
      text: `A fund looks at ${c.firm}. The table shows the forecast. The fund wants to sell the whole firm at the end of year 3 for ${m} times the EBITDA of that year. Its cost of capital is ${k}%. What is the firm worth to the fund today?`,
      tables: [{ head: ['₹ crore', 'Year 1', 'Year 2', 'Year 3'], rows: [['EBITDA', cell(ebitda - 2 * other), cell(ebitda - other), cell(ebitda)], ['Free cash flow to the firm', ...flows.map((x) => cell(x))]] }],
      conventions: ['EBITDA is the profit before interest, tax, depreciation and amortisation.', factorLine(k, 3), 'Round the result to the nearest whole crore.'],
      hints: ['A selling price at the end of year 3 joins the flow of that year.'],
      working: [
        { title: 'Selling price', text: `${ebitda} × ${m} = ${crore(end)}` },
        { title: 'Present value of it', text: `${crore(end)} × ${factorText(at(f, 2))} = ${crore(end * at(f, 2))}` },
        { title: 'Present value of the flows', text: `${flows.map((x, i) => `${x < 0 ? `(${cell(x)})` : cell(x)} × ${factorText(at(f, i))}`).join(' + ')} = ${crore(answer - end * at(f, 2))}` },
        { title: 'Value', text: crore(Math.round(answer)) },
      ],
      explanation: `The multiple carries nearly all of the value. It should be checked against the growth that it takes for granted, as buyers in year 3 may pay less than those of today.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(end * at(f, 2), 'Left out the free cash flows.', 'The fund receives or pays them until it sells.'),
        err(answer - end * at(f, 2) + at(flows, 2) * m * at(f, 2), 'Took the multiple of the cash flow.', 'The multiple is one of EBITDA.'),
        err(answer - 2 * at(flows, 0) * at(f, 0), 'Read the first flow with the wrong sign.', 'A flow below nil means that cash has to be put in.'),
        err(answer - end * at(f, 2) + end, 'Forgot to bring the selling price back.', 'It comes in three years.'),
        err(answer - end * at(f, 2) + (sum([ebitda, ebitda - other, ebitda - 2 * other]) / 3) * m * at(f, 2), 'Used the average EBITDA of the three years.', 'The price rests on that of year 3.'),
      ].filter((e) => Math.abs(e.value - answer) > 2), 4),
    };
  },
  check(q) {
    const row = (label: string) => [1, 2, 3].map((i) => Number((q.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[i] ?? '').replace('−', '-').replace(/,/g, '')));
    const f = [...(q.conventions[1] ?? '').matchAll(/0\.\d+/g)].map((m) => Number(m[0]));
    const flows = row('Free cash flow to the firm');
    return sum(flows.map((x, i) => x * at(f, i))) + at(row('EBITDA'), 2) * grab(q, /for (\d+) times/) * at(f, 2);
  },
});

// ---------------------------------------------------------------- c3

const oneShare = figureTemplate({
  id: 'V20.value-of-a-share-from-the-firm',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const debt = rng.step(150, 900, 10);
    const cash = rng.step(40, 260, 10);
    const n = rng.pick([4, 5, 8, 10, 12, 15, 20]);
    const firm = rng.step(1500, 6000, 50);
    const answer = equityFromFirm(firm, { debt, cash }) / n;
    if (answer < 60 || answer > 900 || cash === debt) return null;
    return {
      text: `The business of ${c.firm} is valued at ${crore(firm)} by its free cash flow to the firm. The company has loans of ${crore(debt)}, spare cash of ${crore(cash)} and ${n} crore shares. What is the value of one share?`,
      hints: ['Who has a claim before the shareholders? What do they own beside the business?'],
      working: [
        { title: 'Value of the equity', text: `${firm.toLocaleString('en-IN')} − ${debt} + ${cash} = ${crore(firm - debt + cash)}` },
        { title: 'For each share', text: `${crore(firm - debt + cash)} ÷ ${n} crore = ${paise(answer)}` },
      ],
      explanation: 'Lenders are served first, so their loans come off. Spare cash is not needed in the business, so its value comes on top.',
      answer,
      errors: keyed(rng, [
        err(firm / n, 'Divided the value of the whole business.', 'A part of it belongs to the lenders.'),
        err((firm - debt) / n, 'Left out the spare cash.', 'It belongs to the shareholders as well.'),
        err((firm - debt - cash) / n, 'Took off the cash.', 'Cash adds to what shareholders own.'),
        err((firm + debt - cash) / n, 'Added the loans and took off the cash.', 'This is the way from the equity to the business.'),
        err((firm + cash) / n, 'Left out the loans.', 'Lenders have a claim before the shareholders.'),
      ], 5),
    };
  },
  check(q) {
    const [firm = NaN, debt = NaN, cash = NaN] = crores(q);
    return (firm - debt + cash) / grab(q, /and (\d+) crore shares/);
  },
});

const manyClaims = figureTemplate({
  id: 'V20.share-value-after-all-claims',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const firm = rng.step(2000, 7000, 100);
    const claims = { debt: rng.step(300, 900, 20), preference: rng.step(40, 160, 10), minority: rng.step(30, 150, 10), cash: rng.step(50, 300, 10) };
    const land = rng.step(60, 260, 20);
    const n = rng.pick([5, 8, 10, 12, 16, 20]);
    const fresh = rng.pick([1, 2]);
    const answer = (equityFromFirm(firm, claims) + land) / (n + fresh);
    if (answer < 60 || answer > 900) return null;
    const equity = answer * (n + fresh);
    return {
      text: `The business of ${c.firm} is valued at ${crore(firm)}. Find the value of one share with the facts in the table. The land is not needed for the business, and its value is not in the figure above. All debentures in the table will be exchanged for shares, and they are not a part of the loans.`,
      tables: [{ head: ['Item', 'Amount'], rows: [['Loans', crore(claims.debt)], ['Preference shares', crore(claims.preference)], ['Share of outside owners in a subsidiary', crore(claims.minority)], ['Spare cash', crore(claims.cash)], ['Empty land, at market price', crore(land)], ['Shares today', `${n} crore`], ['New shares for debentures', `${fresh} crore`]] }],
      hints: ['Sort the items: claims of others, assets on top, and the number of shares that will share the rest.'],
      working: [
        { title: 'Claims of others', text: `${claims.debt} + ${claims.preference} + ${claims.minority} = ${crore(claims.debt + claims.preference + claims.minority)}` },
        { title: 'Assets on top', text: `${claims.cash} + ${land} = ${crore(claims.cash + land)}` },
        { title: 'Value of the equity', text: `${firm.toLocaleString('en-IN')} − ${claims.debt + claims.preference + claims.minority} + ${claims.cash + land} = ${crore(equity)}` },
        { title: 'For each share', text: `${crore(equity)} ÷ ${n + fresh} crore = ${paise(answer)}` },
      ],
      explanation: 'The flows of a group contain the whole profit of its subsidiaries, so the part of outside owners comes off. Debentures that turn into shares are not repaid, but more shares divide the value.',
      answer,
      errors: keyed(rng, [
        err(equity / n, 'Divided by the shares of today.', 'The new shares will have the same rights.'),
        err((equity - land) / (n + fresh), 'Left out the land.', 'It can be sold without harm to the business.'),
        err((equity + 2 * claims.minority) / (n + fresh), 'Added the share of outside owners.', 'This part of the subsidiary belongs to others.'),
        err((equity + claims.preference + claims.minority) / (n + fresh), 'Took off the loans alone.', 'Preference holders and outside owners come before the shareholders too.'),
        err((equity - 2 * claims.cash) / (n + fresh), 'Took off the spare cash.', 'It adds to what shareholders own.'),
      ], 4),
    };
  },
  check: (q) => (at(crores(q), 0) - val(q, 'Loans') - val(q, 'Preference shares') - val(q, 'Share of outside owners in a subsidiary') + val(q, 'Spare cash') + val(q, 'Empty land, at market price')) / (val(q, 'Shares today') + val(q, 'New shares for debentures')),
});

export const flowTemplates: Template[] = [toFirm, toEquity, drivers, terminal, wholeFirm, byMultiple, oneShare, manyClaims].map((t) => twoMarks(t as Template));
