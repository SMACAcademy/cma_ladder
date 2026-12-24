/**
 * A46 figure templates: the Realisation Account and its result, items settled with partners, the premium that is returned,
 * the insolvency of one partner under Garner v Murray or by agreement, and a firm whose partners are all insolvent.
 */
import { capitalBasis, payRateably, premiumReturned, realisationResult, settleInsolvency, surplusOfEstate } from '@/engine/accounting/dissolution';
import type { Template } from '../api';
import { amounts, at, err, figure, firmLine, grab, part, partnerRows, people, percents, pick3, r, ratioText, ratiosIn, rows, sum, val } from './A46.shared';

const GM = 'The rule in Garner v Murray applies.';
const FIXED = 'Capitals are fixed. The amounts given are the last agreed capitals.';

// ---------------------------------------------------------------- c1: the premium, and cash for the capitals

const premium = figure(['A46.premium-to-be-returned', 'c1', 'easy'], (rng) => {
  const [a, b, c] = people(rng, 3) as [string, string, string];
  const years = rng.pick([4, 5, 6]);
  const run = rng.int(9, years * 12 - 9);
  const paid = years * 12 * rng.step(1000, 3000, 250);
  if (run * 2 === years * 12) return null;
  const right = premiumReturned(paid, years * 12, run);
  return {
    text: `${c} joined the firm of ${a} and ${b} for a fixed term of ${years} years and paid them a premium of ${r(paid)} for goodwill. After ${run} months the firm is dissolved because of misconduct by ${a}. The premium is returned in proportion to the time that is left. How much is returned to ${c}?`,
    hints: ['For how many months of the term does the partnership not last?'],
    working: [['Months left', `${years * 12} − ${run} = ${years * 12 - run}`], ['Return', `${r(paid)} × ${years * 12 - run}/${years * 12} = ${r(right)}`]],
    explanation: `${r(right)} is returned, for the ${years * 12 - run} months that are lost.`,
    answer: right,
    errors: [
      err(paid - right, 'Took the months that have passed.', 'For those months the partner had what was paid for.', true),
      err(paid, 'Returned the whole premium.', 'A part of the term has been used.'),
      err((paid * Math.ceil((years * 12 - run) / 12)) / years, 'Counted whole years only.', 'The time left is taken in months here.'),
      err(right / 2, 'Divided the return between two partners.', `The question asks what ${c} receives, and not what each of the others bears.`),
    ],
  };
}, (q) => ((amounts(q)[0] ?? NaN) * (grab(q, /term of (\d) years/) * 12 - grab(q, /After (\d+) months/))) / (grab(q, /term of (\d) years/) * 12));

const L1 = { bank: 'Bank balance on the day of dissolution', assets: 'Received for all other assets', cost: 'Expenses of realisation', creditors: 'Outside creditors', loan: 'Loan from a partner', capital: 'Capitals of the partners' } as const;
const left = figure(['A46.cash-left-for-the-capitals', 'c1', 'easy'], (rng) => {
  const [bank, assets, cost] = [rng.step(10_000, 30_000, 1000), rng.step(2_40_000, 3_80_000, 5000), rng.step(4000, 12_000, 1000)];
  const [creditors, loan] = [rng.step(60_000, 1_20_000, 5000), rng.step(20_000, 60_000, 5000)];
  const right = bank + assets - cost - creditors - loan;
  const capital = right + rng.step(30_000, 90_000, 5000);
  return {
    text: 'A firm is dissolved. How much money is left for the repayment of the capitals?',
    tables: [rows([[L1.bank, bank], [L1.assets, assets], [L1.cost, cost], [L1.creditors, creditors], [L1.loan, loan], [L1.capital, capital]])],
    conventions: ['The creditors are paid in full. The order of payment is that of section 48 of the Indian Partnership Act, 1932.'],
    hints: ['Who has to be paid before the capitals?'],
    working: [['Money', `${r(bank)} + ${r(assets)} − ${r(cost)} = ${r(bank + assets - cost)}`], ['Paid first', `${r(creditors)} to creditors and ${r(loan)} for the loan`], ['Left', r(right)]],
    explanation: `${r(right)} is left. The missing ${r(capital - right)} is the loss that the partners bear.`,
    answer: right,
    errors: [
      err(right + loan, 'Treated the loan as a part of the capital.', 'An advance by a partner is repaid before any capital.', true),
      err(right - bank, 'Left out the bank balance.', 'It is money of the firm like the rest.'),
      err(right + cost, 'Forgot the expenses of realisation.', 'They are paid out of the money received.'),
      err(capital, 'Took the capitals in the books.', 'No more can be paid out than there is.'),
    ],
  };
}, (q) => val(q, L1.bank) + val(q, L1.assets) - val(q, L1.cost) - val(q, L1.creditors) - val(q, L1.loan));

// ---------------------------------------------------------------- c2: the Realisation Account

const L2 = { assets: 'Assets except bank, before any provision', provision: 'Provision for doubtful debts', creditors: 'Outside creditors in the books', got: 'Received for the assets', paid: 'Paid to the creditors in full settlement', cost: 'Expenses of realisation' } as const;
const result = figure(['A46.result-of-realisation', 'c2', 'easy'], (rng) => {
  const [assets, provision, creditors] = [rng.step(3_00_000, 5_00_000, 10_000), rng.step(3000, 9000, 500), rng.step(60_000, 1_20_000, 4000)];
  const [paid, cost] = [creditors - rng.step(2000, 5000, 500), rng.step(4000, 12_000, 1000)];
  const got = assets + rng.pick([-1, -1, 1]) * rng.step(24_000, 70_000, 2000);
  const x = { assets, provisions: provision, liabilities: creditors, received: got, paid, expenses: cost };
  const value = realisationResult(x);
  const s = value < 0 ? -1 : 1;
  const word = s < 0 ? 'loss' : 'profit';
  return {
    text: `A firm is dissolved. What is the ${word} on realisation?`,
    tables: [rows([[L2.assets, assets], [L2.provision, provision], [L2.creditors, creditors], [L2.got, got], [L2.paid, paid], [L2.cost, cost]])],
    hints: ['Which of these amounts are on the debit side of the Realisation Account, and which on the credit side?'],
    working: [
      ['Debit side', `${r(assets)} + ${r(paid)} + ${r(cost)} = ${r(assets + paid + cost)}`],
      ['Credit side', `${r(provision)} + ${r(creditors)} + ${r(got)} = ${r(provision + creditors + got)}`],
      ['Difference', r(s * value)],
    ],
    explanation: `The ${word} is ${r(s * value)}. It goes to all partners in the profit-sharing ratio.`,
    answer: s * value,
    errors: [
      err(s * (value - provision), 'Left the provision out.', 'It is a credit balance made against the debtors, so it goes to the credit side.', true),
      err(s * (value + cost), 'Left the expenses out.', 'They are a cost of the realisation.'),
      err(s * (value - creditors + paid), 'Left out what the creditors gave up.', 'The debt in the books is higher than what is paid, and the difference is a gain.'),
      err(s * (value - 2 * provision), 'Debited the provision.', 'A provision has a credit balance.'),
      err(s * (value + 2 * cost), 'Credited the expenses.', 'Expenses are debited.'),
    ],
  };
}, (q) => Math.abs(val(q, L2.assets) + val(q, L2.paid) + val(q, L2.cost) - val(q, L2.provision) - val(q, L2.creditors) - val(q, L2.got)));

const L3 = { assets: 'Assets except bank, at book value', creditors: 'Outside creditors, paid in full', stock: 'Stock taken over by a partner at an agreed value', cost: 'Expenses of realisation', loss: 'Loss on realisation' } as const;
const received = figure(['A46.cash-received-for-the-assets', 'c2', 'medium'], (rng) => {
  const [assets, creditors, stock] = [rng.step(2_40_000, 4_80_000, 10_000), rng.step(50_000, 90_000, 5000), rng.step(30_000, 60_000, 2000)];
  const [cost, loss] = [rng.step(3000, 9000, 1000), rng.step(20_000, 60_000, 2000)];
  const right = assets + cost - stock - loss;
  return {
    text: 'The books of a dissolved firm show the amounts below. How much cash did the firm receive for the assets that were sold?',
    tables: [rows([[L3.assets, assets], [L3.creditors, creditors], [L3.stock, stock], [L3.cost, cost], [L3.loss, loss]])],
    hints: ['Set up the Realisation Account and fill in the missing line on the credit side.', 'What do creditors who are paid in full change in the result?'],
    working: [
      ['Debit side', `${r(assets)} + ${r(creditors)} + ${r(cost)} = ${r(assets + creditors + cost)}`],
      ['Credit side without the cash', `${r(creditors)} + ${r(stock)} + ${r(loss)} = ${r(creditors + stock + loss)}`],
      ['Cash', r(right)],
    ],
    explanation: `The assets that were sold brought ${r(right)}.`,
    answer: right,
    errors: [
      err(right + stock, 'Left out the stock taken over.', 'Its agreed value is credited to the Realisation Account too, but it brings no cash.', true),
      err(right - cost, 'Took the whole loss as a loss on the assets.', 'A part of it comes from the expenses.'),
      err(right + 2 * loss, 'Read the loss as a profit.', 'A loss means that less came in than the book values.'),
      err(right - creditors, 'Deducted the creditors.', 'They stand on both sides with the same amount.'),
      err(right - 2 * cost, 'Credited the expenses.', 'Expenses are on the debit side.'),
    ],
  };
}, (q) => val(q, L3.assets) + val(q, L3.cost) - val(q, L3.stock) - val(q, L3.loss));

const L4 = { assets: 'Assets except bank, at book value', creditors: 'Outside creditors in the books', got: 'Received for the assets that were sold' } as const;
const hidden = figure(['A46.loss-with-items-outside-the-books', 'c2', 'complex'], (rng) => {
  const [assets, others] = [rng.step(3_00_000, 4_80_000, 10_000), rng.step(40_000, 80_000, 4000)];
  const debt = rng.step(20_000, 40_000, 2000);
  const stock = debt + rng.step(1000, 6000, 1000);
  const pct = rng.pick([5, 10]);
  const [extra, claim] = [rng.step(3000, 9000, 1000), rng.step(10_000, 20_000, 1000)];
  const got = assets - stock - rng.step(30_000, 70_000, 2000);
  const paid = (others * (100 - pct)) / 100;
  const right = -realisationResult({ assets, liabilities: others + debt, received: got + extra, paid: paid + claim });
  return {
    text: `A firm is dissolved, and the table shows what is known. In addition:\n- A creditor for ${r(debt)} takes stock with a book value of ${r(stock)} in full settlement.\n- The other creditors are paid at a discount of ${pct}%.\n- A machine that was written off years ago is sold for ${r(extra)}. This money is not in the table.\n- A claim for ${r(claim)} that is not in the books has to be paid.\n\nWhat is the loss on realisation?`,
    tables: [rows([[L4.assets, assets], [L4.creditors, others + debt], [L4.got, got]])],
    conventions: ['There are no expenses of realisation.'],
    hints: ['Is there any entry when a creditor takes an asset, once both are in the Realisation Account?', 'Items outside the books count with the money they bring or cost.'],
    working: [
      ['Paid to the other creditors', `${r(others)} less ${pct}% = ${r(paid)}`],
      ['Debit side', `${r(assets)} + ${r(paid)} + ${r(claim)} = ${r(assets + paid + claim)}`],
      ['Credit side', `${r(others + debt)} + ${r(got)} + ${r(extra)} = ${r(others + debt + got + extra)}`],
      ['Loss', r(right)],
    ],
    explanation: `The loss is ${r(right)}. For the stock given to the creditor no entry is needed, as both the stock and the debt are already in the account.`,
    answer: right,
    errors: [
      err(right - stock, 'Credited the stock given to the creditor.', 'The debt was credited when it was moved to the account. Nothing more comes in.', true),
      err(right + (debt * (100 - pct)) / 100, 'Paid the first creditor in cash as well.', 'This creditor is settled with the stock.'),
      err(right - claim, 'Left out the claim that is not in the books.', 'It has to be paid, so it raises the loss.'),
      err(right + extra, 'Left out the money for the old machine.', 'It is a gain of the realisation.'),
      err(right + (others * pct) / 100, 'Left out the discount.', 'The creditors in the books are credited in full, and less is paid.'),
    ],
  };
}, (q) => {
  const [debt = NaN, , extra = NaN, claim = NaN] = amounts(q);
  const paid = ((val(q, L4.creditors) - debt) * (100 - (percents(q)[0] ?? NaN))) / 100;
  return val(q, L4.assets) + paid + claim - val(q, L4.creditors) - val(q, L4.got) - extra;
});

// ---------------------------------------------------------------- c3: items settled with partners

const fee = figure(['A46.expenses-borne-for-a-fixed-sum', 'c3', 'medium'], (rng) => {
  const [a, b] = people(rng, 2) as [string, string];
  const actual = rng.step(4000, 12_000, 500);
  const agreed = actual + rng.step(2000, 9000, 500);
  const own = rng.bool();
  const right = own ? agreed : agreed - actual;
  return {
    text: `${a} and ${b} dissolve their firm. ${a} will carry out the realisation and bear all its expenses for a fixed sum of ${r(agreed)}. The expenses come to ${r(actual)}, and ${own ? `${a} pays them with private money` : 'the firm pays them from its bank account'}. What is the net amount added to the capital of ${a} for all this?`,
    hints: ['The Realisation Account is debited with the fixed sum only.', own ? 'Whose money is used, and whose cost is it?' : 'Whose cost did the firm pay?'],
    working: own
      ? [['Credit for the fixed sum', r(agreed)], [`Expenses paid by ${a}`, 'No entry: the partner bears them and pays them'], ['Net', r(agreed)]]
      : [['Credit for the fixed sum', r(agreed)], [`Debit for expenses paid for ${a}`, r(actual)], ['Net', `${r(agreed)} − ${r(actual)} = ${r(right)}`]],
    explanation: own ? `The capital rises by ${r(right)}. The expenses are the private matter of ${a}.` : `The capital rises by ${r(right)}: the fixed sum, less the expenses that the firm paid in place of ${a}.`,
    answer: right,
    errors: own
      ? [
          err(agreed + actual, 'Credited the expenses as well.', 'The fixed sum already covers them.', true),
          err(agreed - actual, 'Debited the expenses.', 'The firm did not pay them, so there is nothing to charge.'),
          err(actual, 'Credited the real expenses.', 'A fixed sum was agreed.'),
        ]
      : [
          err(agreed, 'Forgot the expenses that the firm paid.', 'They are the cost of the partner, so the partner’s capital is debited.', true),
          err(agreed + actual, 'Credited the expenses as well.', 'The firm paid them, and not the partner.'),
          err(actual, 'Took the real expenses.', 'The partner is credited with the fixed sum and debited with these expenses.'),
          err(2 * agreed - actual, 'Credited the fixed sum twice.', 'It is due once.'),
        ],
  };
}, (q) => (amounts(q)[0] ?? NaN) - (q.prompt.text.includes('private money') ? 0 : (amounts(q)[1] ?? NaN)));

const L5 = { capital: 'Capital account, credit balance', current: 'Current account, debit balance', reserve: 'General reserve of the firm', loss: 'Loss on realisation of the firm', stock: 'Furniture taken over, agreed value', debt: 'Bill payable of the firm that this partner will pay' } as const;
const payment = figure(['A46.final-payment-to-a-partner', 'c3', 'medium'], (rng) => {
  const names = people(rng, 3);
  const ratio = pick3(rng);
  const who = rng.int(0, 2);
  const [capital, current] = [rng.step(90_000, 1_60_000, 5000), rng.step(4000, 12_000, 1000)];
  const [reserve, loss] = [sum(ratio) * rng.step(3000, 8000, 500), sum(ratio) * rng.step(2000, 7000, 500)];
  const [stock, debt] = [rng.step(10_000, 28_000, 1000), rng.step(5000, 18_000, 1000)];
  const [res, bad] = [part(reserve, ratio, who), part(loss, ratio, who)];
  const right = capital - current + res - bad - stock + debt;
  if (res === bad) return null;
  return {
    text: `${firmLine(names, ratio)} The firm is dissolved. How much does ${names[who]} receive in the end?`,
    tables: [rows([[L5.capital, capital], [L5.current, current], [L5.reserve, reserve], [L5.loss, loss], [L5.stock, stock], [L5.debt, debt]], `${names[who]} and the firm`)],
    conventions: ['All partners are solvent. The reserve has not been divided yet, and the loss contains the furniture and the bill.'],
    hints: ['The capital account of the partner is closed with this payment. What is debited, and what credited?'],
    working: [
      ['Credits', `${r(capital)} + ${r(res)} + ${r(debt)} = ${r(capital + res + debt)}`],
      ['Debits', `${r(current)} + ${r(bad)} + ${r(stock)} = ${r(current + bad + stock)}`],
      ['Payment', r(right)],
    ],
    explanation: `${names[who]} receives ${r(right)}. The furniture is a part of the payment, and the bill adds to the claim.`,
    answer: right,
    errors: [
      err(right - 2 * debt, 'Debited the bill.', 'The partner pays a debt of the firm, so the claim rises.', true),
      err(right + stock, 'Left out the furniture.', 'The partner has already received this value.'),
      err(right - res, 'Left out the reserve.', 'It is profit kept back and belongs to all partners.'),
      err(right + 2 * current, 'Added the current account.', 'A debit balance is owed by the partner.'),
      err(right + bad - loss, 'Charged the whole loss.', `The share of ${names[who]} is ${at(ratio, who)}/${sum(ratio)}.`),
    ],
  };
}, (q) => {
  const names = /^(\w+), (\w+) and (\w+)/.exec(q.prompt.text)?.slice(1) ?? [];
  const who = names.indexOf(/does (\w+) receive/.exec(q.prompt.text)?.[1] ?? '');
  const o = ratiosIn(q)[0] ?? [];
  return val(q, L5.capital) - val(q, L5.current) - val(q, L5.stock) + val(q, L5.debt) + part(val(q, L5.reserve) - val(q, L5.loss), o, who);
});

// ---------------------------------------------------------------- c4 and c5: one partner is insolvent

const share = figure(['A46.share-of-the-deficiency', 'c4', 'easy'], (rng) => {
  const [a, b, c] = people(rng, 3) as [string, string, string];
  const ratio = pick3(rng);
  const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [5, 4], [2, 3], [3, 4]] as const);
  const unit = rng.step(12_000, 24_000, 1000);
  const caps = [pair[0] * unit, pair[1] * unit];
  const gap = sum(pair) * rng.step(1000, 4000, 200);
  const right = part(gap, pair, 0);
  if (at(ratio, 0) * pair[1] === at(ratio, 1) * pair[0] || pair[0] === pair[1]) return null;
  return {
    text: `${firmLine([a, b, c], ratio)} The firm is dissolved, and ${c} is insolvent. After all entries, and after what the private estate paid, the account of ${c} is short by ${r(gap)}. The last agreed capitals of ${a} and ${b} are ${r(at(caps, 0))} and ${r(at(caps, 1))}. How much of the deficiency does ${a} bear?`,
    conventions: [GM, 'Capitals are fixed.'],
    hints: ['Is a deficiency divided like a trading loss?'],
    working: [['Ratio of the capitals', `${r(at(caps, 0))} : ${r(at(caps, 1))} = ${ratioText(pair)}`], [a, `${r(gap)} × ${pair[0]}/${sum(pair)} = ${r(right)}`]],
    explanation: `${a} bears ${r(right)}, in the ratio of the last agreed capitals.`,
    answer: right,
    errors: [
      err((gap * at(ratio, 0)) / (at(ratio, 0) + at(ratio, 1)), 'Used the profit-sharing ratio.', 'Under this rule a deficiency is not a loss of the business. It is borne in the ratio of capitals.', true),
      err(gap / 2, 'Divided it equally.', 'The capitals of the two are not equal.'),
      err(gap - right, `Took the part of ${b}.`, `${a} has ${pair[0]} parts out of ${sum(pair)}.`),
      err(part(gap, ratio, 0), 'Used the share in the whole firm.', `${c} cannot bear any of it.`),
    ],
  };
}, (q) => {
  const [gap = NaN, x = NaN, y = NaN] = amounts(q);
  return (gap * x) / (x + y);
});

const basis = figure(['A46.fixed-or-fluctuating-capitals', 'c5', 'medium'], (rng) => {
  const [a, b, c] = people(rng, 3) as [string, string, string];
  const ratio = pick3(rng);
  const fixed = rng.bool();
  const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [5, 4]] as const);
  const base = [pair[0] * 24_000, pair[1] * 24_000];
  const reserve = sum(ratio) * rng.step(4000, 9000, 1000);
  const shares = ratio.map((_, i) => part(reserve, ratio, i));
  const caps = base.map((x, i) => (fixed ? x : x - at(shares, i)));
  const adjusted = caps.map((x, i) => x + at(shares, i));
  const gap = sum(pair) * rng.step(1500, 5000, 100);
  const right = part(gap, pair, 0);
  const other = part(gap, fixed ? adjusted : caps, 0);
  if (Math.min(...caps) < 30_000 || Math.abs(other - right) < 200) return null;
  return {
    text: `${firmLine([a, b, c], ratio)} In the last balance sheet the capitals of ${a} and ${b} are ${r(at(caps, 0))} and ${r(at(caps, 1))}, and there is a general reserve of ${r(reserve)}. The firm is dissolved. ${c} is insolvent and leaves a deficiency of ${r(gap)}. How much of it does ${a} bear?`,
    conventions: [GM, fixed ? 'Capitals are fixed. Other entries go to current accounts.' : 'Capitals are fluctuating.'],
    hints: ['Which figure is the last agreed capital: the one in the balance sheet, or the one after the reserve is divided?'],
    working: fixed
      ? [['Last agreed capitals', 'With fixed capitals, the amounts of the balance sheet'], ['Ratio', ratioText(pair)], [a, `${r(gap)} × ${pair[0]}/${sum(pair)} = ${r(right)}`]]
      : [['Reserve', `${a} ${r(at(shares, 0))}, ${b} ${r(at(shares, 1))}`], ['Adjusted capitals', `${r(at(adjusted, 0))} : ${r(at(adjusted, 1))} = ${ratioText(pair)}`], [a, `${r(gap)} × ${pair[0]}/${sum(pair)} = ${r(right)}`]],
    explanation: fixed ? `${a} bears ${r(right)}. The reserve goes to the current accounts and leaves fixed capitals as they are.` : `${a} bears ${r(right)}. With fluctuating capitals the reserve is added first, but not the result of the realisation.`,
    answer: right,
    errors: [
      err(other, fixed ? 'Added the reserve to the capitals.' : 'Used the capitals before the reserve.', fixed ? 'Fixed capitals do not change when a reserve is divided.' : 'Fluctuating capitals contain the share of the reserve.', true),
      err((gap * at(ratio, 0)) / (at(ratio, 0) + at(ratio, 1)), 'Used the profit-sharing ratio.', 'The rule takes the ratio of capitals.'),
      err(gap - right, `Took the part of ${b}.`, `${a} has ${pair[0]} parts out of ${sum(pair)}.`),
      err(gap / 2, 'Divided it equally.', 'The capitals are not equal.'),
      err(part(gap, ratio, 0), 'Used the share in the whole firm.', `${c} cannot bear any of it.`),
    ],
  };
}, (q) => {
  const [x = NaN, y = NaN, reserve = NaN, gap = NaN] = amounts(q);
  const o = ratiosIn(q)[0] ?? [];
  const add = q.conventions.includes('Capitals are fluctuating.') ? reserve : 0;
  const [m, n] = [x + part(add, o, 0), y + part(add, o, 1)];
  return (gap * m) / (m + n);
});

const debit = figure(['A46.solvent-partner-with-a-debit-balance', 'c5', 'complex'], (rng) => {
  const names = people(rng, 4);
  const ratio = [...rng.pick([[4, 3, 2, 1], [3, 3, 2, 2], [4, 2, 3, 1], [3, 2, 2, 1]] as const)];
  const pair = rng.pick([[7, 3], [3, 2], [2, 1], [5, 3]] as const);
  const unit = rng.step(12_000, 30_000, 2000);
  const over = rng.step(6000, 20_000, 2000);
  const lacks = rng.step(10_000, 30_000, 2000);
  const loss = sum(ratio) * rng.step(2000, 5000, 500);
  const estate = rng.step(2000, 6000, 500);
  const gap = lacks + part(loss, ratio, 3) - estate;
  const caps = [pair[0] * unit, pair[1] * unit, -over, -lacks];
  const right = settleInsolvency({ before: caps, loss, ratio, insolvent: [3], estate: [0, 0, 0, estate], basis: capitalBasis(caps, [3]), cashForLoss: true }).borne[0] ?? NaN;
  return {
    text: `${names.slice(0, 3).join(', ')} and ${names[3]} share profits ${ratioText(ratio)}. Their firm is dissolved with a loss on realisation of ${r(loss)}. ${names[3]} is insolvent, and ${r(estate)} comes from the private estate. The others are solvent. How much of the deficiency does ${names[0]} bear?`,
    tables: [{ caption: 'Capitals in the last balance sheet', head: ['Partner', 'Capital', 'Side'], rows: names.map((n, i) => [n, r(Math.abs(at(caps, i))), at(caps, i) > 0 ? 'Credit' : 'Debit']) }],
    conventions: [GM, FIXED],
    hints: ['Find the deficiency first: old debit balance, share of the loss, money from the estate.', 'Does a partner with a debit balance have a capital in which the deficiency could be shared?'],
    working: [
      ['Deficiency', `${r(lacks)} + ${r(part(loss, ratio, 3))} − ${r(estate)} = ${r(gap)}`],
      ['Who bears it', `${names[0]} and ${names[1]}, ${ratioText(pair)}. ${names[2]} has a debit balance and no capital.`],
      [names[0] as string, `${r(gap)} × ${pair[0]}/${sum(pair)} = ${r(Math.round(right))}`],
    ],
    explanation: `${names[0]} bears ${r(Math.round(right))}. ${names[2]} pays in that debit balance and a share of the loss, but nothing for the deficiency.`,
    answer: Math.round(right),
    errors: [
      err((gap * at(caps, 0)) / (at(caps, 0) + at(caps, 1) + over), `Gave ${names[2]} a part of it.`, 'A debit balance is not a capital, so this partner bears nothing under the rule.', true),
      err((gap * at(ratio, 0)) / (at(ratio, 0) + at(ratio, 1) + at(ratio, 2)), 'Used the profit-sharing ratio of the three.', 'The rule takes the ratio of capitals.'),
      err(((gap + estate) * pair[0]) / sum(pair), 'Forgot the money from the estate.', 'Only what the insolvent partner cannot pay is a deficiency.'),
      err((lacks * pair[0]) / sum(pair), 'Took the old debit balance only.', 'The insolvent partner cannot pay the share of the loss either.'),
      err((gap * pair[1]) / sum(pair), `Took the part of ${names[1]}.`, `${names[0]} has ${pair[0]} parts out of ${sum(pair)}.`),
    ],
  };
}, (q) => {
  const [loss = NaN, estate = NaN] = amounts(q);
  const o = ratiosIn(q)[0] ?? [];
  const cap = (i: number) => Number((q.prompt.tables?.[0]?.rows[i]?.[1] ?? '').replace(/[^\d]/g, ''));
  return ((cap(3) + part(loss, o, 3) - estate) * cap(0)) / (cap(0) + cap(1));
});

const receives = figure(['A46.payment-to-a-solvent-partner', 'c4', 'complex'], (rng) => {
  const names = people(rng, 3) as [string, string, string];
  const [a, , c] = names;
  const ratio = pick3(rng);
  const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3]] as const);
  const unit = rng.step(20_000, 36_000, 2000);
  const small = rng.step(2000, 8000, 1000);
  const loss = sum(ratio) * rng.step(8000, 18_000, 1000);
  const estate = rng.step(1000, 4000, 500);
  const caps = [pair[0] * unit, pair[1] * unit, small];
  const x = settleInsolvency({ before: caps, loss, ratio, insolvent: [2], estate: [0, 0, estate], basis: capitalBasis(caps, [2]), cashForLoss: true });
  const gap = x.deficiency[2] ?? 0;
  if (gap < 6000 || gap % sum(pair) !== 0 || at(ratio, 0) * pair[1] === at(ratio, 1) * pair[0]) return null;
  const [mine, borne, right] = [at(x.lossShares, 0), at(x.borne, 0), at(x.final, 0)];
  return {
    text: `${firmLine(names, ratio)} Their firm is dissolved. ${c} is insolvent, and ${r(estate)} is received from the private estate. The loss on realisation is ${r(loss)}. ${a} and ${names[1]} each bring in their own share of this loss in cash. What is paid to ${a} at the end?`,
    tables: [partnerRows(names, ['Capital, credit balance'], [caps], 'Last balance sheet')],
    conventions: [GM, FIXED, 'There are no other balances of partners.'],
    hints: [`How large is the deficiency of ${c}?`, `${a} brings in the share of the loss. So what does the capital still have to bear?`],
    working: [
      [`Deficiency of ${c}`, `${r(at(x.lossShares, 2))} − ${r(small)} − ${r(estate)} = ${r(gap)}`],
      [`Part of ${a}`, `${r(gap)} × ${pair[0]}/${sum(pair)} = ${r(borne)}`],
      [`Account of ${a}`, `${r(at(caps, 0))} + ${r(mine)} − ${r(mine)} − ${r(borne)} = ${r(right)}`],
    ],
    explanation: `${a} is paid ${r(right)}. The cash brought in covers the share of the loss, so only the deficiency lowers the capital.`,
    answer: right,
    errors: [
      err(right - mine, 'Left out the cash brought in.', `${a} paid the share of the loss into the firm, and this is credited.`, true),
      err(at(caps, 0) - (gap * at(ratio, 0)) / (at(ratio, 0) + at(ratio, 1)), 'Shared the deficiency in the profit ratio.', 'The rule takes the ratio of the last agreed capitals.'),
      err(at(caps, 0) - ((gap + estate) * pair[0]) / sum(pair), 'Forgot the money from the estate.', 'It makes the deficiency smaller.'),
      err(at(caps, 0), `Forgot the deficiency of ${c}.`, 'The solvent partners have to bear it.'),
      err(right + mine, 'Added the cash and forgot the share of the loss.', 'The loss is debited, and the cash is credited.'),
    ],
  };
}, (q) => {
  const [estate = NaN, loss = NaN] = amounts(q);
  const o = ratiosIn(q)[0] ?? [];
  const [x, y, z] = [0, 1, 2].map((i) => Number((q.prompt.tables?.[0]?.rows[i]?.[1] ?? '').replace(/[^\d]/g, ''))) as [number, number, number];
  return x - ((part(loss, o, 2) - z - estate) * x) / (x + y);
});

const agreed = figure(['A46.deficiency-shared-by-agreement', 'c4', 'medium'], (rng) => {
  const names = people(rng, 3) as [string, string, string];
  const [a, b, c] = names;
  const ratio = pick3(rng);
  const two = at(ratio, 0) + at(ratio, 1);
  const caps = [rng.step(80_000, 1_40_000, 5000), rng.step(60_000, 1_20_000, 5000)];
  const loss = sum(ratio) * rng.step(3000, 8000, 500);
  const gap = two * rng.step(1000, 3500, 500);
  const [mine, borne] = [part(loss, ratio, 0), (gap * at(ratio, 0)) / two];
  const right = at(caps, 0) - mine - borne;
  const other = (gap * at(caps, 0)) / sum(caps);
  if (Math.abs(other - borne) < 600) return null;
  return {
    text: `${firmLine(names, ratio)} Their deed says that a partner’s deficiency is borne by the others in the profit-sharing ratio, and that no cash is brought in for a loss. The firm is dissolved with a loss on realisation of ${r(loss)}. ${c} is insolvent, and ${r(gap)} cannot be recovered. The capitals of ${a} and ${b} are ${r(at(caps, 0))} and ${r(at(caps, 1))}. How much is paid to ${a}?`,
    hints: ['An agreement of the partners comes before the rule of any court case.', 'Two amounts are charged to the capital.'],
    working: [
      ['Share of the loss', `${r(loss)} × ${at(ratio, 0)}/${sum(ratio)} = ${r(mine)}`],
      ['Share of the deficiency', `${r(gap)} × ${at(ratio, 0)}/${two} = ${r(borne)}`],
      ['Payment', `${r(at(caps, 0))} − ${r(mine)} − ${r(borne)} = ${r(right)}`],
    ],
    explanation: `${a} receives ${r(right)}. The deed decides how the deficiency is shared, and no cash is added for the loss.`,
    answer: right,
    errors: [
      err(at(caps, 0) - mine - other, 'Followed Garner v Murray.', 'That rule is only for partners who have agreed nothing else.', true),
      err(right + borne, 'Forgot the deficiency.', `What ${c} cannot pay is lost to the others.`),
      err(right + mine, 'Added cash for the loss.', 'The deed says that no cash is brought in.'),
      err(at(caps, 0) - mine - part(gap, ratio, 0), 'Used the share in the whole firm for the deficiency.', `Only ${a} and ${b} bear it, so the parts are out of ${two}.`),
      err(at(caps, 0) - mine - gap, 'Charged one partner with the whole deficiency.', 'Two partners bear it.'),
    ],
  };
}, (q) => {
  const [loss = NaN, gap = NaN, cap = NaN] = amounts(q);
  const o = ratiosIn(q)[0] ?? [];
  return cap - part(loss, o, 0) - (gap * at(o, 0)) / (at(o, 0) + at(o, 1));
});

// ---------------------------------------------------------------- c6: all partners are insolvent

const L6 = { cash: 'Cash and bank', got: 'Received for all other assets', cost: 'Expenses of realisation', trade: 'Trade creditors', loan: 'Unsecured loan from a finance company' } as const;
const rateably = figure(['A46.creditors-paid-in-part', 'c6', 'medium'], (rng) => {
  const paise = rng.pick([40, 50, 60, 70, 75, 80]);
  const [trade, loan] = [rng.step(1_00_000, 2_00_000, 10_000), rng.step(50_000, 1_60_000, 10_000)];
  const [cash, cost] = [rng.step(3000, 9000, 1000), rng.step(3000, 9000, 1000)];
  const money = ((trade + loan) * paise) / 100;
  const got = money + cost - cash;
  const right = payRateably(money, [trade, loan])[0] ?? NaN;
  if (trade === loan || cash === cost) return null;
  return {
    text: 'A firm is dissolved. All its partners are insolvent, and nothing can be recovered from their private estates. How much do the trade creditors receive?',
    tables: [rows([[L6.cash, cash], [L6.got, got], [L6.cost, cost], [L6.trade, trade], [L6.loan, loan]])],
    conventions: ['None of the debts is secured or preferential.'],
    hints: ['How much money is there after the expenses?', 'The two groups have equal rank.'],
    working: [
      ['Money for the creditors', `${r(cash)} + ${r(got)} − ${r(cost)} = ${r(money)}`],
      ['Debts', `${r(trade)} + ${r(loan)} = ${r(trade + loan)}`],
      ['Paid for each rupee', `${paise} paise`],
      ['Trade creditors', `${r(trade)} × ${paise}/100 = ${r(right)}`],
    ],
    explanation: `The trade creditors receive ${r(right)}, which is ${paise} paise for each rupee. The rest goes to the Deficiency Account.`,
    answer: right,
    errors: [
      err(Math.min(money, trade), 'Paid the trade creditors first.', 'Debts of equal rank share the money in proportion.', true),
      err(money / 2, 'Divided the money equally.', 'The two debts are not equal.'),
      err(((money + cost) * trade) / (trade + loan), 'Forgot the expenses.', 'They are paid out of the money received.'),
      err(money - right, 'Took the part of the finance company.', 'The question asks for the trade creditors.'),
      err(trade, 'Paid the trade creditors in full.', 'The money does not cover all debts, and no partner can add any.'),
    ],
  };
}, (q) => ((val(q, L6.cash) + val(q, L6.got) - val(q, L6.cost)) * val(q, L6.trade)) / (val(q, L6.trade) + val(q, L6.loan)));

const estates = figure(['A46.loss-of-the-creditors', 'c6', 'complex'], (rng) => {
  const names = people(rng, 3);
  const debts = [rng.step(40_000, 90_000, 5000), rng.step(40_000, 90_000, 5000), rng.step(40_000, 90_000, 5000)];
  const lift = rng.shuffle([rng.step(6000, 24_000, 1000), rng.step(4000, 18_000, 1000), -rng.step(5000, 20_000, 1000)]);
  const assets = debts.map((d, i) => d + at(lift, i));
  const free = debts.map((d, i) => surplusOfEstate(at(assets, i), d));
  const [got, cost] = [rng.step(1_40_000, 2_40_000, 5000), rng.step(3000, 9000, 1000)];
  const creditors = got + sum(free) - cost + rng.step(30_000, 80_000, 5000);
  const right = creditors - got + cost - sum(free);
  const short = Math.min(...lift);
  return {
    text: `${names.join(', ').replace(/, (\w+)$/, ' and $1')} dissolve their firm, and all three are insolvent. The creditors of the firm claim ${r(creditors)}. The assets of the firm bring ${r(got)}, and the expenses of realisation are ${r(cost)}. The table shows the private positions. How much do the creditors of the firm lose?`,
    tables: [partnerRows(names, ['Private assets', 'Private debts'], [assets, debts])],
    conventions: ['Private assets pay private debts first (section 49 of the Indian Partnership Act, 1932).'],
    hints: ['Look at each private estate on its own.', 'Can a private debt be charged to the firm?'],
    working: [
      ['From the estates', `${names.map((n, i) => `${n} ${at(free, i) > 0 ? r(at(free, i)) : 'nothing'}`).join(', ')}. Together ${r(sum(free))}`],
      ['Money for the creditors', `${r(got)} − ${r(cost)} + ${r(sum(free))} = ${r(got - cost + sum(free))}`],
      ['Loss', `${r(creditors)} − ${r(got - cost + sum(free))} = ${r(right)}`],
    ],
    explanation: `The creditors lose ${r(right)}. An estate with more debts than assets gives the firm nothing, and it takes nothing from the firm.`,
    answer: right,
    errors: [
      err(right - short, 'Set off the shortage of one estate against the others.', 'Each estate stands alone. Private creditors cannot take what other partners leave.', true),
      err(right + sum(free), 'Left out the private estates.', 'What is left of them after private debts goes to the creditors of the firm.'),
      err(right - cost, 'Forgot the expenses.', 'They are paid before the creditors.'),
      err(right - short + sum(free), 'Charged the firm with a private debt, and left out what the other estates give.', 'The firm does not pay private debts, and what is left of the other estates goes to its creditors.'),
      err(right + cost, 'Deducted the expenses twice.', 'They are paid once, out of the money received.'),
    ],
  };
}, (q) => {
  const [creditors = NaN, got = NaN, cost = NaN] = amounts(q);
  const n = (s?: string) => Number((s ?? '').replace(/[^\d]/g, ''));
  return creditors - got + cost - (q.prompt.tables?.[0]?.rows ?? []).reduce((t, x) => t + Math.max(0, n(x[1]) - n(x[2])), 0);
});

export const figureTemplates: Template[] = [premium, left, result, received, hidden, fee, payment, share, basis, debit, receives, agreed, rateably, estates];
