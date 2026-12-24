/**
 * A49 figure templates: the price that a company pays, shares at their issue price, the result for the firm, shares divided
 * among partners, and goodwill, capital reserve and premium in the books of the company.
 */
import { byNetAssets, byPayments, goodwillOrReserve, keepOldPosition, resultOfSale, sharesFor } from '@/engine/accounting/firmSale';
import type { Rng } from '../rng';
import type { Template } from '../api';
import type { McqQuestion } from '@/content/types';
import { amounts, at, err, figure, firmLine, part, partnerRows, people, percents, pick3, r, ratioText, ratiosIn, rows, sum, val, whole, wording } from './A46.shared';

const PRICES = [[10, 12], [10, 15], [10, 16], [10, 20], [100, 120], [100, 125], [100, 150]] as const;
const count = (x: number): string => x.toLocaleString('en-IN');
const readCount = (s: string | undefined): number => Number((s ?? '').replace(/,/g, ''));
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const nums = (q: McqQuestion, c = 1): number[] => rowsOf(q).map((x) => Number((x[c] ?? '').replace(/[^\d]/g, '')));
const place = (q: McqQuestion, re: RegExp): number => rowsOf(q).findIndex((x) => x[0] === re.exec(q.prompt.text)?.[1]);

// ---------------------------------------------------------------- c1: one price, two results

const sides = (gain: number, gap: number): string => `Firm: ${gain > 0 ? 'profit' : 'loss'} ${r(Math.abs(gain))}; company: ${gap > 0 ? 'goodwill' : 'capital reserve'} ${r(Math.abs(gap))}`;
const twoSides = wording(['A49.one-price-seen-from-two-sides', 'c1', 'medium'], (rng) => {
  const net = rng.step(1_50_000, 2_80_000, 5000);
  const value = net + rng.pick([-1, 1]) * rng.step(10_000, 40_000, 2000);
  const price = net + rng.pick([-1, 1]) * rng.step(6000, 45_000, 3000);
  const [gain, gap] = [price - net, price - value];
  if (gap === 0 || Math.abs(gain) === Math.abs(gap) || Math.abs(gap) < 3000) return null;
  return {
    text: `A company buys the whole business of a firm for ${r(price)}. The net assets stand in the books of the firm at ${r(net)}. The company values them at ${r(value)}. What do the firm and the company record as the result of this purchase?`,
    conventions: ['There are no expenses. The firm keeps nothing back.'],
    hints: ['Each side compares the price with its own values.'],
    working: [['Firm', `${r(price)} against ${r(net)}: ${gain > 0 ? 'profit' : 'loss'} ${r(Math.abs(gain))}`], ['Company', `${r(price)} against ${r(value)}: ${gap > 0 ? 'goodwill' : 'capital reserve'} ${r(Math.abs(gap))}`]],
    explanation: `${sides(gain, gap)}. The firm compares with its books, and the company with the values that it records.`,
    correct: sides(gain, gap),
    errors: [
      err(sides(gain, -gap), 'Exchanged goodwill and capital reserve.', 'A price above the company’s values gives goodwill, and a price below them a reserve.', true),
      err(sides(-gain, gap), 'Exchanged profit and loss.', 'The firm gains if the price is higher than its book values.'),
      err(sides(gap, gain), 'Exchanged the two bases.', 'The firm uses its book values, and the company its own values.'),
      err(sides(-gain, -gap), 'Turned both comparisons round.', 'Price less value is the right order for both sides.'),
    ],
  };
}, (q) => {
  const [price = NaN, net = NaN, value = NaN] = amounts(q);
  return sides(price - net, price - value);
});

// ---------------------------------------------------------------- c2: the consideration

const payments = figure(['A49.consideration-by-payments', 'c2', 'easy'], (rng) => {
  const [face, price] = rng.pick(PRICES);
  const number = rng.step(8, 24, 1) * (face === 10 ? 1000 : 100);
  const debs = rng.step(200, 800, 50);
  const cash = rng.step(20_000, 80_000, 5000);
  const right = byPayments([{ number, price }, { number: debs, price: 100 }, { number: 1, price: cash }]);
  const paid = rng.step(5000, 30_000, 5000);
  return {
    text: `A company takes over the business of a firm. It gives the firm ${count(number)} equity shares of ${r(face)} each at an issue price of ${r(price)}, ${count(debs)} debentures of ${r(100)} each at par, and ${r(cash)} in cash. It also takes over the creditors and pays them ${r(paid)}. What is the purchase consideration?`,
    hints: ['What do the partners receive, and at what price is it issued?'],
    working: [
      ['Shares', `${count(number)} × ${r(price)} = ${r(number * price)}`],
      ['Debentures', `${count(debs)} × ${r(100)} = ${r(debs * 100)}`],
      ['Consideration', `${r(number * price)} + ${r(debs * 100)} + ${r(cash)} = ${r(right)}`],
    ],
    explanation: `The purchase consideration is ${r(right)}. What the company pays to the creditors is not a payment to the firm.`,
    answer: right,
    errors: [
      err(right - number * (price - face), 'Took the shares at face value.', 'The issue price counts, and it contains a premium.', true),
      err(right + paid, 'Added the payment to creditors.', 'The consideration is what goes to the firm for its partners.'),
      err(right - cash, 'Left out the cash.', 'Cash is a part of the price as well.'),
      err(right - debs * 100, 'Left out the debentures.', 'The partners receive them too.'),
    ],
  };
}, (q) => {
  const n = [...q.prompt.text.matchAll(/([\d,]+) (?:equity shares|debentures)/g)].map((m) => readCount(m[1]));
  const a = amounts(q);
  return at(n, 0) * at(a, 1) + at(n, 1) * at(a, 2) + at(a, 3);
});

const netAssets = figure(['A49.consideration-by-net-assets', 'c2', 'medium'], (rng) => {
  const [land, plant, stock, debts, owed, loan, bank] = [rng.step(1_00_000, 2_00_000, 10_000), rng.step(80_000, 1_60_000, 10_000), rng.step(40_000, 90_000, 10_000), rng.step(40_000, 80_000, 10_000), rng.step(30_000, 60_000, 10_000), rng.step(20_000, 60_000, 5000), rng.step(5000, 20_000, 1000)];
  const [up, down, bad, off] = [rng.pick([20, 25, 30, 40]), rng.pick([10, 15]), rng.pick([5, 10]), rng.pick([2, 4, 5])];
  const [l2, p2, d2, o2] = [(land * (100 + up)) / 100, (plant * (100 - down)) / 100, (debts * (100 - bad)) / 100, (owed * (100 - off)) / 100];
  const right = byNetAssets([l2, p2, stock, d2], [o2]);
  const books = land + plant + stock + debts - owed;
  if (!whole(l2, p2, d2, o2)) return null;
  return {
    text: `A company buys the business of a firm at agreed values. Land is worth ${up}% more than its book value, and plant ${down}% less. Stock is taken at book value, and debtors less a provision of ${bad}%. The creditors are taken over at a discount of ${off}%. The bank loan and the bank balance stay with the firm. What is the purchase consideration?`,
    tables: [rows([['Land', land], ['Plant', plant], ['Stock', stock], ['Debtors', debts], ['Bank', bank], ['Bank loan', loan], ['Creditors', owed]], 'Book values')],
    hints: ['Work out the agreed value of each item that is taken over.'],
    working: [
      ['Land and plant', `${r(l2)} + ${r(p2)} = ${r(l2 + p2)}`],
      ['Stock and debtors', `${r(stock)} + ${r(d2)} = ${r(stock + d2)}`],
      ['Less creditors', `${r(right + o2)} − ${r(o2)} = ${r(right)}`],
    ],
    explanation: `The purchase consideration is ${r(right)}. The firm uses its bank balance and a part of the price to repay the bank loan.`,
    answer: right,
    errors: [
      err(right - loan, 'Deducted the bank loan.', 'The company does not take it over, so it pays the full price to the firm.', true),
      err(books, 'Used the book values.', 'The company pays the agreed values.'),
      err(right + bank, 'Added the bank balance.', 'It stays with the firm.'),
      err(right + o2 - owed, 'Deducted the creditors at book value.', `The company reckons with a discount of ${off}%.`),
      err(right + debts - d2, 'Took the debtors in full.', `A provision of ${bad}% was agreed.`),
    ],
  };
}, (q) => {
  const [up = NaN, down = NaN, bad = NaN, off = NaN] = percents(q);
  const v = (l: string, p: number) => (val(q, l) * (100 + p)) / 100;
  return v('Land', up) + v('Plant', -down) + val(q, 'Stock') + v('Debtors', -bad) - v('Creditors', -off);
});

// ---------------------------------------------------------------- c3: shares at their issue price

const number = wording(['A49.number-of-shares-issued', 'c3', 'easy'], (rng) => {
  const [face, price] = rng.pick(PRICES);
  const n = rng.step(6, 30, 1) * (face === 10 ? 1000 : 100);
  const cash = rng.step(20_000, 90_000, 10_000);
  const due = n * price;
  const right = sharesFor(due, face, price).number;
  const show = (x: number) => `${count(x)} shares`;
  return {
    text: `A company buys the business of a firm for ${r(due + cash)}. It pays ${r(cash)} in cash and the rest in equity shares of ${r(face)} each, issued at ${r(price)}. How many shares does it issue?`,
    hints: ['How much of the price is settled in shares? What is one share worth to the firm?'],
    working: [['To be settled in shares', `${r(due + cash)} − ${r(cash)} = ${r(due)}`], ['Number', `${r(due)} ÷ ${r(price)} = ${show(right)}`]],
    explanation: `${show(right)}. Each share settles ${r(price)}, face value and premium together.`,
    correct: show(right),
    errors: [
      ...(Number.isInteger(due / face) ? [err(show(due / face), 'Divided by the face value.', 'Each share settles its issue price.', true)] : []),
      ...(Number.isInteger((due + cash) / price) ? [err(show((due + cash) / price), 'Forgot the cash.', 'Only the rest of the price is settled in shares.')] : []),
      ...(Number.isInteger(due / (2 * face)) ? [err(show(due / (2 * face)), 'Divided by twice the face value.', `The issue price is ${r(price)}.`)] : []),
      ...(Number.isInteger(due / (price + face)) ? [err(show(due / (price + face)), 'Added the face value to the issue price.', 'The issue price already contains the face value.')] : []),
      err(show((right * 3) / 2), 'Took a wrong price for one share.', `One share settles ${r(price)}.`),
      err(show(right / 2), 'Shared the number between two partners.', 'The question asks for all shares.'),
    ].filter((e, i, all) => e.value !== show(right) && all.findIndex((x) => x.value === e.value) === i),
  };
}, (q) => {
  const [all = NaN, cash = NaN, , price = NaN] = amounts(q);
  return `${count((all - cash) / price)} shares`;
});

const premium = figure(['A49.securities-premium', 'c5', 'easy'], (rng) => {
  const [face, price] = rng.pick(PRICES);
  const n = rng.step(6, 30, 1) * (face === 10 ? 1000 : 100);
  const x = sharesFor(n * price, face, price);
  const other = rng.step(20_000, 60_000, 5000);
  return {
    text: `A company takes over a firm for ${r(n * price + other)}. It settles the price by debentures of ${r(other)} at par and by ${count(n)} equity shares of ${r(face)} each, issued at ${r(price)}. What amount does the company credit to the Securities Premium Account?`,
    hints: ['How much of the issue price is not face value?'],
    working: [['Premium on one share', `${r(price)} − ${r(face)} = ${r(price - face)}`], ['Premium in all', `${count(n)} × ${r(price - face)} = ${r(x.premium)}`]],
    explanation: `${r(x.premium)}. The share capital is credited with ${r(x.capital)}, the face value.`,
    answer: x.premium,
    errors: [
      err(x.capital, 'Took the face value.', 'This is the share capital. The premium is what goes beyond it.', true),
      err(n * price, 'Took the whole issue price.', 'It contains the face value too.'),
      err(n * price + other - x.capital, 'Deducted the share capital from the whole price.', 'The debentures are a part of the price and carry no premium here.'),
      err(x.premium / 2, 'Divided the premium by two.', `Each share brings ${r(price - face)} of premium.`),
      err(x.premium + other, 'Added the debentures.', 'They are issued at par.'),
    ].filter((e) => e.value !== x.premium),
  };
}, (q) => {
  const [, , face = NaN, price = NaN] = amounts(q);
  return readCount(/by ([\d,]+) equity/.exec(q.prompt.text)?.[1]) * (price - face);
});

const parts = figure(['A49.composition-of-the-price', 'c3', 'complex'], (rng) => {
  const [face, price] = rng.pick(PRICES.filter(([f]) => f === 10));
  const total = rng.step(3_00_000, 6_00_000, 60_000);
  const [n, d] = rng.pick([[1, 2], [1, 3], [2, 3], [2, 5], [3, 5]] as const);
  const deb = rng.pick([10, 15, 20, 25]);
  const byShares = (total * n) / d;
  const debs = (total * deb) / 100;
  const x = sharesFor(byShares, face, price);
  const right = total - byShares - debs;
  if (!whole(x.number, debs, byShares) || right < 20_000) return null;
  return {
    text: `The purchase consideration for a firm is ${r(total)}. The company settles ${n}/${d} of it in equity shares of ${r(face)} each, issued at ${r(price)}. It issues debentures at par for ${deb}% of the consideration. The rest is paid in cash. The firm paid ${r(rng.step(3000, 9000, 1000))} for the realisation from its own bank balance. How much cash does the firm receive from the company?`,
    hints: ['Both parts are parts of the whole consideration.'],
    working: [['Shares', `${r(total)} × ${n}/${d} = ${r(byShares)}`], ['Debentures', `${r(total)} × ${deb}% = ${r(debs)}`], ['Cash', `${r(total)} − ${r(byShares)} − ${r(debs)} = ${r(right)}`]],
    explanation: `The company pays ${r(right)} in cash. The issue price decides only how many shares are given: ${count(x.number)}.`,
    answer: right,
    errors: [
      err(total - x.capital - debs, 'Deducted the shares at face value.', 'They settle their issue price.', true),
      err(total - byShares - ((total - byShares) * deb) / 100, 'Took the debentures from the rest.', `The question says ${deb}% of the consideration.`),
      err(total - byShares, 'Left out the debentures.', 'They settle a part of the price too.'),
      err(total - debs, 'Left out the shares.', 'They settle the largest part of the price.'),
      err(byShares, 'Gave the part settled in shares.', 'The question asks for the cash.'),
      err(debs, 'Gave the part settled in debentures.', 'The question asks for the cash.'),
    ],
  };
}, (q) => {
  const total = amounts(q)[0] ?? NaN;
  const m = /settles (\d)\/(\d)/.exec(q.prompt.text);
  return total - (total * Number(m?.[1])) / Number(m?.[2]) - (total * (percents(q)[0] ?? NaN)) / 100;
});

const issue = figure(['A49.issue-price-of-a-share', 'c3', 'complex'], (rng) => {
  const price = rng.pick([110, 120, 125, 140, 150, 160]);
  const n = rng.step(1200, 2800, 200);
  const cash = rng.step(30_000, 80_000, 10_000);
  const [extra, years, rate] = [rng.step(6000, 15_000, 1000), rng.pick([2, 3]), rng.pick([10, 15])];
  const good = extra * years;
  const net = n * price + cash - good;
  const debts = rng.step(40_000, 80_000, 5000);
  const normal = (net * rate) / 100;
  if (!whole(normal) || net < 1_00_000) return null;
  return {
    text: `A company takes over the assets of a firm at ${r(net + debts)} and its creditors at ${r(debts)}. Besides, it pays for goodwill, valued at ${years} years’ purchase of super profit. The average yearly profit is ${r(normal + extra)}, and the normal return is ${rate}% on the net assets taken over. The company pays ${r(cash)} in cash and gives ${count(n)} equity shares for the rest. What is the issue price of one share?`,
    hints: ['Build the price first: net assets and goodwill.', 'What part of it do the shares settle?'],
    working: [
      ['Goodwill', `(${r(normal + extra)} − ${r(net)} × ${rate}%) × ${years} = ${r(good)}`],
      ['Price', `${r(net)} + ${r(good)} = ${r(net + good)}`],
      ['Settled in shares', `${r(net + good)} − ${r(cash)} = ${r(n * price)}`],
      ['One share', `${r(n * price)} ÷ ${count(n)} = ${r(price)}`],
    ],
    explanation: `The issue price is ${r(price)}. All that is not paid in cash has to be covered by the shares.`,
    answer: price,
    errors: [
      err((net - cash) / n, 'Left out the goodwill.', 'The company pays for it too.', true),
      err((net + good) / n, 'Forgot the cash.', 'The shares settle only the rest.'),
      err((net + (normal + extra) * years - cash) / n, 'Valued goodwill by the average profit.', 'Only the super profit counts, which is the profit above the normal return.'),
      err((net + good + debts - cash) / n, 'Did not deduct the creditors.', 'The company takes them over.'),
      err((net + extra - cash) / n, `Took one year’s super profit in place of ${years}.`, `Goodwill is ${years} years’ purchase.`),
    ],
  };
}, (q) => {
  const [assets = NaN, debts = NaN, profit = NaN, cash = NaN] = amounts(q);
  const net = assets - debts;
  const years = Number(/(\d) years’ purchase/.exec(q.prompt.text)?.[1]);
  return (net + years * (profit - (net * (percents(q)[0] ?? NaN)) / 100) - cash) / readCount(/gives ([\d,]+) equity/.exec(q.prompt.text)?.[1]);
});

// ---------------------------------------------------------------- c4: the books of the firm

const K = { assets: 'Assets taken over, book value', debts: 'Creditors taken over, book value', other: 'Investments, book value (not taken over)', loan: 'Bank loan (not taken over)' } as const;
const result = figure(['A49.result-of-the-sale', 'c4', 'medium'], (rng) => {
  const [assets, debts, other, loan] = [rng.step(3_00_000, 5_00_000, 10_000), rng.step(40_000, 90_000, 5000), rng.step(20_000, 50_000, 5000), rng.step(30_000, 80_000, 5000)];
  const [cost, sold] = [rng.step(3000, 9000, 1000), other + rng.pick([-1, 1]) * rng.step(2000, 8000, 1000)];
  const price = assets - debts + rng.pick([-1, 1, 1]) * rng.step(12_000, 50_000, 1000);
  const res = resultOfSale({ assets: assets + other, liabilities: debts + loan, consideration: price, otherAssets: sold, debtsPaid: loan, expenses: cost });
  const [right, word] = [Math.abs(res), res > 0 ? 'profit' : 'loss'];
  if (right < 4000) return null;
  return {
    text: `A company buys the business of a firm for ${r(price)}. The firm sells its investments for ${r(sold)}, repays its bank loan at book value and pays expenses of realisation of ${r(cost)}. All assets and outside debts are moved to the Realisation Account. What is the ${word} on realisation?`,
    tables: [rows([[K.assets, assets], [K.debts, debts], [K.other, other], [K.loan, loan]])],
    hints: ['Which items stand on both sides of the account with the same amount?'],
    working: [
      ['Credit side', `${r(debts)} + ${r(loan)} + ${r(price)} + ${r(sold)} = ${r(debts + loan + price + sold)}`],
      ['Debit side', `${r(assets)} + ${r(other)} + ${r(loan)} + ${r(cost)} = ${r(assets + other + loan + cost)}`],
      [res > 0 ? 'Profit' : 'Loss', r(right)],
    ],
    explanation: `The ${word} is ${r(right)}. The bank loan is credited at book value and debited when it is paid, so it has no effect.`,
    answer: right,
    errors: [
      err(Math.abs(res - loan), 'Debited the payment of the loan, but did not credit its book value.', 'The loan was moved to the account like every outside debt.', true),
      err(Math.abs(res + loan), 'Credited the loan, but forgot that it was paid.', 'The firm had to repay it.'),
      err(Math.abs(res + cost), 'Left out the expenses.', 'The firm bears them.'),
      err(Math.abs(res + other - sold), 'Left out the investments.', 'Gain or loss on them belongs to the realisation.'),
      err(Math.abs(res - debts), 'Forgot to credit the creditors.', 'The company takes them over, and the firm is free of them.'),
    ],
  };
}, (q) => {
  const [price = NaN, sold = NaN, cost = NaN] = amounts(q);
  return Math.abs(price + val(q, K.debts) - val(q, K.assets) + sold - val(q, K.other) - cost);
});

const shares = wording(['A49.shares-for-a-partner', 'c4', 'easy'], (rng) => {
  const names = people(rng, 3);
  const o = pick3(rng);
  const who = rng.int(0, 2);
  // Half of the questions name the capitals as the agreed key.
  const agreed = rng.pick([true, false]);
  const units = [rng.int(3, 6), rng.int(2, 5), rng.int(1, 4)];
  const caps = agreed ? units.map((u) => u * 20_000) : o.map((x, i) => x * 20_000 + [30_000, -5000, 15_000][i]!);
  const [key, other] = agreed ? [units, o] : [o, caps];
  const n = agreed ? sum(units) * sum(o) * rng.step(100, 300, 50) : sum(o) * rng.step(500, 2000, 100);
  const show = (x: number) => `${count(x)} shares`;
  const right = part(n, key, who);
  if (Math.round(part(n, other, who)) === right) return null;
  return {
    text: `${firmLine(names, o)} A company takes over their business and gives the firm ${count(n)} equity shares and some cash. The partners have agreed ${agreed ? 'to divide the shares in the ratio of the capitals below' : 'nothing about the shares'}. How many shares does ${names[who]} receive?`,
    tables: [partnerRows(names, ['Capital before the last payment'], [caps])],
    conventions: ['Without an agreement, shares received are divided in the profit-sharing ratio.'],
    hints: ['The table shows one possible key, and the first sentence another one. What have the partners agreed?'],
    working: [[`Share of ${names[who]}`, `${count(n)} × ${agreed ? `${r(at(caps, who))} ÷ ${r(sum(caps))}` : `${at(o, who)}/${sum(o)}`} = ${show(right)}`]],
    explanation: `${show(right)}. What is still due to a partner after the shares is settled in cash.`,
    correct: show(right),
    errors: [
      agreed
        ? err(show(part(n, o, who)), 'Used the profit-sharing ratio.', 'It counts only when nothing else is agreed.', true)
        : err(show(Math.round(part(n, caps, who))), 'Used the ratio of the capitals.', 'So any later rise or fall of the shares would not be borne like profits.', true),
      ...(n % 3 === 0 ? [err(show(n / 3), 'Divided the shares equally.', agreed ? 'The capitals are not equal.' : `The ratio is ${ratioText(o)}.`)] : []),
      ...[1, 2].map((i) => err(show(part(n, key, (who + i) % 3)), 'Took the shares of another partner.', `This is the part of ${names[(who + i) % 3]}.`)),
      err(show(n - right), 'Took the shares of the others.', 'These go to the other two partners.'),
    ].filter((e, i, all) => e.value !== show(right) && all.findIndex((x) => x.value === e.value) === i),
  };
}, (q) => `${count(part(readCount(/firm ([\d,]+) equity/.exec(q.prompt.text)?.[1]), q.prompt.text.includes('ratio of the capitals') ? nums(q) : ratiosIn(q)[0] ?? [], place(q, /does (\w+) receive/)))} shares`);

const lastCash = figure(['A49.cash-to-close-a-capital-account', 'c4', 'medium'], (rng) => {
  const names = people(rng, 3);
  const o = pick3(rng);
  const who = rng.int(0, 2);
  const [face, price] = rng.pick(PRICES.filter(([f]) => f === 10));
  const n = sum(o) * rng.step(500, 1500, 100);
  const [cap, gain] = [part(n, o, who) * price + rng.step(20_000, 90_000, 1000), sum(o) * rng.step(2000, 6000, 500)];
  const mine = part(gain, o, who);
  const taken = part(n, o, who) * price;
  const right = cap + mine - taken;
  return {
    text: `${firmLine(names, o)} A company takes over their business. The profit on realisation is ${r(gain)}. The firm receives ${count(n)} equity shares of ${r(face)} each at an issue price of ${r(price)}, and cash. The shares are divided in the profit-sharing ratio. Before these entries the capital of ${names[who]} is ${r(cap)}. How much cash does ${names[who]} receive at the end?`,
    hints: ['Add the share of the profit, and take off the value of the shares received.'],
    working: [
      ['Share of the profit', `${r(gain)} × ${at(o, who)}/${sum(o)} = ${r(mine)}`],
      ['Shares received', `${count(part(n, o, who))} × ${r(price)} = ${r(taken)}`],
      ['Cash', `${r(cap)} + ${r(mine)} − ${r(taken)} = ${r(right)}`],
    ],
    explanation: `${names[who]} receives ${r(right)} in cash, and the capital account is closed.`,
    answer: right,
    errors: [
      err(right + part(n, o, who) * (price - face), 'Took the shares at face value.', 'The firm received them at the issue price, so the partner does too.', true),
      err(right - mine, 'Forgot the profit on realisation.', 'It raises the claim of each partner.'),
      err(cap + mine, 'Forgot the shares.', 'They are a payment in kind.'),
      err(right - 2 * mine, 'Deducted the profit.', 'A profit is credited to the capitals.'),
      err(cap + gain - taken, 'Credited the whole profit.', `Only ${at(o, who)}/${sum(o)} belongs to ${names[who]}.`),
    ],
  };
}, (q) => {
  const [gain = NaN, , price = NaN, cap = NaN] = amounts(q);
  const o = ratiosIn(q)[0] ?? [];
  const names = [...(/^(\w+), (\w+) and (\w+)/.exec(q.prompt.text) ?? [])].slice(1);
  const who = names.indexOf(/cash does (\w+) receive/.exec(q.prompt.text)?.[1] ?? '');
  return cap + part(gain, o, who) - part(readCount(/receives ([\d,]+) equity/.exec(q.prompt.text)?.[1]), o, who) * price;
});

// ---------------------------------------------------------------- c5: the books of the company

const label = (x: number): string => `${x > 0 ? 'Goodwill' : 'Capital reserve'} of ${r(Math.abs(x))}`;
const goodwill = wording(['A49.goodwill-or-capital-reserve', 'c5', 'medium'], (rng) => {
  const [book, debts] = [rng.step(2_00_000, 3_50_000, 10_000), rng.step(40_000, 80_000, 5000)];
  const value = book + rng.step(20_000, 60_000, 5000);
  const s = rng.pick([1, -1]);
  const net = value - debts;
  const price = net + s * rng.step(6000, 18_000, 1000);
  const gap = goodwillOrReserve(price, net);
  return {
    text: `A company takes over a firm for ${r(price)}. The assets stand in the books of the firm at ${r(book)}, and the company values them at ${r(value)}. It also takes over creditors of ${r(debts)}. What does the company record besides these assets and creditors?`,
    hints: ['Compare the price with the net assets at the values of the company.'],
    working: [['Net assets', `${r(value)} − ${r(debts)} = ${r(net)}`], ['Price', r(price)], ['Difference', label(gap)]],
    explanation: `${label(gap)}. ${s > 0 ? 'The company pays more than the net assets are worth to it.' : 'The company pays less than the net assets are worth to it.'}`,
    correct: label(gap),
    errors: [
      err(label(-gap), 'Exchanged the two cases.', 'A price above the net assets gives goodwill, and a price below them a reserve.', true),
      err(label(price - (book - debts)), 'Compared with the book values of the firm.', 'The company records the assets at its own values.'),
      err(label(price - value), 'Forgot the creditors.', 'They reduce the net assets that the company gets.'),
    ],
  };
}, (q) => {
  const [price = NaN, , value = NaN, debts = NaN] = amounts(q);
  return label(price - value + debts);
});

const opening = figure(['A49.opening-balance-sheet-of-the-company', 'c5', 'complex'], (rng) => {
  const [value, debts, loan, cash] = [rng.step(2_00_000, 3_50_000, 10_000), rng.step(40_000, 80_000, 5000), rng.step(30_000, 80_000, 5000), rng.step(60_000, 1_50_000, 10_000)];
  const good = rng.step(10_000, 40_000, 2000);
  const price = value - debts + good;
  const right = value + good + (cash - loan);
  return {
    text: `A new company takes over a firm for ${r(price)}. It records the assets taken over at ${r(value)} and the creditors at ${r(debts)}. ${r(loan)} of the price is paid in cash, and the rest in shares. The company has issued further shares to the public for ${r(cash)} in cash. What is the total of its balance sheet after these transactions?`,
    conventions: ['There are no expenses of issue or of formation.'],
    hints: ['List the assets. Is there one that nobody has mentioned?'],
    working: [
      ['Goodwill', `${r(price)} − (${r(value)} − ${r(debts)}) = ${r(good)}`],
      ['Bank', `${r(cash)} − ${r(loan)} = ${r(cash - loan)}`],
      ['Total', `${r(value)} + ${r(good)} + ${r(cash - loan)} = ${r(right)}`],
    ],
    explanation: `The total is ${r(right)}. On the other side stand creditors of ${r(debts)} and share capital with premium of ${r(right - debts)}.`,
    answer: right,
    errors: [
      err(right - good, 'Forgot the goodwill.', 'The price is higher than the net assets, and the difference is an asset of the company.', true),
      err(right + loan, 'Forgot the cash paid to the firm.', 'It leaves the bank.'),
      err(right - debts, 'Gave the shareholders’ side only.', 'The creditors belong to the total.'),
      err(price + cash, 'Added price and issue.', 'The creditors are missing, and the cash paid to the firm is counted twice.'),
      err(right + debts, 'Added the creditors to the assets.', 'They stand on the other side.'),
    ],
  };
}, (q) => {
  const [price = NaN, , debts = NaN, paid = NaN, cash = NaN] = amounts(q);
  // From the other side: creditors and all shares issued.
  return debts + (price - paid) + cash;
});

// ---------------------------------------------------------------- c6: keeping the old position

/** Final claims, with the lowest claim for one unit of the ratio at a place of its own. */
function claims(rng: Rng) {
  const o = pick3(rng);
  const low = rng.step(20_000, 30_000, 1000);
  const units = rng.shuffle([low, low + rng.step(2000, 8000, 1000), low + rng.step(9000, 15_000, 1000)]);
  const c = units.map((u, i) => u * at(o, i));
  return { o, c, low: units.indexOf(low), unit: low, ...keepOldPosition(c, o) };
}
const old = figure(['A49.equity-in-the-profit-ratio', 'c6', 'complex'], (rng) => {
  const names = people(rng, 3);
  const x = claims(rng);
  const right = sum(x.equity);
  const small = x.c.indexOf(Math.min(...x.c));
  return {
    text: `${firmLine(names, x.o)} They turn their firm into a company. Equity shares shall be held in the profit-sharing ratio, so that profits are shared as before. What a partner owns beyond this is settled in preference shares. As many equity shares as possible shall be issued. What is the total value of the equity shares?`,
    tables: [partnerRows(names, ['Final claim against the firm'], [x.c])],
    hints: ['The smallest claim for one unit of the ratio sets the limit.'],
    working: [
      ['For one unit', names.map((n, i) => `${n} ${r(at(x.c, i) / at(x.o, i))}`).join(', ')],
      ['Limit', `${r(x.unit)}, the claim of ${names[x.low]}`],
      ['Equity shares', `${r(x.unit)} × ${sum(x.o)} = ${r(right)}`],
    ],
    explanation: `${r(right)}. ${names[x.low]} receives equity shares only. The others receive preference shares for ${r(sum(x.rest))} in all.`,
    answer: right,
    errors: [
      err(sum(x.c), 'Settled every claim in equity shares.', 'Then the shares would stand in the ratio of the claims.', true),
      err(Math.max(...x.c.map((c, i) => c / at(x.o, i))) * sum(x.o), 'Took the highest claim for one unit.', 'The other partners could not pay for so many shares.'),
      err(3 * Math.min(...x.c), 'Gave each partner shares for the smallest claim.', `The shares have to stand ${ratioText(x.o)}.`),
      ...(small === x.low ? [] : [err((at(x.c, small) / at(x.o, small)) * sum(x.o), 'Started from the smallest claim.', 'The smallest claim for one unit of the ratio counts.')]),
      err(sum(x.rest), 'Gave the preference shares.', 'The question asks for the equity shares.'),
      err(x.unit * at(x.o, x.low), 'Took the shares of one partner.', 'All partners receive equity shares.'),
    ],
  };
}, (q) => {
  const o = ratiosIn(q)[0] ?? [];
  return Math.min(...nums(q).map((c, i) => c / at(o, i))) * sum(o);
});

const collected = figure(['A49.debtors-collected-for-the-firm', 'c6', 'medium'], (rng) => {
  const [debts, owed] = [rng.step(60_000, 1_20_000, 5000), rng.step(30_000, 55_000, 5000)];
  const lost = rng.step(2000, 8000, 1000);
  const got = debts - lost;
  const pct = rng.pick([2, 3, 4, 5]);
  const paid = owed - rng.step(1000, 3000, 500);
  const fee = (got * pct) / 100;
  const fee2 = (paid * 1) / 100;
  const right = got - paid - fee - fee2;
  if (!whole(fee, fee2)) return null;
  return {
    text: `A company buys a firm, but not its debtors of ${r(debts)} and its creditors of ${r(owed)}. It agrees to collect the debts and to pay the creditors for the firm. It may keep ${pct}% of what it collects and 1% of what it pays. The debtors pay ${r(got)}, and the creditors accept ${r(paid)}. How much does the company hand over to the firm?`,
    hints: ['The company acts for the firm. What came in, what went out, and what may it keep?'],
    working: [
      ['Collected less paid', `${r(got)} − ${r(paid)} = ${r(got - paid)}`],
      ['Commission', `${r(got)} × ${pct}% + ${r(paid)} × 1% = ${r(fee + fee2)}`],
      ['Handed over', `${r(got - paid)} − ${r(fee + fee2)} = ${r(right)}`],
    ],
    explanation: `${r(right)}. Debtors and creditors were never bought by the company, so a loss on them falls on the firm.`,
    answer: right,
    errors: [
      err(got - paid, 'Forgot the commission.', 'The company keeps it before it hands the rest over.', true),
      err(right + fee2, 'Left out the commission on payments.', 'It was agreed for both services.'),
      err(got - paid - ((got - paid) * pct) / 100, 'Took the commission on the difference.', 'It is counted on each of the two amounts.'),
      err(got - owed - fee - fee2, 'Deducted the creditors at book value.', 'What was really paid counts.'),
      err(got - paid - ((got + paid) * pct) / 100, `Took ${pct}% on the payments too.`, 'On payments the company may keep 1% only.'),
      err(right - lost, 'Deducted the unpaid debts once more.', 'They are already missing in what was collected.'),
    ],
  };
}, (q) => {
  const [, , got = NaN, paid = NaN] = amounts(q);
  return got * (1 - (percents(q)[0] ?? NaN) / 100) - paid * 1.01;
});

export const figureTemplates: Template[] = [payments, number, premium, shares, twoSides, netAssets, result, lastCash, goodwill, collected, parts, issue, opening, old];
