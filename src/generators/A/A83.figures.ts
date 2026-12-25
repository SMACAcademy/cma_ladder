/**
 * A83 figure templates: equity as what is left, income from net assets, measurement bases, value in use, capital maintenance, offsetting,
 * and current items under Ind AS 1. Each `check` works from the printed question.
 */
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { nos, pickCompany, pickTwoCompanies, twoMarks, whole } from './A84.shared';
import { profitAbove, toKeep, type Concept } from './A83.shared';

const lakh = 100_000;

// ---------------------------------------------------------------- c3: elements

const E = { machine: 'Machines and buildings', goods: 'Goods in the store', debtors: 'Owed by customers', loan: 'Loan from a bank', creditors: 'Owed to suppliers', advance: 'Advances from customers for goods still to be delivered', plan: 'Machine that the board has decided to buy next year' } as const;
const equity = figureTemplate({
  id: 'A83.equity-is-what-is-left',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [m, g, d] = [lakh * rng.int(20, 70), 50_000 * rng.int(8, 40), 50_000 * rng.int(6, 30)];
    const [l, c, a, p] = [lakh * rng.int(8, 25), 50_000 * rng.int(5, 20), 10_000 * rng.int(10, 60), lakh * rng.int(4, 15)];
    const answer = m + g + d - l - c - a;
    if (answer < 5 * lakh) return null;
    return {
      text: `These are figures of ${pickCompany(rng)} on 31 March 2027. Nothing has been ordered or signed for the machine that the board wants to buy. What is the equity of the company on that day?`,
      tables: [money([[E.machine, m], [E.goods, g], [E.debtors, d], [E.loan, l], [E.creditors, c], [E.advance, a], [E.plan, p]])],
      conventions: ['The definitions of the Conceptual Framework apply.'],
      hints: ['Equity is what is left of the assets after all liabilities.', 'A decision that can still be changed is no duty.'],
      working: [
        { title: 'Assets', text: `${rupees(m)} + ${rupees(g)} + ${rupees(d)} = ${rupees(m + g + d)}` },
        { title: 'Liabilities', text: `${rupees(l)} + ${rupees(c)} + ${rupees(a)} = ${rupees(l + c + a)}` },
        { title: 'Equity', text: rupees(answer) },
      ],
      explanation: 'An advance from a customer is a liability, as the company has to deliver goods or give the money back. A plan of the board creates neither an asset nor a liability.',
      answer,
      errors: [
        err(answer + a, 'Left out the advances from customers.', 'The company still owes the goods for them.', true),
        err(answer - p, 'Took the planned machine for a liability.', 'The company owes nothing until it has bound itself.'),
        err(answer + p, 'Took the planned machine for an asset.', 'The company does not control it.'),
        err(m + g + d, 'Took the assets.', 'Equity is what is left after the liabilities.'),
        err(answer + 2 * a, 'Added the advances from customers to the assets.', 'The money received is in the assets already. The advances are a duty.'),
      ],
    };
  },
  check(q) {
    return [E.machine, E.goods, E.debtors].reduce((s, k) => s + val(q, k), 0) - [E.loan, E.creditors, E.advance].reduce((s, k) => s + val(q, k), 0);
  },
});

const income = figureTemplate({
  id: 'A83.income-from-net-assets',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a0, l0, l1] = [lakh * rng.int(50, 120), lakh * rng.int(15, 40), lakh * rng.int(15, 45)];
    const total = 50_000 * rng.int(8, 40);
    const issue = 50_000 * rng.int(6, 30);
    const dividend = 50_000 * rng.int(2, 12);
    const a1 = a0 - l0 + total + issue - dividend + l1;
    if (issue === dividend) return null;
    return {
      text: `On 1 April 2026 ${pickCompany(rng)} had assets of ${rupees(a0)} and liabilities of ${rupees(l0)}. On 31 March 2027 the assets are ${rupees(a1)} and the liabilities ${rupees(l1)}. In the year the company issued shares for ${rupees(issue)} in cash and paid a dividend of ${rupees(dividend)}. By how much did income exceed expenses in the year, items in other comprehensive income included?`,
      hints: ['How much did equity rise?', 'Which part of the rise came from dealings with the owners?'],
      working: [
        { title: 'Equity at the start', text: `${rupees(a0)} − ${rupees(l0)} = ${rupees(a0 - l0)}` },
        { title: 'Equity at the end', text: `${rupees(a1)} − ${rupees(l1)} = ${rupees(a1 - l1)}` },
        { title: 'Income less expenses', text: `${rupees(a1 - l1)} − ${rupees(a0 - l0)} − ${rupees(issue)} + ${rupees(dividend)} = ${rupees(total)}` },
      ],
      explanation: 'Income and expenses are changes in assets and liabilities that change equity, apart from dealings with the owners. So money from new shares is taken out, and dividends are added back.',
      answer: total,
      errors: [
        err(total + issue - dividend, 'Took the whole rise in equity.', 'A part of it came from the owners.', true),
        err(total - dividend, 'Left out the dividend.', 'It lowered equity without being an expense.'),
        err(total + issue, 'Left out the issue of shares.', 'Money from owners is not income.'),
        err(total + 2 * (issue - dividend), 'Took both dealings with the wrong sign.', 'An issue raises equity, so it is taken out. A dividend is added back.'),
        err(Math.abs(total - 2 * dividend), 'Took off the dividend.', 'It has lowered equity already, so it is added back.'),
      ],
    };
  },
  check(q) {
    const [a0, l0, a1, l1, issue, dividend] = amounts(q) as [number, number, number, number, number, number];
    return a1 - l1 + dividend - (a0 - l0) - issue;
  },
});

// ---------------------------------------------------------------- c4: measurement

const base = figureTemplate({
  id: 'A83.which-measure',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const old = 20_000 * rng.int(15, 45);
    const oldCost = 1000 * rng.int(8, 40);
    const now = old + 10_000 * rng.int(4, 20) * (rng.int(1, 3) === 1 ? -1 : 1);
    const buy = 1000 * rng.int(8, 40);
    const sell = 1000 * rng.int(8, 40);
    const ask = rng.pick(['historical cost', 'fair value', 'current cost'] as const);
    if (new Set([oldCost, buy, sell]).size < 3 || now < 150_000) return null;
    const answer = ask === 'historical cost' ? old + oldCost : ask === 'fair value' ? now : now + buy;
    return {
      text: `In May 2026 ${pickCompany(rng)} bought a plot of land for ${rupees(old)} and paid registration and legal costs of ${rupees(oldCost)}. On 31 March 2027 such a plot changes hands for ${rupees(now)}. A buyer would have to pay costs of ${rupees(buy)} on top, and a seller costs of ${rupees(sell)}. What is the ${ask} of the plot on 31 March 2027?`,
      conventions: ['The terms are those of the Conceptual Framework. The land has not lost value for good.'],
      hints: ['Does this measure look back, or at today?', 'Which costs of the deal belong to it?'],
      working: [{ title: ask === 'historical cost' ? 'Historical cost' : ask === 'fair value' ? 'Fair value' : 'Current cost', text: ask === 'historical cost' ? `${rupees(old)} + ${rupees(oldCost)} = ${rupees(answer)}` : ask === 'fair value' ? `The price in the market today: ${rupees(answer)}` : `${rupees(now)} + ${rupees(buy)} = ${rupees(answer)}` }],
      explanation: 'Historical cost is what was paid, with the costs of the deal. Current cost is what the same asset would cost today, with those costs. Fair value is the price that a sale would bring today, without any costs of buying or selling.',
      answer,
      errors:
        ask === 'historical cost'
          ? [err(old, 'Left out the costs of the deal.', 'Historical cost includes them.', true), err(now, 'Took the price of today.', 'Historical cost looks back to the purchase.'), err(now + buy, 'Took the current cost.', 'This is what the plot would cost today.')]
          : ask === 'fair value'
            ? [err(now - sell, 'Took off the costs of selling.', 'Fair value is the price itself, before such costs.', true), err(now + buy, 'Took the current cost.', 'Fair value is not raised by costs of buying.'), err(old + oldCost, 'Took the historical cost.', 'Fair value uses the prices of today.')]
            : [err(now, 'Left out the costs of buying.', 'Current cost includes them.', true), err(now - sell, 'Took what a sale would bring after costs.', 'Current cost is a price of buying.'), err(old + oldCost, 'Took the historical cost.', 'Current cost uses the prices of today.')],
    };
  },
  check(q) {
    const [old, oldCost, now, buy] = amounts(q) as [number, number, number, number];
    const t = q.prompt.text;
    return t.includes('What is the historical') ? old + oldCost : t.includes('What is the fair') ? now : now + buy;
  },
});

const FACTOR: Record<number, readonly [number, number]> = { 8: [0.9259, 0.8573], 10: [0.9091, 0.8264], 12: [0.8929, 0.7972] };
const inUse = figureTemplate({
  id: 'A83.value-in-use',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 10, 12]);
    const [f1, f2] = FACTOR[rate]!;
    const a = 10_000 * rng.int(20, 60);
    const b = 10_000 * rng.int(15, 60);
    const scrap = 10_000 * rng.int(8, 30);
    const cost = 10_000 * rng.int(1, 4);
    const fair = 10_000 * Math.round(((a + b + scrap) * rng.pick([0.6, 0.7, 0.8])) / 10_000);
    const answer = a * f1 + (b + scrap - cost) * f2;
    if (!whole(answer) || Math.abs(fair - answer) < answer * 0.02) return null;
    return {
      text: `A machine of ${pickCompany(rng)} will bring in net cash of ${rupees(a)} at the end of the first year and ${rupees(b)} at the end of the second. Then it will be sold for ${rupees(scrap)}, and the sale will cost ${rupees(cost)}. The discount rate is ${rate}%. The present value of ₹ 1 is ${f1} for one year and ${f2} for two years. Buyers in the market would pay ${rupees(fair)} for the machine today. What is its value in use?`,
      conventions: ['The term is that of the Conceptual Framework.'],
      hints: ['What will the company itself get out of the machine?', 'The sale at the end belongs to it, after its cost.'],
      working: [
        { title: 'First year', text: `${rupees(a)} × ${f1} = ${rupees(a * f1)}` },
        { title: 'Second year', text: `(${rupees(b)} + ${rupees(scrap)} − ${rupees(cost)}) × ${f2} = ${rupees((b + scrap - cost) * f2)}` },
        { title: 'Value in use', text: rupees(answer) },
      ],
      explanation: 'Value in use is the present value of what the company expects to get from using the asset and from selling it at the end, after the cost of that sale.',
      answer,
      errors: [
        err(a * f1 + b * f2, 'Left out the sale at the end.', 'It brings in money as well.', true),
        err(a + b + scrap - cost, 'Did not discount.', 'Money that comes later is worth less today.'),
        err(a * f1 + (b + scrap) * f2, 'Left out the cost of the sale.', 'It lowers what the company will get.'),
        err(fair, 'Took the price in the market.', 'This is the fair value. Value in use is worked from the plans of the company itself.'),
        err(a * f1 + (b + scrap + cost) * f2, 'Added the cost of the sale.', 'It is money going out.'),
      ],
    };
  },
  check(q) {
    const [a, b, scrap, cost] = amounts(q).filter((x) => x !== 1) as [number, number, number, number];
    const f = [...q.prompt.text.matchAll(/(0\.\d{4}) for/g)].map((m) => Number(m[1]));
    return f[0]! * a + f[1]! * (b + scrap - cost);
  },
});

// ---------------------------------------------------------------- c5: capital maintenance

const ASKS: Record<Concept, string> = {
  money: 'financial capital, measured in rupees as they stand',
  power: 'financial capital, measured in constant purchasing power',
  physical: 'physical capital, taken as the number of units that it can hold',
};
const kept = figureTemplate({
  id: 'A83.profit-after-keeping-capital',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const units = 100 * rng.int(5, 30);
    const price = 50 * rng.int(8, 30);
    const infl = rng.pick([4, 5, 6, 8]);
    const today = price + 10 * rng.int(3, 12);
    const opening = units * price;
    const sales = Math.round((opening * rng.pick([1.3, 1.4, 1.5])) / 1000) * 1000;
    const concept = rng.pick(['money', 'power', 'physical'] as const);
    const keep = (c: Concept) => toKeep(c, opening, infl, units * today);
    const profit = (c: Concept) => profitAbove({ opening, closing: sales }, keep(c));
    const answer = profit(concept);
    const others = (['money', 'power', 'physical'] as const).filter((c) => c !== concept);
    if (!whole(keep('power')) || Math.abs(keep('power') - keep('physical')) < 5000 || profit('physical') < 20_000) return null;
    const why: Record<Concept, string> = {
      money: `Kept the money put in, ${rupees(keep('money'))}.`,
      power: `Kept the purchasing power of the money, ${rupees(keep('power'))}.`,
      physical: `Kept what the same goods cost today, ${rupees(keep('physical'))}.`,
    };
    return {
      text: `${pickCompany(rng)} began on 1 April 2026 with ${rupees(opening)} from its owners and bought ${nos(units)} fans at ${rupees(price)} each. By 31 March 2027 it had sold all of them for ${rupees(sales)} in cash. On that day a fan costs ${rupees(today)} to buy. Prices in general rose by ${infl}% in the year. What is the profit if the company maintains ${ASKS[concept]}?`,
      conventions: ['There were no other costs, no tax and no dealings with the owners in the year.'],
      hints: ['How much does the company need on the last day to be as well off as at the start?', 'Only what is above this sum is profit.'],
      working: [
        { title: 'Capital to be kept', text: concept === 'money' ? rupees(opening) : concept === 'power' ? `${rupees(opening)} + ${infl}% = ${rupees(keep('power'))}` : `${nos(units)} × ${rupees(today)} = ${rupees(keep('physical'))}` },
        { title: 'Profit', text: `${rupees(sales)} − ${rupees(keep(concept))} = ${rupees(answer)}` },
      ],
      explanation: 'Profit is what is left after the capital of the start has been kept. The three measures of capital differ in how they treat rising prices.',
      answer,
      errors: [
        err(profit(others[0]!), why[others[0]!], `The question asks for ${ASKS[concept]}.`, true),
        err(profit(others[1]!), why[others[1]!], `The question asks for ${ASKS[concept]}.`),
        err(sales, 'Took the sales.', 'The capital has to be kept first.'),
        err(keep('physical') - opening, 'Took the rise in the price of the goods.', 'This is the part that physical capital maintenance keeps out of profit.'),
        err((opening * infl) / 100, 'Took the general rise in prices.', 'This is the part that constant purchasing power keeps out of profit.'),
      ],
    };
  },
  check(q) {
    const [opening, , sales, today] = amounts(q) as [number, number, number, number];
    const units = Number(/bought ([\d,]+) fans/.exec(q.prompt.text)![1]!.replace(/,/g, ''));
    const t = q.prompt.text;
    return sales - (t.includes('physical capital') ? units * today : t.includes('constant purchasing') ? opening * (1 + percents(q)[0]! / 100) : opening);
  },
});

const owners = figureTemplate({
  id: 'A83.profit-with-dealings-of-owners',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const opening = 50_000 * rng.int(20, 80);
    const infl = rng.pick([4, 5, 6, 8]);
    const answer = 10_000 * rng.int(20, 80);
    const paidIn = 10_000 * rng.int(10, 60);
    const paidOut = 10_000 * rng.int(5, 30);
    const keep = toKeep('power', opening, infl, 0);
    const closing = keep + answer + paidIn - paidOut;
    const p = (c: { paidIn?: number; paidOut?: number }, k: number) => profitAbove({ opening, closing, ...c }, k);
    if (paidIn === paidOut || !whole(keep)) return null;
    return {
      text: `The net assets of ${pickCompany(rng)} were ${rupees(opening)} on 1 April 2026 and ${rupees(closing)} on 31 March 2027. On the last day of the year the owners had paid in ${rupees(paidIn)} for new shares, and the company had paid them a dividend of ${rupees(paidOut)}. Prices in general rose by ${infl}% in the year. What is the profit if financial capital is maintained in units of constant purchasing power?`,
      conventions: ['The closing net assets take the new shares and the dividend into account. Leave out tax.'],
      hints: ['First take the dealings with the owners out of the closing net assets.', 'Then compare with the opening capital at the prices of the last day.'],
      working: [
        { title: 'Closing net assets without dealings with owners', text: `${rupees(closing)} − ${rupees(paidIn)} + ${rupees(paidOut)} = ${rupees(closing - paidIn + paidOut)}` },
        { title: 'Capital to be kept', text: `${rupees(opening)} + ${infl}% = ${rupees(keep)}` },
        { title: 'Profit', text: rupees(answer) },
      ],
      explanation: 'What owners pay in is no profit, and what they take out is no loss. The part of the rise that only makes up for general inflation is a capital maintenance adjustment within equity.',
      answer,
      errors: [
        err(p({ paidIn, paidOut }, opening), 'Left out inflation.', 'Constant purchasing power asks for more rupees on the last day.', true),
        err(p({ paidIn }, keep), 'Left out the dividend.', 'It is a use of profit and is added back.'),
        err(p({ paidOut }, keep), 'Left out the new shares.', 'Money from owners is not profit.'),
        err(p({ paidIn: paidOut, paidOut: paidIn }, keep), 'Took both dealings with the wrong sign.', 'New shares are taken out, and the dividend is added back.'),
        err(p({ paidIn: paidIn + paidOut }, keep), 'Took off the dividend.', 'The closing net assets are lower by it already.'),
      ],
    };
  },
  check(q) {
    const [a, b, up, down] = amounts(q) as [number, number, number, number];
    return b - up + down - a - (a * percents(q)[0]!) / 100;
  },
});

// ---------------------------------------------------------------- c6: offsetting

const offset = figureTemplate({
  id: 'A83.owed-both-ways',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [who, other] = pickTwoCompanies(rng);
    const due = 20_000 * rng.int(20, 60);
    const bad = 10_000 * rng.int(2, 10);
    const owe = 20_000 * rng.int(4, 18);
    const asset = rng.bool();
    if (owe === bad || bad >= due / 4 || owe > due / 2) return null;
    return {
      text: `On 31 March 2027 ${who} is owed ${rupees(due)} by ${other} for goods sold. It expects to lose ${rupees(bad)} of this and has made an allowance. For parts it bought, ${who} owes ${rupees(owe)} to ${other}. The two companies have no right to set these sums off against each other. At what amount does the balance sheet of ${who} show the ${asset ? 'receivable from' : 'payable to'} ${other}?`,
      conventions: ['Ind AS 1 applies.'],
      hints: ['May an asset be set off against a liability?', 'Is an allowance for a loss the same thing as setting off?'],
      working: [{ title: asset ? 'Receivable' : 'Payable', text: asset ? `${rupees(due)} − ${rupees(bad)} = ${rupees(due - bad)}` : `${rupees(owe)}, in full` }],
      explanation: 'Assets and liabilities are not set off unless an Ind AS asks for it or allows it. An allowance for a loss is no set-off. It measures the receivable at what it is worth.',
      answer: asset ? due - bad : owe,
      errors: asset
        ? [
            err(due - bad - owe, 'Set off what the company owes.', 'The payable is shown by itself.', true),
            err(due, 'Left out the allowance.', 'The receivable is shown at what is expected to come in.'),
            err(due - owe, 'Set off the payable and left out the allowance.', 'The payable is shown by itself, and the allowance is deducted.'),
            err(due + owe, 'Added the payable.', 'It is a liability.'),
            err(due + bad, 'Added the allowance.', 'It lowers the receivable.'),
          ]
        : [
            err(due - bad - owe, 'Set the two sums off.', 'This is a net receivable. The payable is shown in full.', true),
            err(owe - bad > 0 ? owe - bad : owe + bad, owe - bad > 0 ? 'Deducted the allowance from the payable.' : 'Added the allowance to the payable.', 'It belongs to the receivable.'),
            err(owe + bad, 'Added the allowance to the payable.', 'It belongs to the receivable.'),
            err(due + owe, 'Added the two sums.', 'One is an asset and the other a liability.'),
            err(due - owe, 'Set the payable off against the receivable.', 'Without a right to do so, both are shown in full.'),
          ],
    };
  },
  check(q) {
    const [due, bad, owe] = amounts(q) as [number, number, number];
    return q.prompt.text.includes('payable to') ? owe : due - bad;
  },
});

const disposal = figureTemplate({
  id: 'A83.sale-of-a-machine',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const cost = 20_000 * rng.int(20, 60);
    const dep = 10_000 * Math.round((cost * rng.pick([0.4, 0.45, 0.55, 0.6])) / 10_000);
    const book = cost - dep;
    const fee = 2000 * rng.int(2, 12);
    const diff = 4000 * rng.int(5, 32);
    const gain = rng.bool();
    const price = book + fee + (gain ? diff : -diff);
    if (price < 50_000 || diff === fee) return null;
    return {
      text: `In 2026-27 ${pickCompany(rng)}, which makes shoes, sold an old machine for ${rupees(price)}. The sale cost ${rupees(fee)} in fees. The machine had cost ${rupees(cost)}, and depreciation of ${rupees(dep)} had been charged up to the day of the sale. What ${gain ? 'gain' : 'loss'} does the statement of profit and loss show for this sale under Ind AS 1?`,
      hints: ['Selling machines is not the business of the company. Is the price revenue?', 'Set the carrying amount and the fees against the price.'],
      working: [
        { title: 'Carrying amount', text: `${rupees(cost)} − ${rupees(dep)} = ${rupees(book)}` },
        { title: gain ? 'Gain' : 'Loss', text: `The difference between ${rupees(price)} − ${rupees(fee)} and ${rupees(book)}: ${rupees(diff)}` },
      ],
      explanation: 'Selling old machines goes along with the business and is not its purpose. So price, carrying amount and costs of the sale are shown as one net gain or loss, and not as revenue and expenses.',
      answer: diff,
      errors: [
        err(gain ? diff + fee : Math.abs(diff - fee), 'Left out the fees.', 'They belong to the sale and are a part of its result.', true),
        err(gain ? Math.abs(diff - fee) : diff + fee, 'Deducted the fees twice.', 'They are set against the price once.'),
        err(price, 'Took the whole price.', 'It is no revenue. Only the net result is shown.'),
        err(Math.abs(price - fee - dep), 'Set the depreciation against the price.', 'What is left of the cost after depreciation counts: the carrying amount.'),
        err(Math.abs(price - fee - cost), 'Took the cost of the machine.', 'Depreciation has been charged already, so the carrying amount counts.'),
      ],
    };
  },
  check(q) {
    const [price, fee, cost, dep] = amounts(q) as [number, number, number, number];
    return Math.abs(price - fee - (cost - dep));
  },
});

// ---------------------------------------------------------------- c7: current items

const CA = { goods: 'Materials, to be used within 15 months', debtors: 'Owed by customers, due within 4 months', shares: 'Shares bought to be sold again soon', bank: 'Cash and current accounts with banks', blocked: 'Bank deposit pledged until March 2030', tax: 'Deferred tax asset', plant: 'Plant and machinery' } as const;
const currentAssets = figureTemplate({
  id: 'A83.current-assets',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const x = { goods: 10_000 * rng.int(20, 90), debtors: 10_000 * rng.int(20, 90), shares: 10_000 * rng.int(5, 30), bank: 10_000 * rng.int(5, 30), blocked: 10_000 * rng.int(5, 40), tax: 10_000 * rng.int(4, 20), plant: lakh * rng.int(20, 60) };
    const answer = x.goods + x.debtors + x.shares + x.bank;
    const keys = rng.shuffle(Object.keys(CA) as (keyof typeof CA)[]);
    return {
      text: `${pickCompany(rng)} builds boats. From buying the materials to getting the money from customers it takes 16 months. These are its assets on 31 March 2027. What is the total of current assets under Ind AS 1?`,
      tables: [money(keys.map((k) => [CA[k], x[k]]))],
      hints: ['How long is the operating cycle? Which asset does it bring in?', 'Is all the money in the bank free to be used?'],
      working: [
        { title: 'Current', text: `Materials, customers, shares held for trading, and free cash: ${rupees(x.goods)} + ${rupees(x.debtors)} + ${rupees(x.shares)} + ${rupees(x.bank)} = ${rupees(answer)}` },
        { title: 'Not current', text: 'Plant, the pledged deposit, and deferred tax' },
      ],
      explanation: 'Materials used within the operating cycle are current, even if this takes more than twelve months. Money that is blocked for twelve months or longer is non-current. Deferred tax is never current.',
      answer,
      errors: [
        err(answer - x.goods, 'Left out the materials.', 'They are used within the operating cycle of 16 months.', true),
        err(answer + x.blocked, 'Added the pledged deposit.', 'It cannot be used for the next three years.'),
        err(answer + x.tax, 'Added deferred tax.', 'It is not shown as current.'),
        err(answer - x.shares, 'Left out the shares.', 'What is held for trading is current.'),
        err(answer + x.blocked + x.tax, 'Added all assets but the plant.', 'The pledged deposit and deferred tax are non-current too.'),
      ],
    };
  },
  check(q) {
    return val(q, CA.goods) + val(q, CA.debtors) + val(q, CA.shares) + val(q, CA.bank);
  },
});

const CL = { suppliers: 'Suppliers of materials, due after 14 months', overdraft: 'Bank overdraft, repayable on demand', term: 'Term loan', second: 'Second loan, due in August 2027', tax: 'Deferred tax liability' } as const;
const currentLiabilities = figureTemplate({
  id: 'A83.current-liabilities',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const x = { suppliers: 10_000 * rng.int(15, 60), overdraft: 10_000 * rng.int(8, 40), term: lakh * rng.int(20, 60), second: 20_000 * rng.int(10, 60), tax: 10_000 * rng.int(5, 25) };
    const n = rng.pick([4, 5, 8]);
    const part = x.term / n;
    const right = rng.bool();
    if (!whole(part / 1000)) return null;
    const answer = x.suppliers + x.overdraft + part + (right ? 0 : x.second);
    return {
      text: `The operating cycle of ${pickCompany(rng)} is 15 months. These are its liabilities on 31 March 2027. The term loan is repaid in ${n} equal yearly instalments, and the first falls due on 31 December 2027. ${right ? 'For the second loan, the agreement in force on 31 March 2027 gives the company the right to extend it until 2030.' : 'On 10 May 2027, before the accounts were approved, the bank agreed to extend the second loan until 2030. On 31 March 2027 the company had no right to this.'} What is the total of current liabilities under Ind AS 1?`,
      tables: [money([[CL.suppliers, x.suppliers], [CL.overdraft, x.overdraft], [CL.term, x.term], [CL.second, x.second], [CL.tax, x.tax]])],
      hints: ['Which right to put off payment did the company have on the last day of the year?', 'The same operating cycle is used for assets and for liabilities.'],
      working: [
        { title: 'Term loan', text: `${rupees(x.term)} ÷ ${n} = ${rupees(part)} is due within twelve months` },
        { title: 'Second loan', text: right ? 'The right to extend existed on the last day: non-current' : 'No right to extend on the last day: current' },
        { title: 'Total', text: `${rupees(x.suppliers)} + ${rupees(x.overdraft)} + ${rupees(part)}${right ? '' : ` + ${rupees(x.second)}`} = ${rupees(answer)}` },
      ],
      explanation: 'A loan is non-current if on the last day the company had the right to put off payment for at least twelve months. An agreement made later does not change the class. Suppliers of materials belong to the operating cycle.',
      answer,
      errors: [
        right ? err(answer + x.second, 'Took the second loan as current.', 'On the last day the company had the right to extend it.', true) : err(answer - x.second, 'Took the second loan as non-current.', 'The right to extend came only after the last day.', true),
        err(answer - x.suppliers, 'Left out the suppliers.', 'They are paid within the operating cycle of 15 months.'),
        err(answer - part, 'Left out the instalment of the term loan.', 'It is due within twelve months.'),
        err(answer - part + x.term, 'Took the whole term loan.', 'Only one instalment is due within twelve months.'),
        err(answer + x.tax, 'Added deferred tax.', 'It is not shown as current.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    return val(q, CL.suppliers) + val(q, CL.overdraft) + val(q, CL.term) / Number(/in (\d) equal/.exec(t)![1]) + (t.includes('had no right') ? val(q, CL.second) : 0);
  },
});

export const figureTemplates: Template[] = [equity, base, disposal, income, inUse, kept, offset, currentAssets, owners, currentLiabilities].map(twoMarks);
